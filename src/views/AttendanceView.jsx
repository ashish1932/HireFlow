import React, { useState, useEffect } from 'react';
import { Clock, LogOut } from 'lucide-react';
import { api } from '../services/api';

const AttendanceView = ({ user }) => {
  const [records, setRecords] = useState([]);
  const [clockedIn, setClockedIn] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    fetchAttendance();
    return () => clearInterval(timer);
  }, [user]);

  const fetchAttendance = async () => {
    try {
      let emps = await api.get('/employees');
      
      if (user?.role === 'employee') {
        emps = emps.filter(e => e._id === user?.employeeId || e.email === user?.email || e.name.toLowerCase() === user?.email?.split('@')[0].toLowerCase());
      }

      const today = new Date().toISOString().split('T')[0];
      const all = await Promise.all(emps.map(async e => {
        try {
          const d = await api.get(`/attendance/${e._id}`);
          return { ...e, record: Array.isArray(d) ? d.find(x => x.date === today) : null };
        } catch (err) {
          console.error(`Error fetching attendance for ${e.name}:`, err);
          return { ...e, record: null };
        }
      }));
      setRecords(all);
      
      const currentRec = all.find(r => r._id === user?.employeeId || r.email === user?.email || r.name.toLowerCase() === user?.email?.split('@')[0].toLowerCase());
      if (currentRec && currentRec.record) {
        setClockedIn(!!(currentRec.record.clockIn && !currentRec.record.clockOut));
      }
    } catch (err) { console.error(err); }
  };

  const handleClock = async (type) => {
    try {
      const emps = await api.get('/employees');
      const currentEmp = emps.find(e => e._id === user?.employeeId || e.email === user?.email || e.name.toLowerCase() === user?.email?.split('@')[0].toLowerCase());
      if (!currentEmp) return;
      
      await api.post(`/attendance/clock-${type}`, { employeeId: currentEmp._id });
      setClockedIn(type === 'in');
      fetchAttendance();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Live Clock</div>
          <div className="text-2xl font-semibold text-slate-900 font-mono mb-1">{currentTime}</div>
          <div className="text-xs text-slate-500">{new Date().toDateString()}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Present Today</div>
          <div className="text-3xl font-semibold text-slate-900 mb-1">{records.filter(r => r.record).length}</div>
          <div className="text-xs font-medium text-emerald-600">of {records.length} employees</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-3">My Status</div>
          <div className="flex gap-3">
            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50" onClick={() => handleClock('in')} disabled={clockedIn}>
              <Clock size={16} /> Clock In
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-50 disabled:opacity-50" onClick={() => handleClock('out')} disabled={!clockedIn}>
              <LogOut size={16} /> Clock Out
            </button>
          </div>
        </div>
      </div>
      
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Today's Attendance Log</h3>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Department</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Clock In</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-505 uppercase">Clock Out</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map(emp => (
                <tr key={emp._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <img src={emp.avatar} className="w-8 h-8 rounded-full border border-slate-200" alt="" />
                      <span className="text-sm font-medium text-slate-700">{emp.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-600">{emp.dept}</td>
                  <td className="px-6 py-3 text-sm text-slate-600 font-mono bg-slate-50/50">{emp.record?.clockIn || '—'}</td>
                  <td className="px-6 py-3 text-sm text-slate-600 font-mono bg-slate-50/50">{emp.record?.clockOut || '—'}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.record ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {emp.record ? 'Present' : 'Absent'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceView;
