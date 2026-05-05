import React from 'react';
import { Search, Bell, Plus } from 'lucide-react';

const Header = ({ title, searchQuery, setSearchQuery, onNewEntry, onExport, addToast }) => (
  <div className="mb-4">
    <header className="flex justify-between items-center mb-3">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{title}</h1>
        <div className="flex items-center px-3 py-1.5 bg-white border border-slate-200 rounded shadow-sm w-72 focus-within:border-[#00a8a8] transition-all">
          <Search size={16} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search records..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-slate-700 outline-none text-[13px] w-full ml-2" 
          />
        </div>
      </div>
      
      <div className="flex gap-2 items-center">
        <button className="p-2 bg-white border border-slate-200 rounded hover:bg-slate-50 shadow-sm transition-all text-slate-600" onClick={() => addToast('No new notifications')}>
          <Bell size={18} />
        </button>
        <button className="hireflow-btn-primary" onClick={onNewEntry}>
          <Plus size={16} /> {title === 'Candidates' ? 'Add Candidate' : title === 'Recruitment' ? 'Add Opening' : 'Add New'}
        </button>
      </div>
    </header>

    <div className="hireflow-header-bar shadow-sm">
      <div className="flex items-center gap-6 text-[13px] font-medium">
        <div className="flex items-center gap-2">
          <span className="opacity-80">Total {title}:</span>
          <span className="font-bold">12</span>
        </div>
        <div className="h-4 w-[1px] bg-white/30"></div>
        <button className="hover:underline flex items-center gap-1">
          <span>Filter</span>
        </button>
        <button className="hover:underline flex items-center gap-1">
          <span>Columns</span>
        </button>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={onExport} className="text-[12px] bg-white/20 hover:bg-white/30 px-3 py-1 rounded transition-all">
          Export
        </button>
      </div>
    </div>
  </div>
);

export default Header;
