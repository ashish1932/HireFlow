const axios = require('axios');

async function test() {
  try {
    const res = await axios.get('http://localhost:5000/api/candidates/69f6ff12c5b2446704f83543/resume-text', {
      headers: {
        'Authorization': 'Bearer ' + process.argv[2]
      }
    });
    console.log('Response:', res.data);
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}

test();
