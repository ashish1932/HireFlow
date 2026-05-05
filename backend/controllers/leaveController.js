const Leave = require('../models/Leave');
const { triggerLeaveStatusEmail } = require('../utils/emailTriggers');

exports.getLeaves = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    const query = isAdmin ? {} : { employeeId: req.user.employeeId };
    res.json(await Leave.find(query).populate('employeeId'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getLeavesByEmployee = async (req, res) => {
  try {
    res.json(await Leave.find({ employeeId: req.params.id }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createLeave = async (req, res) => {
  try {
    res.json(await new Leave(req.body).save());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateLeave = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('employeeId');
    
    // Trigger Leave Status Email
    if (leave && leave.employeeId) {
      triggerLeaveStatusEmail(leave.employeeId, leave).catch(err => console.error('Leave status email failed:', err));
    }

    res.json(leave);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteLeave = async (req, res) => {
  try {
    await Leave.findByIdAndDelete(req.params.id);
    res.json({ message: 'Leave cancelled' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
