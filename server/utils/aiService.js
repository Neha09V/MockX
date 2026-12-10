
import * as pdfParseModule from "pdf-parse";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

const HR_FALLBACKS = [
  "Tell me about a project where requirements changed mid-way or a deadline was tight. How did you reprioritize and deliver?",
  "Describe a time you disagreed with a teammate or mentor on a technical or design decision. How did you resolve it?",
  "Walk me through a mistake or bug you introduced in a project. How did you own it, fix it, and prevent it from happening again?",
  "What motivates you about this role, and what kind of engineering culture helps you do your best work?",
  "Tell me about a time you had to learn an unfamiliar tool or codebase quickly under pressure. What was your approach?",
];

const ROLE_PROFILES = {
  frontend: {
    focus:
      "Focus strictly on React rendering lifecycle, hooks (useEffect, useMemo, useCallback), state management, virtual DOM reconciliation, browser performance (bundle splitting, Core Web Vitals), accessibility, and frontend API integration. Do not ask pure database administration or backend server questions.",
    fallbacks: [
      "How does React's reconciliation process decide when to re-render a component tree, and how do you prevent unnecessary re-renders?",
      "Explain a subtle bug caused by stale closures or dependency arrays in useEffect, and how you resolved it.",
      "How do you choose between local component state, Context API, and an external store like Redux Toolkit or Zustand in a growing React app?",
      "Walk through how you diagnose and improve slow initial page load and layout shift in a React single-page application.",
      "How do you handle race conditions, request cancellation, and optimistic UI updates when fetching data from REST APIs?",
    ],
  },
  python: {
    focus:
      "Focus strictly on Python internals (GIL, memory management, generators, decorators, context managers), concurrency (asyncio vs multiprocessing vs threading), Python backend frameworks (FastAPI, Django, Flask), data structures, and pytest workflows.",
    fallbacks: [
      "How does Python's Global Interpreter Lock (GIL) affect CPU-bound versus I/O-bound workloads, and how do you architect around it?",
      "Explain how generators and iterators reduce memory overhead when processing large datasets or streaming responses in Python.",
      "Compare asyncio in FastAPI against multi-worker WSGI/ASGI deployments when handling high-concurrency I/O requests.",
      "How do Python decorators and context managers work under the hood, and where have you built custom ones?",
      "Walk through how you structure schema validation (Pydantic), dependency injection, and unit testing in a Python service.",
    ],
  },
  backend: {
    focus:
      "Focus strictly on Node.js event loop internals, non-blocking I/O, Express REST API design, database indexing and transactions (SQL vs MongoDB), Redis caching, authentication (JWT/OAuth), rate limiting, and horizontal scalability.",
    fallbacks: [
      "Walk through the phases of the Node.js event loop and explain how CPU-heavy tasks block concurrent incoming requests.",
      "How do you design idempotent REST APIs and handle partial failures across database writes and external service calls?",
      "What concrete trade-offs guide your choice between a relational database like MySQL and a document store like MongoDB?",
      "How do you combine Redis caching and database indexing to lower p95 API latency without serving stale data?",
      "How do you implement secure JWT authentication, refresh token rotation, and owner-based authorization in Express?",
    ],
  },
  fullstack: {
    focus:
      "Cover end-to-end system ownership across React/TypeScript UI state, Node.js/Express REST APIs, relational/NoSQL schema modeling, authentication flows, caching, and deployment trade-offs.",
    fallbacks: [
      "Walk me through the end-to-end architecture of your flagship full-stack project—from UI state down to database schema and caching.",
      "How do you design validation, error contracts, and auth boundaries between a React frontend and an Express/Node backend?",
      "What trade-offs did you make between SQL and NoSQL data modeling in your recent full-stack application?",
      "Describe an integration bottleneck across frontend and backend layers and how you isolated and fixed it.",
      "How do you protect a full-stack web application against XSS, CSRF, broken access control, and injection attacks?",
    ],
  },
  sde1: {
    focus:
      "Focus on core entry-level SDE-1 fundamentals: data structures and algorithmic time/space complexity, object-oriented design, clean modular code, systematic debugging, database trade-offs, and production edge cases.",
    fallbacks: [
      "Walk me through a key project you built and explain the toughest algorithmic or architectural trade-off you made.",
      "How do you analyze time and space complexity when optimizing a slow search or filtering feature in an application?",
      "How do you structure your debugging workflow when an API suddenly spikes in latency or throws 500 errors?",
      "Explain how you apply core OOP principles and separation of concerns so new features do not break existing modules.",
      "Tell me about a subtle edge case or concurrency bug you caught during testing before it reached users.",
    ],
  },
};

