
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { User, UserRole, Course } from './types';
import { db } from './services/db';

// Components
import ChatBot from './components/ChatBot';

// Views
import LoginSelection from './views/auth/LoginSelection';
import AdminLogin from './views/auth/AdminLogin';
import LearnerLogin from './views/auth/LearnerLogin';
import InstructorLogin from './views/auth/InstructorLogin';
import AdminDashboard from './views/backoffice/AdminDashboard';
import InstructorDashboard from './views/backoffice/InstructorDashboard';
import Dashboard from './views/backoffice/Dashboard';
import CourseForm from './views/backoffice/CourseForm';
import Reporting from './views/backoffice/Reporting';
import QuizBuilder from './views/backoffice/QuizBuilder';

import LearnerHome from './views/learner/LearnerHome';
import MyCourses from './views/learner/MyCourses';
import CourseDetail from './views/learner/CourseDetail';
import FullScreenPlayer from './views/player/FullScreenPlayer';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(db.getCurrentUser());

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    db.logout();
    setCurrentUser(null);
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        <Routes>
          {/* Auth Routes */}
          <Route path="/auth" element={<LoginSelection />} />
          <Route path="/auth/admin" element={<AdminLogin onLogin={handleLogin} />} />
          <Route path="/auth/learner" element={<LearnerLogin onLogin={handleLogin} />} />
          <Route path="/auth/instructor" element={<InstructorLogin onLogin={handleLogin} />} />

          {/* Backoffice Protected Routes */}
          <Route path="/backoffice/*" element={
            <ProtectedRoute user={currentUser} roles={[UserRole.ADMIN, UserRole.INSTRUCTOR]}>
              <BackofficeLayout user={currentUser!} onLogout={handleLogout} />
            </ProtectedRoute>
          }>
            <Route index element={currentUser?.role === UserRole.ADMIN ? <AdminDashboard /> : <InstructorDashboard />} />
            <Route path="courses" element={<Dashboard />} />
            <Route path="course/:id" element={<CourseForm />} />
            <Route path="course/:courseId/quiz/:quizId" element={<QuizBuilder />} />
            <Route path="reporting" element={<Reporting />} />
          </Route>

          {/* Learner Protected Routes */}
          <Route path="/learner/*" element={
            <LearnerLayout user={currentUser} onLogout={handleLogout} />
          }>
            <Route index element={<LearnerHome user={currentUser} />} />
            <Route path="my-courses" element={
              <ProtectedRoute user={currentUser} roles={[UserRole.LEARNER]}>
                <MyCourses user={currentUser!} />
              </ProtectedRoute>
            } />
            <Route path="course/:id" element={<CourseDetail user={currentUser} />} />
          </Route>

          {/* Full Screen Player */}
          <Route path="/learn/:courseId/lesson/:lessonId" element={
            <ProtectedRoute user={currentUser} roles={[UserRole.LEARNER]}>
              <FullScreenPlayer user={currentUser!} />
            </ProtectedRoute>
          } />

          {/* Default Route */}
          <Route path="*" element={<Navigate to="/learner" />} />
        </Routes>
        
        {/* Global ChatBot Integration */}
        <ChatBot />
      </div>
    </HashRouter>
  );
};

const ProtectedRoute: React.FC<{ user: User | null; roles: UserRole[]; children: React.ReactNode }> = ({ user, roles, children }) => {
  if (!user) {
    if (roles.includes(UserRole.LEARNER)) return <Navigate to="/auth/learner" />;
    if (roles.includes(UserRole.ADMIN)) return <Navigate to="/auth/admin" />;
    return <Navigate to="/auth/instructor" />;
  }
  if (!roles.includes(user.role)) return <Navigate to="/" />;
  return <>{children}</>;
};

