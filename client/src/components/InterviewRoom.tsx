
import styles from "./InterviewRoom.module.css";

type BarsProps = {
  className: string;
  x: number;
  y: number;
  height: number;
  fill: string;
  delays: number[];
};

function Bars({ className, x, y, height, fill, delays }: BarsProps) {
  return (
    <g className={className} transform={`translate(${x} ${y})`} fill={fill}>
      {delays.map((d, i) => (
        <rect
          key={i}
          className={styles.bar}
          x={i * 14}
          y={0}
          width={7}
          height={height}
          rx={3.5}
          style={{ animationDelay: `${d}s` }}
        />
      ))}
    </g>
  );
}

export default function InterviewRoom() {
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 800 450"
      role="img"
      aria-label="An AI interviewer asks a question, the candidate answers, and a feedback score appears."
    >
      {/* room */}
      <rect width="800" height="450" fill="#10262e" />
      <rect y="330" width="800" height="120" fill="#0a1a20" />
      <rect x="560" y="50" width="190" height="150" rx="8" fill="#1b3d4a" />
      <rect x="570" y="60" width="82" height="130" fill="#2a5f73" />
      <rect x="658" y="60" width="82" height="130" fill="#23506a" />
      <circle cx="700" cy="110" r="14" fill="#f5c451" opacity=".8" />

      {/* wall board */}
      <rect x="60" y="70" width="170" height="100" rx="6" fill="#0b1a20" stroke="#2a4a55" />
      <text x="75" y="98" fontSize="13" fill="#8fa9ae">Round 2 · System Design</text>
      <rect x="75" y="112" width="120" height="6" rx="3" fill="#1f3c46" />
      <rect x="75" y="112" width="70" height="6" rx="3" fill="#5ee0b6" />
      <rect x="75" y="132" width="120" height="6" rx="3" fill="#1f3c46" />
      <rect x="75" y="132" width="40" height="6" rx="3" fill="#f5c451" />

      {/* REC badge */}
      <circle className={styles.rec} cx="372" cy="40" r="5" fill="#ff6b6b" />
      <text x="384" y="45" fontSize="13" fill="#e8f1f2">REC 00:12</text>

      <ellipse cx="400" cy="350" rx="260" ry="26" fill="#f5c451" opacity=".07" />

      {/* AI interviewer */}
      <g>
        <rect x="120" y="255" width="130" height="95" rx="28" fill="#dfe8ea" />
        <g className={styles.nod}>
          <circle cx="185" cy="215" r="42" fill="#c9d6d9" />
          <rect x="160" y="205" width="50" height="22" rx="11" fill="#0b1a20" />
          <circle className={styles.blink} cx="175" cy="216" r="4" fill="#5ee0b6" />
          <circle className={styles.blink} cx="195" cy="216" r="4" fill="#5ee0b6" />
        </g>
        <Bars className={styles.wq} x={150} y={280} height={30} fill="#5ee0b6" delays={[0, 0.1, 0.2, 0.05, 0.15]} />
        <text x="185" y="172" textAnchor="middle" fontSize="12" fill="#5ee0b6">AI Interviewer</text>
      </g>

      {/* candidate */}
      <g>
        <rect x="520" y="255" width="130" height="95" rx="28" fill="#8a7cf5" />
        <circle cx="585" cy="215" r="42" fill="#c98f6b" />
        <path d="M543 210c0-34 84-34 84 0c-14-16-70-16-84 0z" fill="#2a1d1a" />
        <circle className={styles.blink} cx="572" cy="220" r="4" fill="#1a1210" />
        <circle className={styles.blink} cx="598" cy="220" r="4" fill="#1a1210" />
        <path d="M574 238q11 8 22 0" stroke="#7a3d2b" strokeWidth="3" fill="none" strokeLinecap="round" />
        <Bars className={styles.wa} x={556} y={285} height={24} fill="#ffffff" delays={[0.05, 0.15, 0, 0.2]} />
        <text x="585" y="172" textAnchor="middle" fontSize="12" fill="#c9c4ff">Candidate</text>
      </g>

      {/* table + laptop */}
      <rect x="90" y="340" width="620" height="18" rx="9" fill="#2b4a55" />
      <rect x="520" y="316" width="86" height="26" rx="3" fill="#1a2f38" />
      <circle cx="563" cy="329" r="3" fill="#f5c451" />

      {/* question bubble */}
      <g className={styles.q} opacity="0">
        <rect x="215" y="60" width="270" height="62" rx="16" fill="#e8f1f2" />
        <path d="M240 122l-10 20 28-20z" fill="#e8f1f2" />
        <text x="232" y="86" fontSize="15" fontWeight="700" fill="#0b1a20">How would you design a</text>
        <text x="232" y="106" fontSize="15" fontWeight="700" fill="#0b1a20">URL shortener at scale?</text>
      </g>

      {/* answer bubble */}
      <g className={styles.a} opacity="0">
        <rect x="330" y="60" width="270" height="62" rx="16" fill="#8a7cf5" />
        <path d="M560 122l10 20-28-20z" fill="#8a7cf5" />
        <text x="346" y="86" fontSize="15" fontWeight="700" fill="#fff">I'd hash the URL, store it in a</text>
        <text x="346" y="106" fontSize="15" fontWeight="700" fill="#fff">key-value store, and add a cache.</text>
      </g>

      {/* feedback card */}
      <g className={styles.f} opacity="0">
        <rect x="275" y="46" width="265" height="84" rx="16" fill="#0b1a20" stroke="#5ee0b6" strokeWidth="2" />
        <g transform="translate(293 62)">
          <circle cx="26" cy="26" r="22" fill="none" stroke="#1f3c46" strokeWidth="6" />
          <circle
            className={styles.ring}
            cx="26" cy="26" r="22"
            fill="none" stroke="#5ee0b6" strokeWidth="6" strokeLinecap="round"
            transform="rotate(-90 26 26)"
          />
          <text x="26" y="31" textAnchor="middle" fontSize="14" fontWeight="700" fill="#e8f1f2">8.2</text>
        </g>
        <text x="358" y="82" fontSize="14" fontWeight="700" fill="#e8f1f2">Clear structure</text>
        <text x="358" y="102" fontSize="12.5" fill="#f5c451">Add: scaling the database</text>
      </g>
    </svg>
  );
}