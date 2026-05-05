const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function reset() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/erp_scaffold');
  const User = mongoose.model('User', new mongoose.Schema({ email: String, password: String }));
  const pass = await bcrypt.hash('password123', 10);
  const adminPass = await bcrypt.hash('admin123', 10);
  
  await User.updateMany({ role: { $ne: 'admin' } }, { $set: { password: pass } });
  await User.updateOne({ email: 'admin@hireflow.com' }, { $set: { password: adminPass } });
  
  console.log('Reset all employee passwords to: password123');
  console.log('Admin password remains: admin123');
  process.exit();
}
reset();
