const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.register = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = new User({ email, password: await bcrypt.hash(password, 10), role });
    await user.save();
    res.json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role, employeeId: user.employeeId, candidateId: user.candidateId }, process.env.JWT_SECRET || 'secret');
    res.json({ token, user: { email: user.email, role: user.role, employeeId: user.employeeId, candidateId: user.candidateId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.registerCandidate = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    // Create Candidate profile
    const Candidate = require('../models/Candidate');
    const newCandidate = new Candidate({ name, email, role: 'Job Seeker' });
    await newCandidate.save();

    // Create User linked to candidate
    const user = new User({ 
      email, 
      password: await bcrypt.hash(password, 10), 
      role: 'candidate',
      candidateId: newCandidate._id
    });
    await user.save();

    // Auto-login
    const token = jwt.sign({ id: user._id, role: user.role, candidateId: user.candidateId }, process.env.JWT_SECRET || 'secret');
    res.json({ token, user: { email: user.email, role: user.role, candidateId: user.candidateId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
