
import { useRef, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  FileDown,
  FileText,
  Mic,
  type LucideIcon,
} from "lucide-react";

interface PrepModule {
  id: string;
  step: string;
  badge: string;
  title: string;
  shortDesc: string;
  icon: LucideIcon;
  offset: { x: number; y: number; rotate: number };
  mobileOffset: { x: number; y: number; rotate: number };
  badgeStyle: string;
  ctaLabel: string;
  ctaTo: string;
  deepDive: {
    headline: string;
    subtext: string;
    bullets: string[];
    previewType: "resume" | "interrogation" | "voice" | "scorecard";
  };
}


const MOCKX_MODULES: PrepModule[] = [
  {
    id: "resume-engine",
    step: "01",
    badge: "Context Engine",
    title: "Resume & Track Calibration",
    shortDesc:
      "Upload a PDF resume or pick SDE-1, Frontend React, Full-Stack Python, or Backend tracks.",
    icon: FileText,
    offset: { x: -190, y: -110, rotate: -5 },
    mobileOffset: { x: -24, y: -45, rotate: -2 },
    badgeStyle: "bg-teal-50 text-teal-800 border-teal-600/20",
    ctaLabel: "Configure Session",
    ctaTo: "/setup",
    deepDive: {
      headline: "Questions anchored to your real projects—not generic trivia",
      subtext:
        "In-memory PDF parsing extracts your tech stack, architectural trade-offs, and role target before question 1.",
      bullets: [
        "Supports PDF resume upload alongside custom role titles or prompt topics",
        "Calibrates difficulty across SDE-1, Frontend React, Full-Stack Python, and Backend",
        "Switches cleanly between Technical, HR, and Mixed interview rounds",
      ],
      previewType: "resume",
    },
  },
  {
    id: "voice-studio",
    step: "02",
    badge: "Voice Studio",
    title: "Hands-Free Live Interview Room",
    shortDesc:
      "Speak your answers naturally with real-time speech-to-text and timed pacing checks.",
    icon: Mic,
    offset: { x: -190, y: 110, rotate: 4 },
    mobileOffset: { x: 24, y: -45, rotate: 2 },
    badgeStyle: "bg-emerald-50 text-teal-900 border-emerald-500/20",
    ctaLabel: "Enter Voice Studio",
    ctaTo: "/setup",
    deepDive: {
      headline: "Train under real verbal pacing before interview day",
      subtext:
        "Browser-native speech synthesis and live transcript capture remove keyboard friction.",
      bullets: [
        "Simulates realistic interviewer cadence so you practice thinking out loud",
        "Tracks WPM pacing, filler words, and recognized technical terms in real time",
        "Instant toggle between hands-free voice and typed responses mid-round",
      ],
      previewType: "voice",
    },
  },
  {
    id: "adaptive-rounds",
    step: "03",
    badge: "AI Interviewer",
    title: "Stateful Multi-Turn Probing",
    shortDesc:
      "Dynamic follow-ups that dig into edge cases, trade-offs, and system bottlenecks.",
    icon: BrainCircuit,
    offset: { x: 190, y: -110, rotate: 5 },
    mobileOffset: { x: -24, y: 45, rotate: 2 },
    badgeStyle: "bg-lime-100/80 text-teal-900 border-lime-500/25",
    ctaLabel: "Start Mock Round",
    ctaTo: "/setup",
    deepDive: {
      headline: "Every answer shapes the interviewer's next question",
      subtext:
        "Powered by stateful turn-by-turn context with role-calibrated fallback resilience.",
      bullets: [
        "Detects surface-level explanations and follows up on failure modes",
        "Balances core CS fundamentals (OS, DBMS, OOP) with behavioral STAR probing",
        "Maintains full conversational memory across the entire mock session",
      ],
      previewType: "interrogation",
    },
  },
  {
    id: "scorecards",
    step: "04",
    badge: "Diagnostics",
    title: "Rubric Scorecards & PDF Exports",
    shortDesc:
      "Multi-metric 0–10 evaluation with downloadable PDF scorecards and question sheets.",
    icon: FileDown,
    offset: { x: 190, y: 110, rotate: -4 },
    mobileOffset: { x: 24, y: 45, rotate: -2 },
    badgeStyle: "bg-[#fafaf6] text-[#2c4744] border-[#112422]/15",
    ctaLabel: "Try a Scored Run",
    ctaTo: "/setup",
    deepDive: {
      headline: "Turn every mock session into an actionable revision checklist",
      subtext:
        "Structured rubric scoring highlights blind spots and exports clean client-side PDFs.",
      bullets: [
        "Scores Technical Depth, Problem Solving, and Communication Clarity (0–10)",
        "Pinpoints missed edge cases alongside stronger reference approaches",
        "One-click export for both Evaluation Scorecards and Questions Asked PDFs",
      ],
      previewType: "scorecard",
    },
  },
];

