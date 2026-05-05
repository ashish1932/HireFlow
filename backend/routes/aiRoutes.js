const express = require('express');
const router = express.Router();
const { enhanceJobDescription, generateInterviewQuestions, analyzeInterviewResponse, analyzeSentiment, chat, summarizeResume } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/enhance-job-description', protect, enhanceJobDescription);
router.post('/generate-interview-questions', protect, generateInterviewQuestions);
router.post('/analyze-interview-response', protect, analyzeInterviewResponse);
router.post('/analyze-sentiment', protect, analyzeSentiment);
router.post('/chat', protect, chat);
router.post('/summarize-resume', protect, summarizeResume);

module.exports = router;
