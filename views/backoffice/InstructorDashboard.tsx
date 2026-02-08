
import React from 'react';
import { db } from '../../services/mockDb';
import { IconUser, IconTrophy, IconLayout, IconSearch, IconCheck } from '../../components/Icons';

const InstructorDashboard: React.FC = () => {
  const stats = [
    { label: 'My Students', value: '450', icon: <IconUser className="text-emerald-500" /> },
    { label: 'Courses Published', value: '3', icon: <IconLayout className="text-indigo-500" /> },
    { label: 'Avg. Rating', value: '4.8', icon: <span className="text-amber-500">★</span> },
    { label: 'Total Earnings', value: '$2,840', icon: <span className="text-green-500">💰</span> },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Instructor Dashboard</h1>
          <p className="text-slate-500 text-sm">Welcome back, manage your courses and student growth.</p>
        </div>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition shadow-lg shadow-emerald-200">
          Create New Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="p-2 bg-slate-50 w-fit rounded-lg mb-4">{stat.icon}</div>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">Student Progress Tracking</h3>
            <IconSearch size={18} className="text-slate-400" />
          </div>
          <div className="space-y-4">
            {[
              { name: 'John Doe', course: 'React Advanced', progress: 85 },
              { name: 'Sarah Wilson', course: 'UI/UX Design', progress: 42 },
              { name: 'Mike Johnson', course: 'React Advanced', progress: 12 },
              { name: 'Emma Brown', course: 'UI/UX Design', progress: 100 },
            ].map((student, i) => (
              <div key={i} className="flex items-center space-x-4 p-3 hover:bg-slate-50 rounded-xl transition cursor-pointer group">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition">
                  {student.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">{student.name}</p>
                  <p className="text-xs text-slate-400">{student.course}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900">{student.progress}%</span>
                  <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                    <div className={`h-full ${student.progress === 100 ? 'bg-green-500' : 'bg-emerald-500'}`} style={{ width: `${student.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Grow your teaching!</h3>
              <p className="text-indigo-100 opacity-80 text-sm mb-6 max-w-[240px]">You have 5 student questions pending in "Advanced React Patterns". Answer them to increase your course rating.</p>
              <button className="px-6 py-2 bg-white text-indigo-600 rounded-xl font-bold text-xs hover:bg-indigo-50 transition">Review Questions</button>
            </div>
            <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white opacity-5 rounded-full" />
            <div className="absolute top-4 right-4 text-4xl opacity-20">💬</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-slate-900 mb-6">Recent Feedback</h3>
            <div className="space-y-4">
              {[
                { name: 'Alex', rating: 5, comment: 'Best course on UI/UX ever!' },
                { name: 'Maria', rating: 4, comment: 'Very practical lessons.' },
              ].map((fb, i) => (
                <div key={i} className="border-b border-slate-50 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-slate-900">{fb.name}</p>
                    <div className="flex text-amber-400 text-[10px]">{'★'.repeat(fb.rating)}</div>
                  </div>
                  <p className="text-xs text-slate-500 italic">"{fb.comment}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
