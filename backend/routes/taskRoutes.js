const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const auditLog = require('../middleware/auditMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getTasks);
router.post('/', protect, auditLog('CREATE', 'Task'), createTask);
router.put('/:id', protect, auditLog('UPDATE', 'Task'), updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;