const BackofficeLayout: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/backoffice', active: location.pathname === '/backoffice' },
    { label: 'Courses', path: '/backoffice/courses', active: location.pathname === '/backoffice/courses' },
    { label: 'Reporting', path: '/backoffice/reporting', active: location.pathname === '/backoffice/reporting' },
  ];

  return (
    <div className="flex h-screen" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f3e8ff 50%, #e0e7ff 100%)' }}>
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex flex-col">
        <div className="p-8 border-b border-slate-800">
           <div className="text-2xl font-black italic text-white">LearnSpace</div>
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">Backoffice Control</p>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-4">
          {navItems.map(item => (
            <Link 
              key={item.path} 
              to={item.path} 
              style={item.active ? { background: 'linear-gradient(to right, #8e2de2, #4a00e0)' } : {}}
              className={`flex items-center space-x-3 px-6 py-4 rounded-2xl transition ${item.active ? 'text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-6 bg-slate-800/50 p-3 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-brand-purple flex items-center justify-center font-black text-white">
              {user.name.charAt(0)}
            </div>
            <div className="truncate">
              <p className="text-xs font-black text-white">{user.name}</p>
              <p className="text-[10px] text-slate-500 uppercase font-black">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={() => { onLogout(); navigate('/learner'); }} 
            className="w-full text-center py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition"
          >
            Sign Out
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-10 max-w-7xl mx-auto">
          <React.Suspense fallback={<div className="flex items-center justify-center h-full"><div className="w-10 h-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin"></div></div>}>
            <Routes>
              <Route index element={user.role === UserRole.ADMIN ? <AdminDashboard /> : <InstructorDashboard />} />
              <Route path="courses" element={<Dashboard />} />
              <Route path="course/:id" element={<CourseForm />} />
              <Route path="course/:courseId/quiz/:quizId" element={<QuizBuilder />} />
              <Route path="reporting" element={<Reporting />} />
            </Routes>
          </React.Suspense>
        </div>
      </main>
    </div>
  );
};

const LearnerLayout: React.FC<{ user: User | null; onLogout: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-12">
            <Link to="/learner" className="text-2xl font-black italic text-brand-purple">LearnSpace</Link>
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/learner" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-brand-purple transition">Courses</Link>
              {user && <Link to="/learner/my-courses" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-brand-purple transition">My Learning</Link>}
            </nav>
          </div>
          <div className="flex items-center space-x-6">
            {user ? (
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 text-[10px] font-black text-brand-purple bg-brand-purple/5 px-4 py-2 rounded-full border border-brand-purple/10">
                  <span className="text-brand-pink">★</span>
                  <span>{user.points} Points</span>
                </div>
                <div className="relative group">
                   <div className="w-10 h-10 rounded-xl bg-brand-purple text-white flex items-center justify-center font-black cursor-pointer shadow-lg shadow-brand-purple/20">
                    {user.name.charAt(0)}
                  </div>
                  <div className="absolute right-0 mt-3 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 z-50">
                    <div className="px-5 py-3 border-b border-slate-50">
                      <p className="text-xs font-black text-slate-900 truncate">{user.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                    </div>
                    <div className="py-2">
                      {(user.role === UserRole.ADMIN || user.role === UserRole.INSTRUCTOR) && (
                        <Link to="/backoffice" className="block px-5 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 hover:text-brand-purple transition">Backoffice</Link>
                      )}
                      <button onClick={onLogout} className="w-full text-left px-5 py-2 text-[10px] font-black uppercase tracking-widest text-brand-pink transition">Logout</button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/auth" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition">Login</Link>
                <Link to="/auth/learner" style={{ background: 'linear-gradient(to right, #8e2de2, #4a00e0)' }} className="text-[10px] font-black uppercase tracking-widest text-white px-6 py-2.5 rounded-xl hover:shadow-lg transition active:scale-95">Register</Link>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f3e8ff 50%, #e0e7ff 100%)' }}>
        <Routes>
          <Route index element={<LearnerHome user={user} />} />
          <Route path="my-courses" element={
            <ProtectedRoute user={user} roles={[UserRole.LEARNER]}>
              <MyCourses user={user!} />
            </ProtectedRoute>
          } />
          <Route path="course/:id" element={<CourseDetail user={user} />} />
        </Routes>
      </main>
      <footer className="bg-white border-t border-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start space-y-4 text-center md:text-left">
            <p className="text-brand-purple font-black text-2xl italic">LearnSpace</p>
            <p className="text-slate-400 text-sm font-medium max-w-sm">The world's most comprehensive platform for mastering future technologies.</p>
          </div>
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
            &copy; 2024 LearnSpace LMS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
