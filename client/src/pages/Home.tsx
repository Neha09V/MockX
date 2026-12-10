
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Mic,
  FileText,
  FileDown,
  BarChart3,
  BrainCircuit,
  Users,
  Activity,
  Coins,
  SlidersHorizontal,
  ChevronDown,
  Clock,
} from "lucide-react";
import ConstellationCanvas from "../components/ConstellationCanvas";
import InterviewRoom from "../components/InterviewRoom";
import CardVisual, { type CardVisualType } from "../components/CardVisuals";
import { PrepConvergenceSection } from "../components/PrepConvergenceSection";

const INTERVIEW_PATHS: {
  badge: string;
  title: string;
  desc: string;
  icon: typeof FileText;
  pills: string[];
  bg: string;
  visual: CardVisualType;
}[] = [
  {
    badge: "With Resume",
    title: "Resume-Based Interview",
    desc: "Upload your PDF resume. Questions adapt directly to your projects and stack.",
    icon: FileText,
    pills: ["PDF Parsing", "Project Deep-Dive", "Skill Check"],
    bg: "from-teal-50/80 to-white",
    visual: "resume-path",
  },
  {
    badge: "Without Resume",
    title: "Title or Prompt-Based",
    desc: "Pick any job title or add custom prompts to start practicing immediately.",
    icon: SlidersHorizontal,
    pills: ["Any Job Title", "Custom Prompts", "5–10 Questions"],
    bg: "from-lime-50/80 to-white",
    visual: "prompt-path",
  },
];

const WORKFLOW_STEPS: {
  num: string;
  title: string;
  desc: string;
  icon: typeof Clock;
  visual: CardVisualType;
}[] = [
  {
    num: "01",
    title: "Pick Your Mode",
    desc: "Upload a PDF resume or select a role track and custom prompt.",
    icon: SlidersHorizontal,
    visual: "step-mode",
  },
  {
    num: "02",
    title: "Speak Under a Timer",
    desc: "Answer spoken AI questions with live speech-to-text and pacing checks.",
    icon: Clock,
    visual: "step-timer",
  },
  {
    num: "03",
    title: "Review & Export PDF",
    desc: "Get rubric-scored feedback and download your PDF scorecard.",
    icon: FileDown,
    visual: "step-export",
  },
];

