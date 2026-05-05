const express = require('express');
const router = express.Router();
const { getPerformanceReviews, getPerformanceByEmployee, createPerformanceReview, updatePerformanceReview } = require('../controllers/performanceController');
const auditLog = require('../middleware/auditMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getPerformanceReviews);
router.get('/employee/:id', protect, getPerformanceByEmployee);
router.post('/', protect, authorize('admin', 'manager'), auditLog('CREATE', 'Performance'), createPerformanceReview);
router.put('/:id', protect, authorize('admin', 'manager'), auditLog('UPDATE', 'Performance'), updatePerformanceReview);

module.exports = router;
