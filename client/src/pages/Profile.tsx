
// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   Coins,
//   FileText,
//   SlidersHorizontal,
//   BarChart3,
//   Award,
//   Clock,
//   ArrowRight,
//   CheckCircle2,
//   Loader2,
//   Eye,
//   EyeOff,
//   Hash,
// } from "lucide-react";
// import {
//   apiRequest,
//   getStoredUser,
//   updateStoredCredits,
//   type StoredUser,
// } from "../utils/api";

// interface InterviewSummary {
//   _id: string;
//   mode: "resume" | "title";
//   role: string;
//   level: string;
//   interviewType: string;
//   overallScore: number;
//   durationSeconds: number;
//   createdAt: string;
// }

// interface HistoryResponse {
//   interviews: InterviewSummary[];
//   credits: number;
// }

// function maskEmail(email: string): string {
//   const [local, domain] = email.split("@");
//   if (!domain) return "••••••";
//   if (local.length <= 2) return `${local[0] || "•"}••@${domain}`;
//   const hidden = "•".repeat(Math.min(5, local.length - 2));
//   return `${local.slice(0, 2)}${hidden}@${domain}`;
// }


// const STUDIO_SUFFIXES = [
//   "dev",
//   "exe",
//   "code",
//   "sh",
//   "vibe",
//   "core",
//   "sys",
//   "flow",
//   "ai",
//   "lab",
//   "io",
//   "x",
// ];

// function generateUserCode(user: StoredUser): string {
//   const firstName =
//     user.name
//       .trim()
//       .split(/\s+/)[0]
//       ?.replace(/[^a-zA-Z0-9]/g, "")
//       .toLowerCase()
//       .slice(0, 10) || "coder";

//   const seed = `${user.id}:${user.email}`;
//   let hash = 0;
//   for (let i = 0; i < seed.length; i++) {
//     hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
//   }

//   const suffix = STUDIO_SUFFIXES[hash % STUDIO_SUFFIXES.length];
//   const codeNum = String((hash % 90) + 10); // 2-digit code (10–99)

//   return `${firstName}.${suffix}-${codeNum}`;
// }
// export default function Profile() {
//   const navigate = useNavigate();
//   const [user, setUser] = useState<StoredUser | null>(() => getStoredUser());
//   const [interviews, setInterviews] = useState<InterviewSummary[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [showEmail, setShowEmail] = useState(false);

//   useEffect(() => {
//     const current = getStoredUser();
//     if (!current) {
//       navigate("/auth");
//       return;
//     }
//     setUser(current);

//     let active = true;
//     apiRequest<HistoryResponse>("/interviews/history")
//       .then((data) => {
//         if (!active) return;
//         setInterviews(data.interviews || []);
//         if (typeof data.credits === "number") {
//           updateStoredCredits(data.credits);
//           setUser((prev) => (prev ? { ...prev, credits: data.credits } : prev));
//         }
//       })
//       .catch(() => {
//         // Keep local user data if history hasn't been populated yet
//       })
//       .finally(() => {
//         if (active) setLoading(false);
//       });

//     return () => {
//       active = false;
//     };
//   }, [navigate]);

//   if (!user) return null;

//   const initials =
//     user.name
//       .trim()
//       .split(/\s+/)
//       .map((part) => part[0])
//       .join("")
//       .slice(0, 2)
//       .toUpperCase() || "U";

//   const userCode = generateUserCode(user);

//   const totalSessions = interviews.length;
//   const avgScore =
//     totalSessions > 0
//       ? (
//           interviews.reduce((sum, item) => sum + (item.overallScore || 0), 0) /
//           totalSessions
//         ).toFixed(1)
//       : "—";
//   const bestScore =
//     totalSessions > 0
//       ? Math.max(...interviews.map((item) => item.overallScore || 0)).toFixed(1)
//       : "—";

