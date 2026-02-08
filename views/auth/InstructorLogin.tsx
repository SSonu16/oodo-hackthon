
import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/mockDb';
import { UserRole, User } from '../../types';
import { IconChevronLeft, IconLayout } from '../../components/Icons';

const InstructorLogin: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const navigate = useNavigate();

  const doLogin = () => {
    const user = db.login('jane@learnspace.com', UserRole.INSTRUCTOR);
    if (user) {
      onLogin(user);
      navigate('/backoffice');
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-50 min-h-screen relative">
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border-[60px] border-violet-600 rounded-full" />
      </div>

      <div className="w-full max-w-md p-10 bg-white border border-slate-200 rounded-[2rem] shadow-2xl relative z-10">
        <Link to="/auth" className="inline-flex items-center text-slate-400 hover:text-violet-600 mb-8 transition-colors text-sm group">
          <IconChevronLeft size={16} className="mr-1 transform group-hover:-translate-x-1 transition-transform" />
          Back to selections
        </Link>

        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <IconLayout size={32} className="text-violet-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">LearnSpace</h1>
          <p className="text-slate-500 font-medium">Instructor Backoffice Access</p>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Professional Email</label>
            <input 
              type="email" 
              placeholder="jane@learnspace.com" 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:bg-white focus:border-violet-600 transition-all" 
              defaultValue="jane@learnspace.com" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Account Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:bg-white focus:border-violet-600 transition-all" 
              defaultValue="password" 
            />
          </div>
          <button 
            onClick={doLogin}
            className="w-full p-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98] mt-6 flex items-center justify-center space-x-2"
          >
            <span>Manage Dashboard</span>
          </button>
        </div>
        
        <div className="mt-10 text-center">
          <button className="text-xs text-slate-400 hover:text-violet-600 transition-colors font-medium">Need help with your account? Contact support</button>
        </div>
      </div>
    </div>
  );
};

export default InstructorLogin;
