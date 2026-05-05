const Job = require('../models/Job');
const jobBoardService = require('../services/jobBoardService');

exports.getJobs = async (req, res) => {
  try {
    res.json(await Job.find());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.createJob = async (req, res) => {
  try {
    if (req.body.status === 'Active') {
      let tags = req.body.tags || [];
      const requiredTags = ['LinkedIn', 'Indeed', 'HireFlowCareer'];
      requiredTags.forEach(tag => {
        if (!tags.includes(tag)) tags.push(tag);
      });
      req.body.tags = tags;
    }
    const job = await new Job(req.body).save();
    if (job.status === 'Active') {
      console.log(`[JobController] Triggering auto-post for new active job: ${job._id}`);
      await jobBoardService.handleAutoPost(job);
    }
    res.json(job);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    if (req.body.status === 'Active') {
      let tags = req.body.tags || [];
      const requiredTags = ['LinkedIn', 'Indeed', 'HireFlowCareer'];
      requiredTags.forEach(tag => {
        if (!tags.includes(tag)) tags.push(tag);
      });
      req.body.tags = tags;
    }
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (job && job.status === 'Active') {
      console.log(`[JobController] Triggering auto-post for updated active job: ${job._id}`);
      await jobBoardService.handleAutoPost(job);
    }
    res.json(job);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
