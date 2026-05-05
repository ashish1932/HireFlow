const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  position: String,
  department: String,
  location: String,
  salary: {
    amount: Number,
    currency: { type: String, default: 'USD' },
    payFrequency: { type: String, enum: ['weekly', 'biweekly', 'monthly', 'annual'] }
  },
  benefits: {
    healthInsurance: Boolean,
    dentalInsurance: Boolean,
    visionInsurance: Boolean,
    retirement401k: Boolean,
    pto: Number
  },
  startDate: Date,
  expirationDate: Date,
  status: {
    type: String,
    enum: ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired', 'Withdrawn'],
    default: 'Draft'
  },
  documents: [{
    type: { type: String, enum: ['Offer Letter', 'IP Agreement', 'NDA', 'Benefits Summary'] },
    url: String,
    signed: Boolean,
    signedDate: Date
  }],
  sentDate: Date,
  acceptedDate: Date,
  rejectionReason: String
}, { timestamps: true });

module.exports = mongoose.model('Offer', OfferSchema);