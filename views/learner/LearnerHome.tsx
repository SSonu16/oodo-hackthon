
import React, { useState, useMemo, useEffect } from 'react';
import { db } from '../../services/db';
import { CourseCard } from './MyCourses';
import { IconSearch } from '../../components/Icons';
import { Visibility, Course, Enrollment } from '../../types';

const LearnerHome: React.FC = () => {
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const user = db.getCurrentUser();

  useEffect(() => {
    db.getCourses().then(setCourses);
    if (user) {
      db.getEnrollments().then(data => {
        setEnrollments(data.filter(e => e.userId === user.id));
      });
    }
  }, [user?.id]);

  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const isVisible = c.visibility === Visibility.EVERYONE || (user && c.visibility === Visibility.SIGNED_IN);
      const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase());
      return c.isPublished && isVisible && matchesSearch;
    });
  }, [courses, search, user]);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="bg-white pt-20 pb-24 px-6 border-b border-slate-100 relative overflow-hidden">
        {/* Subtle background accents */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-slate-50 skew-x-[-12deg] translate-x-1/4 pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-none italic uppercase">
            Master Your <br />
            <span className="text-brand-gradient">Next Skill</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
            Professional development courses designed for the next generation of digital leaders.
          </p>
          <div className="max-w-2xl mx-auto relative mt-12">
            <IconSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
            <input 
              type="text"
              placeholder="Search our catalog of courses..."
              className="w-full pl-16 pr-8 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-brand-purple/10 focus:border-brand-purple transition-all text-sm font-bold shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Course Catalog */}
      <section id="courses" className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-3xl font-black text-slate-900 italic tracking-tight uppercase">Available Courses</h2>
          <div className="flex space-x-2">
            {['All', 'Development', 'Design'].map(cat => (
              <button key={cat} className="px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all bg-white border border-slate-200 text-slate-400 hover:border-brand-purple hover:text-brand-purple">
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredCourses.length === 0 ? (
            <div className="col-span-full py-32 text-center bg-white border border-slate-100 rounded-[2.5rem] shadow-sm">
              <p className="text-slate-400 font-bold italic text-lg">No courses found matching your criteria.</p>
            </div>
          ) : (
            filteredCourses.map(course => {
              const enrollment = user ? enrollments.find(e => e.courseId === course.id) : undefined;
              return (
                <CourseCard 
                  key={course.id} 
                  course={course} 
                  enrollment={enrollment}
                  isLoggedIn={!!user}
                />
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};

export default LearnerHome;