//   return (
//     <main className="max-w-5xl mx-auto px-6 pt-12 pb-24 space-y-8">
//       {/* 1. PROFILE HEADER CARD */}
//       <section className="p-7 sm:p-8 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_14px_40px_rgba(17,36,34,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
//         <div className="flex items-center gap-4">
//           <div className="w-16 h-16 rounded-2xl bg-[#112422] text-teal-300 text-xl font-bold flex items-center justify-center shrink-0">
//             {initials}
//           </div>
//           <div className="space-y-1.5">
//             <div className="flex flex-wrap items-center gap-2">
//               <h1 className="text-2xl font-semibold tracking-tight text-[#112422]">
//                 {user.name}
//               </h1>
//               <span
//                 title="Candidate Studio Code"
//                 className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#112422] text-teal-300"
//               >
//                 <Hash className="w-3 h-3" />
//                 {userCode}
//               </span>
//               <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
//                 <CheckCircle2 className="w-3 h-3" />
//                 Active Studio Member
//               </span>
//             </div>

//             {/* Masked Email with Toggle */}
//             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fafaf6] border border-[#112422]/10">
//               <span className="text-xs font-mono text-[#4e6764]">
//                 {showEmail ? user.email : maskEmail(user.email)}
//               </span>
//               <button
//                 type="button"
//                 onClick={() => setShowEmail((prev) => !prev)}
//                 title={showEmail ? "Hide email" : "Show email"}
//                 aria-label={showEmail ? "Hide email" : "Show email"}
//                 className="text-[#4e6764] hover:text-[#112422] transition cursor-pointer"
//               >
//                 {showEmail ? (
//                   <EyeOff className="w-3.5 h-3.5" />
//                 ) : (
//                   <Eye className="w-3.5 h-3.5" />
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>

//         <Link
//           to="/setup"
//           className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-xs font-semibold transition self-start sm:self-center"
//         >
//           <span>New Interview</span>
//           <ArrowRight className="w-3.5 h-3.5" />
//         </Link>
//       </section>

//       {/* 2. KPI STATS GRID */}
//       <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//         <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-50/90 to-lime-50/80 border border-teal-600/20">
//           <div className="flex items-center justify-between text-teal-800 mb-3">
//             <span className="text-xs font-semibold">Available Credits</span>
//             <Coins className="w-4 h-4 text-teal-700" />
//           </div>
//           <p className="text-2xl font-bold text-[#112422]">{user.credits}</p>
//           <p className="text-[11px] text-[#4e6764] mt-1">
//             1 credit per completed round
//           </p>
//         </div>

//         <div className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10">
//           <div className="flex items-center justify-between text-[#4e6764] mb-3">
//             <span className="text-xs font-semibold">Completed Rounds</span>
//             <BarChart3 className="w-4 h-4 text-teal-700" />
//           </div>
//           <p className="text-2xl font-bold text-[#112422]">{totalSessions}</p>
//           <p className="text-[11px] text-[#4e6764] mt-1">
//             Saved in MongoDB history
//           </p>
//         </div>

//         <div className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10">
//           <div className="flex items-center justify-between text-[#4e6764] mb-3">
//             <span className="text-xs font-semibold">Average Score</span>
//             <Clock className="w-4 h-4 text-teal-700" />
//           </div>
//           <p className="text-2xl font-bold text-[#112422]">
//             {avgScore}
//             {avgScore !== "—" && (
//               <span className="text-xs font-normal text-[#4e6764]"> / 10</span>
//             )}
//           </p>
//           <p className="text-[11px] text-[#4e6764] mt-1">
//             Across all evaluated sessions
//           </p>
//         </div>

//         <div className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10">
//           <div className="flex items-center justify-between text-[#4e6764] mb-3">
//             <span className="text-xs font-semibold">Personal Best</span>
//             <Award className="w-4 h-4 text-teal-700" />
//           </div>
//           <p className="text-2xl font-bold text-[#112422]">
//             {bestScore}
//             {bestScore !== "—" && (
//               <span className="text-xs font-normal text-[#4e6764]"> / 10</span>
//             )}
//           </p>
//           <p className="text-[11px] text-[#4e6764] mt-1">Highest round score</p>
//         </div>
//       </section>

