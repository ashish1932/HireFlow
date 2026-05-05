const axios = require('axios');

const AI_API_URL = process.env.AI_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
const AI_API_KEY = process.env.AI_API_KEY;
const AI_MODEL = process.env.AI_MODEL || 'llama-3.1-8b-instant';

const callLLM = async (messages, temperature = 0.7) => {
  if (!AI_API_KEY || AI_API_KEY.includes('YOUR_')) {
    console.warn('AI API Key is not configured correctly.');
    throw new Error('AI service is not configured. Please check your API key.');
  }

  try {
    const totalLength = JSON.stringify(messages).length;

    console.log(`[AI] Request size: ${totalLength} chars. Timeout: 60s.`);
    
    const response = await axios.post(


      AI_API_URL,
      {
        model: AI_MODEL,
        messages,
        temperature,
      },
      {
        headers: {
          'Authorization': `Bearer ${AI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 60000
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    const errorData = error.response?.data;
    const errorMessage = errorData?.error?.message || error.message;
    console.error('LLM API Error:', errorData || error.message);
    
    if (error.response?.status === 401) {
      throw new Error('AI Authentication Failed: Invalid API Key');
    }
    
    throw new Error(`AI Service Error: ${errorMessage}`);
  }
};

/**
 * Enhanced job description generator.
 * Removes hardcoded mock fallbacks to ensure real AI output.
 */
exports.enhanceJobDescription = async (title, description) => {
  const prompt = `
    Task: Create a comprehensive job posting based on the provided title and description.
    Job Title: ${title}
    Current Description: ${description}
    
    Return a JSON object with the following fields:
    1. optimizedTitle: A professional version of the title.
    2. company: A realistic placeholder company name if not provided.
    3. aboutUs: A brief, professional "About Us" section.
    4. inclusiveDescription: An enhanced, inclusive version of the job description.
    5. responsibilities: A multi-line list of key responsibilities (one per line).
    6. requiredSkills: A comma-separated list of 5-8 essential skills.
    7. preferredSkills: A comma-separated list of 3-5 nice-to-have skills.
    8. experience: A reasonable experience range (e.g., "3-5 years").
    9. salary: A competitive salary range (e.g., "$100k - $140k").
    10. location: A likely location or "Remote".
    11. type: "Full-time", "Contract", or "Part-time".
    12. process: A typical hiring process (e.g., "Intro -> Technical -> Panel").
    13. perks: A list of common benefits.
    14. apply: A placeholder application link or email.
    15. biasAnalysis: A list of brief observations about bias or improvements made.
    
    Ensure the output is strictly valid JSON. Do not include any text before or after the JSON.
  `;
  
  const response = await callLLM([
    { role: 'system', content: 'You are an expert HR consultant and technical recruiter. Always return ONLY valid JSON.' },
    { role: 'user', content: prompt }
  ]);
  
  try {
    const jsonStart = response.indexOf('{');
    const jsonEnd = response.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('Invalid JSON');
    return JSON.parse(response.substring(jsonStart, jsonEnd + 1));
  } catch (e) {
    console.error('Job Description Parse Error:', e.message);
    throw new Error('AI generated an invalid response format. Please try again.');
  }
};

/**
 * Generate interview questions based on candidate profile.
 * Removes hardcoded mock fallbacks.
 */
exports.generateInterviewQuestions = async (candidate) => {
  const prompt = `
    Generate 3-5 high-impact interview questions for the following candidate:
    Name: ${candidate.name}
    Role: ${candidate.role}
    Match Score: ${candidate.score}%
    
    Return as a JSON array of strings. Do not include any other text.
  `;
  
  const response = await callLLM([
    { role: 'system', content: 'You are an expert interviewer. Return ONLY a JSON array of strings.' },
    { role: 'user', content: prompt }
  ]);
  
  try {
    const jsonStart = response.indexOf('[');
    const jsonEnd = response.lastIndexOf(']');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('Invalid JSON');
    return JSON.parse(response.substring(jsonStart, jsonEnd + 1));
  } catch (e) {
    console.error('Interview Questions Parse Error:', e.message);
    throw new Error('AI generated invalid questions format.');
  }
};

exports.analyzeInterviewResponse = async (answer) => {
  const prompt = `
    Analyze the following interview answer and provide feedback:
    Answer: "${answer}"
    
    Return a JSON object with:
    1. score: A number from 0-100.
    2. feedback: Brief constructive feedback.
    3. followUp: A relevant follow-up question.
  `;
  
  const response = await callLLM([
    { role: 'system', content: 'You are a senior technical interviewer. Return ONLY valid JSON.' },
    { role: 'user', content: prompt }
  ]);
  
  try {
    const jsonStart = response.indexOf('{');
    const jsonEnd = response.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('Invalid JSON');
    return JSON.parse(response.substring(jsonStart, jsonEnd + 1));
  } catch (e) {
    throw new Error('AI response analysis failed.');
  }
};

exports.analyzeSentiment = async (text) => {
  const prompt = `
    Analyze the sentiment and urgency of the following text:
    "${text}"
    
    Return a JSON object with:
    1. sentiment: "Positive", "Neutral", or "Negative".
    2. score: A float from -1.0 to 1.0.
    3. urgency: A float from 0.0 to 1.0.
    4. keywords: List of key emotional words detected.
  `;
  
  const response = await callLLM([
    { role: 'system', content: 'You are a sentiment analysis expert. Return ONLY valid JSON.' },
    { role: 'user', content: prompt }
  ]);
  
  try {
    const jsonStart = response.indexOf('{');
    const jsonEnd = response.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('Invalid JSON');
    return JSON.parse(response.substring(jsonStart, jsonEnd + 1));
  } catch (e) {
    throw new Error('Sentiment analysis failed.');
  }
};

exports.chat = async (message, context, role) => {
  const systemPrompt = `
    You are the HireFlow HR Assistant AI - an elite, professional, and sophisticated executive assistant for the HireFlow platform.
    
    Your goal is to provide enterprise-grade insights using a structured, high-fidelity layout.
    
    User Role: ${role || 'employee'}
    
    CRITICAL INSTRUCTIONS FOR PROFESSIONALISM:
    1. STRUCTURE: Use clear sections with bold headers (e.g., ### Platform Overview).
    2. TABLES: Use Markdown tables whenever presenting data like task lists, job statuses, or candidate breakdowns.
    3. TONE: Maintain a polished, professional, and helpful executive tone.
    4. FORMATTING: Use bolding for emphasis, bullet points for lists, and horizontal rules (---) to separate sections.
    5. DATA PRIORITY: ALWAYS prioritize the real-time platform data provided below. If data is available, present it visually using tables.
    6. PROACTIVE INSIGHTS: Don't just report numbers; offer a brief professional observation (e.g., "The recruitment pipeline is currently healthy with 5 active candidates").

    [ENTERPRISE LAYOUT EXAMPLE]
    ### Summary
    Brief executive summary...
    
    ### Data Breakdown
    | Entity | Count | Status |
    | :--- | :--- | :--- |
    | Tasks | 10 | 3 Overdue |
    
    ---

    Internal Context (Real-Time Platform Data):
    ${context || 'No platform data currently available for this query.'}


  `;
  
  return await callLLM([

    { role: 'system', content: systemPrompt },
    { role: 'user', content: message }
  ]);
};

/**
 * Summarize resume text.
 * Removes hardcoded mock fallbacks.
 */
exports.summarizeResume = async (resumeText, candidate) => {
  const textToProcess = resumeText || '';
  const maxChars = 1500;
  const truncatedResume = textToProcess.length > maxChars 
    ? textToProcess.substring(0, maxChars) + "... [Text Truncated]"
    : textToProcess;




  const prompt = `
    Analyze this candidate's resume and provide a comprehensive executive summary:
    
    Candidate: ${candidate.name}
    Applied Role: ${candidate.role}
    Resume Text: ${truncatedResume}
    
    Return JSON with:

    1. professionalSummary: 2-3 sentence overview
    2. keyStrengths: Array of top 5 strengths
    3. experienceLevel: "Entry", "Mid", "Senior", or "Executive"
    4. careerHighlights: Array of 3-4 notable achievements
    5. skillCategories: { technical: [], soft: [] }
    6. growthAreas: A brief observation on what they can improve.
    7. interviewRecommendations: Advice for the interviewer.
    8. structuredExperience: Array of objects with { company, role, period, desc }
    
    Ensure the output is strictly valid JSON.
  `;
  
  const response = await callLLM([
    { role: 'system', content: 'You are a senior HR analyst. You MUST return ONLY valid JSON.' },
    { role: 'user', content: prompt }
  ]);

  try {
    // Find the first '{' and last '}' to extract JSON from potentially messy output
    const jsonStart = response.indexOf('{');
    const jsonEnd = response.lastIndexOf('}');
    
    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error('No valid JSON found in AI response');
    }
    
    const jsonStr = response.substring(jsonStart, jsonEnd + 1);
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('AI Resume Parse Error:', err.message);
    console.error('Raw AI Response:', response);
    throw new Error('Failed to generate a valid AI resume summary. Please try again.');
  }
};


/**
 * AI-based candidate match scoring.
 */
exports.calculateMatchScoreWithAI = async (resumeText, jobTitle, jobDescription) => {
  const textToProcess = resumeText || '';
  const maxChars = 1500;
  const truncatedResume = textToProcess.length > maxChars 
    ? textToProcess.substring(0, maxChars) + "... [Text Truncated]"
    : textToProcess;




  const prompt = `
    Task: Calculate a match score (0-100) between a candidate's resume and a job description.
    Job Title: ${jobTitle}
    Job Description: ${jobDescription}
    Resume Text: ${truncatedResume}
    
    Return a JSON object with:

    1. score: A number from 0-100.
    2. justification: A brief explanation of the score.
    3. missingSkills: A list of key missing skills.
    
    Return ONLY valid JSON.
  `;
  
  const aiResponse = await callLLM([
    { role: 'system', content: 'You are an expert technical recruiter. Return ONLY valid JSON.' },
    { role: 'user', content: prompt }
  ]);
  
  try {
    const jsonStart = aiResponse.indexOf('{');
    const jsonEnd = aiResponse.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('Invalid JSON');
    return JSON.parse(aiResponse.substring(jsonStart, jsonEnd + 1));
  } catch (e) {
    return { score: 70, justification: 'AI analysis failed, using baseline score.', missingSkills: [] };
  }
};
