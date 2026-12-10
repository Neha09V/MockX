
import express from "express";
import multer from "multer";
import { protect } from "../middleware/auth.js";
import Interview from "../models/Interview.js";
import {
  extractResumeText,
  generateQuestionsAI,
  generateNextTurnAI,
  evaluateInterviewAI,
} from "../utils/aiService.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.mimetype === "application/x-pdf" ||
      file.originalname?.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF resumes are allowed."));
    }
  },
});

// POST /api/interviews/generate -> Returns Q1 + session metadata
router.post(
  "/generate",
  protect,
  upload.single("resume"),
  async (req, res) => {
    try {
      if (req.user.credits <= 0) {
        return res.status(403).json({
          message: "You have 0 interview credits remaining.",
        });
      }

      const role = req.body.role || "Software Developer (SDE-1)";
      const level = req.body.level || "Fresher / Entry";
      const interviewType = req.body.interviewType || "Mixed";
      const totalQuestions = Math.min(
        10,
        Math.max(1, Number(req.body.questionCount) || 5)
      );

      let customQuestions = [];
      if (req.body.customQuestions) {
        try {
          customQuestions = Array.isArray(req.body.customQuestions)
            ? req.body.customQuestions
            : JSON.parse(req.body.customQuestions);
        } catch {
          customQuestions = [];
        }
      }

      let resumeText = "";
      if (req.file) {
        resumeText = await extractResumeText(req.file.buffer);
      }

      const { openingQuestion, remainingCustomQuestions } =
        await generateQuestionsAI({
          role,
          level,
          interviewType,
          customQuestions,
          resumeText,
        });

      res.json({
        mode: resumeText ? "resume" : "title",
        questions: [openingQuestion],
        totalQuestions,
        remainingCustomQuestions,
        resumeText,
      });
    } catch (err) {
      console.error("Generate interview error:", err);
      res
        .status(500)
        .json({ message: err.message || "Failed to generate question." });
    }
  }
);

// POST /api/interviews/next-turn -> Dynamic Follow-Up Interrogation
router.post("/next-turn", protect, async (req, res) => {
  try {
    const {
      role = "Software Developer (SDE-1)",
      level = "Fresher / Entry",
      interviewType = "Mixed",
      resumeText = "",
      history = [],
      remainingCustomQuestions = [],
      consecutiveFollowUps = 0,
    } = req.body;

    const nextTurn = await generateNextTurnAI({
      role,
      level,
      interviewType,
      resumeText,
      history,
      remainingCustomQuestions,
      consecutiveFollowUps,
    });

    res.json(nextTurn);
  } catch (err) {
    console.error("Next turn error:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to generate next question." });
  }
});

// POST /api/interviews/evaluate
router.post("/evaluate", protect, async (req, res) => {
  try {
    const {
      mode = "title",
      role,
      level,
      interviewType,
      resumeText = "",
      durationSeconds = 0,
      answers,
    } = req.body;

    if (!Array.isArray(answers) || answers.length === 0) {
      return res
        .status(400)
        .json({ message: "Completed answers are required for evaluation." });
    }

    const evaluation = await evaluateInterviewAI({
      role,
      level,
      interviewType,
      answers,
    });

    const enrichedAnswers = answers.map((item, idx) => ({
      question: item.question,
      answer: item.answer,
      wordCount: item.wordCount || 0,
      durationSeconds: item.durationSeconds || 0,
      ...(item.delivery ? { delivery: item.delivery } : {}),
      score: evaluation.perQuestion?.[idx]?.score ?? evaluation.overallScore,
      feedback: evaluation.perQuestion?.[idx]?.feedback ?? "",
    }));

    const interview = await Interview.create({
      user: req.user._id,
      mode,
      role,
      level,
      interviewType,
      resumeText,
      durationSeconds,
      answers: enrichedAnswers,
      overallScore: evaluation.overallScore,
      metrics: evaluation.metrics,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
    });

    req.user.credits = Math.max(0, req.user.credits - 1);
    await req.user.save();

    res.status(201).json({
      interview,
      credits: req.user.credits,
    });
  } catch (err) {
    console.error("Evaluate interview error:", err);
    res.status(500).json({ message: "Failed to evaluate interview." });
  }
});

// GET /api/interviews/history
router.get("/history", protect, async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select("-resumeText");

    res.json({
      interviews,
      credits: req.user.credits,
    });
  } catch (err) {
    console.error("Fetch history error:", err);
    res.status(500).json({ message: "Failed to load interview history." });
  }
});

export default router;