


// import { useEffect, useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import {
//   FileDown,
//   FileText,
//   SlidersHorizontal,
//   Award,
//   CheckCircle2,
//   TrendingUp,
//   Clock,
//   ArrowRight,
//   Loader2,
//   Sparkles,
//   BookOpen,
// } from "lucide-react";
// import {
//   apiRequest,
//   getStoredUser,
//   updateStoredCredits,
// } from "../utils/api";
// import {
//   downloadScorecardPDF,
//   downloadQuestionsAskedPDF,
//   type InterviewRecord,
// } from "../utils/pdfGenerator";

// interface HistoryResponse {
//   interviews: InterviewRecord[];
//   credits: number;
// }

// interface ReportLocationState {
//   interview?: InterviewRecord;
//   interviewId?: string;
// }

// function formatDuration(seconds: number): string {
//   if (!seconds || seconds <= 0) return "—";
//   const mins = Math.floor(seconds / 60);
//   const secs = seconds % 60;
//   return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
// }

// export default function Report() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const user = getStoredUser();
//   const userEmail = user?.email || "";
//   const navState = location.state as ReportLocationState | null;

//   const [interviews, setInterviews] = useState<InterviewRecord[]>(
//     navState?.interview ? [navState.interview] : []
//   );
//   const [selectedId, setSelectedId] = useState<string>(
//     navState?.interview?._id || navState?.interviewId || ""
//   );
//   const [loading, setLoading] = useState(!navState?.interview);
//   const [downloadedTag, setDownloadedTag] = useState<
//     "scorecard" | "questions" | null
//   >(null);

//   useEffect(() => {
//     if (!user) {
//       navigate("/auth", { replace: true });
//       return;
//     }

//     let active = true;
//     apiRequest<HistoryResponse>("/interviews/history")
//       .then((data) => {
//         if (!active) return;
//         const list = data.interviews || [];
//         setInterviews(list);

//         if (typeof data.credits === "number") {
//           updateStoredCredits(data.credits);
//         }

//         if (list.length > 0) {
//           setSelectedId((prev) => {
//             if (prev && list.some((item) => item._id === prev)) return prev;
//             return list[0]._id;
//           });
//         }
//       })
//       .catch(() => {
//         // Keep passed-in interview state if offline
//       })
//       .finally(() => {
//         if (active) setLoading(false);
//       });

//     return () => {
//       active = false;
//     };
//   }, [userEmail, navigate]);

//   if (!user) return null;

//   const activeInterview =
//     interviews.find((item) => item._id === selectedId) || interviews[0] || null;

//   const handleDownloadScorecard = () => {
//     if (!activeInterview) return;
//     downloadScorecardPDF(activeInterview, user.name);
//     setDownloadedTag("scorecard");
//     window.setTimeout(() => setDownloadedTag(null), 2500);
//   };

//   const handleDownloadQuestions = () => {
//     if (!activeInterview) return;
//     downloadQuestionsAskedPDF(activeInterview, user.name);
//     setDownloadedTag("questions");
//     window.setTimeout(() => setDownloadedTag(null), 2500);
//   };

//   if (loading) {
//     return (
//       <main className="max-w-5xl mx-auto px-6 py-24 flex flex-col items-center justify-center text-center gap-3">
//         <Loader2 className="w-6 h-6 animate-spin text-teal-700" />
//         <p className="text-sm font-medium text-[#112422]">
//           Loading your evaluation reports...
//         </p>
//       </main>
//     );
//   }

//   if (!activeInterview) {
//     return (
//       <main className="max-w-2xl mx-auto px-6 pt-16 pb-24">
//         <div className="p-9 rounded-3xl bg-white/95 border border-[#112422]/10 text-center space-y-4 shadow-[0_14px_40px_rgba(17,36,34,0.05)]">
//           <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-600/20 text-teal-700 flex items-center justify-center mx-auto">
//             <Award className="w-6 h-6" />
//           </div>
//           <h1 className="text-2xl font-semibold text-[#112422]">
//             No Scorecard Reports Yet
//           </h1>
//           <p className="text-xs sm:text-sm text-[#4e6764] max-w-md mx-auto leading-relaxed">
//             Complete a mock interview round to unlock your AI scorecard,
//             question-by-question feedback, and dual PDF downloads.
//           </p>
//           <div className="pt-2">
//             <Link
//               to="/setup"
//               className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-xs font-semibold transition"
//             >
//               <span>Start Your First Mock Round</span>
//               <ArrowRight className="w-4 h-4" />
//             </Link>
//           </div>
//         </div>
//       </main>
//     );
//   }

