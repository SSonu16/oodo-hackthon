
import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/mockDb';
import { UserRole, User } from '../../types';
import { IconChevronLeft, IconUser } from '../../components/Icons';

const AdminLogin: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const navigate = useNavigate();

  const doLogin = () => {
    const user = db.login('admin@learnspace.com', UserRole.ADMIN);
    if (user) {
      onLogin(user);
      navigate('/backoffice');
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-950 min-h-screen relative overflow-hidden">
      {/* Decorative gradients for Admin "Control" vibe */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-900/10 rounded-full blur-[120px]" />

      <div className="w-full max-w-md p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl relative z-10">
        <Link to="/auth" className="inline-flex items-center text-slate-500 hover:text-slate-300 mb-8 transition-colors text-sm group">
          <IconChevronLeft size={16} className="mr-1 transform group-hover:-translate-x-1 transition-transform" />
          Back to portal selection
        </Link>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-700 shadow-inner">
            <IconUser size={32} className="text-purple-400" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">LearnSpace</h1>
          <p className="text-purple-400 uppercase tracking-widest text-[10px] font-bold">Admin Central Controller</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase ml-1">Administrative Email</label>
            <input 
              type="email" 
              placeholder="admin@learnspace.com" 
              className="w-full p-4 bg-slate-950/50 border border-slate-800 rounded-2xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" 
              defaultValue="admin@learnspace.com" 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase ml-1">Secure Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full p-4 bg-slate-950/50 border border-slate-800 rounded-2xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" 
              defaultValue="password" 
            />
          </div>
          <button 
            onClick={doLogin}
            className="w-full p-4 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/20 active:scale-[0.98] mt-4"
          >
            Authorize Access
          </button>
        </div>
        
        <div className="mt-8 pt-8 border-t border-slate-800/50 text-center">
          <p className="text-slate-600 text-xs italic">Internal use only. Unauthorized access is monitored.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
