const express = require('express');
const router = express.Router();
const { 
  getProductivityPredictions, 
  getSentimentTrends, 
  getPayrollInsights, 
  getTaskRecommendations,
  getRecruitmentAnalytics,
  getWorkforceAnalytics,
  getSummaryStats
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/productivity-predictions', protect, authorize('admin', 'manager'), getProductivityPredictions);
router.get('/sentiment-trends', protect, getSentimentTrends);
router.get('/payroll-insights', protect, authorize('admin', 'manager'), getPayrollInsights);
router.get('/recruitment', protect, authorize('admin', 'manager'), getRecruitmentAnalytics);
router.get('/workforce', protect, authorize('admin', 'manager'), getWorkforceAnalytics);
router.get('/summary', protect, authorize('admin', 'manager'), getSummaryStats);
router.post('/task-recommendations/:employeeId', protect, getTaskRecommendations);

module.exports = router;