//   const verdict =
//     activeInterview.overallScore >= 7.5
//       ? {
//           label: "Strong Pass",
//           badge: "bg-emerald-400/20 text-emerald-300 border-emerald-400/30",
//         }
//       : activeInterview.overallScore >= 5.5
//         ? {
//             label: "Lean Pass",
//             badge: "bg-teal-400/20 text-teal-300 border-teal-400/30",
//           }
//         : {
//             label: "Needs Practice",
//             badge: "bg-amber-400/20 text-amber-200 border-amber-400/30",
//           };

//   const skillPillars = [
//     {
//       label: "Technical Depth",
//       score:
//         activeInterview.metrics?.technicalDepth ?? activeInterview.overallScore,
//       bar: "bg-teal-600",
//     },
//     {
//       label: "Communication Clarity",
//       score: activeInterview.metrics?.clarity ?? activeInterview.overallScore,
//       bar: "bg-[#112422]",
//     },
//     {
//       label: "Voice & Delivery Confidence",
//       score:
//         activeInterview.metrics?.confidence ?? activeInterview.overallScore,
//       bar: "bg-lime-500",
//     },
//   ];

//   return (
//     <main className="max-w-5xl mx-auto px-6 pt-10 pb-24 space-y-7">
//       {/* 1. TOP SESSION SELECTOR & DUAL PDF EXPORT BAR */}
//       <section className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_12px_32px_rgba(17,36,34,0.05)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
//         <div className="flex flex-wrap items-center gap-3">
//           <label
//             htmlFor="session-select"
//             className="text-xs font-semibold text-[#4e6764]"
//           >
//             Session:
//           </label>
//           <select
//             id="session-select"
//             value={activeInterview._id}
//             onChange={(e) => setSelectedId(e.target.value)}
//             className="px-4 py-2 rounded-full bg-[#fafaf6] border border-[#112422]/15 text-xs font-semibold text-[#112422] focus:outline-none focus:border-teal-600 cursor-pointer"
//           >
//             {interviews.map((item, idx) => (
//               <option key={item._id} value={item._id}>
//                 #{interviews.length - idx} · {item.role} (
//                 {item.overallScore.toFixed(1)}/10) —{" "}
//                 {new Date(item.createdAt).toLocaleDateString("en-IN", {
//                   day: "numeric",
//                   month: "short",
//                 })}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Dual PDF Download Buttons */}
//         <div className="flex flex-wrap items-center gap-2.5">
//           <button
//             type="button"
//             onClick={handleDownloadScorecard}
//             className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-xs font-semibold shadow-[0_8px_20px_rgba(17,36,34,0.14)] transition cursor-pointer"
//           >
//             <FileDown className="w-3.5 h-3.5 text-teal-300" />
//             <span>
//               {downloadedTag === "scorecard"
//                 ? "Scorecard PDF Downloaded!"
//                 : "Download Scorecard PDF"}
//             </span>
//           </button>

//           <button
//             type="button"
//             onClick={handleDownloadQuestions}
//             className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-teal-50 to-lime-100 hover:brightness-95 text-teal-950 border border-teal-600/25 text-xs font-semibold transition cursor-pointer"
//           >
//             <BookOpen className="w-3.5 h-3.5 text-teal-700" />
//             <span>
//               {downloadedTag === "questions"
//                 ? "Questions PDF Downloaded!"
//                 : "Download Questions Asked PDF"}
//             </span>
//           </button>
//         </div>
//       </section>

//       {/* 2. HERO SCORECARD BANNER */}
//       <section className="p-7 sm:p-9 rounded-3xl bg-[#112422] text-[#fafaf6] shadow-[0_18px_45px_rgba(17,36,34,0.14)] flex flex-col md:flex-row md:items-center justify-between gap-6">
//         <div className="space-y-3">
//           <div className="flex flex-wrap items-center gap-2">
//             <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-teal-300">
//               {activeInterview.mode === "resume" ? (
//                 <FileText className="w-3.5 h-3.5" />
//               ) : (
//                 <SlidersHorizontal className="w-3.5 h-3.5" />
//               )}
//               <span>
//                 {activeInterview.mode === "resume"
//                   ? "Resume-Based"
//                   : "Title / Prompt-Based"}
//               </span>
//             </span>
//             <span
//               className={`px-3 py-1 rounded-full text-xs font-semibold border ${verdict.badge}`}
//             >
//               {verdict.label}
//             </span>
//           </div>

