const express = require('express');
const router = express.Router();
const { getEEOData, getEEOReport } = require('../controllers/eeoController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/data', protect, authorize('admin', 'manager'), getEEOData);
router.get('/report', protect, authorize('admin'), getEEOReport);

module.exports = router;