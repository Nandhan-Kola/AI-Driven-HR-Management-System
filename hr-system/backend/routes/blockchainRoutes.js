const express = require("express");
const crypto = require("crypto");
const OfferLetter = require("../models/OfferLetter");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\w\s@.,]/g, "")
    .trim();
}

function hashContent(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

// Store (register) an offer letter on blockchain
router.post("/store", authMiddleware, async (req, res) => {
  try {
    const { candidateName, position, company, content } = req.body;

    if (!candidateName || !position || !content) {
      return res.status(400).json({ message: "candidateName, position, and content are required." });
    }

    const normalizedContent = normalizeText(content);
    const hash = hashContent(normalizedContent);

    // Check if already stored
    const existing = await OfferLetter.findOne({ hash });
    if (existing) {
      return res.status(409).json({ message: "This offer letter is already registered on the blockchain.", hash });
    }

    const offerLetter = new OfferLetter({
      candidateName,
      position,
      company: company || "Your Company",
      originalContent: content,
      normalizedContent,
      hash,
      issuedBy: req.user.name || req.user.email,
    });

    await offerLetter.save();

    res.status(201).json({
      message: "Offer letter registered on blockchain successfully.",
      hash,
      candidateName,
      position,
      issuedAt: offerLetter.issuedAt,
    });
  } catch (err) {
    console.error("Blockchain store error:", err);
    res.status(500).json({ message: "Error storing offer letter." });
  }
});

// Verify an offer letter
router.post("/verify", authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) return res.status(400).json({ message: "Content is required for verification." });

    const normalizedContent = normalizeText(content);
    const hash = hashContent(normalizedContent);

    const record = await OfferLetter.findOne({ hash });

    if (!record) {
      return res.json({
        verified: false,
        hash,
        message: "❌ This document does NOT match any registered offer letter. It may be tampered or forged.",
      });
    }

    if (record.isRevoked) {
      return res.json({
        verified: false,
        hash,
        message: "⚠️ This offer letter has been revoked.",
        record: { candidateName: record.candidateName, position: record.position, issuedAt: record.issuedAt },
      });
    }

    // Update verification count
    await OfferLetter.findByIdAndUpdate(record._id, {
      $inc: { verificationCount: 1 },
      lastVerifiedAt: new Date(),
    });

    res.json({
      verified: true,
      hash,
      message: "✅ This offer letter is AUTHENTIC and matches our blockchain record.",
      record: {
        candidateName: record.candidateName,
        position: record.position,
        company: record.company,
        issuedBy: record.issuedBy,
        issuedAt: record.issuedAt,
        verificationCount: record.verificationCount + 1,
      },
    });
  } catch (err) {
    console.error("Blockchain verify error:", err);
    res.status(500).json({ message: "Error verifying offer letter." });
  }
});

// Get all stored offer letters
router.get("/records", authMiddleware, async (req, res) => {
  try {
    const records = await OfferLetter.find().sort({ createdAt: -1 }).select("-originalContent -normalizedContent");
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: "Error fetching records." });
  }
});

// Revoke an offer letter
router.put("/revoke/:id", authMiddleware, async (req, res) => {
  try {
    const record = await OfferLetter.findByIdAndUpdate(req.params.id, { isRevoked: true }, { new: true });
    if (!record) return res.status(404).json({ message: "Record not found." });
    res.json({ message: "Offer letter revoked successfully.", record });
  } catch (err) {
    res.status(500).json({ message: "Error revoking offer letter." });
  }
});

module.exports = router;
