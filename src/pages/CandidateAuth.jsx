import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CandidateAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
      if (isLogin) {
        const result = await login({ email: data.email, password: data.password });
        if (result.success) {
          toast.success('Welcome back!');
          navigate('/careers');
        } else {
          toast.error(result.error || 'Invalid credentials');
        }
      } else {
        if (data.password !== data.confirmPassword) {
          toast.error('Passwords do not match');
          setLoading(false);
          return;
        }

        const response = await fetch('/api/auth/candidate/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            password: data.password
          })
        });

        const resData = await response.json();
        if (response.ok) {
          toast.success('Account created successfully!');
          // Auto-login logic could go here, for now we just use the context login
          const result = await login({ email: data.email, password: data.password });
          if (result.success) navigate('/careers');
        } else {
          toast.error(resData.error || 'Registration failed');
        }
      }
    } catch (err) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-['Inter']">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center cursor-pointer" onClick={() => navigate('/careers')}>
          <Building2 size={32} className="text-black" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tighter text-slate-900">
          {isLogin ? 'Sign in to HireFlow' : 'Create an account'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500 font-medium">
          {isLogin ? 'Or ' : 'Already have an account? '}
          <button onClick={() => setIsLogin(!isLogin)} className="font-semibold text-indigo-600 hover:text-indigo-500">
            {isLogin ? 'create a new account' : 'sign in instead'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 sm:rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Full Name</label>
                <div className="mt-1">
                  <input name="name" type="text" required className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-slate-900 text-sm outline-none transition-colors duration-150 focus:border-black focus:ring-1 focus:ring-black" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Email address</label>
              <div className="mt-1">
                <input name="email" type="email" required className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-slate-900 text-sm outline-none transition-colors duration-150 focus:border-black focus:ring-1 focus:ring-black" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Password</label>
              <div className="mt-1">
                <input name="password" type="password" required className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-slate-900 text-sm outline-none transition-colors duration-150 focus:border-black focus:ring-1 focus:ring-black" />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Confirm Password</label>
                <div className="mt-1">
                  <input name="confirmPassword" type="password" required className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-slate-900 text-sm outline-none transition-colors duration-150 focus:border-black focus:ring-1 focus:ring-black" />
                </div>
              </div>
            )}

            <div>
              <button type="submit" disabled={loading} className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-black hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-colors disabled:opacity-50">
                {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CandidateAuth;
