const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
    console.log('Connected to MongoDB');
    
    // Define User schema if not already defined
    const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
      email: String,
      role: String
    }));
    
    const users = await User.find({}, { password: 0 }); // Don't show passwords
    console.log('Users in database:', JSON.stringify(users, null, 2));
    
    process.exit();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

checkUsers();
