const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    candidateName: { type: String, required: true },
    email: { type: String, default: "" },
    fileName: { type: String, default: "" },
    jobDescription: { type: String, default: "" },
    matchScore: { type: Number, default: 0, min: 0, max: 100 },
    summary: { type: String, default: "" },
    resumeText: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "shortlisted", "rejected", "interview_scheduled", "hired"],
      default: "pending",
    },
    interviewInviteSent: { type: Boolean, default: false },
    interviewInviteSentAt: { type: Date },
    source: { type: String, enum: ["upload", "email"], default: "upload" },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Candidate", candidateSchema);
