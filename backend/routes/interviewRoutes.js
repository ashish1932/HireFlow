const express = require('express');
const router = express.Router();
const { scheduleInterview, updateInterviewResult } = require('../controllers/interviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/:id/schedule', protect, authorize('admin', 'manager'), scheduleInterview);
router.put('/:id/result/:interviewId', protect, authorize('admin', 'manager'), updateInterviewResult);

module.exports = router;
