
import React from 'react';
import { db } from '../../services/mockDb';
import { IconUser, IconTrophy, IconLayout, IconClock } from '../../components/Icons';

const AdminDashboard: React.FC = () => {
  const stats = [
    { label: 'Total Revenue', value: '$12,450', change: '+12.5%', icon: '💰', color: 'from-emerald-500 to-green-600' },
    { label: 'Total Learners', value: '1,240', change: '+8.2%', icon: '👥', color: 'from-purple-600 to-pink-600' },
    { label: 'Active Instructors', value: '45', change: '+2', icon: '👨‍🏫', color: 'from-blue-600 to-indigo-600' },
    { label: 'Avg. Completion', value: '68%', change: '+4%', icon: '🏆', color: 'from-amber-500 to-orange-600' },
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Admin Hub</h1>
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Platform Performance Control</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-purple-900/5 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${stat.color}`} />
            <div className="flex items-center justify-between mb-6">
              <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-purple-200 transform group-hover:rotate-6 transition duration-300`}>{stat.icon}</div>
              <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${stat.change.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <p className="text-3xl font-black text-slate-900 mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-[3rem] shadow-xl shadow-purple-900/5 overflow-hidden flex flex-col">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 italic tracking-tight">Engagement Metrics</h3>
            <div className="flex bg-slate-50 p-1 rounded-xl">
               <button className="px-4 py-1.5 bg-white shadow-sm rounded-lg text-xs font-black text-purple-600 uppercase tracking-widest">Growth</button>
               <button className="px-4 py-1.5 text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-600">Daily</button>
            </div>
          </div>
          <div className="p-12 flex-1 flex items-end justify-between space-x-6">
            {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
              <div key={i} className="flex-1 bg-purple-50 rounded-2xl relative group h-48 overflow-hidden">
                <div 
                  className="absolute bottom-0 left-0 right-0 gradient-brand rounded-2xl transition-all duration-1000 group-hover:scale-110 origin-bottom shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
          <div className="px-12 py-6 bg-slate-50 border-t border-slate-100 flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-[3rem] shadow-xl shadow-purple-900/5 p-10">
          <h3 className="text-xl font-black text-slate-900 mb-10 italic tracking-tight">Activity Stream</h3>
          <div className="space-y-10 relative">
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-50" />
            {[
              { text: 'New course "Python Mastery" published', time: '2 mins ago', icon: '🚀', color: 'bg-pink-100 text-pink-600' },
              { text: 'Instructor "Jane" added 5 new lessons', time: '15 mins ago', icon: '📝', color: 'bg-purple-100 text-purple-600' },
              { text: 'System backup completed successfully', time: '1 hour ago', icon: '🛡️', color: 'bg-emerald-100 text-emerald-600' },
              { text: 'New instructor registration: Mark D.', time: '3 hours ago', icon: '👤', color: 'bg-blue-100 text-blue-600' },
            ].map((act, i) => (
              <div key={i} className="flex items-start space-x-6 relative">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 text-sm shadow-sm relative z-10 ${act.color}`}>
                  {act.icon}
                </div>
                <div className="pt-1">
                  <p className="text-sm font-bold text-slate-800 leading-tight">{act.text}</p>
                  <div className="flex items-center space-x-2 mt-2 text-slate-400">
                    <IconClock size={12} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{act.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;