import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Toast = ({ toasts }) => (
  <div style={{ position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', gap: '0.5rem', zIndex: 2000 }}>
    <AnimatePresence>
      {toasts.map(t => (
        <motion.div
          key={t.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          style={{ 
            background: t.type === 'warning' ? 'var(--warning)' : 'var(--text-main)', 
            color: 'white', 
            padding: '0.75rem 1.5rem', 
            borderRadius: '100px', 
            fontSize: '0.875rem', 
            fontWeight: 600,
            boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
          }}
        >
          {t.message}
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

export default Toast;
