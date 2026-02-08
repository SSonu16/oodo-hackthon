
import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/db';
import { Course, ProgressStatus, LessonType, Review, User, Enrollment } from '../../types';
import { IconCheck, IconPlay, IconFile, IconImage, IconChevronRight, IconMore, IconPlus, IconSearch, IconX } from '../../components/Icons';

const CourseDetail: React.FC<{ user: User | null }> = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');
  const [lessonSearch, setLessonSearch] = useState('');
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  // Review form state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  useEffect(() => {
    if (id) {
        db.getCourseById(id).then(c => setCourse(c));
        db.getReviews(id).then(r => setReviews(r));
        if (user) {
            db.getEnrollment(user.id, id).then(e => setEnrollment(e));
        }
    }
  }, [id, user]);

  // Fix: Ensure avgRating is always returned as a string to avoid type mismatch in parseFloat(avgRating)
  const avgRating = useMemo(() => {
    if (reviews.length === 0) return "0.0";
    const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const filteredLessons = useMemo(() => {
    return course?.lessons.filter(l => l.title.toLowerCase().includes(lessonSearch.toLowerCase())) || [];
  }, [course, lessonSearch]);

  const handleAction = async () => {
    if (!user) {
      navigate('/auth/learner');
      return;
    }
    if (!enrollment) {
      const e = await db.enroll(user.id, course!.id);
      setEnrollment(e);
    } else {
      const firstLesson = course?.lessons[0];
      if (firstLesson) {
        navigate(`/learn/${course!.id}/lesson/${firstLesson.id}`);
      }
    }
  };

  const handleSubmitReview = async () => {
    if (!user || !id) return;
    const rev = await db.addReview(id, {
      userId: user.id,
      userName: user.name,
      rating: newReviewRating,
      text: newReviewText,
      avatar: user.avatar
    });
    setReviews(prev => [...prev, rev]);
    setShowReviewModal(false);
    setNewReviewText('');
    setNewReviewRating(5);
  };

  if (!course) return <div className="p-20 text-center text-slate-400 font-bold animate-pulse italic">Scanning Course Galaxy...</div>;

  const totalLessons = course.lessons.length;
  const completedCount = enrollment?.completedLessons.length || 0;
  const incompleteCount = totalLessons - completedCount;

  return (
    <div className="bg-white min-h-screen animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-12">
            <div className="aspect-video rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100 relative group">
              <img src={course.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-1000" alt={course.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {course.tags.map(t => <span key={t} className="px-4 py-1.5 bg-brand-purple/5 text-brand-purple text-[10px] font-black rounded-full uppercase tracking-widest border border-brand-purple/10">{t}</span>)}
              </div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-none italic uppercase">{course.title}</h1>
              <p className="text-lg text-slate-500 leading-relaxed font-medium">{course.description}</p>
            </div>

            <div className="border-b border-slate-100">
              <div className="flex space-x-12">
                {['overview', 'reviews'].map(tab => (
                  <button 
                    key={tab} 
                    onClick={() => setActiveTab(tab as any)}
                    className={`pb-6 text-[10px] font-black uppercase tracking-widest transition-all border-b-4 ${activeTab === tab ? 'border-brand-purple text-brand-purple' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                  >
                    {tab === 'overview' ? 'Course Overview' : 'Ratings & Reviews'}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4">
              {activeTab === 'overview' ? (
                <div className="space-y-12">
                  {/* Progress Hub (B3) */}
                  <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-xl shadow-purple-900/5 flex flex-col md:flex-row md:items-center justify-between gap-10">
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                          <span className="text-slate-400 tracking-widest">Mastery Level</span>
                          <span className="text-brand-purple text-xl font-black">{enrollment?.completionPercentage || 0}%</span>
                        </div>
                        <div className="h-3 bg-slate-50 rounded-full overflow-hidden p-0.5 border border-slate-100 shadow-inner">
                          <div className="h-full bg-brand-gradient rounded-full transition-all duration-1000 shadow-lg shadow-brand-purple/20" style={{ width: `${enrollment?.completionPercentage || 0}%` }} />
                        </div>
                        <div className="flex space-x-8 text-[9px] font-black uppercase tracking-widest text-slate-400">
                          <div className="flex items-center space-x-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                             <span>{totalLessons} Lessons</span>
                          </div>
                          <div className="flex items-center space-x-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-brand-purple" />
                             <span className="text-brand-purple">{completedCount} Completed</span>
                          </div>
                          <div className="flex items-center space-x-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-brand-pink" />
                             <span className="text-brand-pink">{incompleteCount} Incomplete</span>
                          </div>
                        </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <h3 className="text-2xl font-black text-slate-900 italic tracking-tight">Learning Path</h3>
                      <div className="relative w-full sm:w-80 group">
                         <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-purple transition-colors" size={16} />
                         <input 
                           type="text" 
                           placeholder="Search lesson by name..." 
                           className="w-full pl-12 pr-4 py-4 text-xs font-bold bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 transition-all shadow-sm"
                           value={lessonSearch}
                           onChange={(e) => setLessonSearch(e.target.value)}
                         />
                      </div>
                    </div>
                    <div className="space-y-4">
                       {filteredLessons.map((lesson, idx) => {
                         const isDone = enrollment?.completedLessons.includes(lesson.id);
                         const isAvailable = enrollment || course.accessRule === 'OPEN';
                         
                         return (
                            <div 
                              key={lesson.id} 
                              onClick={() => isAvailable && navigate(`/learn/${course.id}/lesson/${lesson.id}`)}
                              className={`flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all cursor-pointer group ${isAvailable ? 'bg-white border-slate-50 hover:border-brand-purple/20 hover:shadow-xl hover:-translate-y-1' : 'bg-slate-50 border-transparent opacity-60 pointer-events-none'}`}
                            >
                               <div className="flex items-center space-x-6">
                                  {/* Status Icons (B3) */}
                                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xs transition border-2 ${isDone ? 'bg-brand-purple border-brand-purple text-white shadow-lg shadow-brand-purple/20' : 'bg-white border-slate-200 text-slate-400'}`}>
                                    {isDone ? <IconCheck size={20}/> : (
                                      <div className={`w-2 h-2 rounded-full ${enrollment ? 'bg-brand-purple animate-pulse' : 'bg-slate-300'}`} />
                                    )}
                                  </div>
                                  <div>
                                    <p className="font-black text-slate-900 group-hover:text-brand-purple transition text-lg italic tracking-tight">{lesson.title}</p>
                                    <div className="flex items-center space-x-3 mt-1">
                                       <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest">{lesson.type}</span>
                                       <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                       <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest">{lesson.duration || '5m'}</span>
                                    </div>
                                  </div>
                               </div>
                               <div className={`p-3 rounded-xl transition-all ${isDone ? 'bg-brand-purple/10 text-brand-purple' : 'text-slate-200 group-hover:text-brand-purple group-hover:translate-x-1'}`}>
                                 <IconPlay size={20} />
                               </div>
                            </div>
                         );
                       })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-12 animate-in fade-in duration-500">
                  {/* Ratings Hub (B4) */}
                  <div className="flex flex-col md:flex-row items-center space-y-8 md:space-y-0 md:space-x-10 bg-slate-50 p-12 rounded-[3.5rem] border border-slate-100 shadow-inner">
                     <div className="text-center px-10 border-r border-slate-200/50">
                        <p className="text-7xl font-black text-slate-900 italic leading-none tracking-tighter">{avgRating}</p>
                        <div className="flex text-amber-400 mt-4 text-2xl justify-center">
                          {[1, 2, 3, 4, 5].map(s => (
                            <span key={s}>{parseFloat(avgRating) >= s ? '★' : '☆'}</span>
                          ))}
                        </div>
                        <p className="text-[9px] text-slate-400 mt-6 font-black uppercase tracking-widest">Global Satisfaction</p>
                     </div>
                     <div className="flex-1 w-full space-y-4">
                        {[5, 4, 3, 2, 1].map(stars => {
                           const count = reviews.filter(r => r.rating === stars).length;
                           const percent = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                           return (
                              <div key={stars} className="flex items-center space-x-6">
                                 <span className="text-[10px] font-black text-slate-400 w-4">{stars} ★</span>
                                 <div className="flex-1 h-2.5 bg-white rounded-full overflow-hidden border border-slate-100 p-0.5 shadow-sm">
                                    <div className="h-full bg-amber-400 rounded-full transition-all duration-1000" style={{ width: `${percent}%` }} />
                                 </div>
                                 <span className="text-[9px] font-black text-slate-400 w-8 text-right">{count}</span>
                              </div>
                           );
                        })}
                     </div>
                  </div>

                  {/* Reviews List (B4) */}
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                       <h3 className="text-2xl font-black text-slate-900 italic">Student Experiences</h3>
                       {user && enrollment && (
                          <button 
                            onClick={() => setShowReviewModal(true)}
                            className="px-6 py-2 bg-brand-purple/10 text-brand-purple text-[10px] font-black rounded-full uppercase tracking-widest hover:bg-brand-purple hover:text-white transition-all flex items-center space-x-2"
                          >
                            <IconPlus size={14} />
                            <span>Add Review</span>
                          </button>
                       )}
                    </div>
                    {reviews.length === 0 ? (
                      <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-slate-100 border-dashed">
                        <p className="text-slate-400 font-bold italic tracking-tight">No reviews yet. Be the first to share your journey!</p>
                      </div>
                    ) : (
                      reviews.map(review => (
                        <div key={review.id} className="bg-white border border-slate-100 p-10 rounded-[3rem] shadow-sm hover:shadow-lg transition-all">
                          <div className="flex items-center justify-between mb-8">
                             <div className="flex items-center space-x-5">
                                <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center font-black text-white text-xl shadow-lg shadow-brand-purple/20">
                                   {review.userName.charAt(0)}
                                </div>
                                <div>
                                   <p className="font-black text-slate-900 text-lg">{review.userName}</p>
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Verified Scholar • {review.date}</p>
                                </div>
                             </div>
                             <div className="text-amber-500 font-bold bg-amber-50 px-5 py-2 rounded-2xl text-sm border border-amber-100 shadow-sm">
                                {'★'.repeat(review.rating)}
                                <span className="text-amber-200">{'★'.repeat(5-review.rating)}</span>
                             </div>
                          </div>
                          <p className="text-slate-500 font-medium text-lg leading-relaxed italic border-l-4 border-slate-100 pl-8">"{review.text}"</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar CTA */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-8">
               <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-2xl shadow-purple-900/10 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-2 bg-brand-gradient" />
                  <div className="text-4xl font-black text-slate-900 mb-8 italic tracking-tighter">
                    {course.accessRule === 'OPEN' ? <span className="text-gradient uppercase">Free Entry</span> : `$${course.price}`}
                  </div>
                  <button 
                    onClick={handleAction}
                    className="w-full py-6 bg-brand-gradient text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-brand-purple/30 hover:shadow-2xl hover:scale-[1.02] transition-all active:scale-95 mb-6"
                  >
                    {!user ? 'Log in to Enroll' : enrollment ? 'Continue Journey' : (course.accessRule === 'PAYMENT' ? 'Buy Course' : 'Start Mastery')}
                  </button>
                  <p className="text-[10px] text-center text-slate-400 font-black uppercase tracking-widest">Lifetime access & updates guaranteed</p>
                  
                  <div className="h-px bg-slate-50 my-10" />
                  
                  <div className="space-y-6">
                     <div className="flex items-center space-x-4 text-xs font-black text-slate-600 uppercase tracking-widest">
                        <IconPlay size={20} className="text-brand-purple" />
                        <span>{totalLessons} Curated Modules</span>
                     </div>
                     <div className="flex items-center space-x-4 text-xs font-black text-slate-600 uppercase tracking-widest">
                        <IconFile size={20} className="text-brand-purple" />
                        <span>Skill-Based Quizzes</span>
                     </div>
                     <div className="flex items-center space-x-4 text-xs font-black text-slate-600 uppercase tracking-widest">
                        <IconCheck size={20} className="text-brand-purple" />
                        <span>Shareable Certificate</span>
                     </div>
                  </div>
               </div>

               <div className="bg-slate-950 rounded-[3rem] p-10 text-white shadow-xl shadow-slate-900/20 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-brand-purple/5 rounded-full blur-3xl group-hover:scale-125 transition-all duration-1000" />
                  <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-500 mb-8">Course Architect</h4>
                  <div className="flex items-center space-x-5">
                     <div className="w-16 h-16 rounded-[1.5rem] bg-brand-gradient flex items-center justify-center font-black text-2xl shadow-lg border-2 border-slate-900 transform group-hover:rotate-6 transition">J</div>
                     <div>
                        <p className="font-black text-lg italic tracking-tight">Jane Instructor</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-pink mt-1">Lead Content Strategist</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Review Modal (B4) */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4 animate-in fade-in">
           <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 animate-in zoom-in duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-brand-gradient" />
              <div className="flex items-center justify-between mb-10">
                 <h2 className="text-3xl font-black italic text-slate-900 tracking-tight">Share Experience</h2>
                 <button onClick={() => setShowReviewModal(false)} className="p-3 hover:bg-slate-50 rounded-2xl transition-all text-slate-300 hover:text-brand-pink shadow-sm">
                   <IconX size={20} />
                 </button>
              </div>
              
              <div className="space-y-8">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Rating</label>
                    <div className="flex space-x-3">
                       {[1, 2, 3, 4, 5].map(s => (
                          <button 
                            key={s} 
                            onClick={() => setNewReviewRating(s)}
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all border-2 ${newReviewRating >= s ? 'bg-amber-50 border-amber-200 text-amber-500 shadow-md' : 'bg-slate-50 border-transparent text-slate-200'}`}
                          >
                             ★
                          </button>
                       ))}
                    </div>
                 </div>

                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Your Feedback</label>
                    <textarea 
                      className="w-full h-40 px-8 py-6 bg-slate-50 border-none rounded-[2rem] focus:ring-4 focus:ring-brand-purple/10 font-medium text-slate-700 leading-relaxed shadow-inner"
                      placeholder="How has this course transformed your skills?"
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                    />
                 </div>

                 <button 
                   onClick={handleSubmitReview}
                   disabled={!newReviewText.trim()}
                   className="w-full py-6 bg-brand-gradient text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-brand-purple/30 transition active:scale-95 disabled:opacity-30 disabled:grayscale"
                 >
                   Publish Review
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
