const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
  name: String,
  role: String,
  stage: { type: String, default: 'Applied' },
  score: Number,
  match: String,
  avatar: String,
  feedback: String,
  rating: Number,
  testLink: String,
  testScore: String,
  resumeUrl: String,
  resumeOriginalName: String,
  email: String,
  phone: String,
  location: String,
  yearsOfExperience: Number,
  workAuthorization: {
    type: String,
    enum: ['US Citizen', 'Permanent Resident', 'Work Visa', 'No Authorization', ''],
    default: ''
  },
  visaStatus: String,
  availableStartDate: Date,
  salaryExpectation: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' }
  },
  // EEO Compliance fields (US-specific)
  eeoc: {
    ethnicity: {
      type: String,
      enum: ['hispanic', 'white', 'black', 'native_american', 'asian', 'pacific_islander', 'two_or_more', 'prefer_not', ''],
      default: ''
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non_binary', 'transgender', 'prefer_not', ''],
      default: ''
    },
    disability: {
      type: String,
      enum: ['yes', 'no', 'prefer_not', ''],
      default: ''
    },
    veteran: {
      type: String,
      enum: ['yes', 'no', 'prefer_not', ''],
      default: ''
    }
  },
  // Background check status
  backgroundCheck: {
    status: { type: String, enum: ['pending', 'clear', 'flagged', ''], default: '' },
    dateCompleted: Date
  },
  // Professional Background
  skills: [String],
  experience: [{
    company: String,
    role: String,
    period: String,
    desc: String
  }],
  // Interview pipeline
  interviews: [{
    round: String,
    interviewer: String,
    date: Date,
    score: Number,
    notes: String,
    meetingLink: String,
    meetingType: { type: String, enum: ['zoom', 'whereby', 'teams', 'physical'], default: 'whereby' }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Candidate', CandidateSchema);
