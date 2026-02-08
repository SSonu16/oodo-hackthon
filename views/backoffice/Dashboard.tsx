
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../services/db';
import { Course, Visibility, AccessRule } from '../../types';
import { 
  IconLayout, IconList, IconPlus, IconSearch, 
  IconEdit, IconShare, IconPlay, IconImage, IconClock
} from '../../components/Icons';

const Dashboard: React.FC = () => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await db.getCourses();
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' 
        ? true 
        : statusFilter === 'published' ? c.isPublished : !c.isPublished;
      return matchesSearch && matchesStatus;
    });
  }, [courses, search, statusFilter]);

  const handleCreateCourse = async () => {
    if (!newCourseName.trim()) return;
    const user = db.getCurrentUser();
    const newCourse: Partial<Course> = {
      title: newCourseName,
      tags: [],
      viewsCount: 0,
      lessonCount: 0,
      totalDuration: '0m',
      isPublished: false,
      responsibleId: user?.id || '',
      description: '',
      visibility: Visibility.EVERYONE,
      accessRule: AccessRule.OPEN,
      lessons: [],
      quizzes: [],
    };
    
    try {
      const saved = await db.saveCourse(newCourse as Course);
      setShowCreateModal(false);
      navigate(`/backoffice/course/${saved.id}`);
    } catch (err) {
      alert('Error creating course');
    }
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}/#/learner/course/${id}`;
    navigator.clipboard.writeText(url);
    alert('Course link copied to clipboard!');
  };

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 w-64 bg-slate-200 rounded-lg shimmer" />
      <div className="h-64 bg-slate-100 rounded-xl shimmer" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-slate-900 italic tracking-tight">Courses Dashboard</h1>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-brand-gradient text-white px-8 py-3 rounded-2xl flex items-center space-x-2 hover:shadow-xl hover:shadow-brand-purple/20 transition font-black uppercase tracking-widest text-xs active:scale-95"
        >
          <IconPlus size={18} />
          <span>New Course</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex flex-1 items-center space-x-4">
          <div className="relative flex-1 max-w-md">
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search courses..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-brand-purple transition-all text-sm font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-6 py-3 bg-slate-50 border-none rounded-2xl text-xs font-black uppercase tracking-widest text-slate-500 focus:ring-2 focus:ring-brand-purple transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>

        <div className="flex bg-slate-100 rounded-2xl p-1.5 self-end sm:self-auto shadow-inner">
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2.5 rounded-xl transition ${viewMode === 'list' ? 'bg-white text-brand-purple shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <IconList size={18} />
          </button>
          <button 
            onClick={() => setViewMode('kanban')}
            className={`p-2.5 rounded-xl transition ${viewMode === 'kanban' ? 'bg-white text-brand-purple shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <IconLayout size={18} />
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-xl shadow-purple-900/5">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Course Curriculum</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Analytics</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Visibility</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-10 py-20 text-center text-slate-400 font-bold italic">
                    No matching courses in the archive.
                  </td>
                </tr>
              ) : filteredCourses.map(course => (
                <tr key={course.id} className="hover:bg-slate-50/50 transition group">
                  <td className="px-10 py-6">
                    <div className="flex items-center space-x-5">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-slate-100 flex-shrink-0 overflow-hidden shadow-sm border border-white group-hover:rotate-2 transition duration-500">
                        {course.imageUrl ? (
                          <img src={course.imageUrl} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300"><IconImage /></div>
                        )}
                      </div>
                      <div>
                        <p className="font-black text-slate-900 group-hover:text-brand-purple transition text-lg">{course.title}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {course.tags.map(t => <span key={t} className="text-[9px] bg-brand-purple/5 px-3 py-1 rounded-full text-brand-purple uppercase font-black tracking-tight border border-brand-purple/10">{t}</span>)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="text-[11px] font-black text-slate-400 space-y-1 uppercase tracking-widest">
                      <p className="text-brand-pink">{course.viewsCount} views</p>
                      <p className="flex items-center space-x-1">
                        <IconClock size={12} className="opacity-50" />
                        <span>{course.lessonCount} modules • {course.totalDuration}</span>
                      </p>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    {course.isPublished ? (
                      <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100">
                        Live on Site
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200">
                        Draft Mode
                      </span>
                    )}
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition duration-300">
                      <button 
                        onClick={() => navigate(`/backoffice/course/${course.id}`)}
                        className="p-3 text-slate-400 hover:text-brand-purple hover:bg-brand-purple/5 rounded-2xl transition shadow-sm bg-white" title="Edit"
                      >
                        <IconEdit size={18} />
                      </button>
                      <button 
                        onClick={() => handleShare(course.id)}
                        className="p-3 text-slate-400 hover:text-brand-pink hover:bg-brand-pink/5 rounded-2xl transition shadow-sm bg-white" title="Share"
                      >
                        <IconShare size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="bg-slate-50 border-4 border-dashed border-slate-200 rounded-[3rem] p-8 flex flex-col h-[700px]">
             <div className="flex items-center justify-between mb-8">
               <h3 className="font-black text-slate-400 uppercase text-[10px] tracking-widest px-6 py-2 bg-white rounded-full shadow-sm">Drafts</h3>
               <span className="text-[10px] font-black text-slate-400">{filteredCourses.filter(c => !c.isPublished).length} total</span>
             </div>
             <div className="space-y-6 flex-1 overflow-auto scrollbar-hide p-2">
                {filteredCourses.filter(c => !c.isPublished).map(course => <KanbanCard key={course.id} course={course} onEdit={() => navigate(`/backoffice/course/${course.id}`)} onShare={() => handleShare(course.id)} />)}
             </div>
          </div>
          <div className="bg-brand-soft/50 border-4 border-dashed border-brand-purple/20 rounded-[3rem] p-8 flex flex-col h-[700px]">
             <div className="flex items-center justify-between mb-8">
               <h3 className="font-black text-brand-purple uppercase text-[10px] tracking-widest px-6 py-2 bg-white rounded-full shadow-sm">Published</h3>
               <span className="text-[10px] font-black text-brand-purple/50">{filteredCourses.filter(c => c.isPublished).length} total</span>
             </div>
             <div className="space-y-6 flex-1 overflow-auto scrollbar-hide p-2">
                {filteredCourses.filter(c => c.isPublished).map(course => <KanbanCard key={course.id} course={course} onEdit={() => navigate(`/backoffice/course/${course.id}`)} onShare={() => handleShare(course.id)} />)}
             </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md p-10 animate-in zoom-in duration-300">
            <h2 className="text-3xl font-black text-slate-900 mb-8 italic tracking-tight">Create New Course</h2>
            <div className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Proposed Title</label>
                <input 
                  type="text"
                  className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-purple/10 transition-all font-bold text-lg"
                  placeholder="e.g. Master the Web"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="px-8 py-4 text-slate-500 font-black uppercase tracking-widest text-[10px] hover:text-slate-900 transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateCourse}
                  className="px-10 py-4 bg-brand-gradient text-white rounded-[1.5rem] hover:shadow-2xl shadow-brand-purple/20 transition font-black uppercase tracking-widest text-[10px] active:scale-95"
                >
                  Launch Editor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Fix: Using React.FC to allow reserved props like 'key' when component is used in JSX
const KanbanCard: React.FC<{ course: Course; onEdit: () => void; onShare: () => void }> = ({ course, onEdit, onShare }) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-lg shadow-purple-900/5 border border-slate-100 group relative hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
    <div className="flex justify-between items-start mb-6">
      <h4 className="font-black text-slate-900 text-lg leading-tight group-hover:text-brand-purple transition line-clamp-2 italic">{course.title}</h4>
      <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition duration-300">
        <button onClick={onEdit} className="p-2.5 text-slate-400 hover:text-brand-purple hover:bg-brand-purple/5 rounded-xl transition bg-slate-50"><IconEdit size={14}/></button>
        <button onClick={onShare} className="p-2.5 text-slate-400 hover:text-brand-pink hover:bg-brand-pink/5 rounded-xl transition bg-slate-50"><IconShare size={14}/></button>
      </div>
    </div>
    <div className="flex flex-wrap gap-2 mb-8">
      {course.tags.slice(0, 3).map(t => <span key={t} className="text-[8px] bg-slate-50 px-3 py-1 rounded-full text-slate-500 uppercase font-black tracking-widest border border-slate-100">{t}</span>)}
    </div>
    <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-[9px] font-black uppercase tracking-widest">
      <div className="flex items-center space-x-3 text-slate-400">
        <div className="flex items-center space-x-1">
          <IconPlay size={12} className="text-brand-purple" />
          <span>{course.lessonCount} modules</span>
        </div>
        <div className="flex items-center space-x-1">
          <IconClock size={12} className="text-brand-pink" />
          <span>{course.totalDuration}</span>
        </div>
      </div>
      <div className="text-brand-purple">
        {course.viewsCount} views
      </div>
    </div>
  </div>
);

export default Dashboard;
