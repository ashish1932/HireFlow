const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    res.json(await Notification.find({ userId: req.params.userId }).sort('-createdAt').limit(20));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createNotification = async (req, res) => {
  try {
    res.json(await new Notification(req.body).save());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    res.json(await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true }));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.params.userId }, { read: true });
    res.json({ message: 'All read' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
