const I9Verification = require('../models/I9Verification');
const BackgroundCheck = require('../models/BackgroundCheck');
const Employee = require('../models/Employee');
const Candidate = require('../models/Candidate');

// Helper for US Compliance (Form I-9)
const checkTimeliness = (hireDate) => {
  if (!hireDate) return true;
  const daysElapsed = Math.ceil((new Date() - new Date(hireDate)) / (1000 * 60 * 60 * 24));
  return daysElapsed <= 3;
};

// I-9 Verification
exports.initiateI9 = async (req, res) => {
  try {
    const { employeeId, documentType, documentNumber } = req.body;
    const employee = await Employee.findById(employeeId);
    
    const i9 = await new I9Verification({
      employeeId,
      documentType,
      documentNumber,
      status: 'Pending',
      notes: employee ? `Verification initiated. Timeliness check: ${checkTimeliness(employee.createdAt) ? 'Within 3-day limit' : 'Delayed initiation'}` : ''
    }).save();
    res.json(i9);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateI9Status = async (req, res) => {
  try {
    const { status, verifiedBy, notes } = req.body;
    const i9 = await I9Verification.findByIdAndUpdate(
      req.params.id,
      { status, verifiedBy, notes, verificationDate: new Date() },
      { new: true }
    );
    res.json(i9);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getI9ByEmployee = async (req, res) => {
  try {
    const i9 = await I9Verification.findOne({ employeeId: req.params.employeeId });
    res.json(i9);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Background Check
exports.initiateBackgroundCheck = async (req, res) => {
  try {
    const { candidateId, provider } = req.body;
    const bg = await new BackgroundCheck({
      candidateId,
      provider,
      status: 'Initiated',
      initiatedDate: new Date()
    }).save();
    res.json(bg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateBackgroundCheck = async (req, res) => {
  try {
    const { status, result } = req.body;
    const update = { status };
    if (status === 'Clear' || status === 'Flagged') {
      update.completedDate = new Date();
    }
    if (result) update.result = result;
    const bg = await BackgroundCheck.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(bg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getBackgroundCheck = async (req, res) => {
  try {
    const bg = await BackgroundCheck.findOne({ candidateId: req.params.candidateId });
    res.json(bg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};