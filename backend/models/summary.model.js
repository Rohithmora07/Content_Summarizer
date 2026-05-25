const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const summarySchema = new Schema(
  {
    originalText: { type: String, required: true },
    summaryText: { type: String, required: true },
    purpose: { type: String, required: true, enum: ['executive', 'student', 'social'] },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Summary', summarySchema);
