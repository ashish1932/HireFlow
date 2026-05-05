const express = require('express');
const router = express.Router();
const { getDocuments, createDocument, deleteDocument } = require('../controllers/documentController');
const auditLog = require('../middleware/auditMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getDocuments);
router.post('/', protect, authorize('admin', 'manager'), auditLog('CREATE', 'Document'), createDocument);
router.delete('/:id', protect, authorize('admin', 'manager'), auditLog('DELETE', 'Document'), deleteDocument);

module.exports = router;
