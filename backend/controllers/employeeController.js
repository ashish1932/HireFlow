const Employee = require('../models/Employee');
const { triggerWelcomeEmail } = require('../utils/emailTriggers');

exports.getEmployees = async (req, res) => {
  try {
    res.json(await Employee.find());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createEmployee = async (req, res) => {
  try {
    const employee = await new Employee(req.body).save();
    if (req.body.email) {
      const User = require('../models/User');
      await User.findOneAndUpdate(
        { email: req.body.email },
        { employeeId: employee._id, role: 'employee' }
      );
    }
    
    // Trigger Welcome Email
    triggerWelcomeEmail(employee).catch(err => console.error('Welcome email failed:', err));

    res.json(employee);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
