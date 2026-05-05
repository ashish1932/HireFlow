const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
  console.log('DB Name:', mongoose.connection.name);
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('Collections:', collections.map(c => c.name));
  const User = mongoose.model('User', new mongoose.Schema({ email: String }));
  const users = await User.find();
  console.log('Users count:', users.length);
  process.exit();
}
run();
