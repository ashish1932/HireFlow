const Offer = require('../models/Offer');
const { triggerOfferEmail } = require('../utils/emailTriggers');
const Candidate = require('../models/Candidate');
const Employee = require('../models/Employee');
const Job = require('../models/Job');

exports.getOffers = async (req, res) => {
  try {
    const offers = await Offer.find()
      .populate('candidateId')
      .populate('jobId');
    res.json(offers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createOffer = async (req, res) => {
  try {
    const { candidateId, jobId, salary, benefits, startDate, position, department, location } = req.body;
    
    const offer = await new Offer({
      candidateId,
      jobId,
      position,
      department,
      location,
      salary,
      benefits,
      startDate,
      expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      documents: [
        { type: 'Offer Letter', signed: false },
        { type: 'IP Agreement', signed: false },
        { type: 'NDA', signed: false },
        { type: 'Benefits Summary', signed: false }
      ]
    }).save();
    
    res.json(offer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sendOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      { status: 'Sent', sentDate: new Date() },
      { new: true }
    ).populate('candidateId');
    
    // Trigger Offer Email
    if (offer && offer.candidateId) {
      triggerOfferEmail(offer.candidateId, offer).catch(err => console.error('Offer email failed:', err));
    }

    res.json(offer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.acceptOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id).populate('candidateId').populate('jobId');
    
    // Create employee from candidate
    const candidate = offer.candidateId;
    const job = offer.jobId;
    
    const employee = await new Employee({
      name: candidate.name,
      role: offer.position,
      dept: offer.department,
      email: candidate.email,
      status: 'Active',
      salary: offer.salary,
      benefits: offer.benefits,
      startDate: offer.startDate,
      state: location?.split(', ')[1] || 'CA',
      employmentType: 'full_time'
    }).save();
    
    // Update offer status
    await Offer.findByIdAndUpdate(req.params.id, {
      status: 'Accepted',
      acceptedDate: new Date(),
      employeeId: employee._id
    });
    
    // Remove candidate
    await Candidate.findByIdAndDelete(candidate._id);
    
    res.json({ message: 'Offer accepted successfully', employee });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.withdrawOffer = async (req, res) => {
  try {
    const { reason } = req.body;
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      { status: 'Withdrawn', rejectionReason: reason },
      { new: true }
    );
    res.json(offer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};