function resolveRoleGuidance(
  role = "Software Developer (SDE-1)",
  interviewType = "Mixed"
) {
  const normalizedRole = role.toLowerCase();
  const normalizedType = (interviewType || "Mixed").toLowerCase();

  let baseProfile = {
    focus: `Focus strictly on the core technologies, architecture patterns, and practical debugging scenarios expected for a ${role}.`,
    fallbacks: ROLE_PROFILES.sde1.fallbacks,
  };

  if (normalizedRole.includes("frontend") || normalizedRole.includes("react")) {
    baseProfile = ROLE_PROFILES.frontend;
  } else if (
    normalizedRole.includes("python") ||
    normalizedRole.includes("django") ||
    normalizedRole.includes("fastapi")
  ) {
    baseProfile = ROLE_PROFILES.python;
  } else if (
    normalizedRole.includes("backend") ||
    normalizedRole.includes("node")
  ) {
    baseProfile = ROLE_PROFILES.backend;
  } else if (
    normalizedRole.includes("full-stack") ||
    normalizedRole.includes("fullstack") ||
    normalizedRole.includes("full stack")
  ) {
    baseProfile = ROLE_PROFILES.fullstack;
  } else if (
    normalizedRole.includes("sde") ||
    normalizedRole.includes("software developer")
  ) {
    baseProfile = ROLE_PROFILES.sde1;
  }

  if (normalizedType === "hr") {
    return {
      focus: `Conduct a behavioral and HR round for a ${role}. Ask STAR-method questions about project ownership, teamwork, handling ambiguity, deadlines, feedback, and motivation. Do NOT ask low-level coding, syntax, or algorithm trivia.`,
      fallbacks: HR_FALLBACKS,
    };
  }

  if (normalizedType === "mixed") {
    return {
      focus: `Conduct a balanced Mixed round (~70% technical depth, ~30% behavioral/HR ownership) for a ${role}. Technical questions: ${baseProfile.focus} Behavioral questions: probe teamwork, decision trade-offs, and ownership under pressure.`,
      fallbacks: [
        baseProfile.fallbacks[0],
        HR_FALLBACKS[0],
        baseProfile.fallbacks[1],
        HR_FALLBACKS[1],
        baseProfile.fallbacks[2],
      ],
    };
  }

  return baseProfile;
}

export async function extractResumeText(fileBuffer) {
  try {
    let rawText = "";

    if (typeof pdfParseModule.PDFParse === "function") {
      const parser = new pdfParseModule.PDFParse({
        data: new Uint8Array(fileBuffer),
      });
      const result = await parser.getText();
      rawText = result?.text || "";
      if (typeof parser.destroy === "function") {
        await parser.destroy();
      }
    } else {
      const legacyParse = pdfParseModule.default || pdfParseModule;
      const result = await legacyParse(fileBuffer);
      rawText = result?.text || "";
    }

    return rawText.replace(/\s+/g, " ").trim().slice(0, 8000);
  } catch (err) {
    console.error("PDF parse error:", err.message);
    return "";
  }
}

async function callGeminiJSON(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return null;
  }

  try {
    const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.75,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Gemini API error:", res.status, errText);
      return null;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    return JSON.parse(cleanedJson);
  } catch (err) {
    console.error("Gemini request failed:", err.message);
    return null;
  }
}

