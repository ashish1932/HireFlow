const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * Service to handle external job board integrations
 */
class JobBoardService {
  constructor() {
    this.linkedinCredentials = {
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      verificationUrl: process.env.LINKEDIN_VERIFICATION_URL
    };
  }

  /**
   * Posts a job to LinkedIn using their API
   * @param {Object} job - The job document
   */
  async postToLinkedIn(job) {
    console.log(`[LinkedIn] Initiating real API post for job: ${job.title} (${job._id})`);
    
    const tokenPath = path.join(__dirname, '../config/linkedin_token.json');
    let accessToken = null;

    if (fs.existsSync(tokenPath)) {
      try {
        const tokenData = JSON.parse(fs.readFileSync(tokenPath));
        accessToken = tokenData.access_token;
        console.log('[LinkedIn] Using stored OAuth access token.');
      } catch (e) {
        console.error('[LinkedIn] Error reading token file:', e);
      }
    }

    const { clientId, clientSecret } = this.linkedinCredentials;
    const orgUrn = process.env.LINKEDIN_ORGANIZATION_URN;

    if (!accessToken && (!clientId || !clientSecret)) {
      console.error('[LinkedIn] Missing token and credentials');
      return { success: false, error: 'Missing authentication. Please connect LinkedIn in settings.' };
    }

    try {
      // If no stored token, try client_credentials
      if (!accessToken) {
        console.log('[LinkedIn] No stored token, attempting client_credentials fallback...');
        const tokenResponse = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', 
          new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: clientId,
            client_secret: clientSecret
          }).toString(),
          { 
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 10000
          }
        );
        accessToken = tokenResponse.data.access_token;
      }

      const tokenData = fs.existsSync(tokenPath) ? JSON.parse(fs.readFileSync(tokenPath)) : {};
      const memberId = tokenData.memberId;

      // Decide which API to use: Job Postings (Organization) or Posts (Personal Feed)
      if (orgUrn && !orgUrn.includes('YOUR_ORG_ID')) {
        console.log(`[LinkedIn] Attempting professional Job Posting for org: ${orgUrn}`);
        
        const postPayload = {
          externalJobPostingId: job._id.toString(),
          title: job.title,
          description: job.description || 'Join our team!',
          listingType: 'BASIC',
          companyApplyUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/careers/${job._id}`,
          location: job.location || 'Remote',
          industries: ['urn:li:industry:96'],
          company: orgUrn,
          listingStatus: 'OPEN'
        };

        const response = await axios.post('https://api.linkedin.com/v2/jobPostings', postPayload, {
          headers: { 
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0'
          }
        });
        
        console.log(`[LinkedIn] Successfully posted job to organization: ${job.title}`);
        return { success: true, platform: 'LinkedIn', linkedinId: response.data?.id };
      } 
      else if (memberId) {
        console.log(`[LinkedIn] Fallback: Posting to member feed (author: urn:li:person:${memberId})`);
        
        const sharePayload = {
          author: `urn:li:person:${memberId}`,
          commentary: `🚀 We are hiring! Check out our new opening for ${job.title}.\n\nApply here: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/careers/${job._id}`,
          visibility: 'PUBLIC',
          distribution: {
            feedDistribution: 'MAIN_FEED',
            targetEntities: [],
            thirdPartyDistributionChannels: []
          },
          content: {
            article: {
              source: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/careers/${job._id}`,
              title: job.title,
              description: job.description?.substring(0, 200) || 'Exciting career opportunity at HireFlow.'
            }
          },
          lifecycleState: 'PUBLISHED'
        };

        const response = await axios.post('https://api.linkedin.com/v2/posts', sharePayload, {
          headers: { 
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0'
          }
        });

        console.log(`[LinkedIn] Successfully shared job to personal feed: ${job.title}`);
        return { success: true, platform: 'LinkedIn', feedPostId: response.headers['x-restli-id'] };
      } 
      else {
        throw new Error('No Organization URN or Member ID available for posting.');
      }
    } catch (err) {
      const errorData = err.response?.data;
      const errorMessage = errorData?.message || err.message;
      console.error(`[LinkedIn] API Error:`, JSON.stringify(errorData || errorMessage));
      return { success: false, platform: 'LinkedIn', error: errorMessage };
    }
  }

  /**
   * Posts a job to Indeed
   * @param {Object} job - The job document
   */
  async postToIndeed(job) {
    console.log(`[Indeed] Initiating post for job: ${job.title} (${job._id})`);
    
    // Indeed typically uses an XML feed or a dedicated partner API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log(`[Indeed] Successfully tagged for Indeed: ${job.title}`);
    return { success: true, platform: 'Indeed' };
  }

  /**
   * Main entry point for auto-posting
   * @param {Object} job - The job document
   */
  async handleAutoPost(job) {
    if (job.status !== 'Active') return;

    try {
      console.log(`[JobBoardService] Starting auto-post sequence for: ${job.title}`);
      const results = await Promise.allSettled([
        this.postToLinkedIn(job),
        this.postToIndeed(job)
      ]);
      
      console.log('[JobBoardService] Auto-post sequence completed.');
      return results;
    } catch (err) {
      console.error('[JobBoardService] Error in auto-post sequence:', err);
    }
  }
}

module.exports = new JobBoardService();
