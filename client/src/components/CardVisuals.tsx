export type CardVisualType =
  | "resume-path"
  | "prompt-path"
  | "step-mode"
  | "step-timer"
  | "step-export"
  | "evaluation"
  | "resume"
  | "pdf"
  | "analytics"
  | "modes"
  | "confidence"
  | "credits";

function Sparkle({ x, y, size = 5 }: { x: number; y: number; size?: number }) {
  return (
    <path
      d={`M ${x} ${y - size} Q ${x} ${y} ${x + size} ${y} Q ${x} ${y} ${x} ${y + size} Q ${x} ${y} ${x - size} ${y} Q ${x} ${y} ${x} ${y - size} Z`}
      fill="none"
      stroke="#112422"
      strokeWidth="1.2"
      strokeOpacity="0.45"
    />
  );
}

export default function CardVisual({
  type,
  className = "w-full h-28",
}: {
  type: CardVisualType;
  className?: string;
}) {
  switch (type) {
    /* 1. RESUME-BASED INTERVIEW (CV Document + Checkmarks) */
    case "resume-path":
      return (
        <svg viewBox="0 0 240 130" className={className} aria-hidden="true">
          {/* Baseline */}
          <line x1="26" y1="118" x2="214" y2="118" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          {/* Motion lines & sparkles */}
          <line x1="22" y1="30" x2="38" y2="20" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.4" strokeLinecap="round" />
          <line x1="26" y1="36" x2="40" y2="27" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.3" strokeLinecap="round" />
          <Sparkle x={198} y={24} size={5} />
          <Sparkle x={30} y={54} size={4} />

          {/* Floating Checkmark Circle */}
          <circle cx="34" cy="84" r="10" fill="#ffffff" stroke="#112422" strokeWidth="1.5" />
          <path d="M29.5 84.5 L32.8 87.5 L38.5 81" fill="none" stroke="#0d9488" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

          {/* Main CV Document */}
          <rect x="60" y="16" width="118" height="102" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <path d="M60 24 Q60 16 68 16 H170 Q178 16 178 24 V35 H60 Z" fill="#eef4f3" stroke="#112422" strokeWidth="1.5" />
          <text x="119" y="29" textAnchor="middle" fontSize="10" fontWeight="700" fill="#112422" letterSpacing="1">
            CV
          </text>

          {/* Avatar circle */}
          <circle cx="84" cy="57" r="13" fill="#112422" />
          <circle cx="83" cy="56" r="12" fill="#ffffff" stroke="#112422" strokeWidth="1.4" />
          <circle cx="83" cy="53" r="4.5" fill="#ccfbf1" stroke="#112422" strokeWidth="1.3" />
          <path d="M75.5 64 C77 59.5 89 59.5 90.5 64" fill="#0d9488" stroke="#112422" strokeWidth="1.3" />

          {/* CV Lines */}
          <rect x="104" y="47" width="58" height="6" rx="3" fill="#eef4f3" stroke="#112422" strokeWidth="1.2" />
          <circle cx="107" cy="60" r="2" fill="none" stroke="#112422" strokeWidth="1.2" />
          <line x1="113" y1="60" x2="152" y2="60" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.45" strokeLinecap="round" />
          <circle cx="107" cy="68" r="2" fill="none" stroke="#112422" strokeWidth="1.2" />
          <line x1="113" y1="68" x2="142" y2="68" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.45" strokeLinecap="round" />

          {/* Highlighted Skill Bar */}
          <rect x="72" y="79" width="44" height="6" rx="3" fill="#d9f99d" stroke="#112422" strokeWidth="1.2" />
          <line x1="72" y1="92" x2="158" y2="92" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.35" strokeLinecap="round" />

          {/* Offset-Shadow Action Boxes */}
          <rect x="74" y="102" width="14" height="10" rx="2.5" fill="#112422" />
          <rect x="72" y="100" width="14" height="10" rx="2.5" fill="#ffffff" stroke="#112422" strokeWidth="1.3" />
          <path d="M76 105 L78.5 107.2 L82.5 103" fill="none" stroke="#0d9488" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          <rect x="96" y="102" width="14" height="10" rx="2.5" fill="#112422" />
          <rect x="94" y="100" width="14" height="10" rx="2.5" fill="#ccfbf1" stroke="#112422" strokeWidth="1.3" />
          <path d="M98 105 L100.5 107.2 L104.5 103" fill="none" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Speech Bubble */}
          <rect x="174" y="42" width="38" height="20" rx="10" fill="#ffffff" stroke="#112422" strokeWidth="1.5" />
          <path d="M184 62 L180 68 L190 62" fill="#ffffff" stroke="#112422" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="185" cy="52" r="2" fill="#112422" />
          <circle cx="193" cy="52" r="2" fill="#0d9488" />
          <circle cx="201" cy="52" r="2" fill="#112422" />
        </svg>
      );

    /* 2. TITLE OR PROMPT-BASED */
    case "prompt-path":
      return (
        <svg viewBox="0 0 240 130" className={className} aria-hidden="true">
          <line x1="26" y1="118" x2="214" y2="118" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={36} y={28} size={5} />
          <Sparkle x={206} y={32} size={4.5} />

          {/* Browser / Prompt Window */}
          <rect x="46" y="20" width="148" height="90" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <path d="M46 28 Q46 20 54 20 H186 Q194 20 194 28 V36 H46 Z" fill="#eef4f3" stroke="#112422" strokeWidth="1.5" />
          <circle cx="58" cy="28" r="2.2" fill="#112422" />
          <circle cx="66" cy="28" r="2.2" fill="#0d9488" />
          <circle cx="74" cy="28" r="2.2" fill="#d9f99d" stroke="#112422" strokeWidth="0.9" />

          {/* Search / Prompt Input */}
          <rect x="58" y="46" width="124" height="22" rx="6" fill="#fafaf6" stroke="#112422" strokeWidth="1.4" />
          <text x="68" y="60" fontSize="9.5" fontWeight="600" fill="#112422">
            SDE-1 · System Design
          </text>
          <line x1="168" y1="51" x2="168" y2="63" stroke="#0d9488" strokeWidth="1.8" strokeLinecap="round" />

          {/* Selectable Role Chips with Offset Shadow */}
          <rect x="60" y="79" width="42" height="17" rx="8.5" fill="#112422" />
          <rect x="58" y="77" width="42" height="17" rx="8.5" fill="#d9f99d" stroke="#112422" strokeWidth="1.3" />
          <text x="79" y="88.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#112422">
            Frontend
          </text>

          <rect x="106" y="77" width="38" height="17" rx="8.5" fill="#ccfbf1" stroke="#112422" strokeWidth="1.3" />
          <text x="125" y="88.5" textAnchor="middle" fontSize="8" fontWeight="600" fill="#112422">
            Backend
          </text>

          <rect x="150" y="77" width="32" height="17" rx="8.5" fill="#ffffff" stroke="#112422" strokeWidth="1.3" />
          <text x="166" y="88.5" textAnchor="middle" fontSize="8" fontWeight="600" fill="#112422">
            HR
          </text>

          {/* Cursor Pointer */}
          <path d="M128 91 L141 101 L135 103 L133 109 Z" fill="#0d9488" stroke="#112422" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    /* 3. STEP 01: PICK YOUR MODE */
    case "step-mode":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={42} y={24} size={4.5} />
          <Sparkle x={198} y={26} size={4.5} />

          {/* Left Card: Resume */}
          <rect x="48" y="26" width="62" height="76" rx="7" fill="#ffffff" stroke="#112422" strokeWidth="1.5" />
          <rect x="56" y="36" width="46" height="9" rx="3" fill="#ccfbf1" stroke="#112422" strokeWidth="1.2" />
          <line x1="56" y1="54" x2="96" y2="54" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="56" y1="63" x2="88" y2="63" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <rect x="56" y="74" width="30" height="12" rx="4" fill="#eef4f3" stroke="#112422" strokeWidth="1.2" />
          <text x="71" y="83" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#112422">PDF</text>

          {/* Right Card: Prompt */}
          <rect x="130" y="26" width="62" height="76" rx="7" fill="#ffffff" stroke="#112422" strokeWidth="1.5" />
          <rect x="138" y="36" width="46" height="9" rx="3" fill="#d9f99d" stroke="#112422" strokeWidth="1.2" />
          <line x1="138" y1="54" x2="178" y2="54" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="138" y1="63" x2="170" y2="63" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <rect x="138" y="74" width="38" height="12" rx="4" fill="#eef4f3" stroke="#112422" strokeWidth="1.2" />
          <text x="157" y="83" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#112422">ROLE</text>

          {/* Center Connector Badge */}
          <circle cx="120" cy="64" r="14" fill="#112422" />
          <circle cx="119" cy="63" r="13" fill="#0d9488" stroke="#112422" strokeWidth="1.5" />
          <path d="M114 63.5 L117.5 67 L124.5 59.5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    /* 4. STEP 02: SPEAK UNDER A TIMER */
    case "step-timer":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={46} y={26} size={4.5} />

          {/* Studio Microphone */}
          <rect x="74" y="28" width="24" height="42" rx="12" fill="#ccfbf1" stroke="#112422" strokeWidth="1.6" />
          <line x1="78" y1="42" x2="94" y2="42" stroke="#112422" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="78" y1="50" x2="94" y2="50" stroke="#112422" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M66 56 A20 20 0 0 0 106 56" fill="none" stroke="#112422" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="86" y1="76" x2="86" y2="96" stroke="#112422" strokeWidth="1.6" />
          <line x1="72" y1="96" x2="100" y2="96" stroke="#112422" strokeWidth="1.8" strokeLinecap="round" />

          {/* Soundwave Arcs */}
          <path d="M113 44 Q120 52 113 60" fill="none" stroke="#0d9488" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M120 38 Q130 52 120 66" fill="none" stroke="#0d9488" strokeWidth="1.6" strokeOpacity="0.6" strokeLinecap="round" />

          {/* Stopwatch */}
          <rect x="155" y="26" width="14" height="6" rx="2" fill="#eef4f3" stroke="#112422" strokeWidth="1.4" />
          <circle cx="162" cy="64" r="28" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <path d="M162 64 L162 42 A22 22 0 0 1 182 72 Z" fill="#d9f99d" />
          <circle cx="162" cy="64" r="22" fill="none" stroke="#112422" strokeWidth="1.2" strokeDasharray="3 4" />
          <line x1="162" y1="64" x2="162" y2="46" stroke="#112422" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="162" y1="64" x2="174" y2="69" stroke="#0d9488" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="162" cy="64" r="2.5" fill="#112422" />
        </svg>
      );

    /* 5. STEP 03: REVIEW & EXPORT PDFS */
    case "step-export":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={48} y={24} size={4.5} />
          <Sparkle x={196} y={28} size={4.5} />

          {/* Back Sheet (Questions PDF) */}
          <rect x="108" y="20" width="66" height="82" rx="7" fill="#eef4f3" stroke="#112422" strokeWidth="1.5" />
          <line x1="120" y1="36" x2="162" y2="36" stroke="#112422" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="120" y1="46" x2="154" y2="46" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.45" strokeLinecap="round" />

          {/* Front Sheet (Scorecard PDF) */}
          <rect x="64" y="28" width="76" height="80" rx="7" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <rect x="74" y="38" width="34" height="8" rx="3" fill="#d9f99d" stroke="#112422" strokeWidth="1.2" />
          <line x1="74" y1="56" x2="128" y2="56" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="74" y1="65" x2="120" y2="65" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="74" y1="74" x2="112" y2="74" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />

          {/* Download Circle Badge */}
          <circle cx="148" cy="84" r="16" fill="#112422" />
          <circle cx="146" cy="82" r="15" fill="#0d9488" stroke="#112422" strokeWidth="1.5" />
          <path d="M146 75 V87 M141 83 L146 88 L151 83" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    /* 6. AI ANSWER EVALUATION */
    case "evaluation":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={42} y={28} size={5} />
          <Sparkle x={200} y={24} size={4.5} />

          {/* Evaluation Sheet */}
          <rect x="58" y="18" width="124" height="90" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <path d="M58 26 Q58 18 66 18 H174 Q182 18 182 26 V32 H58 Z" fill="#eef4f3" stroke="#112422" strokeWidth="1.4" />

          {/* Score Ring */}
          <circle cx="92" cy="68" r="20" fill="#fafaf6" stroke="#112422" strokeWidth="1.4" />
          <circle
            cx="92"
            cy="68"
            r="15"
            fill="none"
            stroke="#0d9488"
            strokeWidth="4"
            strokeDasharray="78 100"
            strokeLinecap="round"
            transform="rotate(-90 92 68)"
          />
          <text x="92" y="71.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#112422">
            9.2
          </text>

          {/* Checklist Rows */}
          {[49, 64, 79].map((y, idx) => (
            <g key={y}>
              <circle cx="128" cy={y} r="4.5" fill={idx === 2 ? "#d9f99d" : "#ccfbf1"} stroke="#112422" strokeWidth="1.2" />
              <path d={`M126 ${y} L127.5 ${y + 1.8} L130.5 ${y - 1.5}`} fill="none" stroke="#112422" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="138" y1={y} x2={idx === 1 ? 168 : 172} y2={y} stroke="#112422" strokeWidth="1.5" strokeOpacity="0.55" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );

    /* 7. RESUME-BASED INTERVIEW (PDF Scan & Magnifier) */
    case "resume":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={46} y={24} size={4.5} />
          <Sparkle x={196} y={34} size={4.5} />

          {/* Resume Document */}
          <path d="M68 18 H138 L156 36 V108 H68 Z" fill="#ffffff" stroke="#112422" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M138 18 V36 H156 Z" fill="#eef4f3" stroke="#112422" strokeWidth="1.5" strokeLinejoin="round" />

          {/* Header & Avatar */}
          <circle cx="90" cy="44" r="10" fill="#ccfbf1" stroke="#112422" strokeWidth="1.4" />
          <circle cx="90" cy="41.5" r="3.2" fill="#ffffff" stroke="#112422" strokeWidth="1.2" />
          <path d="M84 49.5 C85.5 46 94.5 46 96 49.5" fill="#0d9488" stroke="#112422" strokeWidth="1.2" />

          <rect x="106" y="38" width="34" height="5.5" rx="2.5" fill="#eef4f3" stroke="#112422" strokeWidth="1.2" />
          <line x1="106" y1="49" x2="134" y2="49" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.45" strokeLinecap="round" />

          <rect x="80" y="64" width="52" height="6" rx="3" fill="#d9f99d" stroke="#112422" strokeWidth="1.2" />
          <line x1="80" y1="78" x2="142" y2="78" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.4" strokeLinecap="round" />
          <line x1="80" y1="88" x2="126" y2="88" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.4" strokeLinecap="round" />

          {/* Magnifying Glass */}
          <circle cx="152" cy="76" r="16" fill="#ccfbf1" fillOpacity="0.55" stroke="#112422" strokeWidth="1.8" />
          <circle cx="152" cy="76" r="11" fill="#ffffff" stroke="#0d9488" strokeWidth="1.4" />
          <path d="M147 76 L150.5 79.5 L157.5 72.5" fill="none" stroke="#0d9488" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="164" y1="88" x2="176" y2="100" stroke="#112422" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    /* 8. DOWNLOADABLE PDF REPORT (Document + Download Badge) */
    case "pdf":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="32" y1="30" x2="46" y2="21" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.35" strokeLinecap="round" />
          <Sparkle x={196} y={24} size={5} />

          {/* Floating Checkmark Circle */}
          <circle cx="46" cy="78" r="9.5" fill="#ffffff" stroke="#112422" strokeWidth="1.4" />
          <path d="M42 78.5 L45 81.2 L50.5 75.5" fill="none" stroke="#0d9488" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />

          {/* Secondary Back PDF Document */}
          <rect x="108" y="16" width="64" height="84" rx="7" fill="#eef4f3" stroke="#112422" strokeWidth="1.5" />
          <text x="148" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="#112422">Q&amp;A</text>
          <line x1="120" y1="40" x2="162" y2="40" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.4" strokeLinecap="round" />
          <line x1="120" y1="49" x2="156" y2="49" stroke="#112422" strokeWidth="1.2" strokeOpacity="0.4" strokeLinecap="round" />

          {/* Primary Front PDF Report Document */}
          <path d="M68 22 H132 L148 38 V108 H68 Z" fill="#ffffff" stroke="#112422" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M132 22 V38 H148 Z" fill="#ccfbf1" stroke="#112422" strokeWidth="1.5" strokeLinejoin="round" />

          {/* PDF Ribbon Tag */}
          <rect x="78" y="33" width="32" height="14" rx="4" fill="#112422" />
          <text x="94" y="43" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d9f99d">
            PDF
          </text>

          {/* Mini Bar Chart + Lines Inside Document */}
          <rect x="78" y="58" width="10" height="16" rx="2" fill="#ccfbf1" stroke="#112422" strokeWidth="1.2" />
          <rect x="92" y="52" width="10" height="22" rx="2" fill="#0d9488" stroke="#112422" strokeWidth="1.2" />
          <rect x="106" y="61" width="10" height="13" rx="2" fill="#d9f99d" stroke="#112422" strokeWidth="1.2" />
          <line x1="78" y1="84" x2="134" y2="84" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="78" y1="93" x2="122" y2="93" stroke="#112422" strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" />

          {/* Offset-Shadow Download Arrow Box */}
          <rect x="148" y="72" width="32" height="32" rx="8" fill="#112422" />
          <rect x="145" y="69" width="32" height="32" rx="8" fill="#d9f99d" stroke="#112422" strokeWidth="1.6" />
          <path d="M161 77 V89 M155.5 84.5 L161 90 L166.5 84.5" fill="none" stroke="#112422" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="154" y1="94" x2="168" y2="94" stroke="#112422" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    /* 9. HISTORY & ANALYTICS */
    case "analytics":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={44} y={24} size={4.5} />
          <Sparkle x={200} y={26} size={4.5} />

          {/* Analytics Window */}
          <rect x="52" y="18" width="136" height="90" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <path d="M52 26 Q52 18 60 18 H180 Q188 18 188 26 V32 H52 Z" fill="#eef4f3" stroke="#112422" strokeWidth="1.4" />

          {/* Bar Columns */}
          <rect x="70" y="76" width="16" height="22" rx="3" fill="#eef4f3" stroke="#112422" strokeWidth="1.3" />
          <rect x="96" y="64" width="16" height="34" rx="3" fill="#ccfbf1" stroke="#112422" strokeWidth="1.3" />
          <rect x="122" y="54" width="16" height="44" rx="3" fill="#d9f99d" stroke="#112422" strokeWidth="1.3" />
          <rect x="148" y="42" width="16" height="56" rx="3" fill="#0d9488" stroke="#112422" strokeWidth="1.3" />

          {/* Ascending Trend Line */}
          <path d="M78 68 L104 54 L130 46 L156 32" fill="none" stroke="#112422" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {[
            [78, 68],
            [104, 54],
            [130, 46],
            [156, 32],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3.2" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          ))}
        </svg>
      );

    /* 10. INTERVIEW MODES (HR & TECH) */
    case "modes":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={120} y={20} size={5} />

          {/* HR Card */}
          <rect x="44" y="30" width="64" height="72" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.5" />
          <circle cx="76" cy="54" r="13" fill="#d9f99d" stroke="#112422" strokeWidth="1.4" />
          <circle cx="76" cy="51" r="4" fill="#ffffff" stroke="#112422" strokeWidth="1.3" />
          <path d="M68.5 61.5 C70 57.5 82 57.5 83.5 61.5" fill="#ffffff" stroke="#112422" strokeWidth="1.3" />
          <rect x="58" y="76" width="36" height="14" rx="7" fill="#eef4f3" stroke="#112422" strokeWidth="1.2" />
          <text x="76" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="#112422">HR</text>

          {/* Tech Card */}
          <rect x="132" y="30" width="64" height="72" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.5" />
          <circle cx="164" cy="54" r="13" fill="#ccfbf1" stroke="#112422" strokeWidth="1.4" />
          <text x="164" y="57.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#112422">&lt;/&gt;</text>
          <rect x="146" y="76" width="36" height="14" rx="7" fill="#112422" />
          <text x="164" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fafaf6">TECH</text>

          {/* Switch Arrows */}
          <path d="M112 58 H128 M124 54 L128 58 L124 62" fill="none" stroke="#0d9488" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M128 70 H112 M116 66 L112 70 L116 74" fill="none" stroke="#112422" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    /* 11. CONFIDENCE DETECTION (VOICE AI) */
    case "confidence":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={44} y={28} size={4.5} />
          <Sparkle x={196} y={26} size={4.5} />

          {/* Left Waveform Bars */}
          {[
            [52, 54, 18],
            [62, 44, 38],
            [72, 50, 26],
            [82, 38, 50],
          ].map(([x, y, h], i) => (
            <rect
              key={`l-${i}`}
              x={x}
              y={y}
              width="5"
              height={h}
              rx="2.5"
              fill={i % 2 === 1 ? "#0d9488" : "#ccfbf1"}
              stroke="#112422"
              strokeWidth="1.2"
            />
          ))}

          {/* Center Voice Bubble / Mic Badge */}
          <circle cx="120" cy="62" r="24" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <rect x="113" y="48" width="14" height="22" rx="7" fill="#d9f99d" stroke="#112422" strokeWidth="1.5" />
          <path d="M108 62 A12 12 0 0 0 132 62" fill="none" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="120" y1="74" x2="120" y2="80" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />

          {/* Right Waveform Bars */}
          {[
            [153, 38, 50],
            [163, 48, 30],
            [173, 42, 42],
            [183, 54, 18],
          ].map(([x, y, h], i) => (
            <rect
              key={`r-${i}`}
              x={x}
              y={y}
              width="5"
              height={h}
              rx="2.5"
              fill={i % 2 === 0 ? "#0d9488" : "#d9f99d"}
              stroke="#112422"
              strokeWidth="1.2"
            />
          ))}

          {/* Top Speech Pill */}
          <rect x="98" y="16" width="44" height="16" rx="8" fill="#ffffff" stroke="#112422" strokeWidth="1.4" />
          <circle cx="111" cy="24" r="2" fill="#0d9488" />
          <circle cx="120" cy="24" r="2" fill="#112422" />
          <circle cx="129" cy="24" r="2" fill="#0d9488" />
        </svg>
      );

    /* 12. CREDITS SYSTEM */
    case "credits":
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <line x1="34" y1="108" x2="206" y2="108" stroke="#112422" strokeWidth="1.5" strokeLinecap="round" />
          <Sparkle x={52} y={28} size={5} />
          <Sparkle x={190} y={24} size={4.5} />

          {/* Session Pass / Wallet Card */}
          <rect x="64" y="34" width="106" height="66" rx="9" fill="#ffffff" stroke="#112422" strokeWidth="1.6" />
          <rect x="64" y="46" width="106" height="14" fill="#eef4f3" stroke="#112422" strokeWidth="1.4" />
          <rect x="76" y="70" width="38" height="7" rx="3.5" fill="#ccfbf1" stroke="#112422" strokeWidth="1.2" />
          <line x1="76" y1="86" x2="112" y2="86" stroke="#112422" strokeWidth="1.4" strokeOpacity="0.45" strokeLinecap="round" />

          {/* Stacked Credit Coins */}
          <ellipse cx="164" cy="94" rx="20" ry="7" fill="#eef4f3" stroke="#112422" strokeWidth="1.5" />
          <ellipse cx="164" cy="84" rx="20" ry="7" fill="#ccfbf1" stroke="#112422" strokeWidth="1.5" />
          <ellipse cx="164" cy="74" rx="20" ry="7" fill="#d9f99d" stroke="#112422" strokeWidth="1.5" />

          {/* Floating Coin */}
          <circle cx="164" cy="48" r="15" fill="#112422" />
          <circle cx="162" cy="46" r="14" fill="#d9f99d" stroke="#112422" strokeWidth="1.5" />
          <text x="162" y="50.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#112422">
            ★
          </text>
        </svg>
      );
  }
}