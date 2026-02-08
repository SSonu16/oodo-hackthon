
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../services/db';
import { User, Course, ProgressStatus, AccessRule, Enrollment } from '../../types';
import { BADGES } from '../../constants';
import { IconSearch, IconTrophy, IconCheck } from '../../components/Icons';

const MyCourses: React.FC<{ user: User }> = ({ user }) => {
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  useEffect(() => {
    db.getCourses().then(data => setCourses(data.filter(c => c.isPublished)));
    db.getEnrollments().then(data => setEnrollments(data.filter(e => e.userId === user.id)));
  }, [user.id]);

  const filteredCourses = useMemo(() => {
    return courses.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));
  }, [courses, search]);

  const currentBadge = useMemo(() => {
    const sorted = [...BADGES].reverse();
    return sorted.find(b => user.points >= b.minPoints) || { name: 'Beginner', minPoints: 0 };
  }, [user.points]);

  const nextBadge = useMemo(() => {
    return BADGES.find(b => b.minPoints > user.points);
  }, [user.points]);

  const progressToNext = nextBadge ? Math.min(100, (user.points / nextBadge.minPoints) * 100) : 100;

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Main Section */}
        <div className="lg:col-span-3 space-y-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">My Learning Path</h1>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Manage your course progress</p>
            </div>
            <div className="relative max-w-sm w-full">
              <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Search your courses..."
                className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-sm font-bold shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredCourses.length === 0 ? (
               <div className="col-span-full py-32 text-center bg-white border border-slate-100 border-dashed rounded-[3rem]">
                  <p className="text-slate-400 font-bold italic">You haven't enrolled in any courses yet.</p>
               </div>
            ) : (
              filteredCourses.map(course => {
                const enrollment = enrollments.find(e => e.courseId === course.id);
                return (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    enrollment={enrollment}
                    isLoggedIn={true}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* My Profile Panel (B2) */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl shadow-purple-900/5 text-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-2 bg-brand-gradient" />
             
             <div className="relative inline-block mb-6">
                <div className="w-24 h-24 rounded-3xl bg-brand-purple text-white flex items-center justify-center font-black text-3xl mx-auto shadow-lg shadow-brand-purple/20">
                  {user.name.charAt(0)}
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center border border-slate-50">
                   <IconTrophy size={20} className="text-amber-400" />
                </div>
             </div>
             
             <h2 className="font-black text-2xl text-slate-900 mb-1 italic tracking-tight">{user.name}</h2>
             <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-8">{user.role}</p>

             <div className="bg-slate-50 rounded-[2rem] p-6 mb-8 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total XP</span>
                  <span className="flex items-center space-x-1 text-slate-900 font-black text-2xl italic">
                    {user.points} <span className="text-brand-pink text-[10px] uppercase tracking-tighter">pts</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest border-t border-slate-100 pt-4">
                  <span className="text-slate-400">Rank:</span>
                  <span className="text-brand-purple italic">{currentBadge.name}</span>
                </div>
             </div>

             {nextBadge && (
               <div className="space-y-3 text-left">
                 <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    <span>Target: {nextBadge.name}</span>
                    <span>{progressToNext}%</span>
                 </div>
                 <div className="h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 shadow-inner">
                    <div className="h-full bg-brand-gradient rounded-full transition-all duration-1000" style={{ width: `${progressToNext}%` }} />
                 </div>
               </div>
             )}

             <div className="mt-10 pt-8 border-t border-slate-50 text-left">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 italic">Badge Progression</p>
               <div className="space-y-4">
                 {BADGES.map(badge => (
                   <div key={badge.name} className="flex items-center justify-between">
                      <span className={`text-[11px] font-black uppercase tracking-tighter ${user.points >= badge.minPoints ? 'text-slate-900 italic' : 'text-slate-300'}`}>{badge.name}</span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${user.points >= badge.minPoints ? 'bg-brand-purple/10 text-brand-purple' : 'text-slate-200'}`}>{badge.minPoints}</span>
                   </div>
                 ))}
               </div>
             </div>
          </div>

          <div className="bg-brand-gradient rounded-[2.5rem] p-8 text-white shadow-xl shadow-brand-purple/20 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-all duration-700" />
             <h3 className="font-black text-xl mb-3 relative z-10 italic uppercase tracking-tighter">Achievement Unlocked</h3>
             <p className="text-sm text-purple-100 mb-6 font-medium relative z-10">You're making great progress! Finish your next quiz to unlock a specialist rank.</p>
             <button className="relative z-10 bg-white/20 hover:bg-white/30 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition shadow-lg">View Badges</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Fix: Using React.FC to allow reserved props like 'key' when component is used in JSX
export const CourseCard: React.FC<{ course: Course; enrollment?: Enrollment | null; isLoggedIn: boolean }> = ({ course, enrollment, isLoggedIn }) => {
  const getButtonProps = () => {
    if (!isLoggedIn) return { label: 'Log in to join', link: '/auth/learner', variant: 'bg-brand-purple text-white' };
    
    if (course.accessRule === AccessRule.PAYMENT && !enrollment) {
        return { label: `Buy Course ($${course.price})`, link: `/learner/course/${course.id}`, variant: 'bg-slate-900 text-white' };
    }

    if (!enrollment) {
      return { label: 'Start Course', link: `/learner/course/${course.id}`, variant: 'bg-brand-gradient text-white shadow-lg' };
    }

    if (enrollment.status === ProgressStatus.COMPLETED) {
        return { label: 'View Certificate', link: `/learner/course/${course.id}`, variant: 'bg-emerald-50 text-emerald-600 border border-emerald-100' };
    }

    return { label: 'Continue Mastery', link: `/learner/course/${course.id}`, variant: 'bg-brand-gradient text-white shadow-lg' };
  };

  const btn = getButtonProps();

  return (
    <div className="bg-white border border-slate-100 rounded-[3rem] overflow-hidden shadow-xl shadow-purple-900/5 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col group">
      <div className="aspect-[16/9] relative overflow-hidden">
        <img src={course.imageUrl || 'https://picsum.photos/seed/learn/800/450'} className="w-full h-full object-cover group-hover:scale-110 transition duration-[2s]" alt={course.title} />
        <div className="absolute top-5 left-5 flex flex-wrap gap-2">
          {course.tags.slice(0, 2).map(t => (
            <span key={t} className="px-3 py-1 bg-white/90 text-slate-900 text-[9px] font-black rounded-full uppercase backdrop-blur-md shadow-sm border border-white/20 tracking-widest">
              {t}
            </span>
          ))}
        </div>
        {enrollment?.status === ProgressStatus.COMPLETED && (
          <div className="absolute top-5 right-5 w-10 h-10 bg-emerald-500 text-white rounded-2xl shadow-lg flex items-center justify-center animate-float">
            <IconCheck size={20} />
          </div>
        )}
      </div>
      <div className="p-8 flex-1 flex flex-col">
        <h3 className="text-2xl font-black text-slate-900 mb-3 line-clamp-1 group-hover:text-brand-purple transition duration-300 italic tracking-tight uppercase">{course.title}</h3>
        <p className="text-sm text-slate-400 font-medium line-clamp-2 mb-8 flex-1 leading-relaxed">{course.description}</p>
        
        {enrollment && (
          <div className="mb-8 space-y-2">
             <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <span>Synchronization</span>
                <span className="text-brand-purple font-black">{enrollment.completionPercentage}%</span>
             </div>
             <div className="h-2 bg-slate-50 rounded-full overflow-hidden p-0.5 border border-slate-100">
                <div className="h-full bg-brand-gradient transition-all duration-1000 rounded-full" style={{ width: `${enrollment.completionPercentage}%` }} />
             </div>
          </div>
        )}

        <Link 
          to={btn.link}
          className={`w-full py-4 rounded-2xl text-center text-[10px] font-black uppercase tracking-widest transition active:scale-95 italic ${btn.variant}`}
        >
          {btn.label}
        </Link>
      </div>
    </div>
  );
};

export default MyCourses;
