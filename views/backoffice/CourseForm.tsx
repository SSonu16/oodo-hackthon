
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/db';
import { Course, Lesson, LessonType, Visibility, AccessRule, Quiz, Attachment, User } from '../../types';
import { 
  IconChevronLeft, IconPlus, IconEdit, IconTrash, 
  IconPlay, IconFile, IconImage, IconCheck, IconShare, IconTrophy,
  IconX, IconSend, IconUser, IconMore
} from '../../components/Icons';

const CourseForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'description' | 'options' | 'quiz'>('content');
  
  // Lesson Editor Modal
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Partial<Lesson> | null>(null);
  const [lessonTab, setLessonTab] = useState<'content' | 'description' | 'attachments'>('content');

  // Menu state for 3-dot
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Wizards
  const [showAttendeeWizard, setShowAttendeeWizard] = useState(false);
  const [showContactWizard, setShowContactWizard] = useState(false);
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  const [instructors, setInstructors] = useState<User[]>([]);

  useEffect(() => {
    if (id) {
      db.getCourseById(id).then(data => {
        if (data) setCourse({ ...data });
      });
    }
    db.getInstructors().then(setInstructors);
  }, [id]);

  const save = async (updatedCourse: Course) => {
    setCourse({ ...updatedCourse });
    await db.saveCourse(updatedCourse);
  };

  const handleTogglePublished = () => {
    if (!course) return;
    save({ ...course, isPublished: !course.isPublished });
  };

  const handleDeleteLesson = (lessonId: string) => {
    if (!course || !confirm('Are you sure you want to delete this lesson?')) return;
    const lessons = course.lessons.filter(l => l.id !== lessonId);
    save({ ...course, lessons, lessonCount: lessons.length });
    setActiveMenuId(null);
  };

  const handleOpenLessonModal = (lesson?: Lesson) => {
    setEditingLesson(lesson || {
      id: `l${Date.now()}`,
      title: '',
      type: LessonType.VIDEO,
      description: '',
      attachments: [],
      allowDownload: true
    });
    setLessonTab('content');
    setShowLessonModal(true);
    setActiveMenuId(null);
  };

  const handleSaveLesson = () => {
    if (!course || !editingLesson || !editingLesson.title) {
        if (!editingLesson?.title) alert("Lesson title is required");
        return;
    }
    const lessons = [...course.lessons];
    const index = lessons.findIndex(l => l.id === editingLesson.id);
    if (index >= 0) {
      lessons[index] = editingLesson as Lesson;
    } else {
      lessons.push(editingLesson as Lesson);
    }
    save({ ...course, lessons, lessonCount: lessons.length });
    setShowLessonModal(false);
  };

  const handleAddQuiz = () => {
    if (!course) return;
    const newQuiz: Quiz = {
      id: `q${Date.now()}`,
      title: 'New Quiz Assessment',
      questions: [
        {
          id: `qq${Date.now()}`,
          text: 'Welcome to the first challenge. Is this an exciting start?',
          options: ['Yes, absolutely!', 'I am ready.', 'Let\'s go!'],
          correctOptions: [0]
        }
      ],
      rewards: { firstTry: 10, secondTry: 5, thirdTry: 2, fourthPlus: 1 }
    };
    const updated = { ...course, quizzes: [...course.quizzes, newQuiz] };
    save(updated);
    navigate(`/backoffice/course/${course.id}/quiz/${newQuiz.id}`);
  };

  const handleDeleteQuiz = (quizId: string) => {
    if (!course || !confirm('Are you certain you want to permanently delete this quiz? This action cannot be undone.')) return;
    const updatedQuizzes = course.quizzes.filter(q => q.id !== quizId);
    save({ ...course, quizzes: updatedQuizzes });
  };

  const handleAddAttachment = (type: 'FILE' | 'LINK') => {
    if (!editingLesson) return;
    const newAttachment: Attachment = {
      id: `att${Date.now()}`,
      name: type === 'LINK' ? 'External Link' : 'Resource File',
      type: type,
      url: ''
    };
    setEditingLesson({
      ...editingLesson,
      attachments: [...(editingLesson.attachments || []), newAttachment]
    });
  };

  const handleInvite = () => {
    if (!attendeeEmail) return;
    alert(`Invitation sent to ${attendeeEmail}`);
    setAttendeeEmail('');
    setShowAttendeeWizard(false);
  };

  const handleBroadcast = () => {
    if (!broadcastMessage) return;
    alert(`Broadcast message sent to all attendees!`);
    setBroadcastMessage('');
    setShowContactWizard(false);
  };

  if (!course) return <div className="p-12 text-center text-slate-500 font-black italic animate-pulse">Syncing with LearnSpace cloud...</div>;

  return (
    <div className="max-w-7xl mx-auto pb-20 animate-in fade-in duration-500" onClick={() => setActiveMenuId(null)}>
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div className="flex items-center space-x-6">
          <Link to="/backoffice/courses" className="p-4 hover:bg-white bg-slate-100 rounded-[1.5rem] transition text-brand-purple shadow-sm">
            <IconChevronLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-black italic tracking-tight text-slate-900">{course.title || 'Draft Course'}</h1>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Course Architect Mode</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-4 bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm mr-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Public visibility</span>
            <button 
              onClick={handleTogglePublished}
              className={`w-14 h-7 rounded-full transition-all duration-300 relative shadow-inner ${course.isPublished ? 'bg-brand-purple' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-md ${course.isPublished ? 'right-1' : 'left-1'}`} />
            </button>
          </div>
          <button 
             onClick={() => navigate(`/learner/course/${course.id}`)}
             className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-600 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition shadow-sm flex items-center space-x-2"
          >
            <IconPlay size={14} />
            <span>Preview</span>
          </button>
          <button 
             onClick={() => setShowAttendeeWizard(true)}
             className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-600 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition shadow-sm flex items-center space-x-2"
          >
            <IconUser size={14} />
            <span>Add Attendees</span>
          </button>
          <button 
             onClick={() => setShowContactWizard(true)}
             className="px-8 py-3 text-[10px] font-black uppercase tracking-widest text-white bg-brand-gradient rounded-2xl hover:shadow-xl transition-all shadow-brand-purple/20 active:scale-95 flex items-center space-x-2"
          >
            <IconSend size={14} />
            <span>Contact Attendees</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: General Info */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-purple-900/5 space-y-8">
            <h3 className="font-black text-slate-900 italic text-xl">Identity</h3>
            <div className="aspect-video bg-slate-50 rounded-[2rem] flex items-center justify-center border-4 border-dashed border-slate-200 relative overflow-hidden group">
              {course.imageUrl ? (
                <img src={course.imageUrl} className="w-full h-full object-cover" alt="Course" />
              ) : (
                <div className="text-center">
                  <IconImage size={40} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Upload Visual Identity</p>
                </div>
              )}
              <label className="absolute inset-0 bg-brand-purple/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-all duration-500 backdrop-blur-sm">
                <span className="text-white text-[10px] font-black uppercase tracking-widest">Swap Image</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => save({ ...course, imageUrl: ev.target?.result as string });
                    reader.readAsDataURL(file);
                  }
                }} />
              </label>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Title (Required) *</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 transition-all font-bold"
                  value={course.title}
                  onChange={(e) => save({ ...course, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Website URL (Required when live) *</label>
                <input 
                  type="text" 
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 transition-all font-bold"
                  value={course.website || ''}
                  onChange={(e) => save({ ...course, website: e.target.value })}
                  placeholder="https://learnspace.com/mastery"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Tabs */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-purple-900/5 overflow-hidden flex flex-col h-full">
            <div className="flex border-b border-slate-50 bg-slate-50/30">
              {[
                { id: 'content', label: 'Content' },
                { id: 'description', label: 'Description' },
                { id: 'options', label: 'Options' },
                { id: 'quiz', label: 'Quiz' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-8 py-6 text-[10px] font-black uppercase tracking-widest transition-all border-b-4 flex-1 ${activeTab === tab.id ? 'border-brand-purple text-brand-purple bg-white' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-100/50'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-10 flex-1 min-h-[600px]">
              {activeTab === 'content' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xl font-black italic text-slate-900">Curriculum Structure</h4>
                    <button 
                      onClick={() => handleOpenLessonModal()}
                      className="px-6 py-2 bg-brand-purple/10 text-brand-purple text-[10px] font-black rounded-full uppercase tracking-widest hover:bg-brand-purple hover:text-white transition-all flex items-center space-x-2"
                    >
                      <IconPlus size={14} />
                      <span>Add Module</span>
                    </button>
                  </div>
                  {course.lessons.length === 0 ? (
                    <div className="text-center py-24 bg-slate-50 rounded-[2.5rem] border-4 border-dashed border-slate-100">
                      <p className="text-slate-400 font-bold italic">Curriculum is empty. Build your learning path.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {course.lessons.map((lesson, idx) => (
                        <div key={lesson.id} className="flex items-center justify-between p-5 border-2 border-slate-50 rounded-[2rem] hover:border-brand-purple/20 hover:shadow-lg transition-all bg-white group relative">
                          <div className="flex items-center space-x-5">
                            <span className="text-xs font-black text-slate-300 w-6 text-center">{idx + 1}</span>
                            <div className={`p-4 rounded-2xl shadow-sm transition-all group-hover:scale-110 ${
                              lesson.type === LessonType.VIDEO ? 'bg-pink-50 text-pink-500' :
                              lesson.type === LessonType.DOCUMENT ? 'bg-purple-50 text-purple-500' :
                              lesson.type === LessonType.IMAGE ? 'bg-emerald-50 text-emerald-500' :
                              'bg-amber-50 text-amber-500'
                            }`}>
                              {lesson.type === LessonType.VIDEO ? <IconPlay size={18}/> : 
                               lesson.type === LessonType.DOCUMENT ? <IconFile size={18}/> : 
                               lesson.type === LessonType.IMAGE ? <IconImage size={18}/> : <IconTrophy size={18}/>}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 group-hover:text-brand-purple transition">{lesson.title}</p>
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{lesson.type}</p>
                            </div>
                          </div>
                          <div className="relative">
                            <button 
                              onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === lesson.id ? null : lesson.id); }}
                              className="p-3 text-slate-400 hover:text-brand-purple hover:bg-slate-50 rounded-xl transition"
                            >
                              <IconMore size={20} />
                            </button>
                            {activeMenuId === lesson.id && (
                              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in duration-200">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleOpenLessonModal(lesson); }}
                                  className="w-full text-left px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-brand-purple flex items-center space-x-3"
                                >
                                  <IconEdit size={16} />
                                  <span>Edit</span>
                                </button>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleDeleteLesson(lesson.id); }}
                                  className="w-full text-left px-6 py-3 text-sm font-bold text-brand-pink hover:bg-slate-50 flex items-center space-x-3"
                                >
                                  <IconTrash size={16} />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'description' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Overview Context</label>
                  <textarea 
                    className="w-full h-96 p-8 bg-slate-50 border-none rounded-[2.5rem] focus:ring-4 focus:ring-brand-purple/10 transition-all font-medium text-slate-600 leading-relaxed"
                    placeholder="Provide a compelling overview for your learners..."
                    value={course.description}
                    onChange={(e) => save({ ...course, description: e.target.value })}
                  />
                </div>
              )}

              {activeTab === 'options' && (
                <div className="space-y-12 animate-in fade-in duration-300">
                  <div className="space-y-6">
                    <h4 className="text-xl font-black italic text-slate-900">Visibility</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {[
                        { id: Visibility.EVERYONE, label: 'Everyone', desc: 'Visible to guests & members' },
                        { id: Visibility.SIGNED_IN, label: 'Signed In', desc: 'Only visible to logged-in users' }
                      ].map(v => (
                        <button 
                          key={v.id}
                          onClick={() => save({ ...course, visibility: v.id })}
                          className={`p-8 rounded-[2.5rem] text-left transition-all border-4 ${course.visibility === v.id ? 'border-brand-purple bg-brand-purple/5 shadow-xl shadow-purple-900/5' : 'border-slate-50 bg-white hover:border-slate-200'}`}
                        >
                          <p className={`font-black text-lg italic ${course.visibility === v.id ? 'text-brand-purple' : 'text-slate-900'}`}>{v.label}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">{v.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-xl font-black italic text-slate-900">Access Rule</h4>
                    <div className="space-y-4">
                      {[
                        { id: AccessRule.OPEN, label: 'Open', desc: 'Anyone can start immediately' },
                        { id: AccessRule.INVITATION, label: 'On Invitation', desc: 'Requires manual admin approval' },
                        { id: AccessRule.PAYMENT, label: 'On Payment', desc: 'Secure purchase via gateway' },
                      ].map(rule => (
                        <div 
                          key={rule.id} 
                          onClick={() => save({ ...course, accessRule: rule.id as AccessRule })}
                          className={`flex items-center p-6 rounded-[2rem] border-2 cursor-pointer transition-all ${course.accessRule === rule.id ? 'border-brand-purple bg-brand-purple/5' : 'border-slate-50 bg-white hover:border-slate-100'}`}
                        >
                          <div className={`w-6 h-6 rounded-full border-4 transition-all mr-6 ${course.accessRule === rule.id ? 'border-brand-purple bg-white scale-110' : 'border-slate-200'}`} />
                          <div className="flex-1">
                            <span className={`text-sm font-black italic ${course.accessRule === rule.id ? 'text-brand-purple' : 'text-slate-900'}`}>{rule.label}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mt-1">{rule.desc}</span>
                          </div>
                        </div>
                      ))}
                      {course.accessRule === AccessRule.PAYMENT && (
                        <div className="p-8 bg-slate-50 rounded-[2rem] border-2 border-slate-100 animate-in slide-in-from-top-4 mt-6">
                           <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Price (USD)</label>
                           <div className="relative max-w-[200px]">
                             <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400">$</span>
                             <input 
                              type="number" 
                              className="w-full pl-10 pr-6 py-4 bg-white border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 transition-all font-black text-xl"
                              value={course.price || 0}
                              onChange={(e) => save({ ...course, price: parseFloat(e.target.value) || 0 })}
                            />
                           </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-xl font-black italic text-slate-900">Course Admin</h4>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Responsible Person</label>
                      <select 
                        className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 transition-all font-bold appearance-none cursor-pointer"
                        value={course.responsibleId}
                        onChange={(e) => save({ ...course, responsibleId: e.target.value })}
                      >
                        {instructors.map(inst => (
                          <option key={inst.id} value={inst.id}>{inst.name} ({inst.email})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                   <div className="flex items-center justify-between">
                    <h4 className="text-xl font-black italic text-slate-900">Linked Quizzes (A6)</h4>
                    <button 
                      onClick={handleAddQuiz}
                      className="px-6 py-2 bg-brand-purple/10 text-brand-purple text-[10px] font-black rounded-full uppercase tracking-widest hover:bg-brand-purple hover:text-white transition-all flex items-center space-x-2"
                    >
                      <IconPlus size={14} />
                      <span>Add Quiz</span>
                    </button>
                  </div>
                  {course.quizzes.length === 0 ? (
                    <div className="text-center py-24 bg-slate-50 rounded-[2.5rem] border-4 border-dashed border-slate-100">
                      <p className="text-slate-400 font-bold italic">No active assessments. Attach a quiz to evaluate your learners.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {course.quizzes.map((quiz) => (
                        <div key={quiz.id} className="flex items-center justify-between p-6 border-2 border-slate-50 rounded-[2rem] hover:border-brand-purple/20 hover:shadow-lg transition-all bg-white group">
                          <div className="flex items-center space-x-5">
                            <div className="p-4 bg-amber-50 text-amber-500 rounded-2xl shadow-sm transition-all group-hover:scale-110">
                              <IconTrophy size={18}/>
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 group-hover:text-brand-purple transition">{quiz.title}</p>
                              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{quiz.questions.length} Question Gateways</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button 
                              onClick={() => navigate(`/backoffice/course/${course.id}/quiz/${quiz.id}`)} 
                              className="p-3 bg-slate-50 text-slate-400 hover:text-brand-purple rounded-xl transition shadow-sm"
                              title="Edit Quiz Builder"
                            >
                              <IconEdit size={16}/>
                            </button>
                            <button 
                              onClick={() => handleDeleteQuiz(quiz.id)} 
                              className="p-3 bg-slate-50 text-slate-400 hover:text-brand-pink rounded-xl transition shadow-sm"
                              title="Delete Quiz"
                            >
                              <IconTrash size={16}/>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Editor Modal */}
      {showLessonModal && editingLesson && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in" onClick={(e) => e.stopPropagation()}>
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in duration-300">
            <div className="px-10 py-8 bg-slate-50 flex items-center justify-between border-b border-slate-100">
               <div>
                 <h2 className="text-2xl font-black italic text-slate-900">{editingLesson.id ? 'Refine Lesson' : 'Create Module'}</h2>
               </div>
               <button onClick={() => setShowLessonModal(false)} className="p-3 hover:bg-white rounded-2xl transition-all text-slate-400 hover:text-brand-pink shadow-sm">
                 <IconX size={24} />
               </button>
            </div>

            <div className="flex border-b border-slate-50 px-10">
              {[
                { id: 'content', label: '1. Content' },
                { id: 'description', label: '2. Description' },
                { id: 'attachments', label: '3. Additional Attachments' }
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setLessonTab(tab.id as any)}
                  className={`px-8 py-6 text-[10px] font-black uppercase tracking-widest transition-all border-b-4 ${lessonTab === tab.id ? 'border-brand-purple text-brand-purple' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
              {lessonTab === 'content' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-in fade-in">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Lesson Title *</label>
                      <input 
                        type="text" 
                        required
                        className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 font-bold"
                        value={editingLesson.title}
                        onChange={(e) => setEditingLesson({ ...editingLesson, title: e.target.value })}
                        placeholder="e.g. Intro to UX"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Responsible (Optional)</label>
                      <select 
                        className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 font-bold appearance-none cursor-pointer"
                        value={editingLesson.responsibleId || ''}
                        onChange={(e) => setEditingLesson({ ...editingLesson, responsibleId: e.target.value })}
                      >
                        <option value="">None Selected</option>
                        {instructors.map(inst => (
                          <option key={inst.id} value={inst.id}>{inst.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Lesson Type Selector</label>
                      <div className="grid grid-cols-4 gap-2">
                        {[LessonType.VIDEO, LessonType.DOCUMENT, LessonType.IMAGE, LessonType.QUIZ].map(type => (
                          <button 
                            key={type}
                            onClick={() => setEditingLesson({ ...editingLesson, type })}
                            className={`px-2 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest border-2 transition-all flex flex-col items-center justify-center space-y-2 ${editingLesson.type === type ? 'bg-brand-purple border-brand-purple text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                          >
                            {type === LessonType.VIDEO ? <IconPlay size={16}/> : 
                             type === LessonType.DOCUMENT ? <IconFile size={16}/> : 
                             type === LessonType.IMAGE ? <IconImage size={16}/> : <IconTrophy size={16}/>}
                            <span>{type}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-6">
                      {editingLesson.type === LessonType.VIDEO ? (
                        <div className="space-y-4 animate-in slide-in-from-top-2">
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Video URL (YouTube/Drive)</label>
                            <input 
                              type="text"
                              placeholder="https://youtube.com/..."
                              className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl focus:ring-2 focus:ring-brand-purple/20 text-sm font-medium"
                              value={editingLesson.contentUrl || ''}
                              onChange={(e) => setEditingLesson({ ...editingLesson, contentUrl: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Duration</label>
                            <input 
                              type="text"
                              placeholder="e.g. 15m"
                              className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl focus:ring-2 focus:ring-brand-purple/20 text-sm font-medium"
                              value={editingLesson.duration || ''}
                              onChange={(e) => setEditingLesson({ ...editingLesson, duration: e.target.value })}
                            />
                          </div>
                        </div>
                      ) : editingLesson.type === LessonType.DOCUMENT ? (
                        <div className="space-y-4 animate-in slide-in-from-top-2">
                           <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Document Configuration</p>
                           <div className="flex flex-col space-y-4">
                              <div className="relative">
                                <button className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition border-dashed border-2">Upload File</button>
                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) setEditingLesson({...editingLesson, contentUrl: file.name});
                                }} />
                              </div>
                              <label className="flex items-center space-x-3 cursor-pointer p-4 bg-white rounded-2xl border border-slate-100">
                                <input 
                                  type="checkbox" 
                                  checked={editingLesson.allowDownload}
                                  onChange={(e) => setEditingLesson({ ...editingLesson, allowDownload: e.target.checked })}
                                  className="w-5 h-5 text-brand-purple rounded-lg focus:ring-brand-purple border-slate-200"
                                />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Allow Download</span>
                              </label>
                           </div>
                        </div>
                      ) : editingLesson.type === LessonType.IMAGE ? (
                        <div className="space-y-4 animate-in slide-in-from-top-2">
                           <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Image Configuration</p>
                           <div className="flex flex-col space-y-4">
                              <div className="relative">
                                <button className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition border-dashed border-2">Upload Image</button>
                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) setEditingLesson({...editingLesson, contentUrl: file.name});
                                }} />
                              </div>
                              <label className="flex items-center space-x-3 cursor-pointer p-4 bg-white rounded-2xl border border-slate-100">
                                <input 
                                  type="checkbox" 
                                  checked={editingLesson.allowDownload}
                                  onChange={(e) => setEditingLesson({ ...editingLesson, allowDownload: e.target.checked })}
                                  className="w-5 h-5 text-brand-purple rounded-lg focus:ring-brand-purple border-slate-200"
                                />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Allow Download</span>
                              </label>
                           </div>
                        </div>
                      ) : (
                        <div className="space-y-4 animate-in slide-in-from-top-2 text-center p-4">
                           <IconTrophy size={40} className="mx-auto text-brand-pink mb-4" />
                           <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest">Quiz Module</p>
                           <p className="text-[10px] text-slate-400 mt-2">Ensure the module title matches an existing quiz title for seamless integration.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {lessonTab === 'description' && (
                <div className="space-y-6 animate-in fade-in">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lesson Body</label>
                  <textarea 
                    className="w-full h-80 p-8 bg-slate-50 border-none rounded-[2.5rem] focus:ring-4 focus:ring-brand-purple/10 transition-all font-medium text-slate-600 leading-relaxed"
                    placeholder="Rich text description for your learners..."
                    value={editingLesson.description || ''}
                    onChange={(e) => setEditingLesson({ ...editingLesson, description: e.target.value })}
                  />
                </div>
              )}

              {lessonTab === 'attachments' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-black italic text-slate-900">Resource Pool</h4>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleAddAttachment('FILE')}
                        className="px-4 py-2 bg-slate-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-600 rounded-xl hover:bg-white transition flex items-center space-x-2"
                      >
                        <IconPlus size={14} />
                        <span>Add File</span>
                      </button>
                      <button 
                        onClick={() => handleAddAttachment('LINK')}
                        className="px-4 py-2 bg-slate-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-600 rounded-xl hover:bg-white transition flex items-center space-x-2"
                      >
                        <IconPlus size={14} />
                        <span>Add URL</span>
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {editingLesson.attachments?.map((att, aIdx) => (
                      <div key={att.id} className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 p-5 bg-slate-50 rounded-3xl border border-slate-100">
                        <div className={`p-3 rounded-xl ${att.type === 'LINK' ? 'bg-blue-50 text-blue-500' : 'bg-emerald-50 text-emerald-500'}`}>
                          {att.type === 'LINK' ? <IconSend size={16} /> : <IconFile size={16} />}
                        </div>
                        <input 
                          type="text" 
                          placeholder="Resource Name"
                          className="flex-1 w-full px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold"
                          value={att.name}
                          onChange={(e) => {
                            const atts = [...(editingLesson.attachments || [])];
                            atts[aIdx].name = e.target.value;
                            setEditingLesson({ ...editingLesson, attachments: atts });
                          }}
                        />
                        <div className="flex-[2] w-full relative">
                          {att.type === 'LINK' ? (
                            <input 
                              type="text"
                              placeholder="URL (https://...)"
                              className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-medium"
                              value={att.url}
                              onChange={(e) => {
                                const atts = [...(editingLesson.attachments || [])];
                                atts[aIdx].url = e.target.value;
                                setEditingLesson({ ...editingLesson, attachments: atts });
                              }}
                            />
                          ) : (
                            <div className="flex items-center space-x-2">
                                <input 
                                  type="text"
                                  readOnly
                                  placeholder="Pending Upload"
                                  className="flex-1 px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-medium"
                                  value={att.url}
                                />
                                <div className="relative">
                                  <button className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm">Upload</button>
                                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const atts = [...(editingLesson.attachments || [])];
                                      atts[aIdx].url = file.name;
                                      setEditingLesson({ ...editingLesson, attachments: atts });
                                    }
                                  }} />
                                </div>
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => {
                            const atts = editingLesson.attachments?.filter(a => a.id !== att.id);
                            setEditingLesson({ ...editingLesson, attachments: atts });
                          }}
                          className="p-3 bg-white text-slate-300 hover:text-brand-pink transition-colors rounded-xl border border-slate-100"
                        >
                          <IconTrash size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-10 py-8 bg-slate-50 border-t border-slate-100 flex justify-end space-x-4">
               <button onClick={() => setShowLessonModal(false)} className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 transition">Discard</button>
               <button onClick={handleSaveLesson} className="px-12 py-4 bg-brand-gradient text-white rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] shadow-xl shadow-brand-purple/20 transition active:scale-95">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Wizards */}
      {showAttendeeWizard && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in" onClick={() => setShowAttendeeWizard(false)}>
           <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md p-10 animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                 <h2 className="text-2xl font-black italic text-slate-900">Direct Enrollment</h2>
                 <button onClick={() => setShowAttendeeWizard(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"><IconX size={20} /></button>
              </div>
              <div className="space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Learner Email Address</label>
                    <input 
                      type="email" 
                      className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 font-bold"
                      value={attendeeEmail}
                      onChange={(e) => setAttendeeEmail(e.target.value)}
                    />
                 </div>
                 <button onClick={handleInvite} className="w-full py-4 bg-brand-gradient text-white rounded-2xl font-black uppercase tracking-widest text-xs transition active:scale-95">Dispatch Enrollment Link</button>
              </div>
           </div>
        </div>
      )}

      {showContactWizard && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in" onClick={() => setShowContactWizard(false)}>
           <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                 <h2 className="text-2xl font-black italic text-slate-900">Mass Communication</h2>
                 <button onClick={() => setShowContactWizard(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"><IconX size={20} /></button>
              </div>
              <div className="space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Message Body (Broadcast to all learners)</label>
                    <textarea 
                      className="w-full h-40 px-6 py-5 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/10 font-medium text-slate-600"
                      value={broadcastMessage}
                      onChange={(e) => setBroadcastMessage(e.target.value)}
                    />
                 </div>
                 <button onClick={handleBroadcast} className="w-full py-4 bg-brand-gradient text-white rounded-2xl font-black uppercase tracking-widest text-xs transition active:scale-95 flex items-center justify-center space-x-2">
                    <IconSend size={16} />
                    <span>Send Announcement</span>
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CourseForm;
