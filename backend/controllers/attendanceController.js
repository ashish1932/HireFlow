const Attendance = require('../models/Attendance');

exports.getAllAttendance = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    if (!isAdmin) {
      return res.status(403).json({ error: 'Not authorized to view all attendance records' });
    }
    res.json(await Attendance.find({}).sort({ date: -1 }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    if (!isAdmin) {
      return res.status(403).json({ error: 'Not authorized to view all attendance records' });
    }
    res.json(await Attendance.find({}).sort({ date: -1 }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getAttendanceByEmployee = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    if (!isAdmin && req.user.employeeId !== req.params.employeeId) {
      return res.status(403).json({ error: 'Not authorized to view this attendance record' });
    }
    res.json(await Attendance.find({ employeeId: req.params.employeeId }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.clockIn = async (req, res) => {
  try {
    const employeeId = req.user.employeeId || req.body.employeeId;
    if (!employeeId) return res.status(400).json({ error: 'Employee ID required' });
    
    const date = new Date().toISOString().split('T')[0];
    let record = await Attendance.findOne({ employeeId, date });
    if (!record) {
      record = await new Attendance({ employeeId, date, clockIn: new Date().toLocaleTimeString() }).save();
    }
    res.json(record);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.clockOut = async (req, res) => {
  try {
    const employeeId = req.user.employeeId || req.body.employeeId;
    if (!employeeId) return res.status(400).json({ error: 'Employee ID required' });

    const date = new Date().toISOString().split('T')[0];
    res.json(await Attendance.findOneAndUpdate({ employeeId, date }, { clockOut: new Date().toLocaleTimeString() }, { new: true }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
