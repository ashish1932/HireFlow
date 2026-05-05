const express = require('express');
const router = express.Router();
const { getLeaves, getLeavesByEmployee, createLeave, updateLeave, deleteLeave } = require('../controllers/leaveController');
const auditLog = require('../middleware/auditMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getLeaves);
router.get('/employee/:id', protect, getLeavesByEmployee);
router.post('/', protect, auditLog('CREATE', 'Leave'), createLeave);
router.put('/:id', protect, auditLog('UPDATE', 'Leave'), updateLeave);
router.delete('/:id', protect, deleteLeave);

module.exports = router;
