const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const { triggerPayrollEmail } = require('../utils/emailTriggers');

exports.getPayrolls = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    const query = isAdmin ? {} : { employeeId: req.user.employeeId };
    res.json(await Payroll.find(query).populate('employeeId'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.calculatePayroll = async (req, res) => {
  try {
    const { employeeId, month, year, baseSalary } = req.body;
    const count = await Attendance.countDocuments({ employeeId, date: { $regex: `${year}-${month}` } });
    const bonus = count > 20 ? 500 : 0;
    const deductions = Math.max(0, (22 - count) * 100);
    const netSalary = baseSalary + bonus - deductions;
    const payroll = await new Payroll({ employeeId, month, year, baseSalary, bonus, deductions, netSalary }).save();
    
    // Trigger Payroll Email
    const employee = await Employee.findById(employeeId);
    if (employee) {
      triggerPayrollEmail(employee, payroll).catch(err => console.error('Payroll email failed:', err));
    }

    res.json(payroll);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
