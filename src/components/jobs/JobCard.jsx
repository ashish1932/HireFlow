import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Briefcase, DollarSign, Clock, Bookmark } from 'lucide-react';
import Badge from '../ui/Badge';

const JobCard = ({ job, onClick }) => {
  const [isBookmarked, setIsBookmarked] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -4, shadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' }}
      className="bg-white border border-slate-200 rounded-2xl p-6 transition-all hover:border-indigo-200 group cursor-pointer"
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex gap-4">
          <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors overflow-hidden">
            {job.logo ? (
              <img src={job.logo} alt={job.company} className="w-full h-full object-contain" />
            ) : (
              <span className="text-xl font-bold text-indigo-600 font-['Outfit']">
                {job.company?.[0] || job.title?.[0]}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-1">
              {job.title}
            </h3>
            <p className="text-sm font-semibold text-slate-500">{job.company || 'HireFlow'}</p>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsBookmarked(!isBookmarked);
          }}
          className={`p-2 rounded-lg transition-all ${
            isBookmarked ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
          }`}
        >
          <Bookmark size={20} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-y-4 mb-6">
        <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
          <MapPin size={16} className="text-slate-400" />
          {job.location || 'Remote'}
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
          <Briefcase size={16} className="text-slate-400" />
          {job.type || 'Full-time'}
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
          <DollarSign size={16} className="text-slate-400" />
          {job.salary || 'Competitive'}
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
          <Clock size={16} className="text-slate-400" />
          {job.experience || 'Entry-level'}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant="primary">{job.dept}</Badge>
        {job.tags?.map((tag, i) => (
          <Badge key={i} variant="neutral">{tag}</Badge>
        ))}
      </div>
    </motion.div>
  );
};

export default JobCard;