function DeepDiveVisualPreview({
  type,
}: {
  type: PrepModule["deepDive"]["previewType"];
}) {
  if (type === "resume") {
    return (
      <div className="rounded-xl border border-teal-600/20 bg-gradient-to-br from-teal-50/80 via-white to-lime-50/60 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#112422]">Parsed Profile</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#112422]/10 text-teal-800 font-semibold text-[11px]">
            SDE-1 • Mixed
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["React", "TypeScript", "Node.js", "Python", "MySQL", "AWS"].map(
            (skill) => (
              <span
                key={skill}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white text-[#112422] border border-[#112422]/10"
              >
                {skill}
              </span>
            )
          )}
        </div>
        <p className="text-xs text-[#4e6764] bg-white/90 rounded-xl p-2.5 border border-[#112422]/8 leading-relaxed">
          “Walk me through how you handled JWT session expiry and rate limiting
          in your Node.js API.”
        </p>
      </div>
    );
  }

  if (type === "interrogation") {
    return (
      <div className="rounded-xl border border-teal-600/20 bg-gradient-to-br from-lime-50/70 via-white to-teal-50/70 p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#112422]">Turn 3 • Follow-Up</span>
          <span className="text-teal-700 font-semibold text-[11px]">
            Adaptive Depth
          </span>
        </div>
        <div className="rounded-xl bg-white p-2 border border-[#112422]/10 text-xs text-[#4e6764]">
          <span className="font-semibold text-[#112422]">Candidate:</span> Used
          Redis caching to cut DB reads on listing queries.
        </div>
        <div className="rounded-xl bg-[#2d4a47] text-[#fafaf6] p-2.5 text-xs leading-relaxed">
          <span className="font-semibold text-lime-300">MockX AI:</span> How do
          you prevent cache stampedes or stale reads when an owner updates a
          listing?
        </div>
      </div>
    );
  }

  if (type === "voice") {
    return (
      <div className="rounded-xl border border-teal-600/20 bg-gradient-to-br from-teal-50/80 via-white to-[#fafaf6] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#112422]">
            Voice Studio Active
          </span>
          <span className="inline-flex items-center gap-1.5 text-teal-800 font-semibold text-[11px]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            138 WPM • Live
          </span>
        </div>
        <div className="flex items-center justify-center gap-1.5 h-9 bg-white rounded-xl border border-[#112422]/10 px-4">
          {[35, 72, 48, 92, 60, 84, 42, 78, 52, 68, 38].map((height, idx) => (
            <span
              key={idx}
              style={{ height: `${height}%` }}
              className="w-1.5 rounded-full bg-gradient-to-t from-teal-700 to-lime-400"
            />
          ))}
        </div>
        <p className="text-xs text-[#4e6764] italic">
          “I’d invalidate the cache key inside the write transaction and set a
          short TTL fallback…”
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-teal-600/20 bg-gradient-to-br from-[#fafaf6] via-white to-teal-50/70 p-3.5 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#112422]">Session Scorecard</span>
        <span className="px-2.5 py-0.5 rounded-full bg-[#112422] text-lime-300 font-semibold text-[11px]">
          8.4 / 10
        </span>
      </div>
      {[
        { label: "Technical Depth", score: "86%" },
        { label: "Edge-Case Coverage", score: "78%" },
        { label: "Communication & Pacing", score: "90%" },
      ].map((metric) => (
        <div key={metric.label} className="space-y-1">
          <div className="flex justify-between text-[11px] font-medium text-[#2c4744]">
            <span>{metric.label}</span>
            <span>{metric.score}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#112422]/10 overflow-hidden">
            <div
              style={{ width: metric.score }}
              className="h-full rounded-full bg-gradient-to-r from-teal-700 to-lime-400"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

// Fast separable box blur (3 passes approximates a clean Gaussian blur for pencil line extraction)
function blurGrayscale(
  src: Float32Array,
  width: number,
  height: number,
  radius: number
): Float32Array {
  const temp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);
  const windowSize = radius * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const sx = clamp(x + k, 0, width - 1);
        sum += src[rowOffset + sx];
      }
      temp[rowOffset + x] = sum / windowSize;
    }
  }

  // Vertical pass
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const sy = clamp(y + k, 0, height - 1);
        sum += temp[sy * width + x];
      }
      dst[y * width + x] = sum / windowSize;
    }
  }

  return dst;
}

