const express = require("express");
const ChatLog = require("../models/ChatLog");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

const HR_SYSTEM_PROMPT = `You are HRBot, an expert AI assistant for an HR department. You help HR professionals with:
- Leave policies, attendance, and time-off queries
- Recruitment procedures and candidate evaluation
- Employee onboarding and offboarding processes
- Performance review guidelines
- Company HR policies and compliance
- Payroll and benefits information
- Workplace conduct and grievance procedures
- Training and development programs

Be concise, professional, and helpful. If asked about specific employee data or confidential information you don't have, politely redirect to the appropriate HR contact. Always maintain confidentiality and professionalism.`;

async function callGemini(messages) {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/${process.env.GEMINI_MODEL || "gemini-1.5-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: HR_SYSTEM_PROMPT }] },
        contents,
        generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
      }),
    }
  );

  if (!resp.ok) throw new Error(`Gemini API error: ${resp.status}`);
  const json = await resp.json();
  return json?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm having trouble responding right now. Please try again.";
}

// Chat message
router.post("/message", authMiddleware, async (req, res) => {
  const { message, history = [], sessionId } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ message: "Message is required." });
  }

  try {
    const messages = [
      ...history.slice(-10), // keep last 10 messages for context
      { role: "user", content: message },
    ];

    const reply = await callGemini(messages);

    // Save chat log
    try {
      await ChatLog.findOneAndUpdate(
        { userId: req.user.id, sessionId: sessionId || "default" },
        {
          $push: {
            messages: [
              { role: "user", content: message },
              { role: "assistant", content: reply },
            ],
          },
          $set: { userEmail: req.user.email },
        },
        { upsert: true, new: true }
      );
    } catch (logErr) {
      console.error("Chat log save error:", logErr);
    }

    res.json({ reply });
  } catch (err) {
    console.error("Chatbot error:", err);
    res.status(500).json({ reply: "Sorry, I'm experiencing issues. Please try again shortly." });
  }
});

// Get chat history
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const logs = await ChatLog.find({ userId: req.user.id })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select("messages sessionId updatedAt");
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching chat history." });
  }
});

module.exports = router;
