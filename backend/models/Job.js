const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: String,
  company: String,
  dept: String,
  description: String,
  responsibilities: String,
  requiredSkills: String,
  preferredSkills: String,
  experience: String,
  salary: String,
  salaryMin: Number,
  salaryMax: Number,
  salaryCurrency: { type: String, default: 'USD' },
  location: String,
  state: String,
  remoteOption: { type: String, enum: ['onsite', 'remote', 'hybrid', ''], default: '' },
  type: String,
  employmentType: {
    type: String,
    enum: ['full_time', 'full_time_non_exempt', 'part_time', 'contract', 'temp_to_hire', 'internship', ''],
    default: 'full_time'
  },
  process: String,
  perks: String,
  apply: String,
  status: { type: String, default: 'Active' },
  indeedStatus: { type: String, default: 'Not Published' },
  count: { type: Number, default: 0 },
  tags: [String],
  // US Compliance
  equalOpportunityStatement: { type: String, default: 'We are an equal opportunity employer.' },
  showSalary: { type: Boolean, default: true },
  // Application settings
  applicationDeadline: Date,
  maxApplicants: Number
}, { timestamps: true });

module.exports = mongoose.model('Job', JobSchema);
