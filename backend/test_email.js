const { sendEmail } = require('./services/emailService');
require('dotenv').config();

const test = async () => {
  try {
    console.log('Testing email service...');
    await sendEmail({
      to: 'test@example.com',
      subject: 'Test Email from HireFlow',
      templateName: 'welcome',
      context: {
        name: 'Test User',
        role: 'Tester',
        portal_url: 'http://localhost:5173'
      }
    });
    console.log('Test email sent successfully!');
  } catch (err) {
    console.error('Test email failed:', err);
    console.log('\nTIP: Make sure you have configured EMAIL_USER and EMAIL_PASS in your .env file.');
  }
};

test();
