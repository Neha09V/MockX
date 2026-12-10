
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FileText,
  SlidersHorizontal,
  UploadCloud,
  X,
  Plus,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sparkles,
  Coins,
} from "lucide-react";
import { API_BASE_URL, apiRequest, getStoredUser } from "../utils/api";

interface GenerateResponse {
  mode: "resume" | "title";
  questions: string[];
  totalQuestions: number;
  remainingCustomQuestions: string[];
  resumeText: string;
}

const ROLE_PRESETS = [
  "Software Developer (SDE-1)",
  "Full-Stack Developer",
  "Frontend React Developer",
  "Backend Node.js Engineer",
  "Python Developer",
];

const LEVELS = ["Fresher / Entry", "1–3 Years", "Senior (3+ Years)"];
const ROUND_TYPES = ["Mixed", "Technical", "HR"];
const QUESTION_COUNTS = [3, 5, 7, 10];

export default function Setup() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const user = getStoredUser();
  const userEmail = user?.email || "";
  const initialMode =
    (location.state as { mode?: "resume" | "title" } | null)?.mode || "resume";

  const [mode, setMode] = useState<"resume" | "title">(initialMode);
  const [role, setRole] = useState("Software Developer (SDE-1)");
  const [level, setLevel] = useState("Fresher / Entry");
  const [interviewType, setInterviewType] = useState("Mixed");
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [promptInput, setPromptInput] = useState("");
  const [customQuestions, setCustomQuestions] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userEmail) {
      navigate("/auth", { replace: true });
    }
  }, [userEmail, navigate]);

  if (!user) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.type === "application/x-pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please upload a valid PDF file (.pdf).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("PDF file size must be under 5 MB.");
      return;
    }
    setResumeFile(file);
  };

  const handleAddCustomQuestion = () => {
    const trimmed = promptInput.trim();
    if (!trimmed) return;
    if (customQuestions.length >= questionCount) {
      setError(
        `Increase question count above ${questionCount} to add more prompts.`
      );
      return;
    }
    setError("");
    setCustomQuestions((prev) => [...prev, trimmed]);
    setPromptInput("");
  };

  const handleRemoveCustomQuestion = (index: number) => {
    setCustomQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleStartSession = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (user.credits <= 0) {
      setError("You have 0 credits remaining.");
      return;
    }
    if (!role.trim()) {
      setError("Please enter a target job role.");
      return;
    }
    if (mode === "resume" && !resumeFile) {
      setError("Please upload your PDF resume or switch to Title / Prompt mode.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("role", role.trim());
      formData.append("level", level);
      formData.append("interviewType", interviewType);
      formData.append("questionCount", String(questionCount));

      if (mode === "resume" && resumeFile) {
        formData.append("resume", resumeFile);
      }
      if (customQuestions.length > 0) {
        formData.append("customQuestions", JSON.stringify(customQuestions));
      }

      const data = await apiRequest<GenerateResponse>("/interviews/generate", {
        method: "POST",
        body: formData,
      });

      navigate("/interview", {
        state: {
          mode: data.mode,
          questions: data.questions,
          totalQuestions: data.totalQuestions || questionCount,
          remainingCustomQuestions: data.remainingCustomQuestions || [],
          resumeText: data.resumeText,
          role: role.trim(),
          level,
          interviewType,
        },
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to prepare interview session.";
      setError(
        message.includes("Failed to fetch")
          ? `Cannot reach backend server (${API_BASE_URL}). Confirm your Node server is running on port 5000.`
          : message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-6 pt-12 pb-24">
      <div className="p-7 sm:p-9 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_18px_48px_rgba(17,36,34,0.06)]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#112422]/8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-600/20 mb-2.5">
              <Sparkles className="w-3 h-3" />
              Session Configuration
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#112422]">
              Set up your mock interview
            </h1>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-teal-50 to-lime-100 border border-teal-600/20 text-teal-950 self-start sm:self-center">
            <Coins className="w-3.5 h-3.5 text-teal-700" />
            <span>{user.credits} Credits</span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-3 my-6">
          <button
            type="button"
            onClick={() => {
              setMode("resume");
              setError("");
            }}
            className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
              mode === "resume"
                ? "bg-teal-50/70 border-teal-600/40 shadow-2xs"
                : "bg-[#fafaf6] border-[#112422]/10 hover:border-[#112422]/25"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <FileText
                className={`w-4 h-4 ${
                  mode === "resume" ? "text-teal-700" : "text-[#4e6764]"
                }`}
              />
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  mode === "resume"
                    ? "bg-[#112422] text-teal-300"
                    : "bg-white text-[#4e6764]"
                }`}
              >
                PDF Aware
              </span>
            </div>
            <p className="text-sm font-semibold text-[#112422]">
              Resume-Based
            </p>
            <p className="text-[11px] text-[#4e6764] mt-0.5">
              Questions tailored to your projects &amp; stack
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("title");
              setError("");
            }}
            className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
              mode === "title"
                ? "bg-lime-50/80 border-teal-600/40 shadow-2xs"
                : "bg-[#fafaf6] border-[#112422]/10 hover:border-[#112422]/25"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <SlidersHorizontal
                className={`w-4 h-4 ${
                  mode === "title" ? "text-teal-700" : "text-[#4e6764]"
                }`}
              />
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  mode === "title"
                    ? "bg-[#112422] text-lime-300"
                    : "bg-white text-[#4e6764]"
                }`}
              >
                Custom
              </span>
            </div>
            <p className="text-sm font-semibold text-[#112422]">
              Title / Prompt-Based
            </p>
            <p className="text-[11px] text-[#4e6764] mt-0.5">
              Pick a role or add your own custom questions
            </p>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleStartSession} className="space-y-6">
          {/* Resume Upload Box */}
          {mode === "resume" && (
            <div>
              <label className="block text-xs font-semibold text-[#112422] mb-2">
                Upload PDF Resume (Max 5 MB)
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              {resumeFile ? (
                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-600/25 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white border border-teal-600/20 flex items-center justify-center text-teal-700 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#112422] truncate">
                        {resumeFile.name}
                      </p>
                      <p className="text-[11px] text-[#4e6764]">
                        {(resumeFile.size / 1024).toFixed(0)} KB • Ready for AI
                        parsing
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResumeFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="p-1.5 rounded-full text-[#4e6764] hover:text-rose-700 hover:bg-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-6 rounded-2xl bg-[#fafaf6] hover:bg-teal-50/40 border border-dashed border-[#112422]/20 hover:border-teal-600/45 flex flex-col items-center justify-center text-center transition cursor-pointer"
                >
                  <UploadCloud className="w-6 h-6 text-teal-700 mb-2" />
                  <span className="text-xs font-semibold text-[#112422]">
                    Click to select your PDF resume
                  </span>
                  <span className="text-[11px] text-[#4e6764] mt-0.5">
                    Extracts projects, tech stack, and experience automatically
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Target Job Role */}
          <div>
            <label className="block text-xs font-semibold text-[#112422] mb-2">
              Target Job Role
            </label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Software Developer (SDE-1)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#fafaf6] border border-[#112422]/12 text-sm text-[#112422] focus:outline-none focus:border-teal-600 transition"
            />
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {ROLE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRole(preset)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                    role === preset
                      ? "bg-[#112422] text-[#fafaf6] border-[#112422]"
                      : "bg-[#fafaf6] text-[#4e6764] border-[#112422]/10 hover:text-[#112422]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Level & Round Type */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#112422] mb-2">
                Experience Level
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {LEVELS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLevel(item)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                      level === item
                        ? "bg-[#112422] text-[#fafaf6] border-[#112422]"
                        : "bg-[#fafaf6] text-[#4e6764] border-[#112422]/10 hover:text-[#112422]"
                    }`}
                  >
                    {item.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#112422] mb-2">
                Round Focus
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {ROUND_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setInterviewType(type)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                      interviewType === type
                        ? "bg-teal-700 text-white border-teal-700"
                        : "bg-[#fafaf6] text-[#4e6764] border-[#112422]/10 hover:text-[#112422]"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Question Count */}
          <div>
            <label className="block text-xs font-semibold text-[#112422] mb-2">
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-2">
              {QUESTION_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    questionCount === count
                      ? "bg-gradient-to-r from-teal-50 to-lime-100 text-teal-950 border-teal-600/40"
                      : "bg-[#fafaf6] text-[#4e6764] border-[#112422]/10 hover:text-[#112422]"
                  }`}
                >
                  {count} Questions
                </button>
              ))}
            </div>
          </div>

          {/* Optional Custom Prompts / Questions */}
          <div>
            <label className="block text-xs font-semibold text-[#112422] mb-1.5">
              Custom Questions or Focus Prompts{" "}
              <span className="font-normal text-[#4e6764]">(Optional)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomQuestion();
                  }
                }}
                placeholder="e.g. Ask me about Redis caching and MongoDB indexing"
                className="flex-1 px-4 py-2 rounded-xl bg-[#fafaf6] border border-[#112422]/12 text-xs text-[#112422] focus:outline-none focus:border-teal-600"
              />
              <button
                type="button"
                onClick={handleAddCustomQuestion}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#112422]/8 hover:bg-[#112422]/14 text-[#112422] text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {customQuestions.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                {customQuestions.map((q, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2 rounded-xl bg-[#fafaf6] border border-[#112422]/10 flex items-center justify-between gap-2 text-xs text-[#112422]"
                  >
                    <span className="truncate">
                      <strong className="text-teal-800">Q{idx + 1}:</strong> {q}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomQuestion(idx)}
                      className="text-[#4e6764] hover:text-rose-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#112422] hover:bg-teal-900 disabled:opacity-60 text-[#fafaf6] text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(17,36,34,0.16)] transition cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing Your Interview Room...</span>
              </>
            ) : (
              <>
                <span>Enter Interview Room</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

