export type InterviewFocus = "Technical" | "Behavioral" | "Mixed";

const TECHNICAL_BY_ROLE: Record<string, string[]> = {
  "Software Developer (SDE-1)": [
    "How do you decide between a relational database like MySQL and a NoSQL database like MongoDB?",
    "If an API endpoint suddenly becomes slow under heavy traffic, how would you diagnose and optimize it?",
    "Explain the difference between a process and a thread, and when multithreading can actually hurt performance.",
    "What happens step by step from the moment you type a URL in the browser until the page renders?",
    "How do you prevent race conditions when two users try to book the last available slot at the same time?",
    "Explain indexing in databases. When can adding an index slow down your application?",
    "What is the difference between authentication and authorization? How would you secure a REST API?",
    "How do you handle error logging and edge cases in production code?",
  ],
  "Frontend Developer": [
    "How does React's reconciliation and Virtual DOM work, and why are stable keys important in lists?",
    "Explain how you would optimize a slow React page that re-renders too frequently.",
    "What is the difference between CSS Flexbox and CSS Grid, and when do you choose each?",
    "How do you handle state management across a large React app without causing prop drilling?",
    "Explain CORS, why browsers enforce it, and how you fix a CORS error properly.",
    "What are Core Web Vitals, and what practical steps improve Largest Contentful Paint (LCP)?",
    "How do you make a web application accessible (a11y) for keyboard and screen-reader users?",
  ],
  "Backend Developer": [
    "Design a rate limiter for a public API. What algorithm and storage would you use?",
    "Explain ACID properties in databases and give a real-world example where a transaction is critical.",
    "How does caching with Redis work, and how do you handle cache invalidation?",
    "What is the difference between horizontal and vertical scaling, and what challenges come with horizontal scaling?",
    "How do you design idempotent APIs so duplicate payment or booking requests don't cause double charges?",
    "Explain how JWT authentication works and how you handle token expiration or revocation.",
    "What is the N+1 query problem, and how do you detect and fix it?",
  ],
  "Full-Stack Developer": [
    "Walk through how you structure a full-stack project so frontend and backend stay maintainable as it grows.",
    "How do you securely handle file uploads (like resumes or images) from a React frontend to a Node.js backend?",
    "How do you decide what validation belongs on the frontend versus the backend?",
    "Explain how you would design a real-time notification feature using WebSockets or Server-Sent Events.",
    "How do you prevent common web vulnerabilities like XSS, CSRF, and NoSQL/SQL injection?",
    "Describe how you would deploy a Node.js + React + MongoDB app with zero-downtime updates.",
    "How do you debug an issue when the frontend shows a 500 error from your API?",
  ],
  "Data Analyst": [
    "Explain the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN with an example.",
    "How do you handle missing values, duplicates, and outliers in a messy dataset?",
    "What is the difference between WHERE and HAVING in SQL?",
    "How would you investigate a sudden 20% drop in daily active users on an e-commerce app?",
    "Explain the difference between correlation and causation with a business example.",
    "When would you use a median instead of a mean to report a metric to stakeholders?",
  ],
};

const BEHAVIORAL_QUESTIONS: string[] = [
  "Walk me through a project you are most proud of and the hardest technical challenge you solved in it.",
  "Tell me about a time you debugged a tricky bug. What was your step-by-step approach?",
  "Describe a situation where you had to learn a new technology or tool quickly under a deadline.",
  "Tell me about a time you disagreed with a teammate's technical approach. How did you resolve it?",
  "Describe a mistake or failure in a project. What went wrong and what did you change afterward?",
  "How do you prioritize tasks when you have multiple urgent deadlines at the same time?",
  "Tell me about a time you received tough feedback and how you acted on it.",
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateInterviewQuestions(
  role: string,
  focus: InterviewFocus,
  count: number,
  customQuestions: string[]
): string[] {
  const cleanedCustom = customQuestions
    .map((q) => q.trim())
    .filter((q) => q.length > 0);

  const techPool =
    TECHNICAL_BY_ROLE[role] || TECHNICAL_BY_ROLE["Software Developer (SDE-1)"];

  let pool: string[] = [];
  if (focus === "Technical") {
    pool = shuffle(techPool);
  } else if (focus === "Behavioral") {
    pool = shuffle(BEHAVIORAL_QUESTIONS);
  } else {
    // Mixed: interleave technical and behavioral
    const tech = shuffle(techPool);
    const beh = shuffle(BEHAVIORAL_QUESTIONS);
    const maxLen = Math.max(tech.length, beh.length);
    for (let i = 0; i < maxLen; i++) {
      if (tech[i]) pool.push(tech[i]);
      if (beh[i]) pool.push(beh[i]);
    }
  }

  // Put user's custom questions first, then fill the rest up to `count`
  const remainingNeeded = Math.max(0, count - cleanedCustom.length);
  const selected = [...cleanedCustom, ...pool.slice(0, remainingNeeded)];

  return selected.slice(0, Math.max(count, cleanedCustom.length));
}