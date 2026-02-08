
import React, { useState, useMemo, useEffect } from 'react';
import { db } from '../../services/db';
import { ProgressStatus, User, Course, Enrollment } from '../../types';
import { IconSearch, IconLayout, IconX, IconClock, IconCheck } from '../../components/Icons';

const Reporting: React.FC = () => {
  const [filter, setFilter] = useState<ProgressStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [visibleColumns, setVisibleColumns] = useState<string[]>(['course', 'participant', 'enrolled', 'progress', 'status']);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const [e, c, u] = await Promise.all([
        db.getEnrollments(),
        db.getCourses(),
        db.getUsers()
      ]);
      setEnrollments(e);
      setCourses(c);
      setUsers(u);
    };
    loadData();
  }, []);

  const reportData = useMemo(() => {
    return enrollments.map((en, idx) => {
      const course = courses.find(c => c.id === en.courseId);
      const user = users.find(u => u.id === en.userId);
      return {
        srNo: idx + 1,
        courseName: course?.title || 'Unknown Course',
        participantName: user?.name || 'Unknown Learner',
        enrolledDate: en.enrolledDate,
        startDate: en.startDate || '-',
        timeSpent: `${en.timeSpent}m`,
        completion: `${en.completionPercentage}%`,
        completedDate: en.completedDate || '-',
        status: en.status
      };
    });
  }, [enrollments, courses, users]);

  const filteredData = useMemo(() => {
    return reportData.filter(d => {
      const matchesFilter = filter === 'All' || d.status === filter;
      const matchesSearch = d.courseName.toLowerCase().includes(search.toLowerCase()) || 
                           d.participantName.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [reportData, filter, search]);

  const stats = useMemo(() => ({
    total: reportData.length,
    yetToStart: reportData.filter(d => d.status === ProgressStatus.YET_TO_START).length,
    inProgress: reportData.filter(d => d.status === ProgressStatus.IN_PROGRESS).length,
    completed: reportData.filter(d => d.status === ProgressStatus.COMPLETED).length,
  }), [reportData]);

  const columns = [
    { key: 'course', label: 'Course Name' },
    { key: 'participant', label: 'Participant Name' },
    { key: 'enrolled', label: 'Enrolled Date' },
    { key: 'start', label: 'Start Date' },
    { key: 'time', label: 'Time Spent' },
    { key: 'progress', label: 'Completion %' },
    { key: 'completed', label: 'Completed Date' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20 relative">
      <div className="flex flex-col">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Reporting Dashboard</h1>
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Real-time learner progress analytics</p>
      </div>

      {/* Overview Cards (A8.1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Participants', val: stats.total, color: 'from-brand-purple to-brand-pink', status: 'All' },
          { label: 'Yet to Start', val: stats.yetToStart, color: 'from-slate-400 to-slate-500', status: ProgressStatus.YET_TO_START },
          { label: 'In Progress', val: stats.inProgress, color: 'from-blue-500 to-indigo-600', status: ProgressStatus.IN_PROGRESS },
          { label: 'Completed', val: stats.completed, color: 'from-emerald-500 to-green-600', status: ProgressStatus.COMPLETED },
        ].map(card => (
          <button 
            key={card.label} 
            onClick={() => setFilter(card.status as any)}
            className={`p-8 border rounded-[2.5rem] text-left transition transform hover:scale-[1.02] shadow-xl shadow-purple-900/5 relative overflow-hidden group ${filter === card.status ? 'ring-4 ring-brand-purple/20 bg-white border-brand-purple' : 'bg-white border-slate-100'}`}
          >
            <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${card.color}`} />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{card.label}</p>
            <div className="flex items-end justify-between">
              <p className={`text-4xl font-black ${filter === card.status ? 'text-brand-purple' : 'text-slate-900'}`}>{card.val}</p>
              {filter === card.status && <div className="p-2 bg-brand-purple/10 rounded-xl text-brand-purple"><IconCheck size={16} /></div>}
            </div>
          </button>
        ))}
      </div>

      {/* Search & Customize Column Button */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="relative flex-1 max-w-xl w-full">
          <IconSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Search learner or course..."
            className="w-full pl-16 pr-6 py-5 bg-white border-none rounded-3xl focus:ring-4 focus:ring-brand-purple/10 shadow-lg shadow-purple-900/5 transition-all text-sm font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setIsSidePanelOpen(true)}
          className="px-8 py-5 text-xs font-black uppercase tracking-widest text-slate-600 bg-white border border-slate-100 rounded-[1.5rem] hover:bg-slate-50 transition shadow-xl shadow-purple-900/5 flex items-center space-x-3 group"
        >
          <IconLayout size={18} className="group-hover:rotate-12 transition-transform" />
          <span>Customize Columns</span>
        </button>
      </div>

      {/* Users Table (A8.2) */}
      <div className="bg-white border border-slate-100 rounded-[3rem] shadow-2xl shadow-purple-900/5 overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sr. no</th>
                {columns.map(col => visibleColumns.includes(col.key) && (
                  <th key={col.key} className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 1} className="px-10 py-24 text-center text-slate-400 font-bold italic">
                    No matching records found in the reporting hub.
                  </td>
                </tr>
              ) : filteredData.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/30 transition group">
                  <td className="px-10 py-6 text-slate-400 font-black text-xs">{row.srNo}</td>
                  {visibleColumns.includes('course') && <td className="px-10 py-6 font-bold text-slate-900 group-hover:text-brand-purple transition">{row.courseName}</td>}
                  {visibleColumns.includes('participant') && <td className="px-10 py-6 font-medium text-slate-700">{row.participantName}</td>}
                  {visibleColumns.includes('enrolled') && <td className="px-10 py-6 text-slate-500 font-bold text-xs uppercase tracking-tighter">{row.enrolledDate}</td>}
                  {visibleColumns.includes('start') && <td className="px-10 py-6 text-slate-500 font-medium text-xs">{row.startDate}</td>}
                  {visibleColumns.includes('time') && <td className="px-10 py-6 text-slate-500 font-medium text-xs flex items-center space-x-2"><IconClock size={14} className="opacity-40" /> <span>{row.timeSpent}</span></td>}
                  {visibleColumns.includes('progress') && (
                    <td className="px-10 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-gradient rounded-full" style={{ width: row.completion }} />
                        </div>
                        <span className="text-xs font-black text-brand-purple">{row.completion}</span>
                      </div>
                    </td>
                  )}
                  {visibleColumns.includes('completed') && <td className="px-10 py-6 text-slate-500 font-medium text-xs">{row.completedDate}</td>}
                  {visibleColumns.includes('status') && (
                    <td className="px-10 py-6">
                      <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        row.status === ProgressStatus.COMPLETED ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm' :
                        row.status === ProgressStatus.IN_PROGRESS ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm' :
                        'bg-slate-100 text-slate-600 border border-slate-200 shadow-sm'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customizable Columns Side Panel (A8.3) */}
      <div 
        className={`fixed inset-0 z-[100] transition-opacity duration-300 ${isSidePanelOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setIsSidePanelOpen(false)} />
        <div 
          className={`absolute top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl transition-transform duration-500 transform flex flex-col ${isSidePanelOpen ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h2 className="text-2xl font-black italic text-slate-900 tracking-tight">Table Architect</h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Configure Reporting View</p>
            </div>
            <button 
              onClick={() => setIsSidePanelOpen(false)}
              className="p-4 bg-white hover:bg-slate-100 rounded-2xl transition-all shadow-sm text-slate-400 hover:text-brand-pink"
            >
              <IconX size={24} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-10 space-y-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 border-b border-slate-50 pb-4">Visible Metrics</p>
            {columns.map(col => (
              <label 
                key={col.key} 
                className={`flex items-center space-x-5 cursor-pointer p-6 rounded-[1.5rem] transition-all border-2 group ${visibleColumns.includes(col.key) ? 'bg-brand-purple/5 border-brand-purple/20' : 'bg-white border-slate-50 hover:border-slate-200'}`}
              >
                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${visibleColumns.includes(col.key) ? 'bg-brand-purple border-brand-purple text-white' : 'bg-slate-50 border-slate-200'}`}>
                  {visibleColumns.includes(col.key) && <IconCheck size={14} />}
                </div>
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={visibleColumns.includes(col.key)}
                  onChange={(e) => {
                    if (e.target.checked) setVisibleColumns([...visibleColumns, col.key]);
                    else if (visibleColumns.length > 1) setVisibleColumns(visibleColumns.filter(c => c !== col.key));
                  }}
                />
                <span className={`text-sm font-bold transition-colors ${visibleColumns.includes(col.key) ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600'}`}>
                  {col.label}
                </span>
              </label>
            ))}
          </div>

          <div className="p-10 bg-slate-50 border-t border-slate-100">
             <button 
               onClick={() => setIsSidePanelOpen(false)}
               className="w-full py-5 bg-brand-gradient text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-brand-purple/20 transition-all active:scale-95"
             >
               Apply View Configuration
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reporting;
