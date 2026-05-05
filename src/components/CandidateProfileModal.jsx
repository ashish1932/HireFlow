import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Briefcase, Target, Wand2, FileText, MessageSquare, Send, CheckCircle, Shield, Video, Calendar, Clock, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { US_STATES } from '../constants/data';
import Spinner from './ui/Spinner';

const CandidateProfileModal = ({ candidate, onClose, onUpdate, onConvert, addToast }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [interviewMsg, setInterviewMsg] = useState('');
  const [questions, setQuestions] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(null);
  const [scheduling, setScheduling] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    round: 'Technical Interview',
    interviewer: '',
    date: '',
    meetingType: 'whereby'
  });

  const [resumeText, setResumeText] = useState('');
  const [aiSummary, setAiSummary] = useState(null);
  const [loadingResume, setLoadingResume] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);

  if (!candidate) return null;

  const loadResumeText = async () => {
    setLoadingResume(true);
    try {
      const data = await api.get(`/candidates/${candidate._id}/resume-text`);
      setResumeText(data.text);
      setLoadingResume(false);
      addToast('Resume content loaded successfully');
    } catch (err) {
      setLoadingResume(false);
      addToast('Error loading resume text');
    }
  };

  const generateProfileSummary = async () => {
    if (!resumeText) return;
    setLoadingSummary(true);
    try {
      const data = await api.post('/ai/summarize-resume', { resumeText, candidate });
      setAiSummary(data);
      setLoadingSummary(false);
      addToast('Resume Summary generated!');
    } catch (err) {
      setLoadingSummary(false);
      addToast('Error generating summary');
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    setScheduling(true);
    try {
      const data = await api.post(`/interviews/${candidate._id}/schedule`, interviewForm);
      onUpdate(candidate._id, data);
      addToast('Interview scheduled and meeting link generated!');
      setScheduling(false);
    } catch (err) {
      setScheduling(false);
      addToast('Error scheduling interview');
    }
  };

  const generateQuestions = async () => {
    try {
      const data = await api.post('/ai/generate-interview-questions', { candidate });
      setQuestions(data);
      addToast('Generated targeted questions based on resume');
    } catch (err) { addToast('Error generating questions'); }
  };

  const analyzeResponse = async (e) => {
    e.preventDefault();
    if (!interviewMsg.trim()) return;
    setAnalyzing(true);
    try {
      const data = await api.post('/ai/analyze-interview-response', { answer: interviewMsg });
      setAiFeedback(data);
      setAnalyzing(false);
    } catch (err) { 
      setAnalyzing(false);
      addToast('Error analyzing response');
    }
  };

  const STAGES = ['Applied', 'Screened', 'Technical', 'Interview', 'Offered'];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div 
        className="modal-content !max-w-5xl"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', height: '80vh' }}>
          {/* Sidebar */}
          <div style={{ width: '280px', background: 'var(--bg-main)', borderRight: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '2rem', textAlign: 'center', borderBottom: '1px solid var(--border-subtle)' }}>
              <img src={candidate.avatar} alt="" style={{ width: '80px', height: '80px', borderRadius: '20px', marginBottom: '1rem', objectFit: 'cover', border: '4px solid white', boxShadow: 'var(--shadow-md)' }} />
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{candidate.name}</h2>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{candidate.role}</div>
              <div className={`score-badge ${candidate.match === 'High' ? 'score-high' : candidate.match === 'Medium' ? 'score-med' : 'score-low'}`} style={{ margin: '0 auto' }}>
                <Target size={12} fill="currentColor" /> {candidate.score}% Match
              </div>
            </div>
            <div style={{ padding: '1rem', flex: 1 }}>
              {[
                { id: 'profile', label: 'Profile Overview', icon: User },
                { id: 'resume', label: 'Resume & Skills', icon: FileText },
                { id: 'video', label: 'Video Interview', icon: Video },
                { id: 'interview', label: 'Interview Assistant', icon: MessageSquare },
                { id: 'compliance', label: 'US Compliance', icon: Shield },
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', border: 'none', borderRadius: '12px',
                    background: activeTab === tab.id ? 'white' : 'transparent', color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.2s', marginBottom: '0.5rem',
                    boxShadow: activeTab === tab.id ? 'var(--shadow-sm)' : 'none'
                  }}
                >
                  <tab.icon size={18} /> {tab.label}
                </button>
              ))}
            </div>
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
              <button 
                className="btn-senior btn-primary" 
                style={{ width: '100%', gap: '0.5rem' }}
                onClick={() => onConvert(candidate)}
              >
                <CheckCircle size={16} /> Hire Candidate
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'white' }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {STAGES.map((s, i) => (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ 
                      width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.7rem', fontWeight: 700,
                      background: candidate.stage === s ? 'var(--primary)' : STAGES.indexOf(candidate.stage) > i ? 'var(--success)' : 'var(--bg-main)',
                      color: candidate.stage === s || STAGES.indexOf(candidate.stage) > i ? 'white' : 'var(--text-muted)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>{STAGES.indexOf(candidate.stage) > i ? '✓' : i + 1}</div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: candidate.stage === s ? 'var(--text-main)' : 'var(--text-muted)' }}>{s}</span>
                    {i < STAGES.length - 1 && <div style={{ width: '20px', height: '1px', background: 'var(--border-subtle)' }}></div>}
                  </div>
                ))}
              </div>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>

            <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
              {activeTab === 'profile' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  <section>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Candidate Background</h3>
                    <div className="card-senior" style={{ background: 'var(--bg-main)' }}>
                      <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-main)' }}>{candidate.feedback}</p>
                    </div>
                  </section>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div className="card-senior">
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Current Stage</div>
                      <select 
                        value={candidate.stage} 
                        onChange={(e) => onUpdate(candidate._id, { stage: e.target.value })}
                        style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}
                      >
                        {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="card-senior">
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Test Score</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>{candidate.testScore ? `${candidate.testScore}/100` : 'N/A'}</div>
                    </div>
                  </div>
                  <div className="card-senior">
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Contact Info</div>
                    <div style={{ fontSize: '0.875rem' }}>{candidate.email}</div>
                    {candidate.phone && <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{candidate.phone}</div>}
                    {candidate.location && <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{candidate.location}</div>}
                  </div>
                </div>
              )}

              {activeTab === 'resume' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1rem' }}>Resume Analysis</h3>
                    {candidate.resumeUrl && (
                      <a href={candidate.resumeUrl} target="_blank" rel="noreferrer" className="btn-senior" style={{ gap: '0.5rem', fontSize: '0.8rem' }}>
                        <FileText size={16} /> View Original PDF
                      </a>
                    )}
                  </div>
                  
                  {/* Resume Viewer Section */}
                  <div className="card-senior">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1rem' }}>Resume Document</h3>
                      {candidate.resumeUrl && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            className="btn-senior" 
                            onClick={() => loadResumeText()}
                            disabled={loadingResume}
                          >
                            {loadingResume ? <Spinner size="sm" /> : 'View Resume Content'}
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {resumeText && (
                      <div style={{ 
                        maxHeight: '300px', 
                        overflowY: 'auto', 
                        padding: '1rem', 
                        background: 'var(--bg-main)', 
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        whiteSpace: 'pre-wrap',
                        border: '1px solid var(--border-subtle)'
                      }}>
                        {resumeText}
                      </div>
                    )}
                  </div>

                  {/* AI Profile Summary Section */}
                  <div className="card-senior" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1rem' }}>Profile Summary</h3>
                      <button 
                        className="btn-senior btn-primary"
                        onClick={generateProfileSummary}
                        disabled={loadingSummary || !resumeText}
                      >
                        {loadingSummary ? <Spinner size="sm" /> : 'Generate Summary'}
                      </button>
                    </div>
                    
                    {aiSummary && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                          <strong style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>Professional Summary</strong>
                          <p style={{ marginTop: '0.5rem', color: 'var(--text-main)', fontSize: '0.9rem', lineHeight: '1.5' }}>{aiSummary.professionalSummary}</p>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div>
                            <strong style={{ fontSize: '0.875rem' }}>Key Strengths</strong>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                              {aiSummary.keyStrengths?.map((s, i) => (
                                <span key={i} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{s}</span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <strong style={{ fontSize: '0.875rem' }}>Experience Level</strong>
                            <div style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--primary)' }}>{aiSummary.experienceLevel}</div>
                          </div>
                        </div>

                        <div>
                          <strong style={{ fontSize: '0.875rem' }}>Career Highlights</strong>
                          <ul style={{ marginTop: '0.5rem', paddingLeft: '1.2rem', color: 'var(--text-main)', fontSize: '0.875rem' }}>
                            {aiSummary.careerHighlights?.map((h, i) => (
                              <li key={i} style={{ marginBottom: '0.25rem' }}>{h}</li>
                            ))}
                          </ul>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div>
                            <strong style={{ fontSize: '0.875rem' }}>Technical Skills</strong>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                              {aiSummary.skillCategories?.technical?.map((s, i) => (
                                <span key={i} className="badge" style={{ background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.7rem' }}>{s}</span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <strong style={{ fontSize: '0.875rem' }}>Soft Skills</strong>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                              {aiSummary.skillCategories?.soft?.map((s, i) => (
                                <span key={i} className="badge" style={{ background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.7rem' }}>{s}</span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div>
                          <strong style={{ fontSize: '0.875rem', color: 'var(--warning)' }}>Growth Areas</strong>
                          <p style={{ marginTop: '0.4rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{aiSummary.growthAreas}</p>
                        </div>

                        <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '8px', border: '1px dashed var(--primary)' }}>
                          <strong style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <MessageSquare size={14} /> Interview Recommendations
                          </strong>
                          <p style={{ marginTop: '0.5rem', color: 'var(--text-main)', fontSize: '0.875rem' }}>{aiSummary.interviewRecommendations}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="card-senior" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Extracted Skills (Library Match)</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {candidate.skills && candidate.skills.length > 0 ? (
                        candidate.skills.map(s => (
                          <span key={s} className="badge badge-primary">{s}</span>
                        ))
                      ) : (
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No skills listed</span>
                      )}
                    </div>
                  </div>
                  <div className="card-senior">
                    <div style={{ fontWeight: 700, marginBottom: '1rem' }}>Experience Timeline</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      {candidate.experience && candidate.experience.length > 0 ? (
                        candidate.experience.map((exp, i) => (
                          <div key={i} style={{ position: 'relative', paddingLeft: '1.5rem' }}>
                            <div style={{ position: 'absolute', left: 0, top: '5px', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                            {i < candidate.experience.length - 1 && <div style={{ position: 'absolute', left: '4px', top: '15px', width: '2px', height: 'calc(100% + 0.5rem)', background: 'var(--border-subtle)' }}></div>}
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{exp.role} @ {exp.company}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{exp.period}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>{exp.desc}</div>
                          </div>
                        ))
                      ) : (
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No experience history available</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'compliance' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="card-senior" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Shield size={18} style={{ color: 'var(--primary)' }} /> US Work Authorization
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status:</span>
                      <span style={{ marginLeft: '0.5rem', fontWeight: 600 }}>
                        {candidate.workAuthorization || 'Not specified'}
                      </span>
                    </div>
                    {candidate.visaStatus && (
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Visa Type:</span>
                        <span style={{ marginLeft: '0.5rem', fontWeight: 600 }}>{candidate.visaStatus}</span>
                      </div>
                    )}
                  </div>

                  <div className="card-senior">
                    <div style={{ fontWeight: 700, marginBottom: '0.75rem' }}>EEO Self-Identification</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ethnicity</div>
                        <div style={{ fontWeight: 500 }}>{candidate.eeoc?.ethnicity || 'Not provided'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Gender</div>
                        <div style={{ fontWeight: 500 }}>{candidate.eeoc?.gender || 'Not provided'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Disability</div>
                        <div style={{ fontWeight: 500 }}>{candidate.eeoc?.disability || 'Not provided'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Veteran</div>
                        <div style={{ fontWeight: 500 }}>{candidate.eeoc?.veteran || 'Not provided'}</div>
                      </div>
                    </div>
                  </div>

                  {candidate.salaryExpectation && (
                    <div className="card-senior">
                      <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Compensation Expectations</div>
                      <div style={{ fontSize: '1.1rem', color: 'var(--success)' }}>
                        ${candidate.salaryExpectation.min?.toLocaleString()} - ${candidate.salaryExpectation.max?.toLocaleString()} USD
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'video' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  <section>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>Schedule Video Interview</h3>
                    <div className="card-senior" style={{ borderLeft: '4px solid var(--primary)' }}>
                      <form onSubmit={handleSchedule} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                          <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Interview Round</label>
                          <select 
                            className="form-input"
                            value={interviewForm.round}
                            onChange={(e) => setInterviewForm({...interviewForm, round: e.target.value})}
                          >
                            <option>Technical Interview</option>
                            <option>System Design</option>
                            <option>Behavioral</option>
                            <option>Cultural Fit</option>
                            <option>Final Round</option>
                          </select>
                        </div>
                        <div>
                          <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Interviewer</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            placeholder="e.g. Sarah Chen"
                            value={interviewForm.interviewer}
                            onChange={(e) => setInterviewForm({...interviewForm, interviewer: e.target.value})}
                            required
                          />
                        </div>
                        <div>
                          <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Date & Time</label>
                          <input 
                            type="datetime-local" 
                            className="form-input"
                            value={interviewForm.date}
                            onChange={(e) => setInterviewForm({...interviewForm, date: e.target.value})}
                            required
                          />
                        </div>
                        <div>
                          <label className="form-label uppercase" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Platform</label>
                          <div style={{ display: 'flex', gap: '1rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                              <input type="radio" checked={interviewForm.meetingType === 'whereby'} onChange={() => setInterviewForm({...interviewForm, meetingType: 'whereby'})} /> Whereby
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                              <input type="radio" checked={interviewForm.meetingType === 'zoom'} onChange={() => setInterviewForm({...interviewForm, meetingType: 'zoom'})} /> Zoom
                            </label>
                          </div>
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                          <button className="btn-senior btn-primary" style={{ width: '100%', gap: '0.5rem' }} disabled={scheduling}>
                            {scheduling ? <Spinner size="sm" /> : <><Video size={16} /> Schedule & Generate Link</>}
                          </button>
                        </div>
                      </form>
                    </div>
                  </section>

                  {candidate.interviews && candidate.interviews.length > 0 && (
                    <section>
                      <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>Scheduled Interviews</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {candidate.interviews.map((int, i) => (
                          <div key={i} className="card-senior" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {int.round} <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{int.meetingType}</span>
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', gap: '1rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={12} /> {new Date(int.date).toLocaleDateString()}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={12} /> {new Date(int.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><User size={12} /> {int.interviewer}</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                              {int.meetingLink && (
                                <a 
                                  href={int.meetingLink} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="btn-senior"
                                  style={{ background: 'var(--success-bg)', color: 'var(--success)', border: 'none', padding: '0.5rem 1rem' }}
                                >
                                  <ExternalLink size={14} /> Join Meeting
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
              {activeTab === 'interview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1rem' }}>Interview Copilot</h3>
                    <button className="btn-senior" onClick={generateQuestions} style={{ gap: '0.5rem', background: 'var(--primary-light)', color: 'var(--primary)', border: 'none' }}>
                      <Wand2 size={16} /> Generate Targeted Questions
                    </button>
                  </div>
                  
                  {questions.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {questions.map((q, i) => (
                        <div key={q.id} className="card-senior" style={{ background: 'var(--bg-main)', cursor: 'pointer' }} onClick={() => setInterviewMsg(q.text)}>
                          <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.25rem' }}>QUESTION {i+1}</div>
                          <div style={{ fontSize: '0.875rem' }}>{q.text}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="card-senior" style={{ marginTop: 'auto' }}>
                    <h4 style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>Live Response Analysis</h4>
                    <form onSubmit={analyzeResponse}>
                      <textarea 
                        value={interviewMsg}
                        onChange={(e) => setInterviewMsg(e.target.value)}
                        className="form-input" 
                        rows="4" 
                        placeholder="Paste or type candidate's answer here for evaluation..."
                      ></textarea>
                      <button className="btn-senior btn-primary" style={{ marginTop: '1rem', width: '100%' }} disabled={analyzing}>
                        {analyzing ? 'Thinking...' : 'Analyze Response'}
                      </button>
                    </form>

                    {aiFeedback && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(79, 70, 229, 0.05)', borderRadius: '12px', borderLeft: '4px solid var(--primary)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>Evaluation Result</span>
                          <span style={{ fontWeight: 800, color: 'var(--primary)' }}>Score: {aiFeedback.score}/100</span>
                        </div>
                        <p style={{ fontSize: '0.8125rem', marginBottom: '1rem' }}>{aiFeedback.feedback}</p>
                         <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                           <strong>Suggested Follow-up:</strong> {aiFeedback.followUp}
                         </div>
                       </motion.div>
                     )}
                   </div>
                 </div>
              )}
             </div>
           </div>
         </div>
       </motion.div>
    </div>
  );
};

export default CandidateProfileModal;