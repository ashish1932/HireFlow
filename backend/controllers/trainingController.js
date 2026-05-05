const Training = require('../models/Training');

exports.getTrainings = async (req, res) => {
  try {
    res.json(await Training.find().populate('enrolledEmployees').populate('completedEmployees'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createTraining = async (req, res) => {
  try {
    res.json(await new Training(req.body).save());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateTraining = async (req, res) => {
  try {
    res.json(await Training.findByIdAndUpdate(req.params.id, req.body, { new: true }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.enrollEmployee = async (req, res) => {
  try {
    res.json(await Training.findByIdAndUpdate(req.params.id, { $addToSet: { enrolledEmployees: req.body.employeeId } }, { new: true }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.completeTraining = async (req, res) => {
  try {
    res.json(await Training.findByIdAndUpdate(req.params.id, { $addToSet: { completedEmployees: req.body.employeeId } }, { new: true }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
