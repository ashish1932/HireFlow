const express = require('express');
const router = express.Router();
const { getEmployees, createEmployee, deleteEmployee } = require('../controllers/employeeController');
const auditLog = require('../middleware/auditMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getEmployees);
router.post('/', protect, authorize('admin', 'manager'), auditLog('CREATE', 'Employee'), createEmployee);
router.delete('/:id', protect, authorize('admin', 'manager'), auditLog('DELETE', 'Employee'), deleteEmployee);

module.exports = router;
