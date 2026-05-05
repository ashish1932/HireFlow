import React from 'react';
import { US_STATES, EMPLOYMENT_TYPES } from '../constants/data';

const CandidateModalContent = ({ addNewCandidate, jobs }) => (
  <form onSubmit={addNewCandidate} className="space-y-6">
    {/* Personal Information Section */}
    <section>
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
        <span className="w-1 h-4 bg-[#00a8a8] rounded-full"></span>
        Personal Information
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="hireflow-form-group col-span-2 md:col-span-1">
          <label className="hireflow-label">Full Name</label>
          <input type="text" name="name" className="hireflow-input" required placeholder="e.g. Michael Chen" />
        </div>
        <div className="hireflow-form-group col-span-2 md:col-span-1">
          <label className="hireflow-label">Email Address</label>
          <input type="email" name="email" className="hireflow-input" required placeholder="michael@example.com" />
        </div>
        <div className="hireflow-form-group col-span-2 md:col-span-1">
          <label className="hireflow-label">Phone Number</label>
          <input type="tel" name="phone" className="hireflow-input" placeholder="(555) 123-4567" />
        </div>
        <div className="hireflow-form-group col-span-2 md:col-span-1">
          <label className="hireflow-label">Location</label>
          <input type="text" name="location" className="hireflow-input" placeholder="City, State" />
        </div>
      </div>
    </section>

    {/* Application Details Section */}
    <section>
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
        <span className="w-1 h-4 bg-[#00a8a8] rounded-full"></span>
        Application Details
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="hireflow-form-group col-span-2">
          <label className="hireflow-label">Position Applying For</label>
          <select name="role" className="hireflow-input" required>
            <option value="">Select a position</option>
            {jobs.map(j => <option key={j._id} value={j.title}>{j.title}</option>)}
          </select>
        </div>
        <div className="hireflow-form-group col-span-2 md:col-span-1">
          <label className="hireflow-label">Work Authorization</label>
          <select name="workAuthorization" className="hireflow-input">
            <option value="">Select Status</option>
            <option value="US Citizen">US Citizen</option>
            <option value="Permanent Resident">Permanent Resident</option>
            <option value="Work Visa">Work Visa (H-1B, L-1, etc.)</option>
            <option value="No Authorization">No Authorization</option>
          </select>
        </div>
        <div className="hireflow-form-group col-span-2 md:col-span-1">
          <label className="hireflow-label">Years of Experience</label>
          <input type="number" name="yearsOfExperience" className="hireflow-input" placeholder="e.g. 5" min="0" />
        </div>
        <div className="hireflow-form-group col-span-2">
          <label className="hireflow-label">Salary Expectation (USD)</label>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
              <input type="number" name="salaryExpectationMin" className="hireflow-input pl-6" placeholder="Min" />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
              <input type="number" name="salaryExpectationMax" className="hireflow-input pl-6" placeholder="Max" />
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Resume Upload Section */}
    <section>
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
        <span className="w-1 h-4 bg-[#00a8a8] rounded-full"></span>
        Resume Documents
      </h3>
      <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 hover:bg-white hover:border-[#00a8a8] transition-all group">
        <label className="cursor-pointer">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-slate-200 text-slate-400 group-hover:text-[#00a8a8] group-hover:border-[#00a8a8] transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-700">Click to upload or drag and drop</p>
              <p className="text-[10px] text-slate-500 mt-1">PDF, DOCX up to 10MB</p>
            </div>
          </div>
          <input type="file" name="resume" accept=".pdf,.docx" className="hidden" required />
        </label>
      </div>
      <p className="text-[10px] text-slate-400 mt-2 italic text-center">AI will automatically parse skills and calculate match score upon submission.</p>
    </section>

    <div className="pt-2">
      <button type="submit" className="hireflow-btn-primary w-full py-3 justify-center text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
        Add New Candidate
      </button>
    </div>
  </form>
);

export default CandidateModalContent;
