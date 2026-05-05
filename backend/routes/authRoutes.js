const express = require('express');
const router = express.Router();
const { register, login, registerCandidate } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/candidate/register', registerCandidate);

module.exports = router;
