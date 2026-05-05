const fs = require('fs');
const path = require('path');
const transporter = require('../config/email');

const sendEmail = async ({ to, subject, templateName, context }) => {
  try {
    const templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
    let html = fs.readFileSync(templatePath, 'utf8');

    // Simple template variable replacement
    Object.keys(context).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(regex, context[key]);
    });

    const mailOptions = {
      from: `"HireFlow" <${process.env.EMAIL_FROM || 'no-reply@hireflow.com'}>`,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

module.exports = {
  sendEmail
};
