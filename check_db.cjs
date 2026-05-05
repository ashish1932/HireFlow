const mongoose = require('mongoose');
require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
  const Employee = mongoose.model('Employee', new mongoose.Schema({ name: String, email: String }));
  const emps = await Employee.find();
  console.log(JSON.stringify(emps, null, 2));
  process.exit();
}
check();
