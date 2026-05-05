import React, { useState, useEffect } from 'react';
import { Shield, FileText, CheckCircle, AlertCircle, Upload, UserCheck, Search, Clock, Check, X } from 'lucide-react';
import { api } from '../services/api';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/Modal';

const ComplianceView = ({ employees, candidates, addToast }) => {
  const [selectedTab, setSelectedTab] = useState('i9');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form States
  const [docType, setDocType] = useState('US Passport');
  const [docNumber, setDocNumber] = useState('');
  const [bgProvider, setBgProvider] = useState('Internal');

  const handleInitiateI9 = async (emp) => {
    if (!docNumber) return addToast('Please enter document number', 'warning');
    setLoading(true);
    try {
      await api.post('/compliance/i9', {
        employeeId: emp._id,
        documentType: docType,
        documentNumber: docNumber
      });
      addToast(`I-9 verification initiated for ${emp.name}`);
      setSelectedEmployee(null);
      setDocNumber('');
    } catch (err) {
      addToast(err.message || 'Error initiating I-9', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateBackgroundCheck = async (can) => {
    setLoading(true);
    try {
      await api.post('/compliance/background-check', {
        candidateId: can._id,
        provider: bgProvider
      });
      addToast(`Background check initiated for ${can.name} via ${bgProvider}`);
      setSelectedCandidate(null);
    } catch (err) {
      addToast(err.message || 'Error initiating background check', 'warning');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>Compliance Center</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>US Employment Compliance Management</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-main)', padding: '0.5rem', borderRadius: '12px', width: 'fit-content' }}>
        <button
          onClick={() => setSelectedTab('i9')}
          className="btn-senior"
          style={{ background: selectedTab === 'i9' ? 'white' : 'transparent', fontWeight: selectedTab === 'i9' ? 600 : 500 }}
        >
          <Shield size={16} /> I-9 Verification
        </button>
        <button
          onClick={() => setSelectedTab('background')}
          className="btn-senior"
          style={{ background: selectedTab === 'background' ? 'white' : 'transparent', fontWeight: selectedTab === 'background' ? 600 : 500 }}
        >
          <Search size={16} /> Background Checks
        </button>
      </div>

      {selectedTab === 'i9' && (
        <div className="card-senior">
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserCheck size={20} /> I-9 Employment Verification
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {employees.map(emp => (
              <div key={emp._id} className="card-senior" style={{ background: 'var(--bg-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{emp.name}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{emp.role} - {emp.state}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="badge badge-warning">Pending</span>
                  <button className="btn-senior btn-primary" onClick={() => setSelectedEmployee(emp)}>
                    Initiate I-9
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'background' && (
        <div className="card-senior">
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Search size={20} /> Background Check Management
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {candidates.filter(c => c.stage === 'Technical' || c.stage === 'Interview').map(can => (
              <div key={can._id} className="card-senior" style={{ background: 'var(--bg-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{can.name}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{can.role}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Work Auth: {can.workAuthorization || 'Not specified'}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="badge badge-warning">Not Started</span>
                  <button className="btn-senior btn-primary" onClick={() => setSelectedCandidate(can)}>
                    Initiate Check
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal 
        isOpen={!!selectedEmployee} 
        onClose={() => setSelectedEmployee(null)} 
        title="Initiate I-9 Verification" 
        maxWidth="450px"
      >
        {selectedEmployee && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-main)', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <img src={selectedEmployee.avatar} alt="" style={{ width: '48px', height: '48px', borderRadius: '12px' }} />
              <div>
                <div style={{ fontWeight: 600 }}>{selectedEmployee.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedEmployee.role}</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>US Document Type</label>
                <select className="form-input" value={docType} onChange={e => setDocType(e.target.value)}>
                  <option>US Passport</option>
                  <option>Permanent Resident Card</option>
                  <option>Driver's License + SSN Card</option>
                  <option>Other</option>
                </select>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  {docType === 'US Passport' || docType === 'Permanent Resident Card' ? 'List A: Proves both identity and work auth.' : 'List B & C: Combines identity and work auth.'}
                </p>
              </div>
              <div className="form-group">
                <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Document Number / ID</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter ID number" 
                  value={docNumber}
                  onChange={e => setDocNumber(e.target.value)}
                />
              </div>
              
              <div style={{ padding: '0.75rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.1)', display: 'flex', gap: '0.75rem' }}>
                <Clock size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-main)', lineHeight: 1.4 }}>
                  <strong>Compliance Note:</strong> I-9 must be initiated within 3 business days of the hire date.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn-senior" style={{ flex: 1 }} onClick={() => setSelectedEmployee(null)}>Cancel</button>
                <button 
                  className="btn-senior btn-primary" 
                  style={{ flex: 1, gap: '0.5rem' }} 
                  onClick={() => handleInitiateI9(selectedEmployee)}
                  disabled={loading}
                >
                  {loading ? <Spinner size="sm" /> : <><Check size={16} /> Initiate Verification</>}
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>

      <Modal 
        isOpen={!!selectedCandidate} 
        onClose={() => setSelectedCandidate(null)} 
        title="Initiate Background Check" 
        maxWidth="450px"
      >
        {selectedCandidate && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-main)', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <img src={selectedCandidate.avatar} alt="" style={{ width: '48px', height: '48px', borderRadius: '12px' }} />
              <div>
                <div style={{ fontWeight: 600 }}>{selectedCandidate.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedCandidate.role}</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Provider</label>
                <select className="form-input" value={bgProvider} onChange={e => setBgProvider(e.target.value)}>
                  <option>Internal</option>
                  <option>Checkr (API)</option>
                  <option>GoodHire (API)</option>
                </select>
              </div>

              <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.1)' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <AlertCircle size={16} style={{ color: 'var(--warning)', marginTop: '2px' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>FCRA Notice Required</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Under the Fair Credit Reporting Act, the candidate must provide written consent before this check can proceed. An authorization email will be sent automatically.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn-senior" style={{ flex: 1 }} onClick={() => setSelectedCandidate(null)}>Cancel</button>
                <button 
                  className="btn-senior btn-primary" 
                  style={{ flex: 1, gap: '0.5rem' }} 
                  onClick={() => handleInitiateBackgroundCheck(selectedCandidate)}
                  disabled={loading}
                >
                  {loading ? <Spinner size="sm" /> : <><Search size={16} /> Start Check</>}
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ComplianceView;