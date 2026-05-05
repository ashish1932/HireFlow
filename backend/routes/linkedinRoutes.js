const express = require('express');
const router = express.Router();
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const TOKEN_PATH = path.join(__dirname, '../config/linkedin_token.json');

// Helper to save token
const saveToken = (data) => {
  if (!fs.existsSync(path.dirname(TOKEN_PATH))) {
    fs.mkdirSync(path.dirname(TOKEN_PATH), { recursive: true });
  }
  fs.writeFileSync(TOKEN_PATH, JSON.stringify({
    ...data,
    savedAt: new Date().toISOString()
  }, null, 2));
};

// @route   GET /api/linkedin/ping
// @desc    Test if LinkedIn routes are loaded
router.get('/ping', (req, res) => {
  res.json({ message: 'LinkedIn routes are active!' });
});

// @route   GET /api/linkedin/auth
// @desc    Redirect to LinkedIn for authentication
router.get('/auth', (req, res) => {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI;
  
  // Restoring openid, profile, and email since "Sign In with LinkedIn" is now added
  const scopes = 'openid profile email w_member_social'; 
  
  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=hireflow_state&scope=${encodeURIComponent(scopes)}`;
  
  res.redirect(authUrl);
});

// @route   GET /api/linkedin/callback
// @desc    Handle LinkedIn OAuth callback
router.get('/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query;

  if (error) {
    return res.status(400).json({ error, description: error_description });
  }

  try {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI;

    const response = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', 
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri
      }).toString(),
      { 
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }
    );

    // Fetch user profile (Optional - won't crash if it fails)
    let memberId = null;
    let name = 'Connected User';
    
    try {
      console.log('[LinkedIn] Fetching userinfo with token...');
      const profileResponse = await axios.get('https://api.linkedin.com/v2/userinfo', {
        headers: { 'Authorization': `Bearer ${response.data.access_token}` }
      });
      memberId = profileResponse.data.sub;
      name = profileResponse.data.name;
    } catch (profileErr) {
      console.warn('[LinkedIn] userinfo failed, checking id_token fallback...');
      if (response.data.id_token) {
        try {
          const base64Url = response.data.id_token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const payload = JSON.parse(Buffer.from(base64, 'base64').toString());
          memberId = payload.sub;
          name = payload.name;
          console.log('[LinkedIn] Extracted info from id_token:', { memberId, name });
        } catch (decodeErr) {
          console.error('[LinkedIn] Failed to decode id_token:', decodeErr);
        }
      }
    }

    // Save token (with memberId if found)
    saveToken({
      ...response.data,
      memberId,
      name
    });

    res.send(`
      <div style="font-family: sans-serif; text-align: center; padding: 50px;">
        <h1 style="color: #0077b5;">LinkedIn Connected!</h1>
        <p>Successfully authenticated with LinkedIn.</p>
        ${memberId ? `<p>Authenticated as <strong>${name}</strong></p>` : '<p style="color: #e67e22;">Note: Profile info restricted, but posting might still work.</p>'}
        <p>You can now post jobs to LinkedIn from HireFlow.</p>
        <button onclick="window.close()" style="padding: 10px 20px; background: #0077b5; color: white; border: none; border-radius: 4px; cursor: pointer;">Close Window</button>
      </div>
    `);
  } catch (err) {
    console.error('LinkedIn Callback Error:', err.response?.data || err.message);
    res.status(500).json({ 
      error: 'Failed to exchange code for token',
      details: err.response?.data || err.message 
    });
  }
});

// @route   GET /api/linkedin/status
// @desc    Check connection status
router.get('/status', (req, res) => {
  if (fs.existsSync(TOKEN_PATH)) {
    const tokenData = JSON.parse(fs.readFileSync(TOKEN_PATH));
    res.json({ connected: true, savedAt: tokenData.savedAt });
  } else {
    res.json({ connected: false });
  }
});

module.exports = router;
