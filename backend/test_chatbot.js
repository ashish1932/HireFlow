const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, './.env') });

const Task = require('./models/Task');
const Job = require('./models/Job');
const Candidate = require('./models/Candidate');
const Employee = require('./models/Employee');
const Document = require('./models/Document');
const aiController = require('./controllers/aiController');

async function testQuery(message, user = { role: 'admin' }) {
  console.log(`\n>>> TESTING: "${message}" <<<`);
  const req = { body: { message, role: user.role }, user };
  const res = { json: (d) => {}, status: (c) => ({ json: (d) => {} }) };
  await aiController.chat(req, res);
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/employ_management');
  await testQuery('total number of candidate');
  mongoose.disconnect();
}
run();
