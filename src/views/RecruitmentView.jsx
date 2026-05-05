import React, { useState } from 'react';
import { Filter, Download, Edit2, Trash2, Briefcase, MapPin, DollarSign, Globe, Shield, ExternalLink, Share2, Users } from 'lucide-react';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import { api } from '../services/api';
import { EMPLOYMENT_TYPES } from '../constants/data';

const RecruitmentView = ({ jobs, searchQuery, addToast, setJobs, onEditJob }) => {
  const [selectedJobForCandidates, setSelectedJobForCandidates] = useState(null);
  const [selectedJobForBoards, setSelectedJobForBoards] = useState(null);

  const handleBulkDelete = async (ids) => {
    if (window.confirm(`Delete ${ids.length} job postings?`)) {
      try {
        await Promise.all(ids.map(id => api.delete(`/jobs/${id}`)));
        setJobs(prev => prev.filter(j => !ids.includes(j._id)));
        addToast(`Successfully removed ${ids.length} postings`);
      } catch (err) { addToast('Error deleting jobs', 'warning'); }
    }
  };

  const handleDeleteJob = async (id) => {
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(prev => prev.filter(j => j._id !== id));
      addToast('Job posting deleted');
    } catch (err) { addToast('Error deleting job', 'warning'); }
  };

  const publishToBoard = async (jobId, board) => {
    addToast(`Publishing to ${board}...`);
    setTimeout(() => {
      setJobs(prev => prev.map(j => j._id === jobId ? { ...j, tags: [...new Set([...j.tags, board])] } : j));
      addToast(`Job posted to ${board}!`);
    }, 1500);
  };

  const boards = [
    { id: 'Indeed', label: 'Indeed', color: 'indigo' },
    { id: 'LinkedIn', label: 'LinkedIn', color: 'blue' },
    { id: 'Glassdoor', label: 'Glassdoor', color: 'green' },
    { id: 'ZipRecruiter', label: 'ZipRecruiter', color: 'purple' }
  ];

  const columns = [
    { 
      key: 'title', 
      label: 'Job Posting',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-slate-900">{val}</div>
          <div className="text-xs text-slate-500">{row.dept}</div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin size={12} /> {row.location || 'Remote'}
            </span>
            {row.salaryMin && (
              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <DollarSign size={12} /> ${row.salaryMin?.toLocaleString()} - ${row.salaryMax?.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      )
    },
    { 
      key: 'count', 
      label: 'Applicants',
      render: (val) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">{val}</span>
          <span className="text-xs text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full font-medium">+4</span>
        </div>
      )
    },
    { 
      key: 'tags', 
      label: 'Platforms',
      render: (val) => (
        <div className="flex flex-wrap gap-1">
          {val.map(t => <span key={t} className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{t}</span>)}
        </div>
      )
    },
    { 
      key: 'employmentType', 
      label: 'Type',
      render: (val) => {
        const type = EMPLOYMENT_TYPES.find(t => t.value === val);
        return <span className="text-xs text-slate-600">{type?.label || val}</span>;
      }
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (val, row) => (
        <div className="space-y-1">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${val === 'Active' ? 'bg-emerald-50 text-emerald-700' : val === 'Paused' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
            {val}
          </span>
          {row.indeedStatus === 'Live' && (
            <div className="text-xs text-blue-600 font-medium flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div> LIVE
            </div>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Recruitment Pipeline</h2>
          <p className="text-sm text-slate-500">Manage active job postings and cross-platform integrations.</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-xs text-slate-500 uppercase">Avg. Time to Hire</div>
            <div className="text-lg font-semibold text-slate-900">12.4 Days</div>
          </div>
          <div className="w-px h-10 bg-slate-200"></div>
          <div className="text-right">
            <div className="text-xs text-slate-500 uppercase">Open Positions</div>
            <div className="text-lg font-semibold text-blue-600">{jobs.filter(j => j.status === 'Active').length}</div>
          </div>
        </div>
      </div>

      <DataTable 
        title="Job Postings"
        data={jobs} 
        columns={columns} 
        onBulkDelete={handleBulkDelete}
        onEditRow={onEditJob}
        onDeleteRow={handleDeleteJob}
        actions={[
          {
            label: 'View Candidates',
            icon: <Users size={14} className="text-emerald-600" />,
            onClick: (job) => setSelectedJobForCandidates(job)
          },
          {
            label: 'Post to Boards',
            icon: <Share2 size={14} className="text-indigo-600" />,
            onClick: (job) => setSelectedJobForBoards(job)
          }
        ]}
      />

      <Modal isOpen={!!selectedJobForBoards} onClose={() => setSelectedJobForBoards(null)} title="Publish to Job Boards">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Select platforms to publish "{selectedJobForBoards?.title}":</p>
          <div className="space-y-2">
            {boards.map(board => (
              <button
                key={board.id}
                onClick={() => {
                  publishToBoard(selectedJobForBoards._id, board.id);
                  setSelectedJobForBoards(null);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-${board.color}-300 hover:bg-${board.color}-50 transition-all`}
              >
                <ExternalLink size={18} className={`text-${board.color}-600`} />
                <span className="font-medium">{board.label}</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!selectedJobForCandidates} onClose={() => setSelectedJobForCandidates(null)} title={`Candidates for ${selectedJobForCandidates?.title}`}>
        <div className="space-y-4">
          {[
            { name: 'Michael Chen', match: '98%', experience: '6 yrs', status: 'US Citizen' },
            { name: 'Sophia Loren', match: '94%', experience: '4 yrs', status: 'US Citizen' },
            { name: 'David Miller', match: '89%', experience: '5 yrs', status: 'Permanent Resident' },
          ].map((can, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-lg flex justify-between items-center p-4 shadow-sm">
              <div>
                <div className="font-semibold text-slate-900">{can.name}</div>
                <div className="text-xs text-slate-500">Experience: {can.experience}</div>
                <span className="text-xs text-slate-400">{can.status}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-blue-600">{can.match} Match</div>
                <button className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium mt-2 hover:bg-blue-700">Schedule Interview</button>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default RecruitmentView;
