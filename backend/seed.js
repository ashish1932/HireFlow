const mongoose = require('mongoose');
require('dotenv').config();

// Re-defining models for the seed script
const JobSchema = new mongoose.Schema({
  title: String, company: String, dept: String, description: String, responsibilities: String,
  requiredSkills: String, preferredSkills: String, experience: String, salary: String,
  location: String, type: String, process: String, perks: String, apply: String,
  status: { type: String, default: 'Active' }, indeedStatus: { type: String, default: 'Not Published' },
  count: { type: Number, default: 0 }, tags: [String]
});

const CandidateSchema = new mongoose.Schema({
  name: String, role: String, stage: { type: String, default: 'Applied' },
  score: Number, match: String, avatar: String, feedback: String, rating: Number,
  testLink: String, testScore: String
});

const EmployeeSchema = new mongoose.Schema({
  name: String, role: String, dept: String, status: String, productivity: Number, avatar: String
});

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'employee'], default: 'employee' }
});

const Job = mongoose.model('Job', JobSchema);
const Candidate = mongoose.model('Candidate', CandidateSchema);
const Employee = mongoose.model('Employee', EmployeeSchema);
const User = mongoose.model('User', UserSchema);

const demoJobs = [
  { title: 'Senior Full Stack Engineer', company: 'HireFlow', dept: 'Engineering', count: 42, tags: ['Indeed', 'LinkedIn'], status: 'Active', indeedStatus: 'Live', type: 'Full-time' },
  { title: 'Product Design Lead', company: 'HireFlow', dept: 'Design', count: 28, tags: ['Naukri', 'Dribbble'], status: 'Active', indeedStatus: 'Not Published', type: 'Full-time' },
  { title: 'Customer Success Manager', company: 'HireFlow', dept: 'Operations', count: 12, tags: ['LinkedIn'], status: 'Draft', indeedStatus: 'Not Published', type: 'Full-time' },
  { title: 'Backend Architect', company: 'HireFlow', dept: 'Engineering', count: 19, tags: ['Indeed'], status: 'Paused', indeedStatus: 'Live', type: 'Contract' },
];

const demoCandidates = [
  { 
    name: 'David Kim', 
    role: 'Full Stack Dev', 
    stage: 'Applied', 
    score: 92, 
    match: 'High', 
    avatar: 'https://i.pravatar.cc/150?u=david',
    feedback: 'Exceptional technical depth in React and Node.js. Demonstrated strong leadership in scaling microservices. Highly recommended for the Senior Full Stack role.',
    skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'AWS'],
    experience: [
      { company: 'TechFlow', role: 'Senior Engineer', period: '2021 - 2024', desc: 'Scaled microservices for 1M+ users.' },
      { company: 'CloudScale', role: 'Full Stack Dev', period: '2019 - 2021', desc: 'Built real-time collaboration tools.' }
    ]
  },
  { 
    name: 'Emma Wilson', 
    role: 'UI Designer', 
    stage: 'Screened', 
    score: 85, 
    match: 'High', 
    avatar: 'https://i.pravatar.cc/150?u=emma',
    feedback: 'Impressive portfolio with a focus on enterprise SaaS. Strong understanding of design systems and Tailwind CSS. Great cultural fit.',
    skills: ['Figma', 'Adobe XD', 'UI/UX', 'Prototyping', 'CSS/Tailwind'],
    experience: [
      { company: 'DesignCo', role: 'Lead Designer', period: '2022 - Present', desc: 'Rebranded flagship enterprise products.' }
    ]
  },
  { 
    name: 'Marcus Thorne', 
    role: 'Backend Dev', 
    stage: 'Technical', 
    score: 78, 
    match: 'Medium', 
    avatar: 'https://i.pravatar.cc/150?u=marcus',
    feedback: 'Solid experience with Go and Docker. Technical screening showed strong algorithmic skills but needs a bit more experience with Kubernetes.',
    skills: ['Go', 'Python', 'Docker', 'Kubernetes', 'PostgreSQL'],
    experience: [
      { company: 'DataSystems', role: 'Backend Dev', period: '2020 - 2023', desc: 'Optimized high-concurrency data pipelines.' }
    ]
  },
  { 
    name: 'Lia Zhang', 
    role: 'Product Manager', 
    stage: 'Interview', 
    score: 94, 
    match: 'High', 
    avatar: 'https://i.pravatar.cc/150?u=lia',
    feedback: 'Visionary product leader with a track record of successful SaaS launches. Excellent communication and market analysis skills.',
    skills: ['Product Roadmap', 'Agile', 'Scrum', 'Market Research'],
    experience: [
      { company: 'HireFlow Tech', role: 'Product Lead', period: '2021 - Present', desc: 'Launched 3 successful SaaS products.' }
    ]
  },
  { 
    name: 'Chris Evans', 
    role: 'DevOps Eng', 
    stage: 'Applied', 
    score: 65, 
    match: 'Low', 
    avatar: 'https://i.pravatar.cc/150?u=chris',
    feedback: 'Proficient in Terraform and CI/CD. However, limited experience with Azure, which is our primary cloud provider. Needs further evaluation.',
    skills: ['Terraform', 'CI/CD', 'Azure', 'Monitoring'],
    experience: [
      { company: 'OpsLogic', role: 'DevOps Engineer', period: '2018 - 2022', desc: 'Automated infrastructure deployments across 200+ servers.' }
    ]
  },
];

const demoEmployees = [
  { name: 'Alex Rivera', role: 'Senior Developer', dept: 'Engineering', status: 'Active', productivity: 94, avatar: 'https://i.pravatar.cc/150?u=alex' },
  { name: 'Sarah Chen', role: 'Product Designer', dept: 'Design', status: 'Meeting', productivity: 88, avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { name: 'Jordan Smith', role: 'Sales Lead', dept: 'Sales', status: 'Away', productivity: 76, avatar: 'https://i.pravatar.cc/150?u=jordan' },
  { name: 'Elena Rodriguez', role: 'Marketing Manager', dept: 'Marketing', status: 'Active', productivity: 91, avatar: 'https://i.pravatar.cc/150?u=elena' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hireflow');
    console.log('Connected to MongoDB for seeding...');

    await Job.deleteMany({});
    await Candidate.deleteMany({});
    await Employee.deleteMany({});

    await Job.insertMany(demoJobs);
    await Candidate.insertMany(demoCandidates);
    await Employee.insertMany(demoEmployees);

    // Seed Admin and Employee Users
    const bcrypt = require('bcryptjs');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const employeePassword = await bcrypt.hash('employee123', 10);
    
    await mongoose.model('User').deleteMany({});
    
    await mongoose.model('User').create({
      email: 'admin@hireflow.com',
      password: adminPassword,
      role: 'admin'
    });

    const alex = await Employee.findOne({ name: 'Alex Rivera' });
    if (alex) {
      await mongoose.model('User').create({
        email: 'employee@hireflow.com',
        password: employeePassword,
        role: 'employee',
        employeeId: alex._id
      });
    }

    console.log('Demo data, Admin, and Employee users successfully seeded!');
    process.exit();
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
