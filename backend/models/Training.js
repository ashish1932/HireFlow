const mongoose = require('mongoose');

const TrainingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  provider: String,
  type: { type: String, enum: ['Internal', 'External', 'Online', 'Certification'], default: 'Internal' },
  startDate: Date,
  endDate: Date,
  duration: String,
  enrolledEmployees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }],
  completedEmployees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }],
  certificate: String,
  status: { type: String, enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'], default: 'Upcoming' },
  skills: [String]
}, { timestamps: true });

module.exports = mongoose.model('Training', TrainingSchema);
