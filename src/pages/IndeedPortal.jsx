import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, MapPin, Briefcase, DollarSign, Clock, 
  Star, X, Globe, Heart,
  Upload, CheckCircle, ExternalLink, ChevronRight, ChevronLeft, FileText
} from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

const IndeedPortal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [filters, setFilters] = useState({
    type: [],
    experience: [],
    salary: 0
  });
  const [isApplying, setIsApplying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  
  // New State for Multi-step Form & Saved Jobs
  const [savedJobs, setSavedJobs] = useState([]);
  const [applicationStep, setApplicationStep] = useState(1);
  const [applicationData, setApplicationData] = useState({
    name: user?.role === 'candidate' ? user.name : '',
    email: user?.email || '',
    phone: '',
    location: '',
    experienceCompany: '',
    experienceRole: '',
    experienceYears: '',
    coverLetter: '',
    resume: null,
    resumeName: ''
  });

  const toggleSaveJob = (jobId) => {
    setSavedJobs(prev => prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]);
    toast.success(savedJobs.includes(jobId) ? 'Job removed from saved' : 'Job saved successfully');
  };

  const handleNextStep = () => setApplicationStep(prev => Math.min(prev + 1, 5));
  const handlePrevStep = () => setApplicationStep(prev => Math.max(prev - 1, 1));
  const handleInputChange = (e) => setApplicationData({ ...applicationData, [e.target.name]: e.target.value });
  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setApplicationData({ 
        ...applicationData, 
        resume: e.target.files[0],
        resumeName: e.target.files[0].name
      });
    }
  };
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: async () => {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      return data.filter(job => job.status === 'Active');
    }
  });

  // Filter Logic
  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            job.company?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLocation = (job.location || 'Remote').toLowerCase().includes(locationQuery.toLowerCase());
      const matchesType = filters.type.length === 0 || filters.type.includes(job.type || 'Full-time');
      const matchesExp = filters.experience.length === 0 || filters.experience.includes(job.experience || 'Entry-level');
      
      const jobSalary = parseInt(job.salary?.replace(/[^0-9]/g, '') || '0') * (job.salary?.includes('k') ? 1000 : 1);
      const matchesSalary = filters.salary === 0 || jobSalary >= filters.salary;

      return matchesSearch && matchesLocation && matchesType && matchesExp && matchesSalary;
    });
  }, [jobs, searchQuery, locationQuery, filters]);

  useEffect(() => {
    if (filteredJobs.length > 0 && !selectedJob) {
      setSelectedJob(filteredJobs[0]);
    }
  }, [filteredJobs, selectedJob]);

  const handleApplySubmit = async (e) => {
    if (e) e.preventDefault();
    setSubmitting(true);
    const formData = new FormData();
    formData.append('role', selectedJob.title);
    formData.append('name', applicationData.name);
    formData.append('email', applicationData.email);
    formData.append('phone', applicationData.phone);
    formData.append('location', applicationData.location);
    formData.append('experienceCompany', applicationData.experienceCompany);
    formData.append('experienceRole', applicationData.experienceRole);
    formData.append('experienceYears', applicationData.experienceYears);
    formData.append('coverLetter', applicationData.coverLetter);
    if (applicationData.resume) formData.append('resume', applicationData.resume);

    try {
      const response = await fetch('/api/candidates/apply', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        setIsSuccess(true);
        toast.success('Application submitted successfully!');
      } else {
        toast.error('Failed to submit application.');
      }
    } catch (err) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-50"><Spinner size="lg" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 font-['Outfit']">
      {/* Premium Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href = '/'}>
              <div className="text-indigo-600">
                <Logo size={32} />
              </div>
              <span className="text-xl font-black text-slate-900 tracking-tight">HireFlowCareers</span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-500">
              <a href="#" className="text-indigo-600 border-b-2 border-indigo-600 pb-1">Find Jobs</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Company Reviews</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Find Salaries</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user && user.role === 'candidate' ? (
              <div 
                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-700 font-bold border border-slate-200 cursor-pointer hover:bg-slate-200 transition-colors"
                onClick={() => navigate('/careers/profile')}
              >
                {user.email?.charAt(0).toUpperCase()}
              </div>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => navigate('/careers/login')}>Sign In</Button>
            )}
            <div className="w-[1px] h-6 bg-slate-200"></div>
            <a href="#" className="text-sm font-bold text-slate-900 hover:underline">Employers / Post Job</a>
          </div>
        </div>
      </nav>

      {/* Search Bar Section */}
      <div className="bg-white border-b border-slate-200 py-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex flex-col md:flex-row gap-2 bg-white p-2 rounded-[24px] border border-slate-200 shadow-xl shadow-indigo-50/50">
            <div className="flex-1 flex items-center gap-3 px-4 py-3">
              <Search size={20} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Job title, keywords, or company"
                className="w-full bg-transparent outline-none font-semibold text-slate-700"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="hidden md:block w-[1px] h-10 bg-slate-200 my-auto"></div>
            <div className="flex-1 flex items-center gap-3 px-4 py-3">
              <MapPin size={20} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="City, state, or remote"
                className="w-full bg-transparent outline-none font-semibold text-slate-700"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
              />
            </div>
            <button className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all hover:scale-[1.02] active:scale-[0.98]">
              Find Jobs
            </button>
          </div>
          <p className="mt-4 text-center text-sm font-bold text-slate-400 uppercase tracking-widest">
            <span className="text-indigo-600 cursor-pointer hover:underline">Post your resume</span> – It only takes a few seconds
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Job List */}
          <div className="lg:col-span-5 space-y-4 h-[calc(100vh-280px)] overflow-y-auto pr-4 custom-scrollbar">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Jobs for you</h2>
                <div className="flex gap-2">
                  <select className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-500 outline-none">
                    <option>Sort by: Newest</option>
                    <option>Sort by: Salary</option>
                  </select>
                </div>
              </div>
              
              {/* Advanced Filters extracted from indeed-clone */}
              <div className="flex flex-wrap gap-2">
                <select 
                  className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 outline-none focus:border-indigo-600 shadow-sm"
                  onChange={(e) => setFilters({...filters, type: e.target.value ? [e.target.value] : []})}
                >
                  <option value="">Job Type: All</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>

                <select 
                  className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 outline-none focus:border-indigo-600 shadow-sm"
                  onChange={(e) => setFilters({...filters, experience: e.target.value ? [e.target.value] : []})}
                >
                  <option value="">Experience: All</option>
                  <option value="Entry-level">Entry-level</option>
                  <option value="Mid-level">Mid-level</option>
                  <option value="Senior">Senior</option>
                  <option value="Executive">Executive</option>
                </select>

                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm">
                  <span className="text-xs font-bold text-slate-600">Min Salary:</span>
                  <input 
                    type="range" 
                    min="0" max="200000" step="10000" 
                    value={filters.salary} 
                    onChange={(e) => setFilters({...filters, salary: parseInt(e.target.value)})}
                    className="w-24 accent-indigo-600"
                  />
                  <span className="text-xs font-bold text-indigo-600">${filters.salary > 0 ? `${(filters.salary/1000)}k+` : 'Any'}</span>
                </div>
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {filteredJobs.map((job) => (
                <motion.div
                  key={job._id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onClick={() => setSelectedJob(job)}
                  className={`p-6 rounded-3xl border-2 cursor-pointer transition-all duration-300 relative overflow-hidden group ${
                    selectedJob?._id === job._id 
                    ? 'border-indigo-600 bg-white shadow-xl shadow-indigo-50' 
                    : 'border-white bg-white hover:border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-xl font-black text-indigo-600 shrink-0 group-hover:scale-110 transition-transform">
                      {job.company?.[0] || job.title[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-black text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star size={12} fill="currentColor" />
                          <span className="text-[10px] font-bold">{(Math.random() * (5 - 4) + 4).toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-slate-500 mt-1">{job.company || 'HireFlow'}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs font-bold text-slate-400">
                        <span className="flex items-center gap-1"><MapPin size={12} /> {job.location || 'Remote'}</span>
                        <span className="flex items-center gap-1"><DollarSign size={12} /> {job.salary || 'Competitive'}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-4">
                        <Badge variant="primary" size="sm">{job.type}</Badge>
                        <Badge variant="secondary" size="sm">{job.experience}</Badge>
                      </div>
                    </div>
                  </div>
                  {selectedJob?._id === job._id && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-indigo-600"></div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredJobs.length === 0 && (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                <Search size={40} className="mx-auto text-slate-200 mb-4" />
                <p className="text-slate-500 font-bold">No jobs found matching your criteria</p>
              </div>
            )}
          </div>

          {/* Right Column: Job Details */}
          <div className="hidden lg:block lg:col-span-7 h-[calc(100vh-280px)] sticky top-0">
            <AnimatePresence mode="wait">
              {selectedJob ? (
                <motion.div
                  key={selectedJob._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white border border-slate-200 rounded-[32px] h-full shadow-soft overflow-hidden flex flex-col"
                >
                  {/* Detail Header */}
                  <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex gap-5 items-center">
                        <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-2xl font-black text-indigo-600 shadow-sm">
                          {selectedJob.company?.[0] || selectedJob.title[0]}
                        </div>
                        <div>
                          <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedJob.title}</h2>
                          <p className="text-indigo-600 font-bold hover:underline cursor-pointer">
                            {selectedJob.company || 'HireFlow'} 
                            <span className="text-slate-400 ml-2 text-sm">34 reviews</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={20} /></button>
                      </div>
                    </div>
                    
                    <div className="flex gap-3 mb-8">
                      <Button size="lg" className="px-10" onClick={() => { setIsApplying(true); setApplicationStep(1); }}>Apply now</Button>
                      <Button 
                        variant="secondary" 
                        size="lg" 
                        icon={Heart} 
                        onClick={() => toggleSaveJob(selectedJob._id)}
                        className={savedJobs.includes(selectedJob._id) ? 'text-rose-500 border-rose-200 bg-rose-50' : ''}
                      >
                        {savedJobs.includes(selectedJob._id) ? 'Saved' : 'Save Job'}
                      </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-indigo-600"><DollarSign size={16} /></div>
                        {selectedJob.salary || 'Competitive'}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-indigo-600"><Briefcase size={16} /></div>
                        {selectedJob.type}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-indigo-600"><Clock size={16} /></div>
                        {selectedJob.experience}
                      </div>
                    </div>
                  </div>

                  {/* Detail Body */}
                  <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <section className="mb-10">
                      <h3 className="text-lg font-black text-slate-900 mb-4">Job details</h3>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <CheckCircle size={18} className="text-emerald-500 mt-1 shrink-0" />
                          <p className="text-slate-600 font-medium">Join a fast-growing team of innovators building the next generation of workforce intelligence.</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle size={18} className="text-emerald-500 mt-1 shrink-0" />
                          <p className="text-slate-600 font-medium">Work on cutting-edge technologies including AI, microservices, and high-fidelity UIs.</p>
                        </div>
                      </div>
                    </section>

                    <section className="mb-10">
                      <h3 className="text-lg font-black text-slate-900 mb-4">Full Job Description</h3>
                      <p className="text-slate-600 leading-relaxed font-medium whitespace-pre-line">
                        {selectedJob.description}
                      </p>
                    </section>

                    {selectedJob.responsibilities && (
                      <section className="mb-10">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Responsibilities</h3>
                        <ul className="space-y-3">
                          {selectedJob.responsibilities.split('\n').filter(r => r.trim()).map((res, i) => (
                            <li key={i} className="flex gap-3 text-slate-600 font-medium leading-relaxed">
                              <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0"></div>
                              {res.replace(/^[-•]\s*/, '')}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    <div className="pt-10 border-t border-slate-100 flex justify-between items-center">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Posted 2 days ago</p>
                      <button className="text-sm font-bold text-indigo-600 hover:underline flex items-center gap-1">
                        Report job <ExternalLink size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex items-center justify-center bg-white border border-slate-200 rounded-[32px] border-dashed">
                  <div className="text-center p-10">
                    <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mx-auto mb-6">
                      <Briefcase size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Select a job to view details</h3>
                    <p className="text-slate-500 font-medium max-w-xs mx-auto">Click on any job card in the left column to see the full description and apply.</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>

      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-[1400px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="text-slate-400">
              <Logo size={24} />
            </div>
            <span className="text-lg font-black text-slate-900 tracking-tight">HireFlowCareers</span>
          </div>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">© 2026 HireFlow Workforce Intelligence</p>
          <div className="flex gap-8 text-xs font-black text-slate-400 uppercase tracking-widest">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Center</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Cookies</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
          </div>
        </div>
      </footer>
      {/* Application Modal */}
      <AnimatePresence>
        {isApplying && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsApplying(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] w-full max-w-2xl relative z-10 overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Apply for {selectedJob?.title}</h2>
                  <p className="text-sm text-slate-500 font-medium">{selectedJob?.company || 'HireFlow'} – {selectedJob?.location || 'Remote'}</p>
                </div>
                <button 
                  onClick={() => setIsApplying(false)}
                  className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8">
                {isSuccess ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mx-auto mb-6 shadow-sm">
                      <CheckCircle size={40} />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 mb-2">Application Submitted!</h3>
                    <p className="text-slate-500 font-medium mb-8">
                      We've received your application for the <strong>{selectedJob?.title}</strong> position. 
                      You'll receive a confirmation email shortly.
                    </p>
                    <div className="space-y-4 max-w-sm mx-auto bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3 text-sm text-slate-600 font-semibold">
                        <Star size={16} className="text-amber-500" />
                        Next steps: Initial screening (2-3 days)
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600 font-semibold">
                        <Star size={16} className="text-amber-500" />
                        Average response time: 1 week
                      </div>
                    </div>
                    <Button 
                      className="w-full mt-10" 
                      onClick={() => {
                        setIsApplying(false);
                        setIsSuccess(false);
                      }}
                    >
                      Return to Job Search
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Progress Bar */}
                    <div className="mb-8">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                        <span>Step {applicationStep} of 5</span>
                        <span>{applicationStep * 20}% Complete</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                          style={{ width: `${applicationStep * 20}%` }}
                        />
                      </div>
                    </div>

                    {/* Step 1: Contact Info */}
                    {applicationStep === 1 && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                            <input type="text" name="name" value={applicationData.name} onChange={handleInputChange} placeholder="John Doe" className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                            <input type="email" name="email" value={applicationData.email} onChange={handleInputChange} placeholder="john@example.com" className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                            <input type="tel" name="phone" value={applicationData.phone} onChange={handleInputChange} placeholder="+1 (555) 000-0000" className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">City, State</label>
                            <input type="text" name="location" value={applicationData.location} onChange={handleInputChange} placeholder="San Francisco, CA" className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 2: Resume */}
                    {applicationStep === 2 && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Resume Upload</h3>
                        <div className="border-2 border-dashed border-slate-200 rounded-3xl p-10 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group cursor-pointer relative bg-slate-50">
                          {applicationData.resumeName ? (
                            <div className="flex flex-col items-center">
                              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-4"><FileText size={32} /></div>
                              <p className="text-sm font-bold text-indigo-600">{applicationData.resumeName}</p>
                              <p className="text-xs text-slate-400 mt-2">Click to replace file</p>
                            </div>
                          ) : (
                            <div>
                              <Upload size={32} className="mx-auto text-slate-300 group-hover:text-indigo-500 mb-3" />
                              <p className="text-sm font-bold text-slate-600 group-hover:text-indigo-600">Click to upload or drag and drop</p>
                              <div className="flex justify-center gap-2 mt-4">
                                <Badge variant="secondary">PDF</Badge>
                                <Badge variant="secondary">DOCX</Badge>
                              </div>
                            </div>
                          )}
                          <input type="file" onChange={handleFileChange} accept=".pdf,.doc,.docx" className="absolute inset-0 opacity-0 cursor-pointer" />
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Experience */}
                    {applicationStep === 3 && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Relevant Experience</h3>
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Most Recent Company</label>
                            <input type="text" name="experienceCompany" value={applicationData.experienceCompany} onChange={handleInputChange} placeholder="Tech Corp Inc." className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Job Title</label>
                            <input type="text" name="experienceRole" value={applicationData.experienceRole} onChange={handleInputChange} placeholder="Senior Developer" className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Years of Experience</label>
                            <input type="number" name="experienceYears" value={applicationData.experienceYears} onChange={handleInputChange} placeholder="5" className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold" />
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 4: Cover Letter */}
                    {applicationStep === 4 && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Cover Letter (Optional)</h3>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Why should we hire you?</label>
                          <textarea name="coverLetter" value={applicationData.coverLetter} onChange={handleInputChange} rows="6" placeholder="Tell us about your unique skills and why you're a great fit..." className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 font-semibold resize-none" />
                        </div>
                      </motion.div>
                    )}

                    {/* Step 5: Review */}
                    {applicationStep === 5 && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-lg font-black text-slate-900 mb-4">Review Application</h3>
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
                          <div className="flex justify-between border-b border-slate-200 pb-4">
                            <span className="text-slate-500 font-medium">Name</span>
                            <span className="font-bold text-slate-900">{applicationData.name || '-'}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-200 pb-4">
                            <span className="text-slate-500 font-medium">Email</span>
                            <span className="font-bold text-slate-900">{applicationData.email || '-'}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-200 pb-4">
                            <span className="text-slate-500 font-medium">Resume</span>
                            <span className="font-bold text-indigo-600">{applicationData.resumeName || 'Not uploaded'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-medium">Experience</span>
                            <span className="font-bold text-slate-900">{applicationData.experienceRole ? `${applicationData.experienceRole} at ${applicationData.experienceCompany}` : '-'}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Wizard Navigation */}
                    <div className="pt-6 mt-6 border-t border-slate-100 flex justify-between gap-4">
                      {applicationStep === 1 ? (
                        <Button type="button" variant="secondary" className="flex-1" onClick={() => setIsApplying(false)}>Cancel</Button>
                      ) : (
                        <Button type="button" variant="secondary" className="flex-1" icon={ChevronLeft} onClick={handlePrevStep}>Back</Button>
                      )}
                      
                      {applicationStep === 5 ? (
                        <Button type="button" className="flex-[2]" onClick={handleApplySubmit} disabled={submitting}>
                          {submitting ? 'Submitting...' : 'Submit Application'}
                        </Button>
                      ) : (
                        <Button type="button" className="flex-[2]" onClick={handleNextStep}>
                          Continue <ChevronRight size={16} className="ml-2" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default IndeedPortal;
