import React from 'react';
import { Filter, X } from 'lucide-react';
import Button from '../ui/Button';

const JobFilters = ({ filters, onFilterChange, onClearFilters }) => {
  const categories = ['Engineering', 'Design', 'Marketing', 'Sales', 'Operations', 'Finance'];
  const types = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'];
  const experienceLevels = ['Entry', 'Mid', 'Senior', 'Lead'];

  const handleCheckboxChange = (group, value) => {
    const current = filters[group] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange(group, updated);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 h-fit sticky top-24">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-2 font-bold text-slate-900 uppercase tracking-wider text-xs">
          <Filter size={16} /> Filters
        </div>
        <button 
          onClick={onClearFilters}
          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-wider"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-8">
        {/* Category */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest text-[10px]">Department</h4>
          <div className="space-y-2.5">
            {categories.map(cat => (
              <label key={cat} className="flex items-center gap-3 group cursor-pointer">
                <input 
                  type="checkbox"
                  checked={filters.dept?.includes(cat)}
                  onChange={() => handleCheckboxChange('dept', cat)}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 transition-all cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">{cat}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Type */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest text-[10px]">Job Type</h4>
          <div className="space-y-2.5">
            {types.map(type => (
              <label key={type} className="flex items-center gap-3 group cursor-pointer">
                <input 
                  type="checkbox"
                  checked={filters.type?.includes(type)}
                  onChange={() => handleCheckboxChange('type', type)}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 transition-all cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">{type}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest text-[10px]">Experience</h4>
          <div className="space-y-2.5">
            {experienceLevels.map(level => (
              <label key={level} className="flex items-center gap-3 group cursor-pointer">
                <input 
                  type="checkbox"
                  checked={filters.experience?.includes(level)}
                  onChange={() => handleCheckboxChange('experience', level)}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 transition-all cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">{level}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Salary Slider Placeholder */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest text-[10px]">Min. Salary</h4>
          <input 
            type="range" 
            min="0" 
            max="200000" 
            step="10000"
            value={filters.minSalary || 0}
            onChange={(e) => onFilterChange('minSalary', parseInt(e.target.value))}
            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between mt-2 text-[11px] font-bold text-slate-400">
            <span>$0</span>
            <span className="text-indigo-600 font-extrabold">${(filters.minSalary || 0).toLocaleString()}</span>
            <span>$200k+</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobFilters;
