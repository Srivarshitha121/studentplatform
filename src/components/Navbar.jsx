import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, User as UserIcon, LayoutDashboard, BookOpen, 
  Code, MessageSquare, Trophy, PieChart, Award, Settings,
  Users, ClipboardList, Menu, X, Sparkles
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Skip rendering if not logged in
  if (!user) return null;

  const isTeacher = user.role === 'teacher';
  const dashboardPath = isTeacher ? '/teacher/dashboard' : '/student/dashboard';

  const NavLink = ({ to, icon: Icon, children, mobile = false }) => {
    const isActive = location.pathname === to;
    return (
      <Link 
        to={to} 
        onClick={() => setIsMenuOpen(false)}
        className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${
          isActive 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
            : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
        } ${mobile ? 'w-full mb-2' : ''}`}
      >
        <Icon size={18} className="mr-3" />
        {children}
      </Link>
    );
  };

  return (
    <nav className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-700 px-6 py-4 sticky top-0 z-[100]">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo & Brand */}
        <Link to={dashboardPath} className="flex items-center space-x-3 group">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 group-hover:rotate-12 transition-transform">
            <Code className="text-white" size={24} />
          </div>
          <span className="text-xl font-black text-gray-800 dark:text-white tracking-tighter">Adaptive<span className="text-indigo-600">LMS</span></span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center space-x-1">
          {isTeacher ? (
            <>
              <NavLink to="/teacher/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
              <NavLink to="/teacher/students" icon={Users}>Students</NavLink>
              <NavLink to="/teacher/courses" icon={BookOpen}>Programs</NavLink>
              <NavLink to="/teacher/doubts" icon={ClipboardList}>Forum Mod</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/student/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
              <NavLink to="/student/courses" icon={BookOpen}>Courses</NavLink>
              <NavLink to="/student/playground" icon={Code}>Playground</NavLink>
              <NavLink to="/student/forum" icon={MessageSquare}>Forum</NavLink>
              <NavLink to="/student/leaderboard" icon={Trophy}>Ranking</NavLink>
              <NavLink to="/student/tests" icon={ClipboardList}>Tests</NavLink>
              <NavLink to="/student/analytics" icon={PieChart}>Analytics</NavLink>
            </>
          )}
        </div>

        {/* User Profile & Actions */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-3 px-4 py-2 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-700">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black overflow-hidden uppercase">
               {user.displayName?.charAt(0) || <UserIcon size={16} />}
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black text-gray-800 dark:text-white leading-none uppercase tracking-tight">{user.displayName || 'User'}</p>
              <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mt-1">{user.role}</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="hidden md:flex p-2.5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-sm"
            title="Sign Out"
          >
            <LogOut size={20} />
          </button>

          {/* Mobile Hamburger Toggle */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[73px] bg-white dark:bg-gray-900 z-[99] animate-in slide-in-from-right duration-300 overflow-y-auto pb-10">
          <div className="p-6 space-y-4">
            <div className="flex items-center space-x-4 mb-8 bg-indigo-50 dark:bg-indigo-900/20 p-5 rounded-[2rem]">
               <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-indigo-100">
                 {user.displayName?.charAt(0) || 'U'}
               </div>
               <div>
                  <h4 className="text-xl font-black text-gray-800 dark:text-white leading-none uppercase tracking-tight">{user.displayName}</h4>
                  <div className="flex items-center text-[10px] text-indigo-500 font-extrabold uppercase mt-2 tracking-widest">
                    <Sparkles size={12} className="mr-1" /> Verified {user.role}
                  </div>
               </div>
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 ml-2">Navigation</p>
              {isTeacher ? (
                <>
                  <NavLink to="/teacher/dashboard" icon={LayoutDashboard} mobile>Dashboard</NavLink>
                  <NavLink to="/teacher/students" icon={Users} mobile>Students</NavLink>
                  <NavLink to="/teacher/courses" icon={BookOpen} mobile>Programs</NavLink>
                  <NavLink to="/teacher/doubts" icon={ClipboardList} mobile>Forum Mod</NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/student/dashboard" icon={LayoutDashboard} mobile>Dashboard</NavLink>
                  <NavLink to="/student/courses" icon={BookOpen} mobile>Courses</NavLink>
                  <NavLink to="/student/playground" icon={Code} mobile>Playground</NavLink>
                  <NavLink to="/student/forum" icon={MessageSquare} mobile>Forum</NavLink>
                  <NavLink to="/student/leaderboard" icon={Trophy} mobile>Ranking</NavLink>
                  <NavLink to="/student/tests" icon={ClipboardList} mobile>Tests</NavLink>
                  <NavLink to="/student/analytics" icon={PieChart} mobile>Analytics</NavLink>
                </>
              )}
            </div>

            <button 
              onClick={handleLogout}
              className="w-full mt-8 flex items-center justify-center space-x-3 p-5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-rose-600 hover:text-white transition-all shadow-xl shadow-rose-100 dark:shadow-none"
            >
              <LogOut size={20} />
              <span>Sign Out of Platform</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
