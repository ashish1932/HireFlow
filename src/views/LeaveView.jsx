import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../services/api';

const LeaveView = ({ user, addToast }) => {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get('/employees').then(emps => {
      const currentEmp = emps.find(e => e._id === user?.employeeId || e.email === user?.email || e.name.toLowerCase() === user?.email?.split('@')[0].toLowerCase());
      setEmployees(currentEmp ? [currentEmp] : emps);
      if (currentEmp) api.get(`/leaves/employee/${currentEmp._id}`).then(setLeaves).catch(console.error);
    }).catch(console.error);
  }, [user]);

  const submitLeave = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (!employees.length) return;
    
    const reason = fd.get('reason');
    if (addToast) addToast('AI is analyzing leave sentiment...');
    
    let sentimentData = { sentiment: 'Neutral', urgency: 0 };
    try {
      sentimentData = await api.post('/ai/analyze-sentiment', { text: reason });
      if (sentimentData.urgency > 0.7 && addToast) {
        addToast('High urgency detected! AI has flagged this for immediate review.', 'warning');
      }
    } catch (err) {
      console.warn('AI analysis failed, proceeding with default sentiment:', err);
    }
    
    try {
      const start = new Date(fd.get('startDate'));
      const end = new Date(fd.get('endDate'));
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      
      const newLeave = await api.post('/leaves', { 
        employeeId: employees[0]._id, 
        type: fd.get('type'), 
        startDate: start, 
        endDate: end, 
        days, 
        reason,
        sentiment: sentimentData.sentiment,
        urgency: sentimentData.urgency
      });
      setLeaves(prev => [...prev, newLeave]);
      setShowForm(false);
      e.target.reset();
      if (addToast) addToast('Leave request submitted successfully');
    } catch (err) { 
      console.error(err);
      if (addToast) addToast('Error submitting leave request', 'warning');
    }
  };

  const STATUS_COLOR = { Pending: 'var(--warning)', Approved: 'var(--success)', Rejected: 'var(--danger)', Cancelled: 'var(--text-muted)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>My Leave Requests</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{leaves.length} total requests</p>
        </div>
        <button className="btn-senior btn-primary" onClick={() => setShowForm(v => !v)}>
          <Plus size={16} /> Apply Leave
        </button>
      </div>

      {showForm && (
        <div className="card-senior">
          <h3 style={{ marginBottom: '1rem' }}>New Leave Request</h3>
          <form onSubmit={submitLeave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Leave Type</label>
              <select name="type" className="form-input">
                <option>Annual</option><option>Sick</option><option>Casual</option>
                <option>Maternity</option><option>Paternity</option><option>Unpaid</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" name="startDate" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" name="endDate" className="form-input" required />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Reason</label>
              <textarea name="reason" className="form-input" rows="3" placeholder="Briefly describe the reason..." required />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn-senior btn-primary">Submit Request</button>
              <button type="button" className="btn-senior" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr><th>Type</th><th>Start</th><th>End</th><th>Days</th><th>Reason</th><th>Status</th></tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No leave requests yet. Click "Apply Leave" to submit one.</td></tr>
            ) : leaves.map((l, i) => (
              <tr key={i}>
                <td><span className="badge badge-primary">{l.type}</span></td>
                <td>{new Date(l.startDate).toLocaleDateString()}</td>
                <td>{new Date(l.endDate).toLocaleDateString()}</td>
                <td style={{ fontWeight: 700 }}>{l.days}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.reason}</td>
                <td><span style={{ fontWeight: 600, fontSize: '0.8rem', color: STATUS_COLOR[l.status] }}>{l.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveView;
