import React, { useState } from 'react';
import { US_STATES, INDIA_STATES, COUNTRIES } from '../constants/data';

const EmployeeModalContent = ({ addNewEmployee }) => {
  const [selectedCountry, setSelectedCountry] = useState('US');
  const states = selectedCountry === 'IN' ? INDIA_STATES : US_STATES;

  return (
    <form onSubmit={addNewEmployee} className="space-y-4">
      <div className="hireflow-form-group">
        <label className="hireflow-label">Full Name <span className="text-red-500">*</span></label>
        <input type="text" name="name" className="hireflow-input" required placeholder="e.g. John Doe" />
      </div>
      <div className="hireflow-form-group">
        <label className="hireflow-label">Job Role <span className="text-red-500">*</span></label>
        <input type="text" name="role" className="hireflow-input" required placeholder="e.g. Software Engineer" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="hireflow-form-group">
          <label className="hireflow-label">Country <span className="text-red-500">*</span></label>
          <select 
            name="country" 
            className="hireflow-input" 
            value={selectedCountry} 
            onChange={(e) => setSelectedCountry(e.target.value)}
            required
          >
            {COUNTRIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div className="hireflow-form-group">
          <label className="hireflow-label">{selectedCountry === 'US' ? 'State' : 'State / UT'} <span className="text-red-500">*</span></label>
          <select name="state" className="hireflow-input" required>
            <option value="">Select State</option>
            {states.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <div className="hireflow-form-group">
        <label className="hireflow-label">Department</label>
        <select name="dept" className="hireflow-input">
          <option>Engineering</option>
          <option>Marketing</option>
          <option>Sales</option>
          <option>HR</option>
          <option>Product</option>
        </select>
      </div>
      <div className="pt-2">
        <button type="submit" className="hireflow-btn-primary w-full justify-center py-2.5">
          Add to Workforce
        </button>
      </div>
    </form>
  );
};

export default EmployeeModalContent;
