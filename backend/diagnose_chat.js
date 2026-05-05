const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, './.env') });

const aiController = require('./controllers/aiController');

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
    console.log('Connected to DB');
    
    const req = {
      body: { message: 'total number of candidate', role: 'admin' },
      user: { role: 'admin', employeeId: 'some-id' }
    };
    
    const res = {
      json: (data) => console.log('SUCCESS:', JSON.stringify(data).substring(0, 100)),
      status: (code) => {
        console.log('STATUS CODE:', code);
        return { json: (data) => console.log('ERROR JSON:', data) };
      }
    };

    console.log('Calling aiController.chat...');
    await aiController.chat(req, res);
    console.log('Done.');
    
    mongoose.disconnect();
  } catch (err) {
    console.error('FATAL ERROR:', err);
  }
}

test();
