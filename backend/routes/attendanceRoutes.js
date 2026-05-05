const express = require('express');
const router = express.Router();
const { getAllAttendance, getAttendanceByEmployee, clockIn, clockOut } = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAllAttendance);
router.get('/:employeeId', protect, getAttendanceByEmployee);
router.post('/clock-in', protect, clockIn);
router.post('/clock-out', protect, clockOut);

module.exports = router;
