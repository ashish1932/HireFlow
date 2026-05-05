const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const Candidate = require('../models/Candidate');
const { triggerApplicationReceivedEmail, triggerApplicationStatusEmail } = require('../utils/emailTriggers');
const Job = require('../models/Job');
const aiService = require('../services/aiService');

// Compatibility wrapper for different pdf-parse versions
const parsePdf = async (dataBuffer) => {
  if (typeof pdf === 'function') {
    return await pdf(dataBuffer);
  } else if (pdf.PDFParse) {
    const uint8 = new Uint8Array(dataBuffer);
    const instance = new pdf.PDFParse(uint8);
    const result = await instance.getText();
    return { text: result.text };
  }
  throw new Error('Unsupported pdf-parse version');
};

// Helper functions for scoring (extracted from server.js)
const SKILL_MATRIX = {
  'react': 10, 'node': 10, 'python': 10, 'java': 10, 'aws': 10, 'kubernetes': 10, 'docker': 9,
  'typescript': 9, 'next.js': 9, 'golang': 10, 'rust': 10, 'mongodb': 8, 'postgresql': 8,
  'tailwind': 6, 'css': 5, 'html': 4, 'figma': 7, 'ui': 6, 'ux': 6, 'framer': 6,
  'git': 5, 'agile': 4, 'jira': 4, 'ci/cd': 8, 'jenkins': 8, 'terraform': 9,
  'rest': 7, 'graphql': 8, 'express': 7, 'microservices': 9, 'redis': 8, 'kafka': 9,
  'leadership': 7, 'communication': 6, 'problem solving': 7, 'mentoring': 7
};

const EXP_INDICATORS = [
  { term: 'expert', boost: 1.2 },
  { term: 'senior', boost: 1.15 },
  { term: 'lead', boost: 1.2 },
  { term: 'principal', boost: 1.25 },
  { term: 'architect', boost: 1.25 },
  { term: '5+ years', boost: 1.1 },
  { term: '10+ years', boost: 1.2 }
];

const extractSkills = (text) => {
  const textLower = text.toLowerCase();
  const foundSkills = Object.keys(SKILL_MATRIX).filter(skill => {
    const regex = new RegExp(`\\b${skill.replace('.', '\\.')}\\b`, 'i');
    return regex.test(textLower);
  });
  let expBoost = 1.0;
  EXP_INDICATORS.forEach(ind => {
    if (textLower.includes(ind.term)) expBoost = Math.max(expBoost, ind.boost);
  });
  return { foundSkills, expBoost };
};

const calculateMatchScore = (candidateSkills, job) => {
  if (!job.requiredSkills || job.requiredSkills.trim() === '') return 75;
  const required = job.requiredSkills.toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const preferred = (job.preferredSkills || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  let score = 0;
  let maxPossibleScore = 0;
  required.forEach(req => {
    const weight = SKILL_MATRIX[req] || 5;
    maxPossibleScore += weight;
    if (candidateSkills.includes(req)) score += weight;
  });
  let normalizedScore = (score / Math.max(1, maxPossibleScore)) * 70;
  if (preferred.length > 0) {
    let preferredScore = 0;
    let preferredMax = 0;
    preferred.forEach(pref => {
      const weight = SKILL_MATRIX[pref] || 5;
      preferredMax += weight;
      if (candidateSkills.includes(pref)) preferredScore += weight;
    });
    normalizedScore += (preferredScore / Math.max(1, preferredMax)) * 20;
  } else {
    normalizedScore = (score / Math.max(1, maxPossibleScore)) * 90;
  }
  normalizedScore += 5; 
  return Math.min(99, Math.max(40, Math.round(normalizedScore)));
};

exports.getResumeText = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate || !candidate.resumeOriginalName) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    // For stored PDFs, re-extract text
    const resumePath = path.join(__dirname, '../uploads', path.basename(candidate.resumeUrl));
    
    if (fs.existsSync(resumePath)) {
      const dataBuffer = fs.readFileSync(resumePath);
      const pdfData = await parsePdf(dataBuffer);
      res.json({ text: pdfData.text, url: candidate.resumeUrl });
    } else {
      res.json({ text: '', url: candidate.resumeUrl });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getCandidates = async (req, res) => {
  try {
    res.json(await Candidate.find());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createCandidate = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    let finalScore = 70;
    let fileUrl = '';
    let originalName = '';
    let aiFeedback = 'No resume provided for analysis.';

    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      originalName = req.file.originalname;
      
      try {
        const dataBuffer = fs.readFileSync(req.file.path);
        const pdfData = await parsePdf(dataBuffer);
        const parsedInfo = extractSkills(pdfData.text);
        
        if (role) {
          const job = await Job.findOne({ title: role });
          if (job) {
            // Try AI matching first
            try {
              const aiResult = await aiService.calculateMatchScoreWithAI(pdfData.text, job.title, job.description);
              finalScore = aiResult.score;
              aiFeedback = `AI Insight: ${aiResult.justification} Missing: ${aiResult.missingSkills.join(', ')}`;
            } catch (aiErr) {
              console.error("AI Matching failed, falling back to rule-based:", aiErr);
              finalScore = calculateMatchScore(parsedInfo.foundSkills, job);
              finalScore = Math.min(99, Math.round(finalScore * parsedInfo.expBoost));
              aiFeedback = `Rule-based Match: Identified ${parsedInfo.foundSkills.length} key skills.`;
            }
          }
        }
      } catch (err) {
        console.error("PDF Parsing error:", err);
      }
    }

    const candidateData = {
      name, role, stage: 'Applied', score: finalScore,
      match: finalScore >= 85 ? 'High' : finalScore >= 70 ? 'Medium' : 'Low',
      avatar: `https://i.pravatar.cc/150?u=${email || Date.now()}`,
      email: email,
      resumeUrl: fileUrl, resumeOriginalName: originalName,
      feedback: aiFeedback
    };

    const newCandidate = await new Candidate(candidateData).save();
    if (role) await Job.findOneAndUpdate({ title: role }, { $inc: { count: 1 } });
    
    // Trigger Application Received Email
    triggerApplicationReceivedEmail(newCandidate).catch(err => console.error('Application email failed:', err));

    res.json(newCandidate);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateCandidate = async (req, res) => {
  try {
    const oldCandidate = await Candidate.findById(req.params.id);
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    // Trigger Application Status Email if stage changed
    if (candidate && req.body.stage && oldCandidate.stage !== req.body.stage) {
      triggerApplicationStatusEmail(candidate).catch(err => console.error('Status email failed:', err));
    }

    res.json(candidate);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteCandidate = async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
