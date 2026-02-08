
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../../services/db';
import { Course, Quiz, QuizQuestion } from '../../types';
// Fixed: Added IconEdit to the imports list to resolve "Cannot find name 'IconEdit'" error
import { 
  IconChevronLeft, IconPlus, IconTrash, 
  IconCheck, IconTrophy, IconX, IconEdit
} from '../../components/Icons';

const QuizBuilder: React.FC = () => {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'rewards'>('editor');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (courseId && quizId) {
      db.getCourseById(courseId).then(c => {
        if (c) {
          setCourse(c);
          const q = c.quizzes.find(item => item.id === quizId);
          if (q) {
            setQuiz({ ...q });
            if (q.questions.length > 0) setActiveQuestionId(q.questions[0].id);
          }
        }
      });
    }
  }, [courseId, quizId]);

  const saveToDb = async (updatedQuiz: Quiz) => {
    if (!course) return;
    setIsSaving(true);
    const updatedQuizzes = course.quizzes.map(q => q.id === quizId ? updatedQuiz : q);
    await db.saveCourse({ ...course, quizzes: updatedQuizzes });
    setQuiz({ ...updatedQuiz });
    setIsSaving(false);
  };

  const handleAddQuestion = () => {
    if (!quiz) return;
    const newQuestion: QuizQuestion = {
      id: `qq${Date.now()}`,
      text: 'What is the correct answer to this challenge?',
      options: ['Option A', 'Option B', 'Option C'],
      correctOptions: [0]
    };
    const updated = { ...quiz, questions: [...quiz.questions, newQuestion] };
    saveToDb(updated);
    setActiveQuestionId(newQuestion.id);
    setActiveTab('editor');
  };

  const handleUpdateQuestion = (updatedQ: QuizQuestion) => {
    if (!quiz) return;
    const updated = {
      ...quiz,
      questions: quiz.questions.map(q => q.id === updatedQ.id ? updatedQ : q)
    };
    saveToDb(updated);
  };

  const handleDeleteQuestion = (id: string) => {
    if (!quiz || !confirm('Permanently deconstruct this question?')) return;
    const filtered = quiz.questions.filter(q => q.id !== id);
    saveToDb({ ...quiz, questions: filtered });
    if (activeQuestionId === id) setActiveQuestionId(filtered[0]?.id || null);
  };

  if (!quiz || !course) return <div className="p-20 text-center animate-pulse text-slate-400 font-black italic">Syncing Quiz Protocol...</div>;

  const activeQuestion = quiz.questions.find(q => q.id === activeQuestionId);

  return (
    <div className="max-w-7xl mx-auto pb-20 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div className="flex items-center space-x-6">
          <Link to={`/backoffice/course/${course.id}`} className="p-4 hover:bg-white bg-slate-100 rounded-[1.5rem] transition text-brand-purple shadow-sm">
            <IconChevronLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-black italic tracking-tight text-slate-900">{quiz.title} Builder</h1>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Configuring Course Knowledge Gateway</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
           {isSaving && <span className="text-[10px] font-black text-brand-purple uppercase animate-pulse">Autosaving...</span>}
           <button 
             onClick={() => navigate(`/backoffice/course/${course.id}`)}
             className="px-8 py-3 bg-brand-gradient text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-brand-purple/20 transition-all active:scale-95"
           >
             Save & Exit
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 h-[700px]">
        {/* Left Panel: Question List (A7) */}
        <div className="lg:col-span-1 bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-purple-900/5 flex flex-col overflow-hidden">
          <div className="p-8 border-b border-slate-50">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Quiz Structure</h4>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
            {quiz.questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => { setActiveQuestionId(q.id); setActiveTab('editor'); }}
                className={`w-full p-5 text-left rounded-[1.5rem] transition-all flex items-center justify-between group border-2 ${activeQuestionId === q.id && activeTab === 'editor' ? 'bg-brand-purple/5 border-brand-purple/20 text-brand-purple shadow-lg shadow-purple-900/5' : 'bg-white border-transparent text-slate-600 hover:bg-slate-50'}`}
              >
                <div className="flex items-center space-x-4 truncate">
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-black ${activeQuestionId === q.id && activeTab === 'editor' ? 'bg-brand-purple text-white' : 'bg-slate-100 text-slate-400'}`}>{idx + 1}</span>
                  <span className="font-bold truncate text-sm italic">Question {idx + 1}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteQuestion(q.id); }}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-white rounded-lg text-slate-300 hover:text-brand-pink transition-all"
                >
                  <IconTrash size={14} />
                </button>
              </button>
            ))}
          </div>
          <div className="p-8 bg-slate-50/50 space-y-3">
             <button 
               onClick={handleAddQuestion}
               className="w-full flex items-center justify-center space-x-3 py-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-brand-purple hover:shadow-lg transition-all"
             >
                <IconPlus size={16} />
                <span>Add Question</span>
             </button>
             <button 
               onClick={() => setActiveTab('rewards')}
               className={`w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'rewards' ? 'bg-brand-gradient text-white shadow-xl shadow-brand-purple/20' : 'bg-white border border-slate-100 text-slate-600 hover:text-brand-purple'}`}
             >
                <IconTrophy size={16} />
                <span>Rewards Engine</span>
             </button>
          </div>
        </div>

        {/* Right Panel: Editor (A7) */}
        <div className="lg:col-span-3 bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-purple-900/5 flex flex-col overflow-hidden">
          <div className="p-10 flex-1 overflow-y-auto scrollbar-hide">
            {activeTab === 'rewards' ? (
              <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in duration-500">
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-amber-50 rounded-[2rem] flex items-center justify-center mx-auto text-amber-500 border border-amber-100 shadow-xl shadow-amber-900/5">
                    <IconTrophy size={40} />
                  </div>
                  <h2 className="text-3xl font-black italic text-slate-900">Tiered Rewards (A7)</h2>
                  <p className="text-slate-400 font-medium max-w-sm mx-auto">Configure XP grants based on how many attempts a learner takes to solve the gate.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[
                    { key: 'firstTry', label: 'First try → X points', color: 'bg-emerald-50 text-emerald-600' },
                    { key: 'secondTry', label: 'Second try → Y points', color: 'bg-blue-50 text-blue-600' },
                    { key: 'thirdTry', label: 'Third try → Z points', color: 'bg-amber-50 text-amber-600' },
                    { key: 'fourthPlus', label: 'Fourth try and more → W points', color: 'bg-slate-50 text-slate-600' },
                  ].map(tier => (
                    <div key={tier.key} className="p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm space-y-6">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{tier.label}</p>
                      <div className="flex items-center space-x-4">
                        <input 
                          type="number" 
                          className={`w-full px-6 py-4 rounded-2xl font-black text-2xl border-none focus:ring-4 focus:ring-brand-purple/5 transition-all ${tier.color}`}
                          value={quiz.rewards[tier.key as keyof typeof quiz.rewards]}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            saveToDb({ ...quiz, rewards: { ...quiz.rewards, [tier.key]: val } });
                          }}
                        />
                        <span className="font-black text-slate-300 italic text-xl">XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeQuestion ? (
              <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in duration-500">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Question text (A7)</label>
                   <textarea 
                    className="w-full p-8 bg-slate-50 border-none rounded-[2.5rem] focus:ring-4 focus:ring-brand-purple/10 transition-all font-bold text-xl italic text-slate-900 leading-tight"
                    value={activeQuestion.text}
                    onChange={(e) => handleUpdateQuestion({ ...activeQuestion, text: e.target.value })}
                    placeholder="Enter the critical question..."
                   />
                </div>

                <div className="space-y-6">
                   <div className="flex items-center justify-between">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Multiple options (add new option)</label>
                     <p className="text-[10px] font-black text-brand-purple italic uppercase tracking-widest">Mark correct option(s)</p>
                   </div>
                   <div className="space-y-4">
                      {activeQuestion.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center space-x-4 animate-in slide-in-from-left-4" style={{ animationDelay: `${oIdx * 100}ms` }}>
                          <button 
                            onClick={() => {
                              const current = [...activeQuestion.correctOptions];
                              const existsIdx = current.indexOf(oIdx);
                              if (existsIdx >= 0) current.splice(existsIdx, 1);
                              else current.push(oIdx);
                              handleUpdateQuestion({ ...activeQuestion, correctOptions: current });
                            }}
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all border-4 ${activeQuestion.correctOptions.includes(oIdx) ? 'bg-emerald-500 border-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-white border-slate-100 text-slate-200'}`}
                          >
                            <IconCheck size={24} />
                          </button>
                          <input 
                            type="text" 
                            className="flex-1 px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-brand-purple/5 transition-all font-bold text-slate-700"
                            value={opt}
                            onChange={(e) => {
                              const opts = [...activeQuestion.options];
                              opts[oIdx] = e.target.value;
                              handleUpdateQuestion({ ...activeQuestion, options: opts });
                            }}
                          />
                          <button 
                            onClick={() => {
                              const opts = [...activeQuestion.options];
                              opts.splice(oIdx, 1);
                              const corrects = activeQuestion.correctOptions.filter(i => i !== oIdx).map(i => i > oIdx ? i - 1 : i);
                              handleUpdateQuestion({ ...activeQuestion, options: opts, correctOptions: corrects });
                            }}
                            className="p-4 text-slate-200 hover:text-brand-pink transition-colors"
                          >
                            <IconTrash size={20} />
                          </button>
                        </div>
                      ))}
                   </div>
                   <button 
                    onClick={() => handleUpdateQuestion({ ...activeQuestion, options: [...activeQuestion.options, 'New Choice'] })}
                    className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[2rem] text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 hover:border-brand-purple/20 hover:text-brand-purple transition-all active:scale-95 flex items-center justify-center space-x-3"
                   >
                     <IconPlus size={20}/>
                     <span>Add Choice</span>
                   </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                 <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center text-slate-200">
                   <IconEdit size={48} />
                 </div>
                 <div>
                   <h3 className="text-xl font-black italic text-slate-400">Blueprint Empty</h3>
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Select a stage or initiate a new question</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizBuilder;