//           <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
//             {activeInterview.role}
//           </h1>

//           <div className="flex flex-wrap items-center gap-3 text-xs text-teal-100/75">
//             <span>{activeInterview.interviewType} Round</span>
//             <span>•</span>
//             <span>{activeInterview.level}</span>
//             <span>•</span>
//             <span className="inline-flex items-center gap-1">
//               <Clock className="w-3.5 h-3.5" />
//               {formatDuration(activeInterview.durationSeconds)}
//             </span>
//             <span>•</span>
//             <span>
//               {new Date(activeInterview.createdAt).toLocaleDateString("en-IN", {
//                 day: "numeric",
//                 month: "short",
//                 year: "numeric",
//               })}
//             </span>
//           </div>
//         </div>

//         {/* Overall Score Box */}
//         <div className="px-7 py-5 rounded-2xl bg-white/8 border border-white/12 text-center shrink-0">
//           <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
//             Overall Score
//           </span>
//           <div className="text-4xl font-bold mt-1 text-[#fafaf6]">
//             {activeInterview.overallScore.toFixed(1)}
//             <span className="text-base font-normal text-teal-100/60"> / 10</span>
//           </div>
//         </div>
//       </section>

//       {/* 3. SKILL METRICS + STRENGTHS & IMPROVEMENTS */}
//       <section className="grid lg:grid-cols-12 gap-6">
//         {/* Skill Pillars (5 cols) */}
//         <div className="lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-white/95 border border-[#112422]/10 space-y-5">
//           <div>
//             <h2 className="text-base font-semibold text-[#112422]">
//               Evaluation Breakdown
//             </h2>
//             <p className="text-xs text-[#4e6764]">
//               Core dimensions scored across {activeInterview.answers.length}{" "}
//               responses
//             </p>
//           </div>

//           <div className="space-y-4">
//             {skillPillars.map((item) => (
//               <div key={item.label} className="space-y-1.5">
//                 <div className="flex items-center justify-between text-xs">
//                   <span className="font-medium text-[#112422]">{item.label}</span>
//                   <span className="font-bold text-teal-800">
//                     {item.score.toFixed(1)} / 10
//                   </span>
//                 </div>
//                 <div className="h-2.5 w-full rounded-full bg-[#fafaf6] border border-[#112422]/8 overflow-hidden">
//                   <div
//                     className={`h-full rounded-full ${item.bar} transition-all duration-500`}
//                     style={{ width: `${Math.min(100, (item.score / 10) * 100)}%` }}
//                   />
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Strengths & Improvements (7 cols) */}
//         <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
//           <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-50/80 to-white border border-teal-600/20 space-y-3">
//             <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-teal-800 border border-teal-600/20">
//               <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
//               <span>Key Strengths</span>
//             </div>
//             <ul className="space-y-2.5 text-xs text-[#112422] leading-relaxed">
//               {(activeInterview.strengths || []).map((point, i) => (
//                 <li key={i} className="flex items-start gap-2">
//                   <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
//                   <span>{point}</span>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div className="p-6 rounded-3xl bg-gradient-to-br from-lime-50/80 to-white border border-lime-500/25 space-y-3">
//             <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-teal-900 border border-lime-500/30">
//               <TrendingUp className="w-3.5 h-3.5 text-teal-700" />
//               <span>Growth Areas</span>
//             </div>
//             <ul className="space-y-2.5 text-xs text-[#112422] leading-relaxed">
//               {(activeInterview.improvements || []).map((point, i) => (
//                 <li key={i} className="flex items-start gap-2">
//                   <span className="w-1.5 h-1.5 rounded-full bg-[#112422] mt-1.5 shrink-0" />
//                   <span>{point}</span>
//                 </li>
//               ))}
//             </ul>
//           </div>
//         </div>
//       </section>

//       {/* 4. QUESTION-BY-QUESTION TRANSCRIPT & FEEDBACK */}
//       <section className="p-6 sm:p-8 rounded-3xl bg-white/95 border border-[#112422]/10 space-y-5">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h2 className="text-lg font-semibold text-[#112422]">
//               Question-by-Question Review
//             </h2>
//             <p className="text-xs text-[#4e6764]">
//               Recorded responses and targeted AI feedback for each prompt
//             </p>
//           </div>
//           <Link
//             to="/setup"
//             className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#112422]/6 hover:bg-[#112422]/12 text-[#112422] text-xs font-semibold transition"
//           >
//             <Sparkles className="w-3.5 h-3.5 text-teal-700" />
//             <span>Practice Another Round</span>
//           </Link>
//         </div>

