const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const Candidate = require("../models/Candidate");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

function clampScore(n) {
  const num = Number(n);
  if (isNaN(num) || num < 0) return 0;
  if (num > 100) return 100;
  return Math.round(num);
}

function cleanLLMTextToJson(text = "") {
  let t = text.replace(/```json|```/g, "").trim();
  const match = t.match(/\{[\s\S]*?\}/);
  return match ? match[0] : "{}";
}

function safeParseJson(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, value: null };
  }
}

async function extractResumeText(file) {
  try {
    const name = file.originalname.toLowerCase();
    if (name.endsWith(".pdf")) {
      const parsed = await pdf(file.buffer);
      return parsed.text || "";
    }
    if (name.endsWith(".docx") || name.endsWith(".doc")) {
      const { value } = await mammoth.extractRawText({ buffer: file.buffer });
      return value || "";
    }
    if (name.endsWith(".txt")) {
      return file.buffer.toString("utf-8");
    }
    return "";
  } catch (err) {
    console.error("Resume extraction error:", err);
    return "";
  }
}

async function getAIAnalysis({ jobDescription, resumeText, fileName }) {
  if (!jobDescription || !jobDescription.trim()) {
    return { candidateName: fileName, matchScore: 0, summary: "JD missing — analysis skipped.", email: "" };
  }

  const prompt = `You are an expert HR hiring assistant. Analyze the resume against the job description.
Return STRICT JSON ONLY (no markdown, no extra text):
{
  "candidateName": "full name from resume or filename if not found",
  "email": "email from resume or empty string",
  "matchScore": number between 0-100,
  "summary": "2-3 sentence evaluation of candidate fit"
}

Job Description:
${jobDescription}

Resume (from file: ${fileName}):
${resumeText.substring(0, 4000)}`;

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${process.env.GEMINI_MODEL || "gemini-1.5-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
      }
    );

    if (!resp.ok) {
      return { candidateName: fileName, matchScore: 0, summary: "AI analysis failed (API error).", email: "" };
    }

    const json = await resp.json();
    const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const clean = cleanLLMTextToJson(raw);
    const parsed = safeParseJson(clean);

    if (!parsed.ok || !parsed.value) {
      return { candidateName: fileName, matchScore: 0, summary: "Could not parse AI response.", email: "" };
    }

    const out = parsed.value;
    return {
      candidateName: out.candidateName || fileName,
      email: out.email || "",
      matchScore: clampScore(out.matchScore),
      summary: out.summary || "No summary provided.",
      resumeText,
    };
  } catch (err) {
    console.error("AI Error:", err);
    return { candidateName: fileName, matchScore: 0, summary: "Error calling AI.", email: "", resumeText };
  }
}

// Upload and shortlist resumes
router.post("/shortlist", authMiddleware, upload.array("resumes", 20), async (req, res) => {
  const { jobDescription } = req.body;
  const files = req.files || [];

  if (!jobDescription || !jobDescription.trim()) {
    return res.status(400).json({ message: "Job Description is required." });
  }
  if (files.length === 0) {
    return res.status(400).json({ message: "Please upload at least one resume." });
  }

  try {
    const processed = await Promise.all(
      files.map(async (file) => {
        const resumeText = await extractResumeText(file);
        const analysis = await getAIAnalysis({ jobDescription, resumeText, fileName: file.originalname });
        return analysis;
      })
    );

    processed.sort((a, b) => b.matchScore - a.matchScore);

    // Save top candidates to DB
    const savePromises = processed.map(async (p) => {
      const candidate = new Candidate({
        candidateName: p.candidateName,
        email: p.email || "",
        fileName: p.fileName || "",
        jobDescription,
        matchScore: p.matchScore,
        summary: p.summary,
        resumeText: p.resumeText || "",
        status: p.matchScore >= 70 ? "shortlisted" : "pending",
        source: "upload",
      });
      return candidate.save();
    });

    await Promise.allSettled(savePromises);

    // Emit real-time update
    const io = req.app.get("io");
    if (io) io.emit("resume-update", { count: processed.length });

    res.json(processed);
  } catch (err) {
    console.error("Shortlist error:", err);
    res.status(500).json({ error: "Error processing resumes." });
  }
});

// Reanalyze with new JD
router.post("/shortlist/reanalyze", authMiddleware, async (req, res) => {
  const { jd, resumes } = req.body;

  if (!jd || !jd.trim()) return res.status(400).json({ error: "JD is required." });
  if (!Array.isArray(resumes)) return res.status(400).json({ error: "Invalid resumes array." });

  try {
    const updated = await Promise.all(
      resumes.map(async (r) => {
        const analysis = await getAIAnalysis({
          jobDescription: jd,
          resumeText: r.resumeText || "",
          fileName: r.fileName || r.candidateName,
        });
        return { ...r, matchScore: analysis.matchScore, summary: analysis.summary };
      })
    );
    updated.sort((a, b) => b.matchScore - a.matchScore);
    res.json({ updated });
  } catch (err) {
    console.error("Reanalyze error:", err);
    res.status(500).json({ error: "Error during reanalysis." });
  }
});

module.exports = { router, getAIAnalysis };
