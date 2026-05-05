const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
  const Candidate = mongoose.model('Candidate', new mongoose.Schema({ name: String, email: String, resumeUrl: String }));
  const candidates = await Candidate.find({ name: /Arya/i });
  console.log(JSON.stringify(candidates, null, 2));
  process.exit();
}
check();