//         <div className="space-y-4">
//           {activeInterview.answers.map((item, idx) => (
//             <div
//               key={item._id || idx}
//               className="p-5 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 space-y-3"
//             >
//               <div className="flex items-start justify-between gap-4">
//                 <h3 className="text-sm font-semibold text-[#112422] leading-snug">
//                   <span className="text-teal-700 mr-1.5">Q{idx + 1}.</span>
//                   {item.question}
//                 </h3>
//                 <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#112422] border border-[#112422]/12 shrink-0">
//                   {(item.score ?? activeInterview.overallScore).toFixed(1)} / 10
//                 </span>
//               </div>

//               <div className="p-3.5 rounded-xl bg-white border border-[#112422]/8 text-xs text-[#2c4744] leading-relaxed">
//                 <span className="font-semibold text-[#112422] block mb-1">
//                   Your Response ({item.wordCount || 0} words):
//                 </span>
//                 {item.answer}
//               </div>

//               {item.feedback && (
//                 <p className="text-xs text-teal-900 bg-teal-50/80 border border-teal-600/15 px-3.5 py-2.5 rounded-xl">
//                   <strong className="font-semibold">AI Feedback:</strong>{" "}
//                   {item.feedback}
//                 </p>
//               )}
//             </div>
//           ))}
//         </div>
//       </section>
//     </main>
//   );
// }




import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileDown,
  FileText,
  Loader2,
  Minus,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  apiRequest,
  getStoredUser,
  updateStoredCredits,
} from "../utils/api";
import {
  downloadQuestionsAskedPDF,
  downloadScorecardPDF,
  type InterviewRecord,
} from "../utils/pdfGenerator";

interface HistoryResponse {
  interviews: InterviewRecord[];
  credits: number;
}

interface ReportLocationState {
  interview?: InterviewRecord;
  interviewId?: string;
}