export async function generateQuestionsAI({
  role,
  level,
  interviewType,
  customQuestions = [],
  resumeText = "",
}) {
  if (customQuestions.length > 0) {
    return {
      openingQuestion: customQuestions[0],
      remainingCustomQuestions: customQuestions.slice(1),
    };
  }

  const guidance = resolveRoleGuidance(role, interviewType);
  const isHR = (interviewType || "").toLowerCase() === "hr";

  const prompt = `
You are an experienced, sharp interviewer conducting a live mock interview.
Generate ONLY the single best opening interview question (Question 1) tailored strictly to the Target Role and Interview Focus below.

Target Role: ${role}
Experience Level: ${level}
Interview Focus: ${interviewType}
Round Requirement: ${guidance.focus}
${
  resumeText
    ? isHR
      ? `Candidate Resume:\n"""${resumeText}"""\nPick a specific project, internship, or leadership experience from this resume and ask a behavioral/HR opening question about ownership, collaboration, or challenges faced on it.`
      : `Candidate Resume:\n"""${resumeText}"""\nSelect a project, library, or experience from this resume that aligns with the Target Role (${role}) and ask a concrete opening question about it.`
    : `No resume uploaded — ask a practical, role-specific ${interviewType} opening question for a ${level} ${role}.`
}

Return ONLY a JSON object in this exact format:
{
  "question": "Your single opening interview question"
}
`;

  const aiResult = await callGeminiJSON(prompt);
  const openingQuestion =
    typeof aiResult?.question === "string" && aiResult.question.trim()
      ? aiResult.question.trim()
      : guidance.fallbacks[0];

  return {
    openingQuestion,
    remainingCustomQuestions: [],
  };
}

export async function generateNextTurnAI({
  role,
  level,
  interviewType,
  resumeText = "",
  history = [],
  remainingCustomQuestions = [],
  consecutiveFollowUps = 0,
}) {
  const guidance = resolveRoleGuidance(role, interviewType);
  const lastTurn = history[history.length - 1];
  const askedSet = new Set(
    history.map((h) => (h.question || "").trim().toLowerCase())
  );

  const transcriptText = history
    .map(
      (h, idx) =>
        `Q${idx + 1}: ${h.question}\nCandidate Answer (${h.wordCount || 0} words): ${h.answer}`
    )
    .join("\n\n");

  const allowFollowUp = consecutiveFollowUps < 2 && Boolean(lastTurn);

  const prompt = `
You are a realistic, sharp interviewer conducting an adaptive mock interview for a ${level} ${role} (${interviewType} round).
Round Requirement: ${guidance.focus}

${resumeText ? `Candidate Resume Context:\n"""${resumeText}"""\n` : ""}
Conversation Transcript So Far:
${transcriptText}

${
  remainingCustomQuestions.length > 0
    ? `Queued Custom Topics to Cover: ${JSON.stringify(remainingCustomQuestions)}\n`
    : ""
}
Decision Rules:
1. Keep every question strictly aligned with the Target Role (${role}) and Interview Focus (${interviewType}) above.
2. Analyze the candidate's MOST RECENT answer above.
3. ${
    allowFollowUp
      ? "If the candidate's last answer was brief, vague, relied on buzzwords, or skipped concrete examples/trade-offs, set \"isFollowUp\": true and ask a sharp, direct follow-up question probing a specific claim or gap in what they just said."
      : "You have already probed this topic enough — set \"isFollowUp\": false and pivot to a distinct new topic within the round scope."
  }
4. If the last answer was thorough, concrete, and well-reasoned, set "isFollowUp": false and move to a fresh, non-overlapping question for ${role} (${interviewType} focus).
5. Do not repeat or paraphrase any question already in the transcript above.

Return ONLY a JSON object in this exact format:
{
  "question": "Next question to ask the candidate",
  "isFollowUp": true,
  "focusTag": "2-3 word topic label (e.g. React Hooks, Team Conflict, System Ownership)"
}
`;

  const aiResult = await callGeminiJSON(prompt);

  if (
    aiResult &&
    typeof aiResult.question === "string" &&
    aiResult.question.trim()
  ) {
    return {
      question: aiResult.question.trim(),
      isFollowUp: Boolean(aiResult.isFollowUp) && allowFollowUp,
      focusTag:
        typeof aiResult.focusTag === "string" && aiResult.focusTag.trim()
          ? aiResult.focusTag.trim()
          : aiResult.isFollowUp
            ? "Follow-Up Probe"
            : interviewType,
    };
  }

  if (
    allowFollowUp &&
    lastTurn &&
    (lastTurn.wordCount || 0) < 25 &&
    !lastTurn.answer.startsWith("(Skipped")
  ) {
    const isHR = (interviewType || "").toLowerCase() === "hr";
    return {
      question: isHR
        ? "Can you walk me through the specific actions you personally took and what the measurable outcome or lesson was?"
        : "You kept that fairly brief — walk me through the specific edge cases, trade-offs, and failure scenarios you would handle in production for that approach.",
      isFollowUp: true,
      focusTag: "Depth Probe",
    };
  }

  if (remainingCustomQuestions.length > 0) {
    return {
      question: remainingCustomQuestions[0],
      isFollowUp: false,
      focusTag: "Custom Prompt",
    };
  }

  const unusedFallback =
    guidance.fallbacks.find((q) => !askedSet.has(q.toLowerCase())) ||
    guidance.fallbacks[history.length % guidance.fallbacks.length];

  return {
    question: unusedFallback,
    isFollowUp: false,
    focusTag: interviewType,
  };
}

