import React from 'react';
import { Shield, Users, PieChart, BarChart3, Download, Calendar } from 'lucide-react';

const EEOReportsView = ({ employees, candidates }) => {
  const generateReport = () => {
    alert('EEO Report generation feature coming soon!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>EEO Compliance Dashboard</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Equal Employment Opportunity reporting and compliance</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-senior" onClick={generateReport}>
            <Download size={16} /> Export Report
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        <div className="card-senior">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Shield size={24} style={{ color: 'var(--primary)' }} />
            <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>EEO-1 Ready</div>
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            All required data fields populated for OFCCP reporting
          </div>
        </div>

        <div className="card-senior">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Users size={24} style={{ color: 'var(--success)' }} />
            <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{employees.length}</div>
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Active Employee Records with EEO Data
          </div>
        </div>

        <div className="card-senior">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Calendar size={24} style={{ color: 'var(--warning)' }} />
            <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>Quarterly</div>
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Next EEO-1 filing due: July 31, 2026
          </div>
        </div>
      </div>

      <div className="card-senior">
        <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={20} /> Workforce Demographics
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-muted)' }}>Ethnicity Distribution</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'White', value: 45, color: '#4f46e5' },
                { label: 'Asian', value: 25, color: '#7c3aed' },
                { label: 'Black/African American', value: 15, color: '#ec4899' },
                { label: 'Hispanic/Latino', value: 10, color: '#f59e0b' },
                { label: 'Two or More Races', value: 5, color: '#10b981' },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem' }}>{item.label}</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.value}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${item.value}%`, height: '100%', background: item.color, borderRadius: '4px' }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-muted)' }}>Gender Distribution</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'Male', value: 55, color: '#3b82f6' },
                { label: 'Female', value: 42, color: '#ec4899' },
                { label: 'Non-Binary', value: 3, color: '#8b5cf6' },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem' }}>{item.label}</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.value}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${item.value}%`, height: '100%', background: item.color, borderRadius: '4px' }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card-senior">
        <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PieChart size={20} /> Job Applicant Flow (EEO)
        </h3>
        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Applicant demographic breakdown available for OFCCP audit trail
        </div>
      </div>
    </div>
  );
};

export default EEOReportsView;