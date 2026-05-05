const mongoose = require('mongoose');

const BackgroundCheckSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  provider: {
    type: String,
    enum: ['Checkr', 'GoodHire', 'Sterling', 'Internal'],
    default: 'Internal'
  },
  status: {
    type: String,
    enum: ['Initiated', 'Pending', 'Clear', 'Flagged', 'Disputed', 'Cancelled'],
    default: 'Initiated'
  },
  consentGiven: { type: Boolean, default: false },
  consentDate: Date,
  initiatedDate: Date,
  completedDate: Date,
  result: {
    criminal: String,
    employment: String,
    education: String,
    credit: String
  },
  fcraDisclosure: {
    given: Boolean,
    date: Date
  },
  reportUrl: String
}, { timestamps: true });

module.exports = mongoose.model('BackgroundCheck', BackgroundCheckSchema);