export function PrepConvergenceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<HTMLDivElement>(null);
  const sketchCanvasRef = useRef<HTMLCanvasElement>(null);
  const colorImgRef = useRef<HTMLImageElement>(null);
  const characterGlowRef = useRef<HTMLDivElement>(null);
  const characterPillRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const deepDiveRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [imgError, setImgError] = useState<boolean>(false);
  const [sketchReady, setSketchReady] = useState<boolean>(false);
  const manualOverrideRef = useRef<boolean>(false);

  // Generate clean fine-line graphite pencil sketch from /prep-character.png via Color Dodge
  const generatePencilLineArt = useCallback(() => {
    const img = colorImgRef.current;
    const canvas = sketchCanvasRef.current;
    if (!img || !canvas || img.naturalWidth === 0) return;

    const width = 420;
    const height = Math.round(
      width * (img.naturalHeight / img.naturalWidth)
    );

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;

    // Composite over pure white first so transparent edges blend cleanly
    offCtx.fillStyle = "#ffffff";
    offCtx.fillRect(0, 0, width, height);
    offCtx.drawImage(img, 0, 0, width, height);

    let imgData: ImageData;
    try {
      imgData = offCtx.getImageData(0, 0, width, height);
    } catch {
      return;
    }

    const pixels = imgData.data;
    const total = width * height;
    const gray = new Float32Array(total);
    const inverted = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      const lum =
        0.299 * pixels[idx] +
        0.587 * pixels[idx + 1] +
        0.114 * pixels[idx + 2];
      gray[i] = lum;
      inverted[i] = 255 - lum;
    }

    // Two-pass blur on inverted luminance produces fine contour lines + soft hair shading
    const blurred1 = blurGrayscale(inverted, width, height, 3);
    const blurred = blurGrayscale(blurred1, width, height, 2);

    const outData = ctx.createImageData(width, height);
    const out = outData.data;

    for (let i = 0; i < total; i++) {
      const g = gray[i];
      const b = blurred[i];
      const denom = Math.max(1, 255 - b);
      // Color Dodge formula
      const dodged = Math.min(255, (g * 256) / denom);

      const idx = i * 4;
      // Pure white interior fills (face, shirt, laptop, background) stay clean white
      if (dodged >= 242) {
        out[idx] = 255;
        out[idx + 1] = 255;
        out[idx + 2] = 255;
        out[idx + 3] = 0;
      } else {
        // Crisp graphite pencil tone (#33413f) with smooth anti-aliased line weight
        const lineStrength = clamp((242 - dodged) / 145, 0, 1);
        const easedLine = Math.pow(lineStrength, 0.85);
        out[idx] = 48;
        out[idx + 1] = 60;
        out[idx + 2] = 58;
        out[idx + 3] = Math.round(easedLine * 225);
      }
    }

    ctx.putImageData(outData, 0, 0);
    setSketchReady(true);
  }, []);

  useEffect(() => {
    const img = colorImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      generatePencilLineArt();
    }
  }, [generatePencilLineArt]);

  useEffect(() => {
    let rafId = 0;
    let smoothedProgress = 0;
    let lastIndex = 0;

    const tick = () => {
      const container = containerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        const target =
          scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;

        // Smooth spring-like damping
        smoothedProgress += (target - smoothedProgress) * 0.14;
        if (Math.abs(target - smoothedProgress) < 0.0005) {
          smoothedProgress = target;
        }

        const isMobile = window.innerWidth < 1024;

        // 1. Header settle (0 -> 0.4)
        if (headerRef.current) {
          const hT = clamp(smoothedProgress / 0.4, 0, 1);
          const hScale = 1.04 - 0.04 * hT;
          headerRef.current.style.transform = `scale(${hScale.toFixed(4)})`;
        }

        // 2. Center Character: Clean Pencil Line-Art -> Full Color Paint-In
        const charT = clamp(smoothedProgress / 0.42, 0, 1);
        const charEased = 1 - Math.pow(1 - charT, 3);

        // Color fill happens from scroll 0.12 -> 0.46 as the 4 cards lock around him
        const colorT = clamp((smoothedProgress - 0.12) / 0.34, 0, 1);
        const colorEased = 1 - Math.pow(1 - colorT, 2.4);

        if (characterRef.current) {
          const charScale = 0.91 + 0.09 * charEased;
          const charY = (1 - charEased) * 18;
          const charOpacity = clamp(0.6 + charEased * 0.4, 0, 1);

          characterRef.current.style.opacity = charOpacity.toFixed(3);
          characterRef.current.style.transform = `translate3d(0, ${charY.toFixed(
            1
          )}px, 0) scale(${charScale.toFixed(4)})`;
        }

        // Pencil line-art starts at 100% visibility and fades gently once color fills in
        if (sketchCanvasRef.current) {
          const sketchOpacity = 1 - clamp((colorEased - 0.35) / 0.65, 0, 1);
          sketchCanvasRef.current.style.opacity = sketchOpacity.toFixed(3);
        }

        // Full-color image paints in upward over the pencil sketch on scroll
        if (colorImgRef.current) {
          const revealPct = (1 - colorEased) * 100;
          colorImgRef.current.style.opacity = clamp(
            colorEased * 1.3,
            0,
            1
          ).toFixed(3);
          colorImgRef.current.style.clipPath = `inset(${revealPct.toFixed(
            1
          )}% 0% 0% 0%)`;
        }

        if (characterGlowRef.current) {
          characterGlowRef.current.style.opacity = colorEased.toFixed(3);
          characterGlowRef.current.style.transform = `scale(${(
            0.72 +
            0.28 * colorEased
          ).toFixed(3)})`;
        }

        if (characterPillRef.current) {
          const pillGrayscale = (1 - colorEased) * 100;
          characterPillRef.current.style.filter = `grayscale(${pillGrayscale.toFixed(
            1
          )}%)`;
        }

        // 3. Phase 1: Magnetic convergence of the 4 surrounding cards (0.05 -> 0.45)
        const cT = clamp((smoothedProgress - 0.05) / 0.4, 0, 1);
        const eased = 1 - Math.pow(1 - cT, 3);
        const cardOpacity = clamp(cT * 1.45, 0, 1);
        const cardScale = 0.88 + 0.12 * eased;

        MOCKX_MODULES.forEach((mod, idx) => {
          const el = cardRefs.current[idx];
          if (!el) return;
          const start = isMobile ? mod.mobileOffset : mod.offset;
          const x = start.x * (1 - eased);
          const y = start.y * (1 - eased);
          const rot = start.rotate * (1 - eased);

          el.style.opacity = cardOpacity.toFixed(3);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
            1
          )}px, 0) rotate(${rot.toFixed(2)}deg) scale(${cardScale.toFixed(4)})`;
        });

        // 4. Phase 2: Deep-dive panel reveal (0.44 -> 0.58)
        if (deepDiveRef.current) {
          const dT = clamp((smoothedProgress - 0.44) / 0.14, 0, 1);
          const dEased = 1 - Math.pow(1 - dT, 3);
          deepDiveRef.current.style.opacity = dEased.toFixed(3);
          deepDiveRef.current.style.transform = `translate3d(0, ${(
            (1 - dEased) *
            22
          ).toFixed(1)}px, 0)`;
        }

        // 5. Phase 2: Auto-spotlight each module as user scrolls (0.54 -> 1.0)
        if (smoothedProgress < 0.5 && manualOverrideRef.current) {
          manualOverrideRef.current = false;
        }

        if (!manualOverrideRef.current && smoothedProgress >= 0.54) {
          const normalized = (smoothedProgress - 0.54) / 0.46;
          const nextIndex = Math.min(
            MOCKX_MODULES.length - 1,
            Math.floor(normalized * MOCKX_MODULES.length)
          );
          if (nextIndex !== lastIndex) {
            lastIndex = nextIndex;
            setActiveIndex(nextIndex);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeModule = MOCKX_MODULES[activeIndex];
  const leftModules = [MOCKX_MODULES[0], MOCKX_MODULES[1]];
  const rightModules = [MOCKX_MODULES[2], MOCKX_MODULES[3]];

  const handleSelectModule = (idx: number) => {
    manualOverrideRef.current = true;
    setActiveIndex(idx);
  };

  const renderCard = (mod: PrepModule, idx: number) => {
    const Icon = mod.icon;
    const isActive = activeIndex === idx;
    return (
      <button
        key={mod.id}
        ref={(el) => {
          cardRefs.current[idx] = el;
        }}
        type="button"
        onClick={() => handleSelectModule(idx)}
        style={{ opacity: 0 }}
        className={`group w-full text-left rounded-2xl border p-4 bg-white/95 transition-colors duration-200 will-change-transform ${
          isActive
            ? "border-teal-700 shadow-[0_12px_30px_rgba(13,148,136,0.12)] ring-2 ring-teal-600/20"
            : "border-[#112422]/10 hover:border-teal-600/35 shadow-2xs"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-50 to-lime-50 border border-teal-700/10 flex items-center justify-center text-teal-700 shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${mod.badgeStyle}`}
            >
              <span>{mod.step}</span>
              <span>•</span>
              <span>{mod.badge}</span>
            </span>
          </div>

          <span
            className={`h-2 w-2 rounded-full transition-transform duration-300 shrink-0 ${
              isActive
                ? "bg-teal-600 scale-125"
                : "bg-[#112422]/15 group-hover:bg-teal-400"
            }`}
          />
        </div>

        <h3 className="text-sm sm:text-base font-semibold text-[#112422] mb-1">
          {mod.title}
        </h3>
        <p className="text-xs text-[#4e6764] leading-relaxed">
          {mod.shortDesc}
        </p>
      </button>
    );
  };

  return (
    <section
      ref={containerRef}
      aria-label="All your prep in one place"
      className="relative h-[260vh] md:h-[280vh] overflow-x-clip"
    >
      {/* Sticky viewport stage */}
      <div className="sticky top-0 min-h-screen flex flex-col justify-center max-w-6xl mx-auto px-6 py-8">
        {/* Central Heading */}
        <div
          ref={headerRef}
          className="text-center max-w-2xl mx-auto mb-5 will-change-transform"
        >
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-600/15 mb-2.5">
            Unified Workspace
          </span>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#112422]">
            All your prep{" "}
            <span
              className="italic font-normal text-teal-700"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              in one place.
            </span>
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#4e6764] max-w-lg mx-auto leading-relaxed">
           
          </p>
        </div>

        {/* 3-Column Orbital Hub: Left Cards | Center Character | Right Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Left Flank Cards (01 & 02) */}
          <div className="lg:col-span-4 flex flex-col gap-3.5 order-2 lg:order-1">
            {leftModules.map((mod, i) => renderCard(mod, i))}
          </div>

          {/* Center Character Hub */}
          <div
            ref={characterRef}
            className="lg:col-span-4 flex flex-col items-center justify-center relative order-1 lg:order-2 py-1 will-change-transform"
          >
            {/* Radial MockX color aura that blooms in as character fills with color */}
            <div
              ref={characterGlowRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="absolute w-60 h-60 sm:w-72 sm:h-72 rounded-full bg-gradient-to-tr from-teal-200/80 via-lime-100/75 to-cyan-100/70 blur-2xl -z-10 will-change-transform"
            />

            {!imgError ? (
              <div
                className="relative w-48 sm:w-56 lg:w-64 flex items-center justify-center select-none pointer-events-none"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 82%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to bottom, black 82%, transparent 100%)",
                }}
              >
                {/* Layer 1: Fine-Line Pencil Sketch Canvas (visible initially) */}
                <canvas
                  ref={sketchCanvasRef}
                  aria-hidden="true"
                  className="w-full h-auto block pointer-events-none will-change-[opacity]"
                  style={{ opacity: sketchReady ? 1 : 0 }}
                />

                {/* Layer 2: Full-Color Character Image (paints in over the pencil sketch on scroll) */}
                <img
                  ref={colorImgRef}
                  src="/prep-character.png"
                  alt="Candidate preparing with MockX"
                  onLoad={generatePencilLineArt}
                  onError={() => setImgError(true)}
                  className="absolute inset-0 w-full h-full object-contain mix-blend-multiply will-change-[opacity,clip-path]"
                  style={{
                    opacity: 0,
                    clipPath: "inset(100% 0% 0% 0%)",
                    filter: "saturate(1.12) contrast(1.02)",
                  }}
                />
              </div>
            ) : (
              <div className="w-48 h-56 rounded-2xl border border-dashed border-teal-700/30 bg-teal-50/50 flex flex-col items-center justify-center text-center p-4">
                <span className="text-xs font-semibold text-teal-900">
                  Add Character Image
                </span>
                <span className="text-[11px] text-[#4e6764] mt-1">
                  Save to <code>public/prep-character.png</code>
                </span>
              </div>
            )}

            {/* Clean scroll cue pill positioned cleanly below the character */}
            <div
              ref={characterPillRef}
              style={{ filter: "grayscale(100%)" }}
              className="mt-1 px-3.5 py-1 rounded-full bg-white/95 border border-teal-700/15 shadow-2xs flex items-center gap-2 will-change-[filter]"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-medium text-[#4e6764]">
                
              </span>
            </div>
          </div>

          {/* Right Flank Cards (03 & 04) */}
          <div className="lg:col-span-4 flex flex-col gap-3.5 order-3">
            {rightModules.map((mod, i) => renderCard(mod, i + 2))}
          </div>
        </div>

        {/* Phase 2: Deep-Dive Spotlight Panel */}
        <div
          ref={deepDiveRef}
          style={{ opacity: 0 }}
          className="mt-4 rounded-2xl border border-[#112422]/10 bg-white/95 p-4 sm:p-5 shadow-[0_10px_28px_rgba(13,148,136,0.07)] will-change-transform"
        >
          <div
            key={activeModule.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
          >
            {/* Left Column: Deep-dive breakdown */}
            <div className="lg:col-span-7 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                  Deep Dive {activeModule.step} • {activeModule.badge}
                </span>
              </div>

              <h4 className="text-base sm:text-lg font-semibold text-[#112422]">
                {activeModule.deepDive.headline}
              </h4>

              <p className="text-xs text-[#4e6764] leading-relaxed">
                {activeModule.deepDive.subtext}
              </p>

              <ul className="space-y-1 pt-0.5">
                {activeModule.deepDive.bullets.map((point) => (
                  <li
                    key={point}
                    className="text-xs text-[#2c4744] flex items-start gap-2"
                  >
                    <Check className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to={activeModule.ctaTo}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium bg-[#112422] hover:bg-teal-900 text-[#fafaf6] transition"
                >
                  <span>{activeModule.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                {/* Quick module switcher pills */}
                <div className="flex items-center gap-1.5">
                  {MOCKX_MODULES.map((m, i) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectModule(i)}
                      aria-label={`Inspect ${m.title}`}
                      className={`h-6 px-2.5 rounded-full text-[11px] font-semibold transition-colors ${
                        i === activeIndex
                          ? "bg-teal-700 text-white"
                          : "bg-[#fafaf6] text-[#4e6764] border border-[#112422]/10 hover:text-[#112422]"
                      }`}
                    >
                      {m.step}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live MockX UI Mini-Preview */}
            <div className="lg:col-span-5">
              <DeepDiveVisualPreview
                type={activeModule.deepDive.previewType}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
