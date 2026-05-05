const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  initiateI9, updateI9Status, getI9ByEmployee,
  initiateBackgroundCheck, updateBackgroundCheck, getBackgroundCheck
} = require('../controllers/complianceController');

// I-9 Routes
router.post('/i9', protect, authorize('admin', 'manager'), initiateI9);
router.put('/i9/:id', protect, authorize('admin', 'manager'), updateI9Status);
router.get('/i9/employee/:employeeId', protect, getI9ByEmployee);

// Background Check Routes
router.post('/background-check', protect, authorize('admin', 'manager'), initiateBackgroundCheck);
router.put('/background-check/:id', protect, authorize('admin', 'manager'), updateBackgroundCheck);
router.get('/background-check/candidate/:candidateId', protect, getBackgroundCheck);

module.exports = router;