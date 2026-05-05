const express = require('express');
const router = express.Router();
const { getJobs, getJobById, createJob, updateJob, deleteJob } = require('../controllers/jobController');
const auditLog = require('../middleware/auditMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', protect, authorize('admin', 'manager'), auditLog('CREATE', 'Job'), createJob);
router.put('/:id', protect, authorize('admin', 'manager'), auditLog('UPDATE', 'Job'), updateJob);
router.delete('/:id', protect, authorize('admin', 'manager'), auditLog('DELETE', 'Job'), deleteJob);

module.exports = router;
