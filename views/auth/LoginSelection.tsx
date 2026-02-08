
import React from 'react';
import { Link } from 'react-router-dom';
import { IconUser, IconTrophy, IconLayout } from '../../components/Icons';

const LoginSelection: React.FC = () => {
  const roles = [
    {
      id: 'learner',
      title: 'Learner',
      description: 'Start your learning journey, earn points, and master new skills.',
      path: '/auth/learner',
      color: 'bg-purple-600',
      icon: <IconTrophy size={32} className="text-white" />,
      theme: 'light'
    },
    {
      id: 'instructor',
      title: 'Instructor',
      description: 'Create engaging courses, manage content, and track student success.',
      path: '/auth/instructor',
      color: 'bg-violet-600',
      icon: <IconLayout size={32} className="text-white" />,
      theme: 'light'
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'System-wide management, reporting, and platform configuration.',
      path: '/auth/admin',
      color: 'bg-slate-900',
      icon: <IconUser size={32} className="text-white" />,
      theme: 'dark'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Welcome to <span className="text-purple-600">LearnSpace</span></h1>
        <p className="text-slate-500 text-lg max-w-md mx-auto">Select your portal to continue your experience.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
        {roles.map((role) => (
          <Link
            key={role.id}
            to={role.path}
            className="group relative bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center overflow-hidden"
          >
            <div className={`w-16 h-16 rounded-2xl ${role.color} flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
              {role.icon}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">{role.title} Portal</h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1">{role.description}</p>
            <div className={`px-6 py-2 rounded-full text-sm font-bold border-2 transition-colors ${
              role.id === 'admin' ? 'border-slate-900 text-slate-900 group-hover:bg-slate-900 group-hover:text-white' : 
              role.id === 'instructor' ? 'border-violet-600 text-violet-600 group-hover:bg-violet-600 group-hover:text-white' : 
              'border-purple-600 text-purple-600 group-hover:bg-purple-600 group-hover:text-white'
            }`}>
              Enter Portal
            </div>
            {/* Subtle decorative background element */}
            <div className={`absolute -right-8 -bottom-8 w-32 h-32 rounded-full opacity-5 group-hover:opacity-10 transition-opacity ${role.color}`} />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LoginSelection;
