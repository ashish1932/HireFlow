import React from 'react';
import { Target } from 'lucide-react';
import { STAGES } from '../constants/data';
import { api } from '../services/api';

const CandidatesView = ({ candidates, setCandidates, searchQuery, addToast, onSelectCandidate }) => {
  const filteredCandidates = candidates.filter(can => {
    const nameStr = can.name || '';
    const roleStr = can.role || '';
    const query = (searchQuery || '').toLowerCase();
    return nameStr.toLowerCase().includes(query) || roleStr.toLowerCase().includes(query);
  });

  const moveCandidate = async (id, newStage) => {
    try {
      const data = await api.put(`/candidates/${id}`, { stage: newStage });
      setCandidates(prev => prev.map(c => c._id === id ? data : c));
      addToast(`Moved to ${newStage}`);
    } catch (err) {
      addToast('Error moving candidate: ' + err.message, 'warning');
    }
  };

  return (
    <div className="overflow-x-auto pb-6 -mx-2 px-2 hireflow-scrollbar">
      <div className="flex gap-4 min-w-max pb-4">
        {STAGES.map(stage => (
          <div key={stage} className="bg-[#f8f9fa] rounded-lg w-[280px] shrink-0 flex flex-col gap-3 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 bg-white/50 rounded-t-lg border-b border-slate-100">
              <span className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">{stage}</span>
              <span className="text-[11px] font-bold bg-[#00a8a8]/10 text-[#00a8a8] px-2 py-0.5 rounded-full border border-[#00a8a8]/20">
                {filteredCandidates.filter(c => c.stage === stage).length}
              </span>
            </div>
            <div className="flex flex-col gap-3 p-3 overflow-y-auto max-h-[calc(100vh-320px)] hireflow-scrollbar">
              {filteredCandidates.filter(c => c.stage === stage).map(can => (
                <div 
                  key={can._id} 
                  className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md hover:border-[#00a8a8]/30 group" 
                  onClick={() => onSelectCandidate(can)}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={can.avatar || `https://i.pravatar.cc/150?u=${can._id}`}
                      alt=""
                      className="w-9 h-9 rounded-full border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-slate-800 truncate group-hover:text-[#00a8a8] transition-colors">{can.name}</div>
                      <div className="text-[11px] text-slate-500 font-medium truncate">{can.role}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-50">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${can.score > 80 ? 'bg-emerald-50 text-emerald-700' : can.score > 60 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                      <Target size={10} fill="currentColor" /> {can.score}% Match
                    </span>
                    <select
                      className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded px-2 py-1 cursor-pointer outline-none hover:bg-white hover:border-[#00a8a8] transition-all"
                      value={can.stage}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation();
                        moveCandidate(can._id, e.target.value);
                      }}
                    >
                      {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              ))}
              {filteredCandidates.filter(c => c.stage === stage).length === 0 && (
                <div className="py-8 text-center opacity-20 flex flex-col items-center gap-2">
                  <div className="w-10 h-10 border-2 border-dashed border-slate-400 rounded-lg"></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Empty</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CandidatesView;