type ModeFilter = "all" | "resume" | "title";

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export default function Report() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user] = useState(() => getStoredUser());
  const userEmail = user?.email || "";
  const navState = location.state as ReportLocationState | null;

  const [interviews, setInterviews] = useState<InterviewRecord[]>(() =>
    navState?.interview ? [navState.interview] : []
  );
  const [selectedId, setSelectedId] = useState<string>(
    () => navState?.interview?._id || navState?.interviewId || ""
  );
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [onlyNeedsWork, setOnlyNeedsWork] = useState(false);
  const [loading, setLoading] = useState(() => !navState?.interview);
  const [downloadedTag, setDownloadedTag] = useState<
    "scorecard" | "questions" | null
  >(null);

  useEffect(() => {
    if (!userEmail) {
      navigate("/auth", { replace: true });
      return;
    }

    let active = true;
    apiRequest<HistoryResponse>("/interviews/history")
      .then((data) => {
        if (!active) return;
        const list = data.interviews || [];
        setInterviews(list);

        if (typeof data.credits === "number") {
          updateStoredCredits(data.credits);
        }

        if (list.length > 0) {
          setSelectedId((prev) => {
            if (prev && list.some((item) => item._id === prev)) return prev;
            return list[0]._id;
          });
        }
      })
      .catch(() => {
        if (!getStoredUser()) {
          navigate("/auth", { replace: true });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userEmail, navigate]);

  if (!user) return null;

  const filteredInterviews =
    modeFilter === "all"
      ? interviews
      : interviews.filter((item) => item.mode === modeFilter);

  const activeInterview =
    filteredInterviews.find((item) => item._id === selectedId) ||
    filteredInterviews[0] ||
    interviews[0] ||
    null;

  const handleSelectSession = (id: string, resetFilter = false) => {
    if (resetFilter) setModeFilter("all");
    setSelectedId(id);
    setOnlyNeedsWork(false);
  };

  const handleDownloadScorecard = () => {
    if (!activeInterview) return;
    downloadScorecardPDF(activeInterview, user.name);
    setDownloadedTag("scorecard");
    window.setTimeout(() => setDownloadedTag(null), 2500);
  };

  const handleDownloadQuestions = () => {
    if (!activeInterview) return;
    downloadQuestionsAskedPDF(activeInterview, user.name);
    setDownloadedTag("questions");
    window.setTimeout(() => setDownloadedTag(null), 2500);
  };

  if (loading && !activeInterview) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-24 flex flex-col items-center justify-center text-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-teal-700" />
        <p className="text-sm font-medium text-[#112422]">
          Loading your evaluation reports...
        </p>
      </main>
    );
  }

  if (!activeInterview) {
    return (
      <main className="max-w-2xl mx-auto px-6 pt-16 pb-24">
        <div className="p-9 rounded-3xl bg-white/95 border border-[#112422]/10 text-center space-y-4 shadow-[0_14px_40px_rgba(17,36,34,0.05)]">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-600/20 text-teal-700 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold text-[#112422]">
            No Scorecard Reports Yet
          </h1>
          <p className="text-xs sm:text-sm text-[#4e6764] max-w-md mx-auto leading-relaxed">
            Complete a mock interview round to unlock your AI scorecard,
            question-by-question feedback, and dual PDF downloads.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#fafaf6] hover:bg-[#112422]/6 border border-[#112422]/12 text-xs font-semibold text-[#112422] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Profile</span>
            </Link>
            <Link
              to="/setup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-xs font-semibold transition"
            >
              <span>Start Your First Mock Round</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const overallScore = activeInterview.overallScore ?? 0;
  const hasMultipleSessions = interviews.length > 1;

  const verdict =
    overallScore >= 7.5
      ? {
          label: "Strong Pass",
          badge: "bg-emerald-400/20 text-emerald-300 border-emerald-400/35",
          accentColor: "#34d399",
        }
      : overallScore >= 5.5
        ? {
            label: "Lean Pass",
            badge: "bg-teal-400/20 text-teal-200 border-teal-400/35",
            accentColor: "#2dd4bf",
          }
        : {
            label: "Needs Practice",
            badge: "bg-amber-400/20 text-amber-200 border-amber-400/35",
            accentColor: "#fbbf24",
          };

  // Cross-session rolling averages & trajectory curve (oldest -> newest)
  const chronological = [...interviews].reverse().slice(-8);
  const avgOverall =
    interviews.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) /
    interviews.length;
  const deltaFromAvg = overallScore - avgOverall;

  const avgDepth = hasMultipleSessions
    ? interviews.reduce(
        (sum, s) => sum + (s.metrics?.technicalDepth ?? s.overallScore ?? 0),
        0
      ) / interviews.length
    : 0;
  const avgClarity = hasMultipleSessions
    ? interviews.reduce(
        (sum, s) => sum + (s.metrics?.clarity ?? s.overallScore ?? 0),
        0
      ) / interviews.length
    : 0;
  const avgConfidence = hasMultipleSessions
    ? interviews.reduce(
        (sum, s) => sum + (s.metrics?.confidence ?? s.overallScore ?? 0),
        0
      ) / interviews.length
    : 0;

  const sparkWidth = 300;
  const sparkHeight = 64;
  const padX = 16;
  const padY = 12;

  const sparkPoints = chronological.map((session, idx) => {
    const x =
      chronological.length === 1
        ? sparkWidth / 2
        : padX + (idx / (chronological.length - 1)) * (sparkWidth - padX * 2);
    const clamped = Math.min(10, Math.max(0, session.overallScore ?? 0));
    const y = sparkHeight - padY - (clamped / 10) * (sparkHeight - padY * 2);
    return { x, y, session };
  });

  const skillPillars = [
    {
      label: "Technical Depth",
      score: activeInterview.metrics?.technicalDepth ?? overallScore,
      benchmark: avgDepth,
      bar: "bg-gradient-to-r from-teal-600 to-teal-400",
    },
    {
      label: "Communication Clarity",
      score: activeInterview.metrics?.clarity ?? overallScore,
      benchmark: avgClarity,
      bar: "bg-gradient-to-r from-[#112422] to-teal-700",
    },
    {
      label: "Voice & Delivery Confidence",
      score: activeInterview.metrics?.confidence ?? overallScore,
      benchmark: avgConfidence,
      bar: "bg-gradient-to-r from-teal-500 to-lime-400",
    },
  ];

  const indexedAnswers = activeInterview.answers.map((item, idx) => ({
    item,
    number: idx + 1,
  }));
  const weakCount = indexedAnswers.filter(
    ({ item }) => (item.score ?? overallScore) < 7.5
  ).length;
  const visibleAnswers = onlyNeedsWork
    ? indexedAnswers.filter(({ item }) => (item.score ?? overallScore) < 7.5)
    : indexedAnswers;

  const modeFilters: { id: ModeFilter; label: string }[] = [
    { id: "all", label: `All (${interviews.length})` },
    {
      id: "resume",
      label: `Resume (${interviews.filter((s) => s.mode === "resume").length})`,
    },
    {
      id: "title",
      label: `Title (${interviews.filter((s) => s.mode === "title").length})`,
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-6 pt-10 pb-24 space-y-7">
      {/* 1. MULTI-SESSION TRAJECTORY & SESSION CARDS (Shown at 2+ rounds) */}
      {hasMultipleSessions && (
        <section className="space-y-4">
          <div className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_12px_32px_rgba(17,36,34,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-600/20">
                <Sparkles className="w-3 h-3" />
                <span>{interviews.length}-Round Performance Trajectory</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <p className="text-2xl font-bold text-[#112422]">
                  {avgOverall.toFixed(1)}
                  <span className="text-xs font-normal text-[#4e6764]">
                    {" "}
                    / 10 rolling avg
                  </span>
                </p>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    deltaFromAvg > 0.05
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : deltaFromAvg < -0.05
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : "bg-[#fafaf6] text-[#4e6764] border border-[#112422]/10"
                  }`}
                >
                  {deltaFromAvg > 0.05 ? (
                    <TrendingUp className="w-3 h-3 text-emerald-600" />
                  ) : deltaFromAvg < -0.05 ? (
                    <TrendingDown className="w-3 h-3 text-amber-600" />
                  ) : (
                    <Minus className="w-3 h-3" />
                  )}
                  <span>
                    {deltaFromAvg >= 0 ? "+" : ""}
                    {deltaFromAvg.toFixed(1)} this round
                  </span>
                </span>
              </div>

              <p className="text-xs text-[#4e6764]">
                Click any round on the curve or session card below to inspect
                its full scorecard.
              </p>
            </div>

            {/* Chronological SVG Sparkline */}
            <div className="p-3 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 self-start md:self-center">
              <svg
                viewBox={`0 0 ${sparkWidth} ${sparkHeight}`}
                className="w-64 sm:w-72 h-16 overflow-visible"
                role="img"
                aria-label="Score progression across mock interview rounds"
              >
                <line
                  x1={padX}
                  y1={sparkHeight - padY - 0.75 * (sparkHeight - padY * 2)}
                  x2={sparkWidth - padX}
                  y2={sparkHeight - padY - 0.75 * (sparkHeight - padY * 2)}
                  stroke="#0f766e"
                  strokeOpacity="0.2"
                  strokeDasharray="3 3"
                />

                {sparkPoints.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparkPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                  />
                )}

                {sparkPoints.map(({ x, y, session }, index) => {
                  const isSelected = session._id === activeInterview._id;
                  return (
                    <g
                      key={session._id}
                      onClick={() => handleSelectSession(session._id, true)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 6 : 4}
                        fill={isSelected ? "#112422" : "#00a896"}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={sparkHeight - 1}
                        textAnchor="middle"
                        fontSize="8.5"
                        fill={isSelected ? "#112422" : "#4e6764"}
                        fontWeight={isSelected ? "700" : "500"}
                      >
                        R{index + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Mode Filter Pills + Clickable Session Cards */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold text-[#4e6764]">
                Switch Evaluated Round:
              </span>
              <div className="inline-flex p-0.5 rounded-full bg-white border border-[#112422]/10">
                {modeFilters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setModeFilter(f.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                      modeFilter === f.id
                        ? "bg-[#112422] text-[#fafaf6]"
                        : "text-[#4e6764] hover:text-[#112422]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredInterviews.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white/90 border border-[#112422]/10 text-xs text-[#4e6764]">
                No sessions match this mode filter yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {filteredInterviews.map((session, idx) => {
                  const isSelected = session._id === activeInterview._id;
                  const score = session.overallScore ?? 0;

                  return (
                    <button
                      key={session._id}
                      type="button"
                      onClick={() => handleSelectSession(session._id)}
                      className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? "bg-[#112422] text-[#fafaf6] border-[#112422] shadow-[0_10px_24px_rgba(17,36,34,0.14)]"
                          : "bg-white/95 text-[#112422] border-[#112422]/10 hover:border-teal-600/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            isSelected
                              ? "bg-white/12 text-teal-300"
                              : "bg-teal-50 text-teal-800 border border-teal-600/15"
                          }`}
                        >
                          {session.mode === "resume" ? (
                            <FileText className="w-2.5 h-2.5" />
                          ) : (
                            <SlidersHorizontal className="w-2.5 h-2.5" />
                          )}
                          <span>
                            {session.mode === "resume" ? "Resume" : "Title"} ·{" "}
                            {session.interviewType}
                          </span>
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            isSelected
                              ? "bg-teal-400 text-[#112422]"
                              : "bg-[#fafaf6] text-[#112422] border border-[#112422]/10"
                          }`}
                        >
                          {score.toFixed(1)}
                        </span>
                      </div>

                      <p
                        className={`text-xs font-semibold truncate ${
                          isSelected ? "text-white" : "text-[#112422]"
                        }`}
                      >
                        {session.role}
                      </p>

                      <div
                        className={`mt-2 flex items-center justify-between text-[10px] ${
                          isSelected ? "text-teal-100/75" : "text-[#4e6764]"
                        }`}
                      >
                        <span>
                          {new Date(session.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                            }
                          )}
                        </span>
                        <span>
                          {session.answers.length} Qs · #
                          {filteredInterviews.length - idx}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. HERO SCORECARD BANNER WITH COMPACT SCORE BADGE */}
      <section className="relative overflow-hidden p-7 sm:p-9 rounded-3xl bg-[#112422] text-[#fafaf6] shadow-[0_20px_50px_rgba(17,36,34,0.16)] space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal-400/15 blur-3xl"
        />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-teal-300 border border-white/10">
                {activeInterview.mode === "resume" ? (
                  <FileText className="w-3.5 h-3.5" />
                ) : (
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                )}
                <span>
                  {activeInterview.mode === "resume"
                    ? "Resume-Based"
                    : "Title / Prompt-Based"}
                </span>
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${verdict.badge}`}
              >
                {verdict.label}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              {activeInterview.role}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-teal-100/75">
              <span>{activeInterview.interviewType} Round</span>
              <span>•</span>
              <span>{activeInterview.level}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-teal-300" />
                {formatDuration(activeInterview.durationSeconds)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-teal-300" />
                {new Date(activeInterview.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          {/* Sleek Compact Score Badge */}
          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/8 border border-teal-400/30 self-start md:self-center shrink-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${verdict.accentColor}22`,
                color: verdict.accentColor,
              }}
            >
              <Award className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="block text-[9px] font-semibold uppercase tracking-wider text-teal-200/75">
                Score
              </span>
              <span className="text-xl font-bold text-white">
                {overallScore.toFixed(1)}
                <span className="text-xs font-normal text-teal-200/70">
                  {" "}
                  / 10
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Dual PDF Download Buttons */}
        <div className="relative pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadScorecard}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-400 hover:bg-teal-300 text-[#112422] text-xs font-bold shadow-[0_8px_20px_rgba(45,212,191,0.22)] transition cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>
              {downloadedTag === "scorecard"
                ? "Scorecard PDF Downloaded!"
                : "Download Scorecard PDF"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadQuestions}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/16 text-[#fafaf6] border border-white/15 text-xs font-semibold transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-lime-300" />
            <span>
              {downloadedTag === "questions"
                ? "Questions PDF Downloaded!"
                : "Download Questions Asked PDF"}
            </span>
          </button>
        </div>
      </section>

      {/* 3. SKILL METRICS + STRENGTHS & IMPROVEMENTS */}
      <section className="grid lg:grid-cols-12 gap-6">
        {/* Skill Pillars (5 cols) */}
        <div className="lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_12px_32px_rgba(17,36,34,0.04)] space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#112422]">
              Evaluation Breakdown
            </h2>
            <p className="text-xs text-[#4e6764]">
              Core dimensions scored across {activeInterview.answers.length}{" "}
              responses
            </p>
          </div>

          <div className="space-y-4">
            {skillPillars.map((item) => {
              const clamped = Math.min(10, Math.max(0, item.score || 0));
              const diff = clamped - item.benchmark;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#112422]">
                      {item.label}
                    </span>
                    <span className="font-bold text-teal-800">
                      {clamped.toFixed(1)} / 10
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#fafaf6] border border-[#112422]/8 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.bar} transition-all duration-500`}
                      style={{ width: `${(clamped / 10) * 100}%` }}
                    />
                  </div>
                  {hasMultipleSessions && Math.abs(diff) >= 0.1 && (
                    <p
                      className={`text-[10px] font-semibold ${
                        diff > 0 ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {diff > 0 ? "+" : ""}
                      {diff.toFixed(1)} vs your {item.benchmark.toFixed(1)} avg
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Strengths & Improvements (7 cols) */}
        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-50/85 to-white border border-teal-600/20 shadow-[0_12px_32px_rgba(17,36,34,0.03)] space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-teal-800 border border-teal-600/20">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
              <span>Key Strengths</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#112422] leading-relaxed">
              {(activeInterview.strengths || []).map((point, i) => (
                <li
                  key={i}
                  className="p-3 rounded-2xl bg-white/80 border border-teal-600/10 flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-3xl bg-gradient-to-br from-lime-50/85 to-white border border-lime-500/25 shadow-[0_12px_32px_rgba(17,36,34,0.03)] space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-teal-900 border border-lime-500/30">
              <TrendingUp className="w-3.5 h-3.5 text-teal-700" />
              <span>Growth Areas</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#112422] leading-relaxed">
              {(activeInterview.improvements || []).map((point, i) => (
                <li
                  key={i}
                  className="p-3 rounded-2xl bg-white/80 border border-lime-600/15 flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#112422] mt-1.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. QUESTION-BY-QUESTION TRANSCRIPT, DELIVERY METRICS & FEEDBACK */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_14px_38px_rgba(17,36,34,0.05)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#112422]">
              Question-by-Question Review
            </h2>
            <p className="text-xs text-[#4e6764]">
              Recorded responses, voice pacing telemetry, and targeted AI
              feedback
            </p>
          </div>

          {weakCount > 0 && (
            <div className="inline-flex p-1 rounded-full bg-[#fafaf6] border border-[#112422]/10 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setOnlyNeedsWork(false)}
                className={`px-3 py-1 rounded-full transition cursor-pointer ${
                  !onlyNeedsWork
                    ? "bg-[#112422] text-[#fafaf6]"
                    : "text-[#4e6764] hover:text-[#112422]"
                }`}
              >
                All ({indexedAnswers.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyNeedsWork(true)}
                className={`px-3 py-1 rounded-full transition cursor-pointer ${
                  onlyNeedsWork
                    ? "bg-amber-600 text-white"
                    : "text-[#4e6764] hover:text-[#112422]"
                }`}
              >
                Needs Polish ({weakCount})
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {visibleAnswers.map(({ item, number }) => (
            <div
              key={item._id || number}
              className="p-5 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-sm font-semibold text-[#112422] leading-snug">
                  <span className="text-teal-700 mr-1.5">Q{number}.</span>
                  {item.question}
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#112422] border border-[#112422]/12 shrink-0">
                  {(item.score ?? overallScore).toFixed(1)} / 10
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#112422]/10 font-medium text-[#4e6764]">
                  {item.wordCount || 0} words
                </span>

                {item.delivery && item.delivery.wordCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-600/20 font-medium text-teal-900">
                    <Activity className="w-3 h-3 text-teal-700" />
                    <span>
                      {item.delivery.wpm} WPM · {item.delivery.pacing}
                      {item.delivery.fillerCount > 0
                        ? ` · ${item.delivery.fillerCount} fillers`
                        : ""}
                      {" · "}Delivery {item.delivery.deliveryScore}/10
                    </span>
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-[#112422]/8 text-xs text-[#2c4744] leading-relaxed">
                <span className="font-semibold text-[#112422] block mb-1">
                  Your Response:
                </span>
                {item.answer}
              </div>

              {item.feedback && (
                <p className="text-xs text-teal-900 bg-teal-50/80 border border-teal-600/15 px-3.5 py-2.5 rounded-xl">
                  <strong className="font-semibold">AI Feedback:</strong>{" "}
                  {item.feedback}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. BOTTOM ACTION BAR */}
      <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#112422]/10">
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-[#112422]/5 border border-[#112422]/12 text-xs font-semibold text-[#112422] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-teal-700" />
          <span>Back to Profile &amp; History</span>
        </Link>

        <Link
          to="/setup"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-xs font-semibold shadow-[0_10px_25px_rgba(17,36,34,0.14)] transition"
        >
          <span>Start New Round</span>
          <ArrowRight className="w-3.5 h-3.5 text-teal-300" />
        </Link>
      </div>
    </main>
  );
}