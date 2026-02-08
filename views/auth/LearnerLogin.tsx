
import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/mockDb';
import { UserRole, User } from '../../types';
import { IconChevronLeft, IconTrophy } from '../../components/Icons';

const LearnerLogin: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const navigate = useNavigate();

  const doLogin = () => {
    const user = db.login('john@gmail.com', UserRole.LEARNER);
    if (user) {
      onLogin(user);
      navigate('/learner');
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-50 min-h-screen relative">
      {/* Friendly background shapes */}
      <div className="absolute top-0 right-0 p-24 opacity-20 pointer-events-none">
        <div className="w-64 h-64 bg-purple-400 rounded-full blur-[80px]" />
      </div>

      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-[2.5rem] shadow-xl relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-purple-600" />
        
        <Link to="/auth" className="inline-flex items-center text-slate-400 hover:text-purple-600 mb-8 transition-colors text-sm group">
          <IconChevronLeft size={16} className="mr-1 transform group-hover:-translate-x-1 transition-transform" />
          Back to selection
        </Link>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <IconTrophy size={32} className="text-purple-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">LearnSpace</h1>
          <p className="text-slate-500 font-medium">Ready to continue your journey?</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Your Email</label>
            <input 
              type="email" 
              placeholder="john@gmail.com" 
              className="w-full p-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 transition-all" 
              defaultValue="john@gmail.com" 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full p-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 transition-all" 
              defaultValue="password" 
            />
          </div>
          <button 
            onClick={doLogin}
            className="w-full p-4 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-600/20 active:scale-[0.98] mt-4"
          >
            Sign in & Start Learning
          </button>
        </div>
        
        <div className="mt-8 pt-8 border-t border-slate-100 text-center">
          <p className="text-slate-400 text-sm">New here? <button className="text-purple-600 font-bold hover:underline">Create an account</button></p>
        </div>
      </div>
    </div>
  );
};

export default LearnerLogin;
