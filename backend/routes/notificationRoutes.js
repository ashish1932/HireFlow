const express = require('express');
const router = express.Router();
const { getNotifications, createNotification, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:userId', protect, getNotifications);
router.post('/', protect, createNotification);
router.put('/:id/read', protect, markAsRead);
router.put('/read-all/:userId', protect, markAllAsRead);

module.exports = router;
