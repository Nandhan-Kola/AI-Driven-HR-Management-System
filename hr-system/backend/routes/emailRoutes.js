const express = require("express");
const nodemailer = require("nodemailer");
const Candidate = require("../models/Candidate");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

function getTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// Send interview invite to a candidate
router.post("/send-invite", authMiddleware, async (req, res) => {
  try {
    const { candidateEmail, candidateName, position, interviewDate, interviewTime, interviewMode, meetLink } = req.body;

    if (!candidateEmail || !candidateName) {
      return res.status(400).json({ message: "candidateEmail and candidateName are required." });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(400).json({ message: "Email not configured. Set EMAIL_USER and EMAIL_PASS in .env." });
    }

    const transporter = getTransporter();

    const mailOptions = {
      from: `"HR Team" <${process.env.EMAIL_USER}>`,
      to: candidateEmail,
      subject: `Interview Invitation – ${position || "Position"}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #2563eb;">Interview Invitation</h2>
          <p>Dear <strong>${candidateName}</strong>,</p>
          <p>Congratulations! After reviewing your application, we are pleased to invite you for an interview for the <strong>${position || "open position"}</strong> role.</p>
          
          <div style="background: #f0f7ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1e40af;">Interview Details</h3>
            ${interviewDate ? `<p>📅 <strong>Date:</strong> ${interviewDate}</p>` : ""}
            ${interviewTime ? `<p>🕐 <strong>Time:</strong> ${interviewTime}</p>` : ""}
            ${interviewMode ? `<p>💼 <strong>Mode:</strong> ${interviewMode}</p>` : ""}
            ${meetLink ? `<p>🔗 <strong>Meeting Link:</strong> <a href="${meetLink}">${meetLink}</a></p>` : ""}
          </div>
          
          <p>Please confirm your availability by replying to this email.</p>
          <p>We look forward to meeting you!</p>
          <br>
          <p>Best regards,<br><strong>HR Team</strong></p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    // Update candidate in DB if email matches
    await Candidate.findOneAndUpdate(
      { email: candidateEmail },
      { interviewInviteSent: true, interviewInviteSentAt: new Date(), status: "interview_scheduled" }
    );

    res.json({ message: `Interview invite sent successfully to ${candidateEmail}` });
  } catch (err) {
    console.error("Email send error:", err);
    res.status(500).json({ message: "Error sending email. Check your email credentials in .env." });
  }
});

// Send bulk invites to shortlisted candidates
router.post("/send-bulk-invites", authMiddleware, async (req, res) => {
  try {
    const { candidates, position, interviewDate, interviewTime, interviewMode } = req.body;

    if (!Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).json({ message: "No candidates provided." });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(400).json({ message: "Email not configured." });
    }

    const transporter = getTransporter();
    const results = [];

    for (const candidate of candidates) {
      if (!candidate.email) {
        results.push({ name: candidate.candidateName, status: "skipped", reason: "No email" });
        continue;
      }

      try {
        await transporter.sendMail({
          from: `"HR Team" <${process.env.EMAIL_USER}>`,
          to: candidate.email,
          subject: `Interview Invitation – ${position || "Position"}`,
          html: `<p>Dear ${candidate.candidateName}, you are shortlisted for ${position}. Interview on ${interviewDate} at ${interviewTime} (${interviewMode}). Please confirm your availability.</p>`,
        });
        results.push({ name: candidate.candidateName, email: candidate.email, status: "sent" });
      } catch (e) {
        results.push({ name: candidate.candidateName, email: candidate.email, status: "failed", reason: e.message });
      }
    }

    res.json({ message: "Bulk invite process complete.", results });
  } catch (err) {
    res.status(500).json({ message: "Error sending bulk invites." });
  }
});

module.exports = router;
