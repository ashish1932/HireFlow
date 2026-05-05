const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  name: String,
  firstName: String,
  lastName: String,
  phone: String,
  address: String,
  bio: String,
  role: String,
  dept: String,
  status: String,
  productivity: Number,
  avatar: String,
  email: String,
  // US-Specific Fields
  employeeId: String,
  state: String,
  employmentType: {
    type: String,
    enum: ['full_time', 'full_time_non_exempt', 'part_time', 'contract', 'temp_to_hire', 'internship', ''],
    default: 'full_time'
  },
  startDate: Date,
  salary: {
    amount: Number,
    currency: { type: String, default: 'USD' },
    payFrequency: { type: String, enum: ['weekly', 'biweekly', 'monthly', ''], default: 'biweekly' }
  },
  // Tax withholding (US)
  taxInfo: {
    filingStatus: { type: String, enum: ['single', 'married_joint', 'married_separate', 'head_of_household', ''], default: '' },
    allowances: { type: Number, default: 0 },
    additionalWithholding: { type: Number, default: 0 },
    exemptFederal: { type: Boolean, default: false },
    exemptState: { type: Boolean, default: false }
  },
  // Benefits
  benefits: {
    healthInsurance: { type: Boolean, default: false },
    dentalInsurance: { type: Boolean, default: false },
    visionInsurance: { type: Boolean, default: false },
    retirement401k: {
      enrolled: { type: Boolean, default: false },
      contribution: { type: Number, default: 0 }
    }
  },
  // EEO Compliance
  eeoc: {
    ethnicity: { type: String, default: '' },
    gender: { type: String, default: '' },
    disability: { type: String, default: '' },
    veteran: { type: String, default: '' }
  },
  // I-9 Verification
  i9: {
    verified: { type: Boolean, default: false },
    documentType: String,
    documentNumber: String,
    verificationDate: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('Employee', EmployeeSchema);
