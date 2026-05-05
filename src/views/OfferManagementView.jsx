import React, { useState } from 'react';
import { FileText, Send, CheckCircle, XCircle, Calendar, DollarSign, User } from 'lucide-react';
import Modal from '../components/Modal';

const OfferManagementView = ({ candidates, jobs }) => {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [offerData, setOfferData] = useState({
    salary: '',
    payFrequency: 'annual',
    pto: 15,
    startDate: '',
    benefits: {
      healthInsurance: true,
      dentalInsurance: true,
      visionInsurance: false,
      retirement401k: true
    }
  });

  const handleCreateOffer = async () => {
    alert(`Offer created for ${selectedCandidate?.name}`);
    setSelectedCandidate(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>Offer Management</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Create and track job offers</p>
        </div>
      </div>

      <div className="card-senior">
        <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={20} /> Candidates Ready for Offer
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {candidates.filter(c => c.stage === 'Interview').map(can => (
            <div key={can._id} className="card-senior" style={{ background: 'var(--bg-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{can.name}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{can.role}</div>
              </div>
              <button className="btn-senior btn-primary" onClick={() => setSelectedCandidate(can)}>
                Create Offer
              </button>
            </div>
          ))}
        </div>
      </div>

      <Modal 
        isOpen={!!selectedCandidate} 
        onClose={() => setSelectedCandidate(null)} 
        title={`Create Offer for ${selectedCandidate?.name}`}
        maxWidth="500px"
      >
        {selectedCandidate && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Salary (USD)</label>
                <input
                  type="number"
                  className="form-input"
                  value={offerData.salary}
                  onChange={e => setOfferData({...offerData, salary: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Pay Frequency</label>
                <select
                  className="form-input"
                  value={offerData.payFrequency}
                  onChange={e => setOfferData({...offerData, payFrequency: e.target.value})}
                >
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Bi-Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-input"
                value={offerData.startDate}
                onChange={e => setOfferData({...offerData, startDate: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">PTO Days</label>
              <input
                type="number"
                className="form-input"
                value={offerData.pto}
                onChange={e => setOfferData({...offerData, pto: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Benefits</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px' }}>
                {['healthInsurance', 'dentalInsurance', 'visionInsurance', 'retirement401k'].map(benefit => (
                  <label key={benefit} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={offerData.benefits[benefit]}
                      onChange={e => setOfferData({
                        ...offerData,
                        benefits: {...offerData.benefits, [benefit]: e.target.checked}
                      })}
                    />
                    <span style={{ textTransform: 'capitalize', fontSize: '0.875rem' }}>{benefit.replace(/([A-Z])/g, ' $1')}</span>
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button className="btn-senior" style={{ flex: 1 }} onClick={() => setSelectedCandidate(null)}>Cancel</button>
              <button className="btn-senior btn-primary" style={{ flex: 1 }} onClick={handleCreateOffer}>Create Offer</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OfferManagementView;