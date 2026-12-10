export type PacingLabel = "Too brief" | "Slow" | "Steady" | "Fast";

export interface SpeechDeliveryMetrics {
  wordCount: number;
  durationSeconds: number;
  wpm: number;
  fillerCount: number;
  fillerRatePercent: number;
  detectedFillers: Record<string, number>;
  pacing: PacingLabel;
  deliveryScore: number; // 0 to 10
  feedback: string;
}

const FILLER_PATTERNS: { label: string; regex: RegExp }[] = [
  { label: "um", regex: /\b(um+|uhh?)\b/gi },
  { label: "er", regex: /\b(er+|hmm+)\b/gi },
  { label: "basically", regex: /\bbasically\b/gi },
  { label: "actually", regex: /\bactually\b/gi },
  { label: "literally", regex: /\bliterally\b/gi },
  { label: "you know", regex: /\byou know\b/gi },
  { label: "i mean", regex: /\bi mean\b/gi },
  { label: "kind of", regex: /\b(kind of|sort of)\b/gi },
];

export function analyzeSpeechDelivery(
  transcript: string,
  durationSeconds: number
): SpeechDeliveryMetrics {
  const cleaned = (transcript || "").trim();
  const safeDuration =
    Number.isFinite(durationSeconds) && durationSeconds > 0
      ? Math.round(durationSeconds)
      : 0;

  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  if (wordCount === 0 || safeDuration === 0) {
    return {
      wordCount,
      durationSeconds: safeDuration,
      wpm: 0,
      fillerCount: 0,
      fillerRatePercent: 0,
      detectedFillers: {},
      pacing: "Too brief",
      deliveryScore: 0,
      feedback: "No spoken response captured for delivery analysis.",
    };
  }

  // Count filler words/phrases
  const detectedFillers: Record<string, number> = {};
  let fillerCount = 0;

  for (const { label, regex } of FILLER_PATTERNS) {
    const matches = cleaned.match(regex);
    if (matches && matches.length > 0) {
      detectedFillers[label] = (detectedFillers[label] || 0) + matches.length;
      fillerCount += matches.length;
    }
  }

  const wpm = Math.round((wordCount / safeDuration) * 60);
  const fillerRatePercent = Number(((fillerCount / wordCount) * 100).toFixed(1));

  // Avoid skewed WPM ratings on ultra-short snippets
  if (wordCount < 8 || safeDuration < 4) {
    return {
      wordCount,
      durationSeconds: safeDuration,
      wpm,
      fillerCount,
      fillerRatePercent,
      detectedFillers,
      pacing: "Too brief",
      deliveryScore: 5,
      feedback: "Answer was too short to evaluate pacing reliably. Aim for 30–60 seconds.",
    };
  }

  // Ideal technical interview speaking pace: 110–165 WPM
  let pacing: PacingLabel = "Steady";
  let pacePenalty = 0;

  if (wpm < 110) {
    pacing = "Slow";
    pacePenalty = Math.min(2.5, ((110 - wpm) / 40) * 2);
  } else if (wpm > 165) {
    pacing = "Fast";
    pacePenalty = Math.min(2.5, ((wpm - 165) / 45) * 2);
  }

  // Penalize filler density above 2%
  const fillerPenalty =
    fillerRatePercent > 2 ? Math.min(3.5, (fillerRatePercent - 2) * 0.45) : 0;

  const rawScore = Math.max(1, Math.min(10, 10 - pacePenalty - fillerPenalty));
  const deliveryScore = Number(rawScore.toFixed(1));

  let feedback = `Clear, steady delivery at ${wpm} WPM.`;
  if (pacing === "Fast") {
    feedback = `Speaking quickly (${wpm} WPM). Pause briefly between key points.`;
  } else if (pacing === "Slow") {
    feedback = `Measured pace (${wpm} WPM). Keep transitions crisp to maintain momentum.`;
  }
  if (fillerCount >= 3) {
    feedback += ` Try trimming ${fillerCount} filler words.`;
  }

  return {
    wordCount,
    durationSeconds: safeDuration,
    wpm,
    fillerCount,
    fillerRatePercent,
    detectedFillers,
    pacing,
    deliveryScore,
    feedback,
  };
}