export async function evaluateInterviewAI({
  role,
  level,
  interviewType,
  answers,
}) {
  const guidance = resolveRoleGuidance(role, interviewType);

  const qaBlock = answers
    .map((item, i) => {
      const deliveryNote =
        item.delivery && item.delivery.wordCount > 0
          ? ` | Delivery: ${item.delivery.wpm} WPM (${item.delivery.pacing}), ${item.delivery.fillerCount} fillers, delivery score ${item.delivery.deliveryScore}/10`
          : "";
      return `Q${i + 1}: ${item.question}\nCandidate Answer (${item.wordCount || 0} words${deliveryNote}): ${item.answer}`;
    })
    .join("\n\n");

  const prompt = `
Evaluate this mock interview for a ${level} ${role} (${interviewType} round).
Round Evaluation Standard: ${guidance.focus}

Transcript:
${qaBlock}

Score fairly on a 0 to 10 scale (one decimal place) based on depth expected for a ${level} ${role} in a ${interviewType} round. Factor any recorded speaking pace (WPM) and filler-word counts into the "confidence" metric. Be specific and constructive.
Return ONLY a JSON object in this exact format:
{
  "overallScore": 7.8,
  "metrics": {
    "technicalDepth": 8.0,
    "clarity": 7.6,
    "confidence": 7.8
  },
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Improvement 1", "Improvement 2"],
  "perQuestion": [
    { "score": 8.0, "feedback": "Brief 1-sentence feedback for Q1" }
  ]
}
`;

  const aiResult = await callGeminiJSON(prompt);

  if (aiResult && typeof aiResult.overallScore === "number") {
    return aiResult;
  }

  const avgWords =
    answers.reduce((sum, a) => sum + (a.wordCount || 0), 0) /
    Math.max(1, answers.length);
  const base = Math.min(9.2, Math.max(5.2, +(avgWords / 5.5).toFixed(1)));

  const scoredDeliveries = answers.filter(
    (a) => a.delivery && a.delivery.deliveryScore > 0
  );
  const avgDelivery =
    scoredDeliveries.length > 0
      ? +(
          scoredDeliveries.reduce((sum, a) => sum + a.delivery.deliveryScore, 0) /
          scoredDeliveries.length
        ).toFixed(1)
      : +(base + 0.1).toFixed(1);

  return {
    overallScore: base,
    metrics: {
      technicalDepth: base,
      clarity: +(base - 0.2).toFixed(1),
      confidence: avgDelivery,
    },
    strengths: [
      "Addressed every prompt directly without skipping.",
      "Demonstrated structured reasoning across responses.",
    ],
    improvements: [
      "Back up claims with concrete examples, metrics, or trade-offs.",
      "Keep answers structured from situation/context to outcome.",
    ],
    perQuestion: answers.map((a) => ({
      score: Math.min(9.5, Math.max(5.0, +((a.wordCount || 15) / 5).toFixed(1))),
      feedback:
        "Good structure; consider adding a concrete real-world example or metric.",
    })),
  };
}