const mongoose = require("mongoose");

const offerLetterSchema = new mongoose.Schema(
  {
    candidateName: { type: String, required: true },
    company: { type: String, default: "Your Company" },
    position: { type: String, required: true },
    originalContent: { type: String, required: true },
    normalizedContent: { type: String, required: true },
    hash: { type: String, required: true, unique: true },
    issuedBy: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date },
    isRevoked: { type: Boolean, default: false },
    verificationCount: { type: Number, default: 0 },
    lastVerifiedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OfferLetter", offerLetterSchema);
