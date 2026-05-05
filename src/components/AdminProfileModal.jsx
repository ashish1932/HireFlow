import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Shield, Calendar, MapPin, Phone, Edit2, LogOut, Camera, Save, User, Briefcase, AlignLeft, Building2 } from 'lucide-react';
import Modal from './Modal';
import { api } from '../services/api';

const AdminProfileModal = ({ isOpen, onClose, user, onLogout, addToast }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    role: '',
    dept: '',
    phone: '',
    address: '',
    bio: '',
    avatar: ''
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchProfile();
    }
  }, [isOpen]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.get('/profile');
      setProfile(data);
      setFormData({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        role: data.role || (user.role === 'admin' ? 'System Administrator' : ''),
        dept: data.dept || '',
        phone: data.phone || '',
        address: data.address || '',
        bio: data.bio || '',
        avatar: data.avatar || ''
      });
      setAvatarPreview(data.avatar);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const hasFile = fileInputRef.current && fileInputRef.current.files && fileInputRef.current.files[0];
      let updatedProfile;

      if (hasFile) {
        // Use FormData for file upload
        const submitData = new FormData();
        Object.keys(formData).forEach(key => {
          if (formData[key] !== undefined && formData[key] !== null) {
            submitData.append(key, formData[key]);
          }
        });
        submitData.append('avatar', fileInputRef.current.files[0]);
        
        updatedProfile = await api.upload('/profile', submitData, 'PUT');
      } else {
        // Use regular PUT for non-file updates (sending JSON)
        updatedProfile = await api.put('/profile', formData);
      }

      setProfile(updatedProfile);
      setAvatarPreview(updatedProfile.avatar);
      setIsEditing(false);
      setLoading(false);
      if (addToast) addToast('Profile updated successfully');
    } catch (err) {
      console.error('Error updating profile:', err);
      setLoading(false);
      if (addToast) addToast(err.message || 'Failed to update profile', 'warning');
    }
  };

  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? "Edit Profile" : "Professional Profile"} maxWidth="600px">
      <div style={{ padding: '0.5rem' }}>
        {loading && !profile ? (
          <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="animate-spin" style={{ width: '40px', height: '40px', border: '3px solid var(--primary-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Profile Header & Avatar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', position: 'relative', marginBottom: '1rem' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ 
                    width: '140px', 
                    height: '140px', 
                    borderRadius: '50%', 
                    overflow: 'hidden',
                    background: 'var(--primary-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-lg)',
                    border: '4px solid white',
                    transition: 'all 0.3s ease'
                  }}>
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {(formData.firstName?.charAt(0) || user.email.charAt(0)).toUpperCase()}
                      </span>
                    )}
                  </div>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      style={{
                        position: 'absolute',
                        bottom: '5px',
                        right: '5px',
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px solid white',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-md)',
                        zIndex: 10
                      }}
                    >
                      <Camera size={20} />
                    </button>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                  />
                </div>

                {!isEditing && (
                  <div style={{ textAlign: 'center' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                      {profile?.firstName ? `${profile.firstName} ${profile.lastName}` : user.email.split('@')[0]}
                    </h2>
                    <div className="badge badge-primary" style={{ marginTop: '0.5rem', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700, padding: '0.4rem 1rem', borderRadius: '12px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Briefcase size={14} /> {profile?.role || 'Team Member'}
                    </div>
                  </div>
                )}
              </div>

              {/* Bio Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary)' }}>
                  <AlignLeft size={18} />
                  <span style={{ fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>About Me</span>
                </div>
                {isEditing ? (
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    placeholder="Tell us about yourself..."
                    className="hireflow-input"
                    style={{ minHeight: '120px', resize: 'vertical', borderRadius: '12px', padding: '1rem' }}
                  />
                ) : (
                  <div className="card-senior" style={{ background: 'var(--bg-main)', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--text-main)', borderRadius: '16px', border: '1px solid var(--border-subtle)', borderStyle: profile?.bio ? 'solid' : 'dashed' }}>
                    {profile?.bio || "No biodata provided yet. Click edit to add your professional story."}
                  </div>
                )}
              </div>

              {/* Info Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', background: 'white', padding: '0.5rem' }}>
                {[
                  { label: 'First Name', name: 'firstName', icon: User, value: profile?.firstName },
                  { label: 'Last Name', name: 'lastName', icon: User, value: profile?.lastName },
                  { label: 'Current Position', name: 'role', icon: Briefcase, value: profile?.role },
                  { label: 'Department', name: 'dept', icon: Building2, value: profile?.dept },
                  { label: 'Phone Number', name: 'phone', icon: Phone, value: profile?.phone },
                  { label: 'Email Address', name: 'email', icon: Mail, value: user.email, readOnly: true },
                ].map((field, idx) => (
                  <div key={idx} className="form-group-senior" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <field.icon size={14} style={{ color: 'var(--primary)' }} /> {field.label}
                    </label>
                    {isEditing && !field.readOnly ? (
                      <input 
                        type="text" 
                        name={field.name} 
                        value={formData[field.name]} 
                        onChange={handleInputChange} 
                        className="hireflow-input" 
                        style={{ borderRadius: '10px' }}
                      />
                    ) : (
                      <div style={{ fontWeight: 600, fontSize: '1rem', paddingLeft: '0.25rem', color: field.value ? 'var(--text-main)' : 'var(--text-muted)' }}>
                        {field.value || '—'}
                      </div>
                    )}
                  </div>
                ))}

                <div className="form-group-senior" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <MapPin size={14} style={{ color: 'var(--primary)' }} /> Address
                  </label>
                  {isEditing ? (
                    <input 
                      type="text" 
                      name="address" 
                      value={formData.address} 
                      onChange={handleInputChange} 
                      className="hireflow-input" 
                      style={{ borderRadius: '10px' }}
                    />
                  ) : (
                    <div style={{ fontWeight: 600, fontSize: '1rem', paddingLeft: '0.25rem', color: profile?.address ? 'var(--text-main)' : 'var(--text-muted)' }}>
                      {profile?.address || '—'}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                {isEditing ? (
                  <>
                    <button 
                      type="submit" 
                      className="btn-senior btn-primary" 
                      style={{ flex: 2, gap: '0.5rem' }}
                      disabled={loading}
                    >
                      {loading ? (
                        <div className="animate-spin" style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
                      ) : (
                        <><Save size={18} /> Save Changes</>
                      )}
                    </button>
                    <button 
                      type="button" 
                      className="btn-senior" 
                      style={{ flex: 1 }}
                      onClick={() => { setIsEditing(false); setAvatarPreview(profile?.avatar); }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      type="button" 
                      className="btn-senior btn-primary" 
                      style={{ flex: 1, gap: '0.5rem' }}
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit2 size={18} /> Edit Profile
                    </button>
                    <button 
                      type="button" 
                      className="btn-senior" 
                      style={{ flex: 1, gap: '0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                      onClick={() => { onClose(); onLogout(); }}
                    >
                      <LogOut size={18} /> Sign Out
                    </button>
                  </>
                )}
              </div>

            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default AdminProfileModal;
