import React from 'react';

const NavItem = ({ id, icon: Icon, label, active, onClick }) => (
  <button
    onClick={() => onClick(id)}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.625rem 0.875rem',
      borderRadius: 'var(--radius-md)',
      border: 'none',
      background: active ? 'var(--primary-light)' : 'transparent',
      color: active ? 'var(--primary)' : 'var(--text-muted)',
      cursor: 'pointer',
      transition: 'all 0.2s var(--transition-smooth)',
      width: '100%',
      textAlign: 'left',
      fontSize: '0.875rem',
      fontWeight: active ? 600 : 500
    }}
  >
    <Icon size={18} />
    <span style={{ flex: 1 }}>{label}</span>
    {active && <div style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%' }} />}
  </button>
);

export default NavItem;
