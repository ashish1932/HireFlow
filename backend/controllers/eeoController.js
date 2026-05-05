const Employee = require('../models/Employee');
const Candidate = require('../models/Candidate');

const getEEOData = async (req, res) => {
  try {
    const employees = await Employee.find({});
    
    const ethnicityData = {};
    const genderData = {};
    
    employees.forEach(emp => {
      if (emp.eeoc?.ethnicity) {
        ethnicityData[emp.eeoc.ethnicity] = (ethnicityData[emp.eeoc.ethnicity] || 0) + 1;
      }
      if (emp.eeoc?.gender) {
        genderData[emp.eeoc.gender] = (genderData[emp.eeoc.gender] || 0) + 1;
      }
    });
    
    res.json({
      totalEmployees: employees.length,
      ethnicityDistribution: ethnicityData,
      genderDistribution: genderData,
      complianceStatus: 'EEO-1 Ready'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getEEOReport = async (req, res) => {
  try {
    const employees = await Employee.find({});
    const total = employees.length;
    
    const report = {
      reportDate: new Date().toISOString(),
      reportingPeriod: 'Q1 2026',
      totalEmployees: total,
      categories: {
        ethnicity: {
          'White': 0,
          'Black or African American': 0,
          'Asian': 0,
          'Hispanic or Latino': 0,
          'Two or More Races': 0
        },
        gender: {
          'Male': 0,
          'Female': 0
        }
      },
      jobCategories: {}
    };
    
    employees.forEach(emp => {
      if (emp.eeoc?.ethnicity) {
        const eth = emp.eeoc.ethnicity;
        if (eth in report.categories.ethnicity) {
          report.categories.ethnicity[eth]++;
        }
      }
      if (emp.eeoc?.gender) {
        const gen = emp.eeoc.gender === 'male' ? 'Male' : emp.eeoc.gender === 'female' ? 'Female' : null;
        if (gen && gen in report.categories.gender) {
          report.categories.gender[gen]++;
        }
      }
    });
    
    res.json({
      message: 'EEO-1 Report Generated Successfully',
      ...report
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getEEOData, getEEOReport };