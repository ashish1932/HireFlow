const aiService = require('../services/aiService');
const Document = require('../models/Document');
const Task = require('../models/Task');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const Employee = require('../models/Employee');

exports.enhanceJobDescription = async (req, res) => {
  try {
    const { title, description } = req.body;
    const result = await aiService.enhanceJobDescription(title, description);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.generateInterviewQuestions = async (req, res) => {
  try {
    const { candidate } = req.body;
    const questions = await aiService.generateInterviewQuestions(candidate);
    res.json(questions.map(q => ({ id: Math.random().toString(36).substr(2, 9), text: q })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.analyzeInterviewResponse = async (req, res) => {
  try {
    const { answer } = req.body;
    const result = await aiService.analyzeInterviewResponse(answer);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.analyzeSentiment = async (req, res) => {
  try {
    const { text } = req.body;
    const result = await aiService.analyzeSentiment(text);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.chat = async (req, res) => {
  try {
    const { message, role, employeeId } = req.body;
    const msg = message.toLowerCase();
    const docs = await Document.find();

    // Simple relevance filtering for context
    const matches = docs.filter(doc => {
      const keywords = msg.split(' ').filter(k => k.length > 3);
      return keywords.some(k => doc.content.toLowerCase().includes(k) || doc.title.toLowerCase().includes(k));
    });

    const docContext = matches.map(m => `[From ${m.title}]: ${m.content}`).join('\n');

    // Detect if this is a platform data query and fetch real-time data
    const isTaskQuery = msg.includes('task') || msg.includes('todo') || msg.includes('work') || msg.includes('pending') || msg.includes('complete') || msg.includes('progress') || msg.includes('review') || msg.includes('done') || msg.includes('assignment');
    const isJobQuery = msg.includes('job') || msg.includes('position') || msg.includes('role') || msg.includes('opening') || msg.includes('hire') || msg.includes('recruit') || msg.includes('vacancy') || msg.includes('posting') || msg.includes('career') || msg.includes('listing');
    const isCandidateQuery = msg.includes('candidate') || msg.includes('applicant') || msg.includes('interview') || msg.includes('resume') || msg.includes('application') || msg.includes('pipeline');
    const isEmployeeQuery = msg.includes('employee') || msg.includes('staff') || msg.includes('team') || msg.includes('workforce') || msg.includes('people') || msg.includes('colleague') || msg.includes('department') || msg.includes('directory');
    const isCountQuery = msg.includes('total') || msg.includes('number of') || msg.includes('how many') || msg.includes('count') || msg.includes('statistics') || msg.includes('stats') || msg.includes('summary');
    const isStatusQuery = msg.includes('active') || msg.includes('live') || msg.includes('paused') || msg.includes('draft') || msg.includes('inactive') || msg.includes('closed') || msg.includes('status');
    const isGeneralQuery = msg.includes('overview') || msg.includes('dashboard') || msg.includes('everything') || msg.includes('all') || msg.includes('report') || (isCountQuery && !isTaskQuery && !isJobQuery && !isCandidateQuery && !isEmployeeQuery);

    let platformContext = '';

    // Always fetch a high-level summary of everything to ensure global awareness
    try {
      const [taskCount, jobCount, candidateCount, employeeCount] = await Promise.all([
        Task.countDocuments().catch(() => 0),
        Job.countDocuments().catch(() => 0),
        Candidate.countDocuments().catch(() => 0),
        Employee.countDocuments().catch(() => 0)
      ]);
      
      platformContext += `### Platform Status Overview
- **Tasks Pending:** ${taskCount}
- **Open Roles:** ${jobCount}
- **Active Candidates:** ${candidateCount}
- **Total Workforce:** ${employeeCount}
`;
    } catch (e) {
      console.warn('Summary fetch failed:', e.message);
    }

    // Task fetching
    if (isTaskQuery || isGeneralQuery) {
      try {
        const isAdmin = req.user?.role === 'admin' || req.user?.role === 'manager';
        const query = isAdmin ? {} : { assignedTo: req.user?.employeeId };
        const allTasks = await Task.find(query).populate('assignedTo').lean().catch(() => []);
        
        if (allTasks.length > 0) {
          const statusGroups = {
            'Todo': allTasks.filter(t => t.status === 'Todo'),
            'In Progress': allTasks.filter(t => t.status === 'In Progress'),
            'Review': allTasks.filter(t => t.status === 'Review'),
            'Done': allTasks.filter(t => t.status === 'Done')
          };

          platformContext += `\n### Task Details (Total: ${allTasks.length})
${Object.entries(statusGroups).map(([status, tasks]) => `- ${status}: ${tasks.length}`).join('\n')}

**Recent Tasks:**
${allTasks.slice(0, 5).map(t => `- "${t.title}" [${t.status}] (Priority: ${t.priority})`).join('\n')}
`;
        }
      } catch (e) {
        console.warn('Tasks fetch failed:', e.message);
      }
    }

    // Job fetching
    if (isJobQuery || isStatusQuery || isGeneralQuery) {
      try {
        const allJobs = await Job.find().lean().catch(() => []);
        if (allJobs.length > 0) {
          const statusGroups = {
            'Active': allJobs.filter(j => j.status === 'Active'),
            'Draft': allJobs.filter(j => j.status === 'Draft'),
            'Paused': allJobs.filter(j => j.status === 'Paused'),
            'Closed': allJobs.filter(j => j.status === 'Closed')
          };

          platformContext += `\n### Recruitment Summary (Total: ${allJobs.length})
${Object.entries(statusGroups).map(([status, jobs]) => `- ${status}: ${jobs.length}`).join('\n')}

**Featured Roles:**
${allJobs.filter(j => j.status === 'Active').slice(0, 5).map(j => `- "${j.title}" @${j.company} (${j.location || 'Remote'})`).join('\n')}
`;
        }
      } catch (e) {
        console.warn('Jobs fetch failed:', e.message);
      }
    }

    // Candidate fetching
    if (isCandidateQuery || isGeneralQuery) {
      try {
        const allCandidates = await Candidate.find().lean().catch(() => []);
        if (allCandidates.length > 0) {
          const stageGroups = {
            'Applied': allCandidates.filter(c => c.stage === 'Applied'),
            'Screened': allCandidates.filter(c => c.stage === 'Screened'),
            'Technical': allCandidates.filter(c => c.stage === 'Technical'),
            'Interview': allCandidates.filter(c => c.stage === 'Interview'),
            'Offer': allCandidates.filter(c => c.stage === 'Offer'),
            'Hired': allCandidates.filter(c => c.stage === 'Hired')
          };

          platformContext += `\n### Candidate Pipeline (Total: ${allCandidates.length})
${Object.entries(stageGroups).map(([stage, candidates]) => `- ${stage}: ${candidates.length}`).join('\n')}

**Top Candidates:**
${allCandidates.slice(0, 5).map(c => `- ${c.name} [${c.role}] - ${c.stage} (Score: ${c.score || 'N/A'})`).join('\n')}
`;
        }
      } catch (e) {
        console.warn('Candidates fetch failed:', e.message);
      }
    }

    // Combine document context with platform data context
    const fullContext = [docContext, platformContext].filter(Boolean).join('\n');


    const response = await aiService.chat(message, fullContext, role);

    res.json({ response });
  } catch (e) {
    console.error('Chat error:', e);
    res.status(500).json({ error: e.message });
  }
};

exports.summarizeResume = async (req, res) => {
  try {
    const { resumeText, candidate } = req.body;
    const summary = await aiService.summarizeResume(resumeText, candidate);
    
    // Auto-update candidate record with extracted data if currently empty
    const updateData = {};
    const existingCandidate = await Candidate.findById(candidate._id);
    
    if (existingCandidate) {
      if (!existingCandidate.skills || existingCandidate.skills.length === 0) {
        updateData.skills = [...(summary.skillCategories?.technical || []), ...(summary.skillCategories?.soft || [])];
      }
      if (!existingCandidate.experience || existingCandidate.experience.length === 0) {
        updateData.experience = summary.structuredExperience || [];
      }
      
      if (Object.keys(updateData).length > 0) {
        await Candidate.findByIdAndUpdate(candidate._id, updateData);
      }
    }

    res.json(summary);
  } catch (e) {
    console.error('Summarize Resume Error:', e);
    res.status(500).json({ error: e.message });
  }

};
