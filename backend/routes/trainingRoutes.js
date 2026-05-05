const express = require('express');
const router = express.Router();
const { getTrainings, createTraining, updateTraining, enrollEmployee, completeTraining } = require('../controllers/trainingController');
const auditLog = require('../middleware/auditMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getTrainings);
router.post('/', protect, authorize('admin', 'manager'), auditLog('CREATE', 'Training'), createTraining);
router.put('/:id', protect, authorize('admin', 'manager'), auditLog('UPDATE', 'Training'), updateTraining);
router.post('/:id/enroll', protect, enrollEmployee);
router.post('/:id/complete', protect, completeTraining);

module.exports = router;
