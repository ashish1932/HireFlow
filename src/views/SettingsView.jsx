import { User, Shield, Bell, Link, Globe, Lock, Settings } from 'lucide-react';

const SettingsView = () => (
  <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {[
        { label: 'General', icon: Settings },
        { label: 'Account', icon: User },
        { label: 'Security', icon: Shield },
        { label: 'Notifications', icon: Bell },
        { label: 'Integrations', icon: Link },
        { label: 'Language', icon: Globe },
      ].map((item, i) => (
        <button 
          key={i} 
          className="btn-senior" 
          style={{ 
            justifyContent: 'flex-start', 
            background: i === 0 ? 'var(--primary-light)' : 'transparent', 
            color: i === 0 ? 'var(--primary)' : 'var(--text-main)',
            border: 'none',
            padding: '0.75rem 1rem'
          }}
        >
          <item.icon size={18} /> {item.label}
        </button>
      ))}
    </div>
    <div className="card-senior">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>General Settings</h2>
        <button className="btn-senior btn-primary">Save Changes</button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <section>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Workspace Identity</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Organization Name</label>
              <input className="form-input" defaultValue="HireFlow Corp" />
            </div>
            <div className="form-group">
              <label className="form-label">Workspace URL</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0 0.75rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>hireflow.io/</span>
                <input className="form-input" style={{ border: 'none', background: 'transparent' }} defaultValue="nexus-tech" />
              </div>
            </div>
          </div>
        </section>

        <section>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>AI Configuration</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { label: 'Enable Predictive Analytics', desc: 'Allow AI to forecast employee productivity and flight risk.', checked: true },
              { label: 'AI Interview Assistant', desc: 'Generate real-time questions and analyze candidate sentiment.', checked: true },
              { label: 'Automated Job Enhancement', desc: 'Optimize job postings for inclusivity and SEO automatically.', checked: false },
            ].map((setting, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-main)', borderRadius: '12px' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{setting.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{setting.desc}</div>
                </div>
                <div style={{ width: '40px', height: '20px', background: setting.checked ? 'var(--primary)' : 'var(--border-subtle)', borderRadius: '10px', position: 'relative', cursor: 'pointer' }}>
                  <div style={{ width: '16px', height: '16px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', left: setting.checked ? '22px' : '2px', transition: 'all 0.2s' }}></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  </div>
);


export default SettingsView;
