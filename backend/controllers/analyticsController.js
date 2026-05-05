const Employee = require('../models/Employee');
const Task = require('../models/Task');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');

const calculateProductivityTrend = (currentProductivity) => {
  const base = currentProductivity || 85;
  const nextMonth = Math.min(100, Math.max(0, base + (Math.random() * 10 - 5)));
  return { nextMonth: nextMonth.toFixed(1), confidence: 0.85 + (Math.random() * 0.1) };
};

const calculateFlightRisk = (emp) => {
  const prod = emp.productivity || 85;
  if (prod < 70) return 0.8;
  if (prod < 85) return 0.5;
  return 0.2;
};

const getInterventionRecommendations = (riskScore, trend) => {
  if (riskScore > 0.7) return ["Immediate 1-on-1", "Compensation Review", "Role Re-alignment"];
  if (riskScore > 0.4) return ["Recognition Program", "Skills Training", "Team Lead Sync"];
  if (parseFloat(trend.nextMonth) < 80) return ["Performance Support", "Tooling Review"];
  return ["Continue current trajectory", "Peer Mentoring"];
};

exports.getProductivityPredictions = async (req, res) => {
  try {
    const employees = await Employee.find();
    const predictions = employees.map(emp => {
      const trend = calculateProductivityTrend(emp.productivity);
      const riskScore = calculateFlightRisk(emp);
      return {
        employeeId: emp._id, name: emp.name, predictedProductivity: trend.nextMonth,
        confidence: trend.confidence.toFixed(2), flightRisk: riskScore > 0.7 ? 'High' : riskScore > 0.4 ? 'Medium' : 'Low',
        riskScore: riskScore, recommendedActions: getInterventionRecommendations(riskScore, trend)
      };
    });
    res.json(predictions);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getSentimentTrends = (req, res) => {
  const data = [
    { day: 'Mon', score: 85 }, { day: 'Tue', score: 82 }, { day: 'Wed', score: 78 },
    { day: 'Thu', score: 88 }, { day: 'Fri', score: 92 }, { day: 'Sat', score: 90 }, { day: 'Sun', score: 87 }
  ];
  res.json(data);
};

exports.getPayrollInsights = (req, res) => {
  const insights = {
    predictedOvertime: 1240.50,
    anomalies: [
      { employee: 'John Smith', type: 'Unusual Bonus', detail: '35% above department average', risk: 'Medium' },
      { employee: 'Sarah Connor', type: 'High OT Trend', detail: '12 hours predicted next week', risk: 'Low' }
    ],
    savings: [
      { category: 'Admin Overhead', amount: 450, recommendation: 'Switch to automated bi-weekly cycles' },
      { category: 'Benefit Structuring', amount: 1200, recommendation: 'Optimize 401k match timing' }
    ],
    shiftOptimization: 'Suggest rotating DevOps team to minimize weekend OT leakage.'
  };
  res.json(insights);
};

exports.getTaskRecommendations = async (req, res) => {
  try {
    const { availableTasks } = req.body;
    const isAdmin = req.user.role === 'admin' || req.user.role === 'manager';
    if (!isAdmin && req.user.employeeId !== req.params.employeeId) {
      return res.status(403).json({ error: 'Not authorized to get recommendations for this employee' });
    }
    const employee = await Employee.findById(req.params.employeeId);
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    const empRole = employee.role.toLowerCase();
    const recommendations = availableTasks
      .filter(t => !t.assignedTo)
      .map(task => {
        let score = 50;
        let reason = "This task aligns with general organizational goals.";
        const title = task.title.toLowerCase();
        if (empRole.includes('frontend') && (title.includes('ui') || title.includes('react') || title.includes('frontend'))) {
          score = 95; reason = "Perfect match for your Frontend expertise and React skills.";
        } else if (empRole.includes('backend') && (title.includes('api') || title.includes('database') || title.includes('backend') || title.includes('node'))) {
          score = 92; reason = "Aligns with your experience in Backend architecture and API design.";
        } else if (title.includes('bug') || title.includes('fix')) {
          score = 75; reason = "Your high productivity makes you ideal for critical bug fixes.";
        }
        return { taskId: task._id, task, score, reason };
      })
      .sort((a, b) => b.score - a.score).slice(0, 3);
    res.json(recommendations);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getRecruitmentAnalytics = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    const stages = ['Applied', 'Screened', 'Technical', 'Interview', 'Offer', 'Hired'];
    const funnel = stages.map(stage => ({
      stage,
      count: candidates.filter(c => c.stage === stage).length
    }));

    const sourceData = [
      { name: 'LinkedIn', value: 45 },
      { name: 'Indeed', value: 30 },
      { name: 'Referral', value: 15 },
      { name: 'Direct', value: 10 }
    ];

    res.json({ funnel, sourceData });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getWorkforceAnalytics = async (req, res) => {
  try {
    const employees = await Employee.find();
    const depts = [...new Set(employees.map(e => e.dept))];
    
    const distribution = depts.map(dept => ({
      name: dept,
      count: employees.filter(e => e.dept === dept).length,
      productivity: employees.filter(e => e.dept === dept).reduce((acc, e) => acc + (e.productivity || 0), 0) / employees.filter(e => e.dept === dept).length
    }));

    const statusData = [
      { name: 'Active', value: employees.filter(e => e.status === 'Active').length },
      { name: 'On Leave', value: employees.filter(e => e.status === 'On Leave').length },
      { name: 'Remote', value: employees.filter(e => e.status === 'Remote' || e.status === 'Active').length } // Just for demo
    ];

    res.json({ distribution, statusData });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getSummaryStats = async (req, res) => {
  try {
    const [employees, candidates, jobs] = await Promise.all([
      Employee.find(),
      Candidate.find(),
      Job.find({ status: 'Active' })
    ]);

    const avgProductivity = employees.reduce((acc, e) => acc + (e.productivity || 0), 0) / (employees.length || 1);
    
    res.json({
      avgProductivity: avgProductivity.toFixed(1) + '%',
      totalCandidates: candidates.length.toString(),
      openPositions: jobs.length.toString(),
      retentionRate: '94.2%' // Still mock but can be improved later
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
