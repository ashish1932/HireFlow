import React from 'react';
import { LogIn } from 'lucide-react';

import { useSearchParams } from 'react-router-dom';

const LoginView = ({ onLogin }) => {
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') || 'admin';

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white mx-auto mb-4">
            <LogIn size={24} />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 capitalize">{role} Portal</h1>
          <p className="text-sm text-slate-600 mt-2">Workforce Management System</p>
        </div>

        <form onSubmit={onLogin} className="flex flex-col gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">Email Address</label>
            <input 
              type="email" 
              name="email" 
              className="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600" 
              placeholder="admin@company.com" 
              defaultValue={role === 'admin' ? 'admin@hireflow.com' : 'employee@hireflow.com'}
              required 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">Password</label>
            <input 
              type="password" 
              name="password" 
              className="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600" 
              placeholder="••••••••" 
              required 
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-3 mt-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-all"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500 mb-3">Demo Credentials</p>
          <div className="flex flex-col gap-2 items-center">
            <div className="text-xs font-medium bg-slate-100 text-slate-700 px-3 py-1 rounded">admin@hireflow.com / admin123</div>
            <div className="text-xs font-medium bg-slate-100 text-slate-700 px-3 py-1 rounded">employee@hireflow.com / employee123</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
