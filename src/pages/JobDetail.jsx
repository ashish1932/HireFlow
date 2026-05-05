import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  ArrowLeft, MapPin, Briefcase, DollarSign, Clock, 
  Globe, Users, CheckCircle2, Upload, ExternalLink 
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isApplying, setIsApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const response = await fetch(`/api/jobs/${id}`);
      return await response.json();
    }
  });

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setIsApplying(true);
    const formData = new FormData(e.target);
    formData.append('role', job.title);

     try {
      const response = await fetch('/api/candidates/apply', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Application submitted successfully!');
        setShowApplyModal(false);
      } else {
        toast.error('Failed to submit application.');
      }
    } catch (err) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsApplying(false);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Spinner size="lg" /></div>;
  if (error || !job) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Error loading job details.</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Overlay */}
      <div className="h-64 bg-gradient-to-r from-indigo-600 to-indigo-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl"></div>
      </div>

      <main className="max-w-7xl mx-auto px-6 -mt-32 relative z-10">
        <button 
          onClick={() => navigate('/careers')}
          className="flex items-center gap-2 text-white/80 hover:text-white font-bold text-sm mb-8 transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to all opportunities
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-soft">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex gap-5 items-start">
                  <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-3xl font-black text-indigo-600 shadow-sm">
                    {job.company?.[0] || job.title?.[0]}
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="primary">{job.dept}</Badge>
                      <Badge variant="success">{job.type || 'Full-time'}</Badge>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 font-['Outfit'] tracking-tight mb-1">{job.title}</h1>
                    <p className="text-slate-500 font-semibold">{job.company || 'HireFlow'}</p>
                  </div>
                </div>
                <div className="flex md:flex-col gap-4">
                  <Button onClick={() => setShowApplyModal(true)} size="lg">Apply for this position</Button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-slate-100">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><MapPin size={14} /> {job.location || 'Remote'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Salary</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><DollarSign size={14} /> {job.salary || 'Competitive'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Experience</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><Clock size={14} /> {job.experience || 'Entry-level'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Job Type</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><Briefcase size={14} /> {job.type || 'Full-time'}</p>
                </div>
              </div>

              <div className="mt-10 prose prose-slate max-w-none">
                <section className="mb-10">
                  <h3 className="text-xl font-black text-slate-900 mb-4 font-['Outfit']">About the role</h3>
                  <p className="text-slate-600 leading-relaxed font-medium">{job.description}</p>
                </section>

                {job.responsibilities && (
                  <section className="mb-10">
                    <h3 className="text-xl font-black text-slate-900 mb-4 font-['Outfit']">Responsibilities</h3>
                    <ul className="space-y-3">
                      {job.responsibilities.split('\n').filter(r => r.trim()).map((res, i) => (
                        <li key={i} className="flex gap-3 text-slate-600 font-medium leading-relaxed">
                          <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-1" />
                          {res.replace(/^[-•]\s*/, '')}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {job.requiredSkills && (
                  <section>
                    <h3 className="text-xl font-black text-slate-900 mb-4 font-['Outfit']">Required Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.split(',').map((skill, i) => (
                        <span key={i} className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-600">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Sticky Apply Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-soft sticky top-24">
              <h3 className="text-lg font-black text-slate-900 mb-2 font-['Outfit']">Apply Now</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">Join our fast-growing team and build the future of AI-powered workforce intelligence.</p>
              <Button className="w-full mb-4" onClick={() => setShowApplyModal(true)}>Apply for this position</Button>
              <p className="text-[11px] text-center text-slate-400 font-bold uppercase tracking-wider">Average response time: 48 hours</p>
              
              <div className="mt-10 pt-8 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-6">Company Profile</h4>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="text-indigo-600">
                      <Logo size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">HireFlow Technology</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Workforce Intelligence</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                      <Globe size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">hireflow.ai</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Official Website</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600">
                      <Users size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">200-500 Employees</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Company Size</p>
                    </div>
                  </div>
                </div>
                <Button variant="secondary" className="w-full mt-8 gap-2">
                  View Company Profile <ExternalLink size={14} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Application Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowApplyModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-xl relative z-10 overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-xl font-black text-slate-900 font-['Outfit']">Apply for {job.title}</h2>
                  <p className="text-sm text-slate-500 font-medium">Complete the form below to submit your application.</p>
                </div>
                <button onClick={() => setShowApplyModal(false)} className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">
                  <ArrowLeft className="rotate-90" size={20} />
                </button>
              </div>
              <div className="p-8">
                <form onSubmit={handleApplySubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                      <input 
                        type="text" name="name" required placeholder="John Doe" 
                        className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 transition-all text-sm font-medium" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                      <input 
                        type="email" name="email" required placeholder="john@example.com" 
                        className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 transition-all text-sm font-medium" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Cover Letter (Optional)</label>
                    <textarea 
                      name="coverLetter" rows="4" placeholder="Tell us why you're a great fit..." 
                      className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 transition-all text-sm font-medium resize-none" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Resume (PDF)</label>
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group cursor-pointer relative">
                      <Upload size={24} className="mx-auto text-slate-300 group-hover:text-indigo-500 mb-2" />
                      <p className="text-sm font-bold text-slate-500 group-hover:text-indigo-600">Click to upload or drag and drop</p>
                      <p className="text-xs text-slate-400 font-medium mt-1">PDF format only, max 5MB</p>
                      <input type="file" name="resume" required accept=".pdf" className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                  </div>
                  <div className="pt-4 flex gap-4">
                    <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowApplyModal(false)}>Cancel</Button>
                    <Button type="submit" className="flex-[2]" disabled={isApplying}>
                      {isApplying ? 'Submitting Application...' : 'Submit Application'}
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JobDetail;
