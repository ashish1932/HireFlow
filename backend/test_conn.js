const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, './.env') });

async function testConnection() {
  const url = process.env.AI_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
  const key = process.env.AI_API_KEY;
  
  console.log('Testing connection to:', url);
  console.log('Using Key:', key ? 'PRESENT' : 'MISSING');

  try {
    const res = await axios.post(url, {
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: 'hi' }]
    }, {
      headers: { 'Authorization': `Bearer ${key}` },
      timeout: 5000
    });
    console.log('SUCCESS!');
  } catch (err) {
    console.log('ERROR CODE:', err.code);
    console.log('ERROR MESSAGE:', err.message);
    if (err.response) {
      console.log('RESPONSE STATUS:', err.response.status);
      console.log('RESPONSE DATA:', err.response.data);
    }
  }
}

testConnection();
