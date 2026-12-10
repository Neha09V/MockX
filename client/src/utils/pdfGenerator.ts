
export interface EvaluatedAnswer {
  _id?: string;
  question: string;
  answer: string;
  wordCount: number;
  durationSeconds?: number;
  delivery?: {
    wordCount: number;
    durationSeconds: number;
    wpm: number;
    fillerCount: number;
    fillerRatePercent: number;
    pacing: string;
    deliveryScore: number;
    feedback: string;
  };
  score: number;
  feedback: string;
}

export interface InterviewRecord {
  _id: string;
  mode: "resume" | "title";
  role: string;
  level: string;
  interviewType: string;
  durationSeconds: number;
  answers: EvaluatedAnswer[];
  overallScore: number;
  metrics: {
    technicalDepth: number;
    clarity: number;
    confidence: number;
  };
  strengths: string[];
  improvements: string[];
  createdAt: string;
}

function sanitizePdfText(input: string): string {
  return (input || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfLiteral(text: string): string {
  return sanitizePdfText(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapLines(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [""];

  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class SimplePdfBuilder {
  private pages: string[][] = [[]];
  private cursorY = 735;
  private readonly leftMargin = 48;
  private readonly rightEdge = 564;
  private readonly bottomMargin = 58;

  private get currentStream(): string[] {
    return this.pages[this.pages.length - 1];
  }

  private ensureSpace(neededHeight: number) {
    if (this.cursorY - neededHeight < this.bottomMargin) {
      this.pages.push([]);
      this.cursorY = 740;
    }
  }

  drawBanner(title: string, subtitle: string) {
    // Dark forest-ink banner (#112422)
    this.currentStream.push("0.067 0.141 0.133 rg");
    this.currentStream.push("36 706 540 58 re f");

    // Title in white
    this.currentStream.push("1 1 1 rg");
    this.currentStream.push(
      `BT /F2 16 Tf ${this.leftMargin} 742 Td (${escapePdfLiteral(title)}) Tj ET`
    );

    // Subtitle in aqua
    this.currentStream.push("0.369 0.918 0.831 rg");
    this.currentStream.push(
      `BT /F1 9.5 Tf ${this.leftMargin} 722 Td (${escapePdfLiteral(subtitle)}) Tj ET`
    );

    this.cursorY = 684;
  }

  addDivider() {
    this.ensureSpace(14);
    this.currentStream.push("0.82 0.86 0.85 RG 0.75 w");
    this.currentStream.push(
      `${this.leftMargin} ${this.cursorY} m ${this.rightEdge} ${this.cursorY} l S`
    );
    this.cursorY -= 16;
  }

  addSectionHeading(heading: string) {
    this.ensureSpace(26);
    this.currentStream.push("0.051 0.580 0.533 rg");
    this.currentStream.push(
      `BT /F2 11.5 Tf ${this.leftMargin} ${this.cursorY} Td (${escapePdfLiteral(heading)}) Tj ET`
    );
    this.cursorY -= 17;
  }

  addKeyValueLine(label: string, value: string) {
    this.ensureSpace(16);
    this.currentStream.push("0.067 0.141 0.133 rg");
    this.currentStream.push(
      `BT /F2 10 Tf ${this.leftMargin} ${this.cursorY} Td (${escapePdfLiteral(label)}) Tj ET`
    );
    this.currentStream.push("0.22 0.31 0.30 rg");
    this.currentStream.push(
      `BT /F1 10 Tf ${this.leftMargin + 135} ${this.cursorY} Td (${escapePdfLiteral(value)}) Tj ET`
    );
    this.cursorY -= 15;
  }

  addParagraph(
    text: string,
    options: { bold?: boolean; fontSize?: number; indent?: number; muted?: boolean } = {}
  ) {
    const fontSize = options.fontSize || 10;
    const indent = options.indent || 0;
    const fontTag = options.bold ? "/F2" : "/F1";
    const maxChars = Math.floor((this.rightEdge - (this.leftMargin + indent)) / (fontSize * 0.53));
    const lines = wrapLines(text, maxChars);
    const lineHeight = fontSize + 4.5;

    for (const line of lines) {
      this.ensureSpace(lineHeight);
      this.currentStream.push(
        options.muted ? "0.31 0.40 0.39 rg" : "0.067 0.141 0.133 rg"
      );
      this.currentStream.push(
        `BT ${fontTag} ${fontSize} Tf ${this.leftMargin + indent} ${this.cursorY} Td (${escapePdfLiteral(line)}) Tj ET`
      );
      this.cursorY -= lineHeight;
    }
    this.cursorY -= 3;
  }

  addSpacer(height = 10) {
    this.cursorY -= height;
  }

  download(filename: string) {
    const totalPages = this.pages.length;
    this.pages.forEach((stream, index) => {
      stream.push("0.45 0.52 0.51 rg");
      stream.push(
        `BT /F1 8.5 Tf ${this.leftMargin} 32 Td (MockX Studio Report  |  Page ${index + 1} of ${totalPages}) Tj ET`
      );
    });

    const objects: Record<number, string> = {};
    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";

    const kidRefs: string[] = [];
    let nextId = 5;

    for (const streamLines of this.pages) {
      const pageId = nextId++;
      const contentId = nextId++;
      kidRefs.push(`${pageId} 0 R`);

      const streamBody = streamLines.join("\n");
      objects[pageId] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
      objects[contentId] =
        `<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream`;
    }

    objects[2] = `<< /Type /Pages /Kids [${kidRefs.join(" ")}] /Count ${this.pages.length} >>`;
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";

    const maxObjId = nextId - 1;
    let pdf = "%PDF-1.4\n";
    const offsets: number[] = new Array(maxObjId + 1).fill(0);

    for (let id = 1; id <= maxObjId; id++) {
      offsets[id] = pdf.length;
      pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
    }

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${maxObjId + 1}\n`;
    pdf += "0000000000 65535 f \n";
    for (let id = 1; id <= maxObjId; id++) {
      pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
    }

    pdf += `trailer\n<< /Size ${maxObjId + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    const bytes = new TextEncoder().encode(pdf);
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }
}

function slugifyRole(role: string): string {
  return (
    role
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 28) || "Interview"
  );
}

function formatDateLabel(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// PDF 1: Full Evaluation Scorecard Report
export function downloadScorecardPDF(
  interview: InterviewRecord,
  candidateName: string
) {
  const doc = new SimplePdfBuilder();
  const dateStr = formatDateLabel(interview.createdAt);
  const verdict =
    interview.overallScore >= 7.5
      ? "Strong Pass"
      : interview.overallScore >= 5.5
        ? "Lean Pass"
        : "Needs Practice";

  doc.drawBanner(
    "MockX - Evaluation Scorecard",
    `${interview.role}  |  ${interview.interviewType} Round  |  ${dateStr}`
  );

  doc.addSectionHeading("Candidate & Session Overview");
  doc.addKeyValueLine("Candidate:", candidateName);
  doc.addKeyValueLine("Target Role:", `${interview.role} (${interview.level})`);
  doc.addKeyValueLine(
    "Interview Mode:",
    interview.mode === "resume" ? "Resume-Based (PDF)" : "Title / Prompt-Based"
  );
  doc.addKeyValueLine(
    "Overall Score:",
    `${interview.overallScore.toFixed(1)} / 10  (${verdict})`
  );
  doc.addKeyValueLine(
    "Skill Breakdown:",
    `Depth: ${interview.metrics?.technicalDepth ?? interview.overallScore}/10   |   Clarity: ${interview.metrics?.clarity ?? interview.overallScore}/10   |   Confidence: ${interview.metrics?.confidence ?? interview.overallScore}/10`
  );

  doc.addDivider();

  if (interview.strengths?.length) {
    doc.addSectionHeading("Key Strengths");
    for (const s of interview.strengths) {
      doc.addParagraph(`* ${s}`, { indent: 8 });
    }
    doc.addSpacer(6);
  }

  if (interview.improvements?.length) {
    doc.addSectionHeading("Areas for Improvement");
    for (const imp of interview.improvements) {
      doc.addParagraph(`* ${imp}`, { indent: 8 });
    }
    doc.addSpacer(6);
  }

  doc.addDivider();
  doc.addSectionHeading("Question-by-Question Evaluation");

  interview.answers.forEach((item, idx) => {
    doc.addParagraph(
      `Q${idx + 1} [Score: ${(item.score ?? interview.overallScore).toFixed(1)} / 10]: ${item.question}`,
      { bold: true, fontSize: 10.5 }
    );

    const deliverySummary =
      item.delivery && item.delivery.wordCount > 0
        ? ` | ${item.delivery.wpm} WPM (${item.delivery.pacing}), ${item.delivery.fillerCount} fillers, Delivery ${item.delivery.deliveryScore}/10`
        : "";

    doc.addParagraph(
      `Your Answer (${item.wordCount || 0} words${deliverySummary}): ${item.answer}`,
      {
        indent: 10,
        fontSize: 9.5,
        muted: true,
      }
    );
    if (item.feedback) {
      doc.addParagraph(`AI Feedback: ${item.feedback}`, {
        indent: 10,
        fontSize: 9.5,
      });
    }
    doc.addSpacer(8);
  });

  doc.download(`MockX_Scorecard_${slugifyRole(interview.role)}.pdf`);
}

// PDF 2: Clean Questions Asked Revision Sheet
export function downloadQuestionsAskedPDF(
  interview: InterviewRecord,
  candidateName: string
) {
  const doc = new SimplePdfBuilder();
  const dateStr = formatDateLabel(interview.createdAt);

  doc.drawBanner(
    "MockX - Questions Asked Revision Sheet",
    `${interview.role}  |  ${interview.answers.length} Questions  |  ${dateStr}`
  );

  doc.addSectionHeading("Session Reference");
  doc.addKeyValueLine("Candidate:", candidateName);
  doc.addKeyValueLine("Role & Level:", `${interview.role} - ${interview.level}`);
  doc.addKeyValueLine(
    "Round Focus:",
    `${interview.interviewType} (${interview.mode === "resume" ? "Resume-Based" : "Title-Based"})`
  );

  doc.addDivider();
  doc.addSectionHeading("Questions Asked in This Session");
  doc.addParagraph(
    "Use this sheet to rehearse structured answers aloud or refine your STAR and technical trade-off explanations.",
    { fontSize: 9.5, muted: true }
  );
  doc.addSpacer(6);

  interview.answers.forEach((item, idx) => {
    doc.addParagraph(`Question ${idx + 1}:`, {
      bold: true,
      fontSize: 10,
    });
    doc.addParagraph(item.question, {
      bold: true,
      fontSize: 10.5,
      indent: 10,
    });
    if (item.feedback) {
      doc.addParagraph(`Focus Hint: ${item.feedback}`, {
        fontSize: 9.5,
        indent: 10,
        muted: true,
      });
    }
    doc.addSpacer(10);
  });

  doc.download(`MockX_Questions_Asked_${slugifyRole(interview.role)}.pdf`);
}