const AI_CAPABILITIES: {
  title: string;
  tag: string;
  desc: string;
  icon: typeof BrainCircuit;
  visual: CardVisualType;
}[] = [
  {
    title: "AI Answer Evaluation",
    tag: "0–10 Score",
    desc: "Rubric-based scoring on technical accuracy, clarity, and structure.",
    icon: BrainCircuit,
    visual: "evaluation",
  },
  {
    title: "Resume-Based Interview",
    tag: "PDF Aware",
    desc: "In-memory PDF resume parsing for project and stack deep-dives.",
    icon: FileText,
    visual: "resume",
  },
  {
    title: "Downloadable PDF Scorecard",
    tag: "PDF Export",
    desc: "Export a clean performance report with scores and feedback.",
    icon: FileDown,
    visual: "pdf",
  },
  {
    title: "Interview History",
    tag: "Saved Runs",
    desc: "Review past mock sessions and track your completed rounds in Profile.",
    icon: BarChart3,
    visual: "analytics",
  },
  {
    title: "Role-Calibrated Tracks",
    tag: "4 Tracks",
    desc: "Tailored rounds for SDE-1, Frontend React, Full-Stack Python, and Backend.",
    icon: Users,
    visual: "modes",
  },
  {
    title: "Speech Fluency & Pacing",
    tag: "Voice AI",
    desc: "Hands-free voice Q&A with live WPM pacing and filler-word checks.",
    icon: Activity,
    visual: "confidence",
  },
  {
    title: "Session Credits",
    tag: "Account Balance",
    desc: "Built-in credit tracking tied to your profile for every interview run.",
    icon: Coins,
    visual: "credits",
  },
];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      {/* 1. FULL-HEIGHT CONSTELLATION HERO */}
      <section className="relative min-h-[82vh] flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
        <ConstellationCanvas />

        <div className="relative z-10 max-w-3xl mx-auto text-center pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#112422]/10 shadow-2xs mb-7 pointer-events-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-[#2c4744]">
              Voice-First Mock Interview Studio
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] text-[#112422] leading-[1.06]">
            Rehearse the room{" "}
            <span
              className="italic font-normal text-teal-700"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              before you walk in.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#4e6764] max-w-lg mx-auto mt-5 leading-relaxed">
            Resume-aware or title-based voice simulations with live timing, AI
            scoring, and downloadable PDFs.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-9 pointer-events-auto">
            <Link
              to="/setup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#112422] hover:bg-teal-900 text-[#fafaf6] text-sm font-medium shadow-[0_10px_25px_rgba(17,36,34,0.16)] transition"
            >
              Start Session
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/auth"
              className="px-6 py-3 rounded-full bg-white/90 hover:bg-white text-[#112422] text-sm font-medium border border-[#112422]/12 transition"
            >
              Sign In
            </Link>
          </div>
        </div>

        <a
          href="#modes"
          className="relative z-10 mt-16 inline-flex flex-col items-center gap-1 text-[11px] font-medium text-[#4e6764] hover:text-[#112422] transition"
        >
          <span>Scroll to explore</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* HERO PREVIEW: LIVE INTERVIEW ROOM */}
      <section className="max-w-4xl mx-auto px-6 py-24 border-t border-[#112422]/8">
        <div className="text-center mb-10">
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-600/15 mb-3">
            See It In Action
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#112422]">
            Question, answer, instant feedback.
          </h2>
        </div>

        <div className="rounded-2xl overflow-hidden border border-[#112422]/10 shadow-[0_10px_28px_rgba(13,148,136,0.07)]">
          <InterviewRoom />
        </div>
      </section>

      {/* 2. TWO WAYS TO START */}
      <section
        id="modes"
        className="max-w-5xl mx-auto px-6 py-24 border-t border-[#112422]/8"
      >
        <div className="text-center mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-600/15 mb-3">
            Start Your Way
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#112422]">
            With a resume, or straight from a title.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {INTERVIEW_PATHS.map((path) => {
            const Icon = path.icon;
            return (
              <Link
                key={path.title}
                to="/setup"
                className={`group p-6 rounded-2xl bg-gradient-to-br ${path.bg} border border-[#112422]/10 hover:border-teal-600/35 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#112422]/10 flex items-center justify-center text-teal-700">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#112422]/10 text-teal-800">
                      {path.badge}
                    </span>
                  </div>

                  <div className="my-4">
                    <CardVisual type={path.visual} className="w-full h-32" />
                  </div>

                  <h3 className="text-lg font-semibold text-[#112422]">
                    {path.title}
                  </h3>
                  <p className="text-sm text-[#4e6764] mt-1.5">{path.desc}</p>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  {path.pills.map((pill) => (
                    <span
                      key={pill}
                      className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#112422]/5 text-[#112422]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. HOW IT FLOWS */}
      <section className="max-w-5xl mx-auto px-6 py-24 border-t border-[#112422]/8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-white text-[#4e6764] border border-[#112422]/10 mb-3">
              Session Flow
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#112422]">
              Three steps. Real pressure.
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-600/15 w-fit">
            <Mic className="w-3.5 h-3.5" />
            Voice + Text Supported
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="p-5 rounded-2xl bg-white/85 border border-[#112422]/10"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#fafaf6] border border-[#112422]/10 flex items-center justify-center text-teal-700">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#112422]/35">
                    {step.num}
                  </span>
                </div>

                <div className="my-3">
                  <CardVisual type={step.visual} className="w-full h-24" />
                </div>

                <h3 className="text-base font-semibold text-[#112422]">
                  {step.title}
                </h3>
                <p className="text-xs text-[#4e6764] mt-1.5 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3.5 ALL YOUR PREP IN ONE PLACE */}
      <div className="border-t border-[#112422]/8">
        <PrepConvergenceSection />
      </div>

      {/* 4. ADVANCED AI CAPABILITIES */}
      <section className="max-w-5xl mx-auto px-6 py-24 border-t border-[#112422]/8">
        <div className="text-center mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-lime-100/80 text-teal-900 border border-lime-500/25 mb-3">
            Platform Features
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#112422]">
            Advanced AI Capabilities
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AI_CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-white/90 border border-[#112422]/10 hover:border-teal-600/30 hover:shadow-[0_10px_28px_rgba(13,148,136,0.07)] transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-50 to-lime-50 border border-teal-700/10 flex items-center justify-center text-teal-700">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#fafaf6] border border-[#112422]/10 text-[#4e6764]">
                    {item.tag}
                  </span>
                </div>

                <div className="my-3">
                  <CardVisual type={item.visual} className="w-full h-24" />
                </div>

                <h3 className="text-sm font-semibold text-[#112422]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#4e6764] mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. CLOSING CTA BOX */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="p-8 sm:p-10 rounded-2xl bg-[#32514e] text-[#fafaf6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              Step into your first mock round.
            </h2>
            <p className="text-xs sm:text-sm text-teal-100/75 mt-1">
              Choose Resume-Based or Title-Based mode and start in seconds.
            </p>
          </div>
          <Link
            to="/setup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-teal-400 to-lime-300 text-[#112422] text-sm font-semibold shrink-0 hover:brightness-105 transition"
          >
            Launch Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}


