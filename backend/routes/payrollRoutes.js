const express = require('express');
const router = express.Router();
const { getPayrolls, calculatePayroll } = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getPayrolls);
router.post('/calculate', protect, authorize('admin', 'manager'), calculatePayroll);

module.exports = router;
