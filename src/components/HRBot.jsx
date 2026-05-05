import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bot, Send, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../services/api';

const HRBot = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I'm your HireFlow HR Assistant. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const sendMessage = async (e) => {

    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
    setLoading(true);

    try {
      const data = await api.post('/ai/chat', { message: userMsg, role: user?.role });
      setMessages(prev => [...prev, { text: data.response, isBot: true }]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "I'm currently experiencing high demand. Please try again in a moment.", isBot: true }]);
    }




    setLoading(false);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            style={{ 
              width: '450px', 
              height: '600px', 
              background: 'var(--bg-surface)', 
              borderRadius: '24px', 
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', 
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              marginBottom: '1rem'
            }}
          >
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)', padding: '1.5rem', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                  <Bot size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.01em' }}>HR Executive Assistant</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
                    Online · Enterprise AI
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} style={{ background: 'rgba(0,0,0,0.1)', border: 'none', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}>
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'var(--bg-main)' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ 
                  alignSelf: m.isBot ? 'flex-start' : 'flex-end',
                  maxWidth: '90%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}>
                  <div style={{ 
                    background: m.isBot ? 'var(--bg-surface)' : 'var(--primary)',
                    color: m.isBot ? 'var(--text-main)' : 'white',
                    padding: '1rem 1.25rem',
                    borderRadius: m.isBot ? '4px 20px 20px 20px' : '20px 20px 4px 20px',
                    fontSize: '0.925rem',
                    lineHeight: 1.6,
                    boxShadow: 'var(--shadow-sm)',
                    border: m.isBot ? '1px solid var(--border-subtle)' : 'none'
                  }}>
                    {m.isBot ? (
                      <div className="markdown-content">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                      </div>
                    ) : (
                      m.text
                    )}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: m.isBot ? 'flex-start' : 'flex-end', padding: '0 4px' }}>
                    {m.isBot ? 'HR Assistant' : 'You'}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface)', padding: '1rem 1.25rem', borderRadius: '4px 20px 20px 20px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: '6px', height: '6px', background: 'var(--primary)', borderRadius: '50%' }} />
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} style={{ width: '6px', height: '6px', background: 'var(--primary)', borderRadius: '50%' }} />
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} style={{ width: '6px', height: '6px', background: 'var(--primary)', borderRadius: '50%' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} style={{ padding: '1.25rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '0.75rem' }}>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask an HR question..." 
                style={{ flex: 1, border: '1px solid var(--border-subtle)', background: 'var(--bg-main)', padding: '0.875rem 1.25rem', borderRadius: '14px', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border-subtle)'}
              />
              <button type="submit" style={{ background: 'var(--primary)', color: 'white', border: 'none', width: '48px', height: '48px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.2s, background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                <Send size={20} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          width: '64px', 
          height: '64px', 
          borderRadius: '20px', 
          background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)', 
          color: 'white', 
          border: 'none', 
          boxShadow: '0 10px 25px rgba(79, 70, 229, 0.4)', 
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001
        }}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </motion.button>

      <style dangerouslySetInnerHTML={{ __html: `
        .markdown-content h3 { font-size: 1rem; margin-top: 1rem; margin-bottom: 0.5rem; color: var(--primary); font-weight: 700; }
        .markdown-content p { margin-bottom: 0.75rem; }
        .markdown-content table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.85rem; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-subtle); }
        .markdown-content th { background: var(--bg-main); padding: 8px 12px; text-align: left; border-bottom: 2px solid var(--border-subtle); font-weight: 600; }
        .markdown-content td { padding: 8px 12px; border-bottom: 1px solid var(--border-subtle); }
        .markdown-content tr:last-child td { border-bottom: none; }
        .markdown-content ul, .markdown-content ol { padding-left: 1.25rem; margin-bottom: 1rem; }
        .markdown-content li { margin-bottom: 0.25rem; }
        .markdown-content hr { border: 0; border-top: 1px solid var(--border-subtle); margin: 1.25rem 0; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--border-subtle); borderRadius: 10px; }
      `}} />
    </div>
  );
};

export default HRBot;

