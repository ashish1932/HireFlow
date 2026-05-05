import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, FileText, CheckCircle, Clock, Building2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const CandidateProfile = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'candidate') {
      navigate('/careers/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`/api/candidates/${user.candidateId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setProfile(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, token, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/careers');
  };

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 font-['Inter']">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/careers')}>
            <Building2 size={24} className="text-black" />
            <span className="text-xl font-bold text-slate-900 tracking-tight">HireFlow</span>
          </div>
          <button onClick={handleLogout} className="text-sm font-semibold text-slate-500 hover:text-black">
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 mb-8 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center text-3xl font-bold text-slate-400">
              {profile?.name?.[0] || 'U'}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{profile?.name || 'Job Seeker'}</h1>
              <p className="text-slate-500 font-medium">{profile?.email || user?.email}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <FileText size={20} /> My Resume
            </h2>
            {profile?.resumeUrl ? (
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-sm font-semibold text-slate-700">{profile.resumeOriginalName || 'Resume.pdf'}</span>
                <button className="text-sm font-bold text-indigo-600 hover:underline">Update</button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-slate-400 cursor-pointer transition-colors">
                <Upload size={24} className="mx-auto text-slate-400 mb-2" />
                <p className="text-sm font-bold text-slate-600">Upload Resume</p>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">PDF max 5MB</p>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <CheckCircle size={20} /> Applications
            </h2>
            <div className="space-y-4">
              {profile?.stage ? (
                <div className="p-4 border border-slate-100 rounded-xl bg-slate-50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-900">{profile.role || 'Application'}</h3>
                    <span className="text-xs font-bold px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-md">
                      {profile.stage}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-500 flex items-center gap-1">
                    <Clock size={14} /> Last updated recently
                  </p>
                </div>
              ) : (
                <p className="text-sm font-medium text-slate-500 text-center py-4">No applications yet.</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CandidateProfile;
