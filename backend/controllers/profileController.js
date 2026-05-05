const User = require('../models/User');
const Employee = require('../models/Employee');

exports.getProfile = async (req, res) => {
  try {
    let profile;
    if (req.user.employeeId) {
      profile = await Employee.findById(req.user.employeeId);
    } else {
      // Check if there's an employee record with this email anyway
      profile = await Employee.findOne({ email: req.user.email });
      if (profile) {
          // Link it if found
          await User.findByIdAndUpdate(req.user.id, { employeeId: profile._id });
      }
    }
    
    if (!profile) {
      // Return basic user info if no employee record exists yet
      const user = await User.findById(req.user.id);
      return res.json({
        email: user.email,
        role: user.role,
        firstName: user.email.split('@')[0],
        lastName: '',
        phone: '',
        address: '',
        bio: '',
        avatar: `https://ui-avatars.com/api/?name=${user.email}&background=4f46e5&color=fff`
      });
    }
    
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address, bio, role, dept } = req.body;
    let avatar = req.body.avatar;
    
    if (req.file) {
      avatar = `/uploads/${req.file.filename}`;
    }

    let employee;
    const updateData = {
      firstName, 
      lastName, 
      phone, 
      address, 
      bio, 
      role, 
      dept, 
      avatar,
      name: `${firstName} ${lastName}`.trim() || firstName
    };

    if (req.user.employeeId) {
      employee = await Employee.findByIdAndUpdate(req.user.employeeId, updateData, { new: true });
    } else {
      // Check if employee already exists by email
      employee = await Employee.findOne({ email: req.user.email });
      if (employee) {
        employee = await Employee.findByIdAndUpdate(employee._id, updateData, { new: true });
      } else {
        // Create new employee record
        employee = new Employee({
          ...updateData,
          email: req.user.email,
          status: 'Active',
          productivity: 100
        });
        await employee.save();
      }
      await User.findByIdAndUpdate(req.user.id, { employeeId: employee._id });
    }
    
    res.json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
