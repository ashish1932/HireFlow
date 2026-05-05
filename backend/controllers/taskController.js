const Task = require('../models/Task');

exports.getTasks = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    const query = isAdmin ? {} : { assignedTo: req.user.employeeId };
    res.json(await Task.find(query).populate('assignedTo'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const task = await new Task(req.body).save();
    res.json(await Task.findById(task._id).populate('assignedTo'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    res.json(await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('assignedTo'));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
