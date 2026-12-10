import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Clock,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Sparkles,
  RotateCcw,
  FileText,
  SlidersHorizontal,
  CornerDownRight,
  Activity,
} from "lucide-react";
import {
  analyzeSpeechDelivery,
  type SpeechDeliveryMetrics,
} from "../utils/speechMetrics";
import {
  apiRequest,
  getStoredUser,
  updateStoredCredits,
} from "../utils/api";

interface SetupLocationState {
  mode: "resume" | "title";
  questions: string[];
  totalQuestions?: number;
  remainingCustomQuestions?: string[];
  resumeText?: string;
  role: string;
  level: string;
  interviewType: string;
}

interface RecordedAnswer {
  question: string;
  answer: string;
  wordCount: number;
  durationSeconds?: number;
  delivery?: SpeechDeliveryMetrics;
}

interface NextTurnResponse {
  question: string;
  isFollowUp: boolean;
  focusTag: string;
}

interface EvaluateResponse {
  interview: {
    _id: string;
    [key: string]: unknown;
  };
  credits: number;
}

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionResultItem;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResult;
  };
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const SECONDS_PER_QUESTION = 120;

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  const secs = Math.max(0, totalSeconds) % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function InterviewRoom() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();
  const userEmail = user?.email || "";

  const sessionConfig = location.state as SetupLocationState | null;
  const initialQuestions = sessionConfig?.questions || [];
  const totalQuestions =
    sessionConfig?.totalQuestions || initialQuestions.length;

  const [questions, setQuestions] = useState<string[]>(initialQuestions);
  const [remainingCustom, setRemainingCustom] = useState<string[]>(
    sessionConfig?.remainingCustomQuestions || []
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFollowUpTurn, setIsFollowUpTurn] = useState(false);
  const [focusTag, setFocusTag] = useState("Opening Question");
  const [consecutiveFollowUps, setConsecutiveFollowUps] = useState(0);

  const [draftAnswer, setDraftAnswer] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [recordedAnswers, setRecordedAnswers] = useState<RecordedAnswer[]>([]);

  // Timers
  const [questionTimeLeft, setQuestionTimeLeft] = useState(SECONDS_PER_QUESTION);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Voice & Audio Controls
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(() => {
    if (typeof window === "undefined") return false;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  });

  // Loading States
  const [generatingNext, setGeneratingNext] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isListeningRef = useRef(false);
  const questionStartedAtRef = useRef<number>(0);

  useEffect(() => {
    if (!userEmail) {
      navigate("/auth", { replace: true });
      return;
    }
    if (!sessionConfig || initialQuestions.length === 0) {
      navigate("/setup", { replace: true });
    }
  }, [userEmail, sessionConfig, initialQuestions.length, navigate]);

  useEffect(() => {
    questionStartedAtRef.current = Date.now();
  }, [currentIndex]);

  const speakQuestion = useCallback(
    (text: string) => {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();

      if (!voiceEnabled) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled]
  );

  useEffect(() => {
    const currentQ = questions[currentIndex];
    if (currentQ && voiceEnabled) {
      speakQuestion(currentQ);
    }
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentIndex, questions, voiceEnabled, speakQuestion]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) return;

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      // Prevent late recognition events from bleeding into the next question
      if (!isListeningRef.current) return;

      let finalChunk = "";
      let interimChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += transcript;
        } else {
          interimChunk += transcript;
        }
      }

      if (finalChunk) {
        setDraftAnswer((prev) => {
          const spacer = prev && !prev.endsWith(" ") ? " " : "";
          return `${prev}${spacer}${finalChunk.trim()}`;
        });
      }
      setInterimTranscript(interimChunk);
    };

    recognition.onerror = () => {
      isListeningRef.current = false;
      setIsListening(false);
      setInterimTranscript("");
    };

    recognition.onend = () => {
      setInterimTranscript("");
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          isListeningRef.current = false;
          setIsListening(false);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      isListeningRef.current = false;
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors on unmount
      }
    };
  }, []);

  useEffect(() => {
    if (submitting || generatingNext || questions.length === 0) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [submitting, generatingNext, questions.length]);

  useEffect(() => {
    if (submitting || generatingNext || questions.length === 0) return;
    const interval = window.setInterval(() => {
      setQuestionTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [currentIndex, submitting, generatingNext, questions.length]);

  if (!user || !sessionConfig || questions.length === 0) {
    return null;
  }

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex + 1 >= totalQuestions;
  const isBusy = submitting || generatingNext;

  const combinedDisplayText = interimTranscript
    ? `${draftAnswer}${draftAnswer ? " " : ""}${interimTranscript}`
    : draftAnswer;

  const wordCount = combinedDisplayText.trim()
    ? combinedDisplayText.trim().split(/\s+/).length
    : 0;

  const currentQuestionElapsed = Math.max(
    1,
    SECONDS_PER_QUESTION - questionTimeLeft
  );
  const liveDelivery =
    wordCount >= 8
      ? analyzeSpeechDelivery(combinedDisplayText, currentQuestionElapsed)
      : null;

  const stopListening = () => {
    isListeningRef.current = false;
    setIsListening(false);
    setInterimTranscript("");
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore if already stopped
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      stopListening();
    } else {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      try {
        isListeningRef.current = true;
        setIsListening(true);
        recognitionRef.current.start();
      } catch {
        isListeningRef.current = false;
        setIsListening(false);
      }
    }
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (!next && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleNextOrFinish = async () => {
    stopListening();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    const cleanedAnswer = combinedDisplayText.trim();
    const startedAt = questionStartedAtRef.current || Date.now();
    const questionDuration = Math.max(
      1,
      Math.round((Date.now() - startedAt) / 1000)
    );
    const delivery = analyzeSpeechDelivery(cleanedAnswer, questionDuration);

    const currentEntry: RecordedAnswer = {
      question: currentQuestion,
      answer: cleanedAnswer || "(Skipped / No response provided)",
      wordCount: cleanedAnswer ? cleanedAnswer.split(/\s+/).length : 0,
      durationSeconds: questionDuration,
      delivery,
    };

    const updatedAnswers = [...recordedAnswers, currentEntry];
    setError("");

    // Dynamic Follow-Up Interrogation for intermediate turns
    if (!isLastQuestion) {
      setGeneratingNext(true);
      try {
        const nextTurn = await apiRequest<NextTurnResponse>(
          "/interviews/next-turn",
          {
            method: "POST",
            body: JSON.stringify({
              role: sessionConfig.role,
              level: sessionConfig.level,
              interviewType: sessionConfig.interviewType,
              resumeText: sessionConfig.resumeText || "",
              history: updatedAnswers,
              remainingCustomQuestions: remainingCustom,
              consecutiveFollowUps,
            }),
          }
        );

        if (!nextTurn.isFollowUp && remainingCustom.length > 0) {
          setRemainingCustom((prev) => prev.slice(1));
        }

        setConsecutiveFollowUps((prev) => (nextTurn.isFollowUp ? prev + 1 : 0));
        setIsFollowUpTurn(nextTurn.isFollowUp);
        setFocusTag(nextTurn.focusTag || "Next Topic");
        setQuestions((prev) => [...prev, nextTurn.question]);
        setRecordedAnswers(updatedAnswers);
        setDraftAnswer("");
        setInterimTranscript("");
        setQuestionTimeLeft(SECONDS_PER_QUESTION);
        questionStartedAtRef.current = Date.now();
        setCurrentIndex((prev) => prev + 1);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to generate the next question. Please try again."
        );
      } finally {
        setGeneratingNext(false);
      }
      return;
    }

    // Final question submitted -> Evaluate & save to MongoDB
    setSubmitting(true);
    try {
      const response = await apiRequest<EvaluateResponse>(
        "/interviews/evaluate",
        {
          method: "POST",
          body: JSON.stringify({
            mode: sessionConfig.mode,
            role: sessionConfig.role,
            level: sessionConfig.level,
            interviewType: sessionConfig.interviewType,
            resumeText: sessionConfig.resumeText || "",
            durationSeconds: elapsedSeconds,
            answers: updatedAnswers,
          }),
        }
      );

      if (typeof response.credits === "number") {
        updateStoredCredits(response.credits);
      }

      navigate("/report", {
        state: {
          interview: response.interview,
          interviewId: response.interview._id,
        },
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to evaluate your interview. Please try again."
      );
      setSubmitting(false);
    }
  };

  const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
  const isTimeLow = questionTimeLeft <= 20;

  return (
    <main className="max-w-4xl mx-auto px-6 pt-10 pb-24 space-y-6">
      {/* 1. TOP STUDIO STATUS BAR */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_12px_32px_rgba(17,36,34,0.05)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#112422] text-teal-300">
              {sessionConfig.mode === "resume" ? (
                <FileText className="w-3.5 h-3.5" />
              ) : (
                <SlidersHorizontal className="w-3.5 h-3.5" />
              )}
              <span>{sessionConfig.role}</span>
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#fafaf6] border border-[#112422]/10 text-[#4e6764]">
              {sessionConfig.interviewType} · {sessionConfig.level}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              title="Suggested time remaining for this question"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold border transition ${
                isTimeLow
                  ? "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                  : "bg-teal-50/80 text-teal-900 border-teal-600/20"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatClock(questionTimeLeft)}</span>
            </div>

            <div
              title="Total session duration"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono text-[#4e6764] bg-[#fafaf6] border border-[#112422]/10"
            >
              <span>Total {formatClock(elapsedSeconds)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#112422]">
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <span className="text-[#4e6764]">
              {Math.round(progressPercent)}% Complete
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#fafaf6] border border-[#112422]/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-600 to-lime-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* 2. AI INTERVIEWER PROMPT CARD */}
      <section className="p-7 sm:p-8 rounded-3xl bg-[#112422] text-[#fafaf6] shadow-[0_18px_45px_rgba(17,36,34,0.14)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/12 text-xs font-medium text-teal-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isSpeaking
                  ? "AI Interviewer Speaking..."
                  : "AI Interviewer Prompt"}
              </span>
            </div>

            {isFollowUpTurn ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-200 border border-amber-400/30">
                <CornerDownRight className="w-3.5 h-3.5" />
                <span>Follow-Up Drill-Down · {focusTag}</span>
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/6 text-teal-100/80 border border-white/10">
                {focusTag}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakQuestion(currentQuestion)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/15 text-teal-100 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={handleToggleVoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/15 text-teal-100 transition cursor-pointer"
            >
              {voiceEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-lime-300" />
                  <span>Voice On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>

        <h2 className="text-xl sm:text-2xl font-medium leading-relaxed text-[#fafaf6]">
          {currentQuestion}
        </h2>
      </section>

      {/* 3. CANDIDATE RESPONSE STUDIO */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_14px_38px_rgba(17,36,34,0.05)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#112422]">
              Your Response
            </h3>
            <p className="text-xs text-[#4e6764]">
              Be specific with trade-offs and metrics — vague answers trigger
              follow-up probes
            </p>
          </div>

          {speechSupported ? (
            <button
              type="button"
              onClick={toggleListening}
              disabled={isBusy}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                isListening
                  ? "bg-rose-600 text-white shadow-[0_6px_18px_rgba(225,29,72,0.28)] animate-pulse"
                  : "bg-gradient-to-r from-teal-50 to-lime-100 text-teal-950 border border-teal-600/25 hover:border-teal-600/45"
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  <span>Stop Dictation</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-teal-700" />
                  <span>Start Voice Input</span>
                </>
              )}
            </button>
          ) : (
            <span className="text-[11px] px-3 py-1 rounded-full bg-[#fafaf6] border border-[#112422]/10 text-[#4e6764]">
              Voice dictation unavailable in this browser — type below
            </span>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <textarea
          rows={6}
          disabled={isBusy}
          value={combinedDisplayText}
          onChange={(e) => {
            setInterimTranscript("");
            setDraftAnswer(e.target.value);
          }}
          placeholder="Click 'Start Voice Input' to speak your answer, or type your structured response here..."
          className="w-full p-4 rounded-2xl bg-[#fafaf6] border border-[#112422]/12 text-sm text-[#112422] leading-relaxed focus:outline-none focus:border-teal-600 transition resize-y"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4e6764]">
            <span className="px-3 py-1 rounded-full bg-[#fafaf6] border border-[#112422]/10 font-medium text-[#112422]">
              {wordCount} {wordCount === 1 ? "word" : "words"}
            </span>
            {liveDelivery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-600/20 font-medium text-teal-900">
                <Activity className="w-3 h-3 text-teal-700" />
                <span>
                  {liveDelivery.wpm} WPM · {liveDelivery.pacing}
                  {liveDelivery.fillerCount > 0
                    ? ` · ${liveDelivery.fillerCount} fillers`
                    : ""}
                </span>
              </span>
            )}
            {isListening && (
              <span className="inline-flex items-center gap-1.5 text-rose-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                Listening live...
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleNextOrFinish}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#112422] hover:bg-teal-900 disabled:opacity-60 text-[#fafaf6] text-sm font-semibold shadow-[0_10px_25px_rgba(17,36,34,0.16)] transition cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Evaluating Responses &amp; Generating Report...</span>
              </>
            ) : generatingNext ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Answer &amp; Preparing Follow-Up...</span>
              </>
            ) : isLastQuestion ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-lime-300" />
                <span>Finish &amp; Generate Scorecard</span>
              </>
            ) : (
              <>
                <span>Submit Answer &amp; Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}