import React from 'react';
import { UserPlus, Briefcase, FileText, ArrowRight } from 'lucide-react';

const QuickActionModalContent = ({ onSelect }) => {
  const actions = [
    {
      id: 'employees',
      title: 'Hire New Employee',
      desc: 'Add a new member to your workforce records.',
      icon: UserPlus,
      color: 'bg-blue-50 text-blue-600 border-blue-100'
    },
    {
      id: 'recruitment',
      title: 'Post New Job',
      desc: 'Create a new job opening for recruitment.',
      icon: Briefcase,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100'
    },
    {
      id: 'candidates',
      title: 'Add New Candidate',
      desc: 'Upload resume and parse candidate details.',
      icon: FileText,
      color: 'bg-purple-50 text-purple-600 border-purple-100'
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 py-2">
      {actions.map((action) => (
        <button
          key={action.id}
          onClick={() => onSelect(action.id)}
          className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-all text-left group"
        >
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center border ${action.color}`}>
            <action.icon size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-900">{action.title}</h3>
            <p className="text-xs text-slate-500">{action.desc}</p>
          </div>
          <ArrowRight size={16} className="text-slate-300 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
        </button>
      ))}
    </div>
  );
};

export default QuickActionModalContent;
