const mongoose = require('mongoose');

const I9VerificationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  documentType: {
    type: String,
    enum: ['US Passport', 'Permanent Resident Card', 'Driver\'s License + SSN Card', 'Other'],
    required: true
  },
  documentNumber: { type: String, required: true },
  issuingAuthority: String,
  expirationDate: Date,
  verifiedBy: String,
  verificationDate: Date,
  status: {
    type: String,
    enum: ['Pending', 'Verified', 'Rejected', 'Needs Review'],
    default: 'Pending'
  },
  notes: String,
  documents: [{
    filename: String,
    url: String,
    uploadedAt: Date
  }]
}, { timestamps: true });

module.exports = mongoose.model('I9Verification', I9VerificationSchema);