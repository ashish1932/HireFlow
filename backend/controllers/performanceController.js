const Performance = require('../models/Performance');

exports.getPerformanceReviews = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    const query = isAdmin ? {} : { employeeId: req.user.employeeId };
    res.json(await Performance.find(query).populate('employeeId'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getPerformanceByEmployee = async (req, res) => {
  try {
    res.json(await Performance.find({ employeeId: req.params.id }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createPerformanceReview = async (req, res) => {
  try {
    res.json(await new Performance(req.body).save());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updatePerformanceReview = async (req, res) => {
  try {
    res.json(await Performance.findByIdAndUpdate(req.params.id, req.body, { new: true }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
