import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Users, Shield, Briefcase, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const cards = [
    {
      id: 'candidate',
      title: 'Job Seekers',
      desc: 'Discover opportunities and join innovative teams across the globe.',
      icon: Briefcase,
      action: () => navigate('/careers'),
      label: 'Browse Jobs'
    },
    {
      id: 'employee',
      title: 'Employee Portal',
      desc: 'Access your dashboard, manage time-off, and track your development.',
      icon: Users,
      action: () => navigate('/login?role=employee'),
      label: 'Sign In'
    },
    {
      id: 'admin',
      title: 'Admin Console',
      desc: 'Complete HR management platform for recruitment and analytics.',
      icon: Shield,
      action: () => navigate('/login?role=admin'),
      label: 'Admin Access'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 size={24} className="text-black" />
          <span className="text-xl font-bold text-black tracking-tight">HireFlow</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-500">
          <a href="#" className="hover:text-black transition-colors">Platform</a>
          <a href="#" className="hover:text-black transition-colors">Solutions</a>
          <a href="#" className="hover:text-black transition-colors">Resources</a>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/login?role=admin')} className="text-sm font-medium text-slate-600 hover:text-black transition-colors">
            Sign In
          </button>
          <button onClick={() => navigate('/careers')} className="bg-black text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors">
            View Jobs
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <div className="text-center mb-24 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-sm font-medium text-slate-800 mb-8 border border-slate-200"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            HireFlow is now live
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-bold text-black mb-8 tracking-tighter leading-tight"
          >
            The new standard for <br className="hidden md:block"/> workforce execution.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed"
          >
            Streamline your entire company operations. From global recruitment to robust employee management, all in one hyper-fast platform.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cards.map((card, i) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + (i * 0.1) }}
              whileHover={{ y: -4 }}
              className="bg-white border border-slate-200 rounded-2xl p-8 transition-all cursor-pointer hover:border-slate-400 group"
              onClick={card.action}
            >
              <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-black mb-8 group-hover:bg-black group-hover:text-white transition-colors">
                <card.icon size={20} strokeWidth={2} />
              </div>
              <h3 className="text-xl font-bold text-black mb-3 tracking-tight">{card.title}</h3>
              <p className="text-slate-500 mb-8 leading-relaxed">{card.desc}</p>
              <div className="flex items-center gap-2 text-sm font-bold text-black group-hover:gap-3 transition-all">
                <span>{card.label}</span>
                <ArrowRight size={16} />
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-32 pt-16 border-t border-slate-100"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 text-center mb-8">Powering modern teams</p>
          <div className="flex flex-wrap justify-center items-center gap-16 opacity-40 grayscale">
            {['Vercel', 'Stripe', 'Linear', 'Raycast', 'Notion'].map(brand => (
              <span key={brand} className="text-xl font-bold text-slate-900 tracking-tight">{brand}</span>
            ))}
          </div>
        </motion.div>
      </main>

      <footer className="bg-white border-t border-slate-100 py-12 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-black" />
            <span className="text-sm font-bold text-black tracking-tight">HireFlow</span>
          </div>
          <div className="flex gap-6 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-black transition-colors">Twitter</a>
            <a href="#" className="hover:text-black transition-colors">GitHub</a>
            <a href="#" className="hover:text-black transition-colors">Dribbble</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;;