//       {/* 3. QUICK LAUNCH MODES */}
//       <section className="grid sm:grid-cols-2 gap-4">
//         <Link
//           to="/setup"
//           state={{ mode: "resume" }}
//           className="p-6 rounded-2xl bg-white/90 border border-[#112422]/10 hover:border-teal-600/35 transition flex items-start justify-between gap-4"
//         >
//           <div>
//             <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-600/15 mb-2.5">
//               <FileText className="w-3 h-3" />
//               Resume-Based
//             </span>
//             <h2 className="text-base font-semibold text-[#112422]">
//               Practice from Your PDF Resume
//             </h2>
//             <p className="text-xs text-[#4e6764] mt-1">
//               Upload your resume to get tailored technical &amp; project
//               questions.
//             </p>
//           </div>
//           <ArrowRight className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
//         </Link>

//         <Link
//           to="/setup"
//           state={{ mode: "title" }}
//           className="p-6 rounded-2xl bg-white/90 border border-[#112422]/10 hover:border-teal-600/35 transition flex items-start justify-between gap-4"
//         >
//           <div>
//             <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-lime-100/80 text-teal-900 border border-lime-500/25 mb-2.5">
//               <SlidersHorizontal className="w-3 h-3" />
//               Title / Prompt-Based
//             </span>
//             <h2 className="text-base font-semibold text-[#112422]">
//               Practice by Job Role or Custom Prompts
//             </h2>
//             <p className="text-xs text-[#4e6764] mt-1">
//               Pick SDE-1, Frontend, Backend, or add your own custom questions.
//             </p>
//           </div>
//           <ArrowRight className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
//         </Link>
//       </section>

//       {/* 4. RECENT INTERVIEW HISTORY */}
//       <section className="p-6 sm:p-7 rounded-3xl bg-white/95 border border-[#112422]/10">
//         <div className="flex items-center justify-between mb-5">
//           <div>
//             <h2 className="text-lg font-semibold text-[#112422]">
//               Recent Mock Interviews
//             </h2>
//             <p className="text-xs text-[#4e6764]">
//               Your completed rounds and evaluation scores
//             </p>
//           </div>
//           <Link
//             to="/report"
//             className="text-xs font-semibold text-teal-700 hover:text-teal-900"
//           >
//             Open Reports →
//           </Link>
//         </div>

//         {loading ? (
//           <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#4e6764]">
//             <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
//             <span>Loading your session history...</span>
//           </div>
//         ) : interviews.length === 0 ? (
//           <div className="p-8 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 text-center">
//             <p className="text-sm font-medium text-[#112422]">
//               No completed interviews yet
//             </p>
//             <p className="text-xs text-[#4e6764] mt-1 mb-4">
//               Start your first mock round using one of your {user.credits} free
//               credits.
//             </p>
//             <Link
//               to="/setup"
//               className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#112422] text-[#fafaf6] text-xs font-semibold hover:bg-teal-900 transition"
//             >
//               Start First Session
//               <ArrowRight className="w-3.5 h-3.5" />
//             </Link>
//           </div>
//         ) : (
//           <div className="space-y-3">
//             {interviews.map((item) => (
//               <div
//                 key={item._id}
//                 className="p-4 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
//               >
//                 <div>
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="text-sm font-semibold text-[#112422]">
//                       {item.role}
//                     </span>
//                     <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-white border border-[#112422]/10 text-teal-800">
//                       {item.mode === "resume" ? "Resume Mode" : "Title Mode"}
//                     </span>
//                     <span className="text-[11px] text-[#4e6764]">
//                       • {item.interviewType}
//                     </span>
//                   </div>
//                   <p className="text-[11px] text-[#4e6764] mt-1">
//                     {new Date(item.createdAt).toLocaleDateString("en-IN", {
//                       day: "numeric",
//                       month: "short",
//                       year: "numeric",
//                     })}
//                   </p>
//                 </div>

//                 <div className="flex items-center gap-3">
//                   <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-900 border border-teal-600/20">
//                     {item.overallScore.toFixed(1)} / 10
//                   </span>
//                   <Link
//                     to="/report"
//                     state={{ interviewId: item._id }}
//                     className="text-xs font-semibold text-[#112422] hover:text-teal-700"
//                   >
//                     View Report →
//                   </Link>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }



import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Coins,
  FileText,
  SlidersHorizontal,
  BarChart3,
  Award,
  Clock,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  Hash,
} from "lucide-react";
import {
  apiRequest,
  getStoredUser,
  updateStoredCredits,
  type StoredUser,
} from "../utils/api";

