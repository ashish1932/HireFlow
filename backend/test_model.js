const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, './.env') });

async function testModel() {
  const url = 'https://api.groq.com/openai/v1/chat/completions';
  const key = process.env.AI_API_KEY;
  const model = 'llama-3.3-70b-versatile';
  
  console.log('Testing with model:', model);

  try {
    const res = await axios.post(url, {
      model: model,
      messages: [{ role: 'user', content: 'hi' }]
    }, {
      headers: { 'Authorization': `Bearer ${key}` },
      timeout: 5000
    });
    console.log('SUCCESS with llama-3.3-70b-versatile!');
  } catch (err) {
    console.log('ERROR:', err.response?.data?.error?.message || err.message);
  }
}

testModel();
