const Candidate = require('../models/Candidate');
const { triggerInterviewInvitationEmail } = require('../utils/emailTriggers');

exports.scheduleInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const { round, interviewer, date, meetingType } = req.body;

    const candidate = await Candidate.findById(id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    // Generate a mock meeting link (Whereby example)
    const meetingId = Math.random().toString(36).substring(7);
    const meetingLink = `https://whereby.com/hireflow-interview-${meetingId}`;

    const newInterview = {
      round,
      interviewer,
      date,
      meetingType,
      meetingLink
    };

    candidate.interviews.push(newInterview);
    await candidate.save();
    
    // Trigger Interview Invitation Email
    triggerInterviewInvitationEmail(candidate, newInterview).catch(err => console.error('Interview email failed:', err));

    res.json(candidate);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateInterviewResult = async (req, res) => {
  try {
    const { id, interviewId } = req.params;
    const { score, notes } = req.body;

    const candidate = await Candidate.findOneAndUpdate(
      { _id: id, 'interviews._id': interviewId },
      { 
        $set: { 
          'interviews.$.score': score, 
          'interviews.$.notes': notes 
        } 
      },
      { new: true }
    );

    res.json(candidate);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
