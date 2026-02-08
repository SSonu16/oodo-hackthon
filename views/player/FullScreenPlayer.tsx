
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/db';
import { Course, Lesson, LessonType, Enrollment, ProgressStatus, Quiz, User } from '../../types';
import { BADGES } from '../../constants';
import { 
  IconChevronLeft, IconChevronRight, IconCheck, IconPlay, 
  IconFile, IconImage, IconTrophy, IconLayout, IconX 
} from '../../components/Icons';

const FullScreenPlayer: React.FC<{ user: User }> = ({ user }) => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  
  // Quiz State
  const [quizMode, setQuizMode] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizStep, setQuizStep] = useState(0); // 0 = intro, 1+ = questions
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showPointsPopup, setShowPointsPopup] = useState<{show: boolean, points: number}>({show: false, points: 0});

  useEffect(() => {
    if (courseId) {
      db.getCourseById(courseId).then(c => {
        if (c) {
          setCourse(c);
          db.getEnrollment(user.id, c.id).then(e => {
             if (e) setEnrollment(e);
          });
        }
      });
    }
  }, [courseId, user.id]);

  const activeLesson = useMemo(() => {
    return course?.lessons.find(l => l.id === lessonId);
  }, [course, lessonId]);

  useEffect(() => {
    if (activeLesson?.type === LessonType.QUIZ && course) {
      const q = course.quizzes.find(q => q.title === activeLesson.title) || course.quizzes[0];
      if (q) {
        setActiveQuiz(q);
        setQuizMode(true);
        setQuizStep(0);
        setSelectedOption(null);
      }
    } else {
      setQuizMode(false);
    }
  }, [activeLesson, course]);

  const handleNext = () => {
    if (!course) return;
    const idx = course.lessons.findIndex(l => l.id === lessonId);
    if (idx < course.lessons.length - 1) {
      navigate(`/learn/${courseId}/lesson/${course.lessons[idx + 1].id}`);
    } else {
      // Last lesson - maybe trigger completion button visibility if not already COMPLETED
    }
  };

  const markLessonComplete = async (lid: string) => {
    if (!enrollment || !course) return;
    if (enrollment.completedLessons.includes(lid)) return;
    
    const completed = [...enrollment.completedLessons, lid];
    const percentage = Math.round((completed.length / course.lessons.length) * 100);
    const updated: Enrollment = {
      ...enrollment,
      completedLessons: completed,
      completionPercentage: percentage,
      status: percentage === 100 && enrollment.status !== ProgressStatus.COMPLETED ? ProgressStatus.IN_PROGRESS : enrollment.status
    };
    await db.updateProgress(updated);
    setEnrollment(updated);
  };

  const handleStartQuiz = () => setQuizStep(1);

  const handleQuizProceed = async () => {
    if (!activeQuiz || !enrollment) return;
    
    if (quizStep < activeQuiz.questions.length) {
      setQuizStep(quizStep + 1);
      setSelectedOption(null);
    } else {
      const attempts = (enrollment.quizAttempts[activeQuiz.id] || 0) + 1;
      let points = 0;
      if (attempts === 1) points = activeQuiz.rewards.firstTry;
      else if (attempts === 2) points = activeQuiz.rewards.secondTry;
      else if (attempts === 3) points = activeQuiz.rewards.thirdTry;
      else points = activeQuiz.rewards.fourthPlus;

      const updated = {
        ...enrollment,
        quizAttempts: { ...enrollment.quizAttempts, [activeQuiz.id]: attempts }
      };
      
      await db.updateProgress(updated);
      setEnrollment(updated);
      await db.updateUserPoints(user.id, points);
      await markLessonComplete(activeLesson!.id);
      
      setShowPointsPopup({ show: true, points });
      setQuizStep(-1); // Finished state
    }
  };

  const allLessonsCompleted = useMemo(() => {
    return course && enrollment && course.lessons.every(l => enrollment.completedLessons.includes(l.id));
  }, [course, enrollment]);

  const handleFinalCompletion = async () => {
    if (enrollment) {
        const updated: Enrollment = { 
          ...enrollment, 
          status: ProgressStatus.COMPLETED, 
          completedDate: new Date().toISOString().split('T')[0],
          completionPercentage: 100 
        };
        await db.updateProgress(updated);
        setEnrollment(updated);
    }
  };

  const rankInfo = useMemo(() => {
    const totalPoints = user.points;
    const nextBadge = BADGES.find(b => b.minPoints > totalPoints) || BADGES[BADGES.length - 1];
    const currentBadge = [...BADGES].reverse().find(b => totalPoints >= b.minPoints) || BADGES[0];
    const progress = nextBadge ? Math.min(100, (totalPoints / nextBadge.minPoints) * 100) : 100;
    return { currentBadge, nextBadge, progress };
  }, [user.points]);

  if (!course || !activeLesson) return (
    <div className="h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-400 font-bold italic space-y-6">
      <div className="w-12 h-12 border-4 border-brand-purple border-t-transparent rounded-full animate-spin shadow-lg" />
      <p className="tracking-widest uppercase text-xs animate-pulse">Syncing Course Data...</p>
    </div>
  );

  return (
    <div className="h-screen bg-white text-slate-900 flex overflow-hidden font-sans select-none">
      {/* Sidebar (B5) */}
      <aside className={`bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-500 ease-in-out z-20 ${showSidebar ? 'w-80' : 'w-0 overflow-hidden opacity-0'}`}>
        <div className="p-8 border-b border-slate-800 space-y-8">
           <Link to="/learner/my-courses" className="text-slate-500 hover:text-white flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest transition-all">
             <IconChevronLeft size={16} />
             <span>My Courses</span>
           </Link>
           <div className="space-y-4">
             <h2 className="text-xl font-black leading-tight text-white italic tracking-tight line-clamp-2 uppercase">{course.title}</h2>
             <div className="space-y-2">
               <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
                  <span>Progress</span>
                  <span className="text-brand-purple font-black">{enrollment?.completionPercentage || 0}%</span>
               </div>
               <div className="h-2 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700 shadow-inner">
                  <div className="h-full bg-brand-gradient rounded-full transition-all duration-1000" style={{ width: `${enrollment?.completionPercentage || 0}%` }} />
               </div>
             </div>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide bg-slate-900/50">
          {course.lessons.map((lesson, idx) => {
            const isCompleted = enrollment?.completedLessons.includes(lesson.id);
            const isActive = lesson.id === lessonId;
            return (
              <div key={lesson.id} className="space-y-1">
                <Link 
                  to={`/learn/${courseId}/lesson/${lesson.id}`}
                  className={`w-full flex items-center space-x-4 p-4 rounded-2xl text-left transition-all duration-300 ${isActive ? 'bg-slate-800 border border-slate-700 shadow-lg' : 'text-slate-500 hover:bg-slate-800/50 border border-transparent'}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-black transition-all duration-300 border-2 ${isCompleted ? 'bg-brand-purple border-brand-purple text-white shadow-lg shadow-brand-purple/20' : isActive ? 'border-brand-purple text-brand-purple' : 'border-slate-800 text-slate-700'}`}>
                    {isCompleted ? <IconCheck size={14} /> : idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-black italic truncate uppercase ${isActive ? 'text-white' : 'text-slate-500'}`}>{lesson.title}</p>
                    <p className={`text-[8px] font-black uppercase tracking-widest mt-0.5 ${isActive ? 'text-brand-purple' : 'text-slate-700'}`}>{lesson.type}</p>
                  </div>
                </Link>
                
                {isActive && lesson.attachments && lesson.attachments.length > 0 && (
                  <div className="mx-6 px-4 py-4 bg-slate-800/50 rounded-b-2xl space-y-3 border-x border-b border-slate-800 animate-in slide-in-from-top-4 shadow-inner">
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-600 border-b border-slate-800 pb-2 italic">Module Assets</p>
                    {lesson.attachments.map(att => (
                      <a 
                        key={att.id} 
                        href={att.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center space-x-3 text-[10px] text-slate-500 hover:text-brand-purple transition-all font-bold uppercase tracking-tight group"
                      >
                         <IconFile size={12} className="opacity-30 group-hover:opacity-100" />
                         <span className="truncate">{att.name}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Area (B5) */}
      <main className="flex-1 flex flex-col min-w-0 bg-white relative z-10">
        <header className="h-20 px-8 border-b border-slate-100 flex items-center justify-between glass z-10">
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setShowSidebar(!showSidebar)} 
              className={`p-3 rounded-xl transition-all active:scale-90 border border-slate-200 ${showSidebar ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
              title="Toggle Sidebar"
            >
              <IconLayout size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200" />
            <div className="min-w-0">
              <h1 className="font-black text-slate-900 truncate max-w-xl text-lg italic tracking-tight uppercase">{activeLesson.title}</h1>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Lesson Module Protocol</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleNext} 
              className="p-3 bg-brand-gradient hover:shadow-lg rounded-xl text-white transition-all active:scale-90 transform hover:scale-105"
            >
              <IconChevronRight size={24} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-12 lg:p-20 scrollbar-hide bg-slate-50/30">
           <div className="max-w-4xl mx-auto space-y-16">
              {!quizMode ? (
                <div className="space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-700">
                  <div className="space-y-6">
                    <div className="inline-block px-4 py-1.5 bg-brand-purple/5 text-brand-purple text-[9px] font-black rounded-full uppercase tracking-widest border border-brand-purple/10">Module Context</div>
                    <p className="text-slate-500 text-xl font-medium leading-relaxed italic border-l-4 border-slate-200 pl-10">{activeLesson.description}</p>
                  </div>
                  
                  <div className="aspect-video bg-slate-900 rounded-[3rem] border border-slate-100 flex items-center justify-center overflow-hidden shadow-2xl relative group">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none z-[1]" />
                    {activeLesson.type === LessonType.VIDEO ? (
                      <div className="w-full h-full relative z-0">
                        <iframe 
                          className="w-full h-full" 
                          src={activeLesson.contentUrl?.includes('youtube.com') ? activeLesson.contentUrl.replace('watch?v=', 'embed/') : activeLesson.contentUrl} 
                          allowFullScreen 
                          title={activeLesson.title}
                        />
                      </div>
                    ) : activeLesson.type === LessonType.IMAGE ? (
                      <img 
                        src={activeLesson.contentUrl || 'https://picsum.photos/seed/learn/1600/900'} 
                        className="max-w-full max-h-full object-contain z-0 transform group-hover:scale-105 transition duration-[3s]" 
                        alt={activeLesson.title}
                      />
                    ) : (
                      <div className="flex flex-col items-center text-center space-y-10 p-16 relative z-[2]">
                          <div className="w-32 h-32 bg-white/10 rounded-3xl flex items-center justify-center text-white mb-4 border border-white/20 shadow-inner backdrop-blur-md animate-float">
                            <IconFile size={64} className="opacity-40" />
                          </div>
                          <div className="space-y-4">
                             <h4 className="text-3xl font-black italic uppercase tracking-tight text-white">Complex Resource Data</h4>
                             <p className="text-slate-400 font-medium text-lg max-w-sm mx-auto leading-relaxed">This module contains dense structural information. Download the resource to finalize your research.</p>
                          </div>
                          {activeLesson.allowDownload && (
                             <button className="px-12 py-5 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:scale-[1.05] transition-all active:scale-95 flex items-center space-x-4 group">
                                <IconFile size={20} className="group-hover:rotate-12 transition-transform duration-500" />
                                <span>Get Assets</span>
                             </button>
                          )}
                      </div>
                    )}
                  </div>

                  {/* Complete Course Button (B7) */}
                  {allLessonsCompleted && enrollment?.status !== ProgressStatus.COMPLETED && (
                    <div className="py-20 text-center space-y-10 animate-in zoom-in duration-700 relative">
                       <div className="w-px h-24 bg-gradient-to-b from-transparent to-brand-purple mx-auto" />
                       <div className="space-y-4">
                          <h3 className="text-4xl font-black italic uppercase tracking-tight text-slate-900 leading-tight">Integration Finalized</h3>
                          <p className="text-slate-400 font-medium text-lg">You have accessed all modules in this course. Launch the mastery protocol to finish.</p>
                       </div>
                       <button 
                          onClick={handleFinalCompletion}
                          className="px-16 py-8 bg-brand-gradient text-white rounded-[2.5rem] font-black text-2xl uppercase tracking-[0.2em] shadow-xl shadow-brand-purple/30 hover:scale-105 transition-all active:scale-95 animate-pulse italic"
                       >
                          Complete Course
                       </button>
                    </div>
                  )}

                  {!allLessonsCompleted && !quizMode && !enrollment?.completedLessons.includes(activeLesson.id) && (
                    <div className="pt-10 flex justify-center">
                       <button 
                         onClick={() => markLessonComplete(activeLesson.id)}
                         className="px-12 py-6 bg-white border border-slate-200 text-slate-900 rounded-[2rem] font-black uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center space-x-4 group shadow-lg"
                       >
                         <IconCheck size={24} className="group-hover:scale-125 transition-transform duration-500 text-brand-purple" />
                         <span className="italic">Mark Module Mastered</span>
                       </button>
                    </div>
                  )}
                </div>
              ) : activeQuiz && (
                <div className="bg-white border border-slate-100 rounded-[4rem] p-16 max-w-3xl mx-auto shadow-2xl animate-in zoom-in duration-700 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-brand-gradient shadow-sm" />
                  {quizStep === 0 ? (
                    <div className="text-center space-y-12">
                      <div className="w-32 h-32 bg-brand-pink/5 rounded-[3rem] flex items-center justify-center mx-auto border border-brand-pink/10 shadow-inner">
                         <IconTrophy size={64} className="text-brand-pink animate-float" />
                      </div>
                      <div className="space-y-6">
                        <h2 className="text-5xl font-black text-slate-900 italic tracking-tight uppercase leading-tight">{activeQuiz.title}</h2>
                        <div className="flex flex-col space-y-2">
                           <p className="text-slate-400 font-medium text-xl max-w-sm mx-auto">Validate your knowledge before completing this learning path.</p>
                           <p className="text-brand-pink font-black text-[9px] uppercase tracking-[0.4em] italic animate-pulse">Multiple attempts available</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-center space-x-16">
                        <div className="text-center group">
                          <p className="text-6xl font-black text-slate-900 group-hover:text-brand-purple transition-colors tracking-tighter italic">{activeQuiz.questions.length}</p>
                          <p className="text-[9px] uppercase font-black tracking-widest text-slate-400 mt-2">Questions</p>
                        </div>
                        <div className="w-px h-16 bg-slate-100" />
                        <div className="text-center group">
                          <p className="text-6xl font-black text-slate-900 group-hover:text-brand-purple transition-colors tracking-tighter italic">MAX</p>
                          <p className="text-[9px] uppercase font-black tracking-widest text-slate-400 mt-2">Points</p>
                        </div>
                      </div>
                      <button 
                        onClick={handleStartQuiz}
                        className="w-full py-8 bg-brand-gradient text-white rounded-[2rem] font-black text-2xl uppercase tracking-[0.2em] hover:shadow-xl transition-all active:scale-95 italic"
                      >
                        Start Assessment
                      </button>
                    </div>
                  ) : quizStep > 0 && quizStep <= activeQuiz.questions.length ? (
                    <div className="space-y-16">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-brand-purple uppercase tracking-widest bg-brand-purple/5 px-6 py-3 rounded-full border border-brand-purple/10 italic">Quest {quizStep} of {activeQuiz.questions.length}</span>
                        <div className="h-3 flex-1 bg-slate-50 rounded-full mx-10 overflow-hidden p-0.5 border border-slate-100 shadow-inner">
                           <div className="h-full bg-brand-gradient rounded-full transition-all duration-700" style={{ width: `${(quizStep / activeQuiz.questions.length) * 100}%` }} />
                        </div>
                      </div>
                      <h3 className="text-4xl font-black leading-[1.05] italic tracking-tight uppercase text-slate-900">{activeQuiz.questions[quizStep-1].text}</h3>
                      <div className="space-y-4">
                        {activeQuiz.questions[quizStep-1].options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => setSelectedOption(oIdx)}
                            className={`w-full p-8 rounded-[2rem] text-left border-2 transition-all duration-500 group relative overflow-hidden ${selectedOption === oIdx ? 'bg-slate-50 border-brand-purple text-slate-900 shadow-xl' : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50'}`}
                          >
                            <div className="flex items-center space-x-6 relative z-10">
                              <span className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm transition-all duration-500 ${selectedOption === oIdx ? 'bg-brand-gradient text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}>
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="text-xl font-bold tracking-tight italic uppercase">{opt}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                      <button 
                        onClick={handleQuizProceed}
                        disabled={selectedOption === null}
                        className="w-full py-8 bg-brand-gradient disabled:opacity-30 disabled:grayscale text-white rounded-[2rem] font-black text-2xl uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl italic"
                      >
                        {quizStep === activeQuiz.questions.length ? 'Finalize Mastery' : 'Proceed'}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center space-y-12 animate-in zoom-in duration-700">
                      <div className="w-40 h-40 bg-emerald-50 rounded-[4rem] flex items-center justify-center mx-auto text-emerald-500 border border-emerald-100 shadow-inner">
                        <IconCheck size={80} className="animate-float" />
                      </div>
                      <div className="space-y-6">
                        <h2 className="text-6xl font-black italic tracking-tighter uppercase text-slate-900 leading-none">Assessment Clear</h2>
                        <p className="text-slate-400 font-medium text-xl">Well done! You have completed the validation for this course.</p>
                      </div>
                      <button 
                        onClick={handleNext}
                        className="w-full py-8 bg-slate-900 text-white rounded-[2rem] font-black text-2xl uppercase tracking-[0.2em] hover:bg-slate-800 transition-all active:scale-95 shadow-xl italic"
                      >
                        Resume Path
                      </button>
                    </div>
                  )}
                </div>
              )}
           </div>
        </div>
      </main>

      {/* Points Popup + Progress (B7) */}
      {showPointsPopup.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-700">
           <div className="bg-white border border-slate-100 p-20 rounded-[4rem] text-center shadow-2xl max-w-xl w-full transform animate-in zoom-in slide-in-from-bottom-24 duration-700 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-3 bg-brand-gradient" />
              <div className="w-32 h-32 bg-brand-gradient rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-xl shadow-brand-purple/30">
                 <IconTrophy size={64} className="text-white animate-float" />
              </div>
              <h3 className="text-5xl font-black italic mb-4 tracking-tighter uppercase text-slate-900 leading-tight">Reward Unlocked</h3>
              <p className="text-slate-400 font-black text-2xl mb-12 tracking-tight uppercase">
                Acquired <br />
                <span className="text-brand-gradient font-black text-8xl inline-block mt-4 italic">+{showPointsPopup.points} Pts</span>
              </p>
              
              <div className="space-y-4 mb-14 text-left px-4">
                 <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] italic">
                    <span>Rank Evolution: <span className="text-slate-900">{rankInfo.currentBadge.name}</span></span>
                    <span className="text-brand-pink">{rankInfo.nextBadge.name}</span>
                 </div>
                 <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200 shadow-inner">
                    <div 
                      className="h-full bg-brand-gradient rounded-full transition-all duration-1000 shadow-md shadow-brand-purple/20" 
                      style={{ width: `${rankInfo.progress}%` }} 
                    />
                 </div>
              </div>

              <button 
                onClick={() => setShowPointsPopup({ show: false, points: 0 })}
                className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-2xl uppercase tracking-[0.2em] hover:bg-slate-800 transition-all active:scale-95 shadow-xl italic"
              >
                Accept Points
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default FullScreenPlayer;
