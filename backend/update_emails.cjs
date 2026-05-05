const mongoose = require('mongoose');
require('dotenv').config();

async function update() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/erp_scaffold');
  const db = mongoose.connection.db;
  await db.collection('employees').updateOne({name: 'Alex Rivera'}, {$set: {email: 'employee@hireflow.com'}});
  await db.collection('employees').updateOne({name: 'Sarah Chen'}, {$set: {email: 'sarah@hireflow.com'}});
  await db.collection('employees').updateOne({name: 'Jordan Smith'}, {$set: {email: 'jordan@hireflow.com'}});
  await db.collection('employees').updateOne({name: 'Elena Rodriguez'}, {$set: {email: 'elena@hireflow.com'}});
  console.log('Updated employee emails.');
  process.exit();
}
update();
