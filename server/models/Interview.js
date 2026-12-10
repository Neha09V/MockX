

import mongoose from "mongoose";

const deliverySchema = new mongoose.Schema(
  {
    wordCount: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
    wpm: { type: Number, default: 0 },
    fillerCount: { type: Number, default: 0 },
    fillerRatePercent: { type: Number, default: 0 },
    pacing: { type: String, default: "Steady" },
    deliveryScore: { type: Number, default: 0 },
    feedback: { type: String, default: "" },
  },
  { _id: false }
);

const answerSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  wordCount: { type: Number, default: 0 },
  durationSeconds: { type: Number, default: 0 },
  delivery: { type: deliverySchema, default: undefined },
  score: { type: Number, default: 0 },
  feedback: { type: String, default: "" },
});

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    mode: {
      type: String,
      enum: ["resume", "title"],
      default: "title",
    },
    role: { type: String, required: true },
    level: { type: String, default: "Fresher / Entry" },
    interviewType: { type: String, default: "Mixed" },
    resumeText: { type: String, default: "" },
    durationSeconds: { type: Number, default: 0 },
    answers: [answerSchema],
    overallScore: { type: Number, default: 0 },
    metrics: {
      technicalDepth: { type: Number, default: 0 },
      clarity: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
    },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Interview", interviewSchema);