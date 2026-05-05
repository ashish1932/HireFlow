import React, { useState, useEffect } from 'react';
import { Clock, LogOut, DollarSign, Calendar, Briefcase, Lightbulb, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

const EmployeePortalView = ({ user, setActiveTab }) => {
  const [employees, setEmployees] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [clockedIn, setClockedIn] = useState(false);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    fetchData();
    return () => clearInterval(timer);
  }, [user]);

  const fetchData = async () => {
    try {
      const emps = await api.get('/employees');
      setEmployees(emps);
      const currentEmp = emps.find(e => e._id === user?.employeeId || e.name.toLowerCase() === user?.email.split('@')[0].toLowerCase());
      if (currentEmp) {
        const today = new Date().toISOString().split('T')[0];
        const records = await api.get(`/attendance/${currentEmp._id}`);
        const todayRec = Array.isArray(records) ? records.find(r => r.date === today) : null;
        setTodayRecord(todayRec);
        setClockedIn(!!(todayRec?.clockIn && !todayRec?.clockOut));
      }
      setLoading(false);
    } catch (err) { console.error(err); setLoading(false); }
  };

  const handleClock = async (type) => {
    try {
      const currentEmp = employees.find(e => e._id === user?.employeeId || e.name.toLowerCase() === user?.email.split('@')[0].toLowerCase());
      if (!currentEmp) return;
      
      await api.post(`/attendance/clock-${type}`, { employeeId: currentEmp._id });
      fetchData();
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid var(--primary-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
    </div>
  );

  if (!employees.length) return (
    <div className="card-senior" style={{ textAlign: 'center', padding: '3rem' }}>
      <ShieldCheck size={48} color="var(--warning)" style={{ marginBottom: '1rem' }} />
      <h2>Profile Not Linked</h2>
      <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '1rem auto' }}>
        We couldn't find an employee profile matching your account. Please contact HR to link your email <b>{user?.email}</b> to your employee record.
      </p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', borderRadius: 'var(--radius-xl)', padding: '2rem', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '0.25rem' }}>Good to see you again,</div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>
              {employees.find(e => e._id === user?.employeeId || e.email === user?.email)?.name || user?.email?.split('@')[0]}
            </h2>
            <div style={{ fontSize: '0.875rem', opacity: 0.7, marginTop: '0.25rem', textTransform: 'capitalize' }}>{user?.role} · HireFlow</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{currentTime}</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.7 }}>{new Date().toDateString()}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button
            className="btn-senior"
            onClick={() => handleClock('in')}
            disabled={clockedIn}
            style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', opacity: clockedIn ? 0.5 : 1 }}
          >
            <Clock size={16} /> Clock In {todayRecord?.clockIn && `(${todayRecord.clockIn})`}
          </button>
          <button
            className="btn-senior"
            onClick={() => handleClock('out')}
            disabled={!clockedIn}
            style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', opacity: !clockedIn ? 0.5 : 1 }}
          >
            <LogOut size={16} /> Clock Out {todayRecord?.clockOut && `(${todayRecord.clockOut})`}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        {[
          { label: "Today's Status", value: todayRecord ? 'Present' : 'Not Clocked In', color: todayRecord ? 'var(--success)' : 'var(--warning)' },
          { label: 'Clock In', value: todayRecord?.clockIn || '—', color: 'var(--primary)' },
          { label: 'Clock Out', value: todayRecord?.clockOut || '—', color: 'var(--text-muted)' },
        ].map((s, i) => (
          <div key={i} className="card-senior">
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{s.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, marginTop: '0.5rem' }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card-senior">
          <h3 style={{ marginBottom: '1rem' }}>Quick Links</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[
              { label: 'My Payslips', desc: 'View salary history', icon: DollarSign, color: '#4f46e5', tab: 'my-payroll' },
              { label: 'Apply Leave', desc: 'Submit time-off request', icon: Calendar, color: '#059669', tab: 'my-leaves' },
              { label: 'My Tasks', desc: 'View assigned work', icon: Briefcase, color: '#7c3aed', tab: 'my-tasks' },
            ].map((item, i) => (
              <div key={i} className="card-senior" onClick={() => setActiveTab(item.tab)} style={{ background: 'var(--bg-main)', cursor: 'pointer', textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${item.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
                  <item.icon size={24} color={item.color} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-senior" style={{ borderLeft: '4px solid var(--secondary)', background: 'rgba(124, 58, 237, 0.03)' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lightbulb size={20} color="var(--secondary)" /> AI Suggested for You
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Based on your skills and current workload, we suggest these high-impact tasks:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ textAlign: 'center', padding: '1rem', border: '2px dashed var(--secondary-light)', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 600 }}>Switch to "My Tasks" to see personalized recommendations</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeePortalView;
