const mongoose = require('mongoose');

const PerformanceSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  reviewPeriod: String,
  reviewer: String,
  overallRating: { type: Number, min: 1, max: 5 },
  goals: [{ goal: String, achieved: Boolean, rating: Number }],
  strengths: String,
  areasForImprovement: String,
  comments: String,
  status: { type: String, enum: ['Draft', 'Submitted', 'Acknowledged'], default: 'Draft' }
}, { timestamps: true });

module.exports = mongoose.model('Performance', PerformanceSchema);
