const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getCandidates, createCandidate, updateCandidate, deleteCandidate, getResumeText } = require('../controllers/candidateController');
const auditLog = require('../middleware/auditMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Public route for job applications (no auth required)
router.post('/apply', upload.single('resume'), createCandidate);

// Protected routes for internal candidate management
router.get('/', protect, authorize('admin', 'manager'), getCandidates);
router.get('/:id/resume-text', protect, authorize('admin', 'manager'), getResumeText);
router.post('/', protect, authorize('admin', 'manager'), auditLog('CREATE', 'Candidate'), createCandidate);
router.put('/:id', protect, authorize('admin', 'manager'), auditLog('UPDATE', 'Candidate'), updateCandidate);
router.delete('/:id', protect, authorize('admin', 'manager'), auditLog('DELETE', 'Candidate'), deleteCandidate);

module.exports = router;
