const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, './.env') });

async function diagnose() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
    const Candidate = require('./models/Candidate');
    const aiService = require('./services/aiService');

    const candidate = await Candidate.findOne();
    if (!candidate) {
      console.log('No candidate found in DB');
      return;
    }

    console.log('Testing summarizeResume for:', candidate.name);
    const resumeText = "Experienced software engineer with 10 years of experience in React and Node.js. Worked at Google and Facebook.";
    
    try {
      const summary = await aiService.summarizeResume(resumeText, candidate);
      console.log('SUCCESS:', JSON.stringify(summary, null, 2));
    } catch (e) {
      console.log('AI SERVICE ERROR:', e.message);
    }

  } catch (err) {
    console.log('DIAGNOSTIC ERROR:', err.message);
  } finally {
    mongoose.disconnect();
  }
}

diagnose();
