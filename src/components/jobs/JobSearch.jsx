import React from 'react';
import { Search, MapPin } from 'lucide-react';

const JobSearch = ({ query, onQueryChange, location, onLocationChange }) => {
  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl p-2 shadow-soft flex flex-col md:flex-row gap-2">
      <div className="flex-1 flex items-center gap-3 px-4 py-2 border-b md:border-b-0 md:border-r border-slate-100">
        <Search size={20} className="text-indigo-600" />
        <input 
          type="text" 
          placeholder="Job title, keywords, or company" 
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="w-full text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
      <div className="flex-1 flex items-center gap-3 px-4 py-2">
        <MapPin size={20} className="text-slate-400" />
        <input 
          type="text" 
          placeholder="City, state, or remote" 
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          className="w-full text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
      <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all hover:shadow-lg hover:shadow-indigo-100 active:scale-95">
        Search
      </button>
    </div>
  );
};

export default JobSearch;