interface InterviewSummary {
  _id: string;
  mode: "resume" | "title";
  role: string;
  level: string;
  interviewType: string;
  overallScore: number;
  durationSeconds: number;
  createdAt: string;
}

interface HistoryResponse {
  interviews: InterviewSummary[];
  credits: number;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "••••••";
  if (local.length <= 2) return `${local[0] || "•"}••@${domain}`;
  const hidden = "•".repeat(Math.min(5, local.length - 2));
  return `${local.slice(0, 2)}${hidden}@${domain}`;
}

const STUDIO_SUFFIXES = [
  "dev",
  "exe",
  "code",
  "sh",
  "vibe",
  "core",
  "sys",
  "flow",
  "ai",
  "lab",
  "io",
  "x",
];

function generateUserCode(user: StoredUser): string {
  const firstName =
    user.name
      .trim()
      .split(/\s+/)[0]
      ?.replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase()
      .slice(0, 10) || "coder";

  const seed = `${user.id}:${user.email}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  const suffix = STUDIO_SUFFIXES[hash % STUDIO_SUFFIXES.length];
  const codeNum = String((hash % 90) + 10); // 2-digit code (10–99)

  return `${firstName}.${suffix}-${codeNum}`;
}

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<StoredUser | null>(() => getStoredUser());
  const [interviews, setInterviews] = useState<InterviewSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEmail, setShowEmail] = useState(false);

  const userEmail = user?.email || "";

  useEffect(() => {
    if (!userEmail) {
      navigate("/auth", { replace: true });
      return;
    }

    let active = true;
    apiRequest<HistoryResponse>("/interviews/history")
      .then((data) => {
        if (!active) return;
        setInterviews(data.interviews || []);
        if (typeof data.credits === "number") {
          updateStoredCredits(data.credits);
          setUser((prev) => (prev ? { ...prev, credits: data.credits } : prev));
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

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const userCode = generateUserCode(user);

  const totalSessions = interviews.length;
  const avgScore =
    totalSessions > 0
      ? (
          interviews.reduce((sum, item) => sum + (item.overallScore || 0), 0) /
          totalSessions
        ).toFixed(1)
      : "—";
  const bestScore =
    totalSessions > 0
      ? Math.max(...interviews.map((item) => item.overallScore || 0)).toFixed(1)
      : "—";

  return (
    <main className="max-w-5xl mx-auto px-6 pt-12 pb-24 space-y-8">
      {/* 1. PROFILE HEADER CARD */}
      <section className="p-7 sm:p-8 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_14px_40px_rgba(17,36,34,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#112422] text-teal-300 text-xl font-bold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-[#112422]">
                {user.name}
              </h1>
              <span
                title="Candidate Studio Code"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#112422] text-teal-300"
              >
                <Hash className="w-3 h-3" />
                {userCode}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" />
                Active Studio Member
              </span>
            </div>

            {/* Masked Email with Toggle */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fafaf6] border border-[#112422]/10">
              <span className="text-xs font-mono text-[#4e6764]">
                {showEmail ? user.email : maskEmail(user.email)}
              </span>
              <button
                type="button"
                onClick={() => setShowEmail((prev) => !prev)}
                title={showEmail ? "Hide email" : "Show email"}
                aria-label={showEmail ? "Hide email" : "Show email"}
                className="text-[#4e6764] hover:text-[#112422] transition cursor-pointer"
              >
                {showEmail ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <Link
          to="/setup"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-xs font-semibold transition self-start sm:self-center"
        >
          <span>New Interview</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* 2. KPI STATS GRID */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-50/90 to-lime-50/80 border border-teal-600/20">
          <div className="flex items-center justify-between text-teal-800 mb-3">
            <span className="text-xs font-semibold">Available Credits</span>
            <Coins className="w-4 h-4 text-teal-700" />
          </div>
          <p className="text-2xl font-bold text-[#112422]">{user.credits}</p>
          <p className="text-[11px] text-[#4e6764] mt-1">
            1 credit per completed round
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10">
          <div className="flex items-center justify-between text-[#4e6764] mb-3">
            <span className="text-xs font-semibold">Completed Rounds</span>
            <BarChart3 className="w-4 h-4 text-teal-700" />
          </div>
          <p className="text-2xl font-bold text-[#112422]">{totalSessions}</p>
          <p className="text-[11px] text-[#4e6764] mt-1">
            Saved in your session history
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10">
          <div className="flex items-center justify-between text-[#4e6764] mb-3">
            <span className="text-xs font-semibold">Average Score</span>
            <Clock className="w-4 h-4 text-teal-700" />
          </div>
          <p className="text-2xl font-bold text-[#112422]">
            {avgScore}
            {avgScore !== "—" && (
              <span className="text-xs font-normal text-[#4e6764]"> / 10</span>
            )}
          </p>
          <p className="text-[11px] text-[#4e6764] mt-1">
            Across all evaluated sessions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10">
          <div className="flex items-center justify-between text-[#4e6764] mb-3">
            <span className="text-xs font-semibold">Personal Best</span>
            <Award className="w-4 h-4 text-teal-700" />
          </div>
          <p className="text-2xl font-bold text-[#112422]">
            {bestScore}
            {bestScore !== "—" && (
              <span className="text-xs font-normal text-[#4e6764]"> / 10</span>
            )}
          </p>
          <p className="text-[11px] text-[#4e6764] mt-1">Highest round score</p>
        </div>
      </section>

      {/* 3. QUICK LAUNCH MODES */}
      <section className="grid sm:grid-cols-2 gap-4">
        <Link
          to="/setup"
          state={{ mode: "resume" }}
          className="p-6 rounded-2xl bg-white/90 border border-[#112422]/10 hover:border-teal-600/35 transition flex items-start justify-between gap-4"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-600/15 mb-2.5">
              <FileText className="w-3 h-3" />
              Resume-Based
            </span>
            <h2 className="text-base font-semibold text-[#112422]">
              Practice from Your PDF Resume
            </h2>
            <p className="text-xs text-[#4e6764] mt-1">
              Upload your resume to get tailored technical &amp; project
              questions.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
        </Link>

        <Link
          to="/setup"
          state={{ mode: "title" }}
          className="p-6 rounded-2xl bg-white/90 border border-[#112422]/10 hover:border-teal-600/35 transition flex items-start justify-between gap-4"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-lime-100/80 text-teal-900 border border-lime-500/25 mb-2.5">
              <SlidersHorizontal className="w-3 h-3" />
              Title / Prompt-Based
            </span>
            <h2 className="text-base font-semibold text-[#112422]">
              Practice by Job Role or Custom Prompts
            </h2>
            <p className="text-xs text-[#4e6764] mt-1">
              Pick SDE-1, Frontend, Backend, or add your own custom questions.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
        </Link>
      </section>

      {/* 4. RECENT INTERVIEW HISTORY */}
      <section className="p-6 sm:p-7 rounded-3xl bg-white/95 border border-[#112422]/10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#112422]">
              Recent Mock Interviews
            </h2>
            <p className="text-xs text-[#4e6764]">
              Your completed rounds and evaluation scores
            </p>
          </div>
          <Link
            to="/report"
            className="text-xs font-semibold text-teal-700 hover:text-teal-900"
          >
            Open Reports →
          </Link>
        </div>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#4e6764]">
            <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
            <span>Loading your session history...</span>
          </div>
        ) : interviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 text-center">
            <p className="text-sm font-medium text-[#112422]">
              No completed interviews yet
            </p>
            <p className="text-xs text-[#4e6764] mt-1 mb-4">
              Start your first mock round using one of your {user.credits} free
              credits.
            </p>
            <Link
              to="/setup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#112422] text-[#fafaf6] text-xs font-semibold hover:bg-teal-900 transition"
            >
              Start First Session
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {interviews.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-2xl bg-[#fafaf6] border border-[#112422]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#112422]">
                      {item.role}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-white border border-[#112422]/10 text-teal-800">
                      {item.mode === "resume" ? "Resume Mode" : "Title Mode"}
                    </span>
                    <span className="text-[11px] text-[#4e6764]">
                      · {item.interviewType}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4e6764] mt-1">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-900 border border-teal-600/20">
                    {(item.overallScore ?? 0).toFixed(1)} / 10
                  </span>
                  <Link
                    to="/report"
                    state={{ interviewId: item._id }}
                    className="text-xs font-semibold text-[#112422] hover:text-teal-700"
                  >
                    View Report →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}