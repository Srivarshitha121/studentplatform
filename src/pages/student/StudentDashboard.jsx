import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, TrendingUp, Award, Bell, Zap, Star, Target, Sparkles, Loader2, FireExtinguisher, Flame } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { learningService, courseService } from '../../services/api';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({ enrollments: 0, badges: 0, xp: 0, streak: 0, concepts: 0 });
  const [completedTests, setCompletedTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiModal, setAiModal] = useState({ show: false, course: null });

  useEffect(() => {
    const fetchDashboardContent = async () => {
      if (!user?.email) return;
      try {
        const results = await learningService.getResults(user.email);
        const enrollments = await courseService.getEnrollments(user.email);
        
        const totalXP = results.reduce((sum, r) => sum + parseInt(r.score), 0) * 10;
        const badgesCount = results.filter(r => parseInt(r.score) >= 80).length;
        const currentStreak = localStorage.getItem('user_streak') || '0';

        setStats({
          enrollments: enrollments.length,
          badges: badgesCount,
          xp: totalXP,
          streak: parseInt(currentStreak),
          concepts: results.length
        });
        setCompletedTests(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardContent();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-gray-800 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform hidden md:block">
             <Sparkles size={120} className="text-indigo-600" />
          </div>
          <div className="relative z-10 w-full md:w-auto">
            <div className="inline-flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-4">
              <Zap size={14} className="fill-indigo-600" />
              <span>Personalized Path</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-800 dark:text-white tracking-tight leading-tight">
              Welcome back, <br className="md:hidden" /> {user?.displayName?.split(' ')[0] || 'Learner'}! 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium text-sm">Your current rank is <span className="text-indigo-600 font-black uppercase underline decoration-2 underline-offset-4">Rising Scholar</span></p>
          </div>
          <div className="flex items-center space-x-6 mt-6 md:mt-0 relative z-10">
            <div className="text-right hidden sm:block">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Days</p>
               <p className="text-xl font-black text-orange-500 flex items-center justify-end">{stats.streak} Days <Flame className="ml-1 fill-orange-500" size={20} /></p>
            </div>
            <button className="relative p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-600 group hover:bg-white transition shadow-sm active:scale-95">
              <Bell className="text-gray-400 group-hover:text-indigo-600 transition" />
              <span className="absolute top-3 right-3 w-3 h-3 bg-rose-500 rounded-full border-4 border-white dark:border-gray-800" />
            </button>
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[1.5rem] flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-indigo-100 dark:shadow-none uppercase">
               {user?.displayName?.charAt(0) || 'U'}
            </div>
          </div>
        </div>

        {/* Dynamic Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            icon={Target} 
            label="Knowledge XP" 
            value={stats.xp.toLocaleString()} 
            color="indigo" 
            sub="Lifetime Mastery"
          />
          <StatCard 
            icon={BookOpen} 
            label="Concepts Learnt" 
            value={stats.concepts} 
            color="blue" 
            sub="Verified Progress"
          />
          <StatCard 
            icon={Star} 
            label="Test Mastery" 
            value={stats.badges} 
            color="amber" 
            sub="Skill Badges"
          />
          <StatCard 
            icon={TrendingUp} 
            label="Global Ranking" 
            value="Rising Scholar" 
            color="emerald" 
            sub="Real-time Status"
          />
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-10 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-8">
               <h2 className="text-2xl font-black text-gray-800 dark:text-white uppercase tracking-tight">AI Recommended</h2>
               <button onClick={() => navigate('/student/courses')} className="text-[10px] font-black uppercase text-indigo-600 hover:underline">View All</button>
            </div>
            <div className="grid gap-6">
              <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-3xl flex items-center justify-between group">
                 <div>
                    <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-tight">System Design Patterns</h3>
                    <p className="text-xs text-gray-400 font-medium">Distributed logic for scaling.</p>
                 </div>
                 <button 
                  onClick={() => setAiModal({ show: true, course: 'System Design Patterns' })}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100"
                 >
                   Ask AI
                 </button>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-3xl flex items-center justify-between group">
                 <div>
                    <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-tight">Advanced Cloud Infrastructure</h3>
                    <p className="text-xs text-gray-400 font-medium">Serverless and kubernetes orchestration.</p>
                 </div>
                 <button 
                  onClick={() => setAiModal({ show: true, course: 'Advanced Cloud Infrastructure' })}
                  className="px-4 py-2 border-2 border-indigo-600 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest"
                 >
                   Ask AI
                 </button>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-700 to-black p-10 rounded-[3rem] shadow-2xl text-white relative overflow-hidden group border border-indigo-400/20">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:rotate-12 transition-transform">
               <Award size={140} />
            </div>
            <h2 className="text-2xl font-black mb-6 uppercase tracking-tight relative z-10">Completed Tests</h2>
            <div className="space-y-4 relative z-10 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
               {completedTests.length > 0 ? completedTests.map((t, i) => (
                 <div key={i} className="p-5 bg-white/10 rounded-2xl border border-white/10 flex justify-between items-center hover:bg-white/15 transition">
                    <div>
                       <p className="text-[10px] font-black uppercase text-indigo-300 tracking-widest mb-1">{t.courseTitle}</p>
                       <p className="text-[8px] font-bold text-gray-400">{new Date(t.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-sm font-black ${parseInt(t.score) >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{t.score}</span>
                 </div>
               )) : (
                 <div className="text-center py-20">
                    <p className="text-[10px] font-black uppercase text-gray-500 tracking-widest">No assessments completed yet.</p>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Tutor Modal */}
      {aiModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setAiModal({ show: false, course: null })} />
           <div className="bg-white dark:bg-gray-900 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden relative animate-in zoom-in duration-300">
              <div className="p-8 bg-indigo-600 text-white flex justify-between items-center">
                 <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                       <Sparkles size={20} />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tight">AI Tutor: {aiModal.course}</h3>
                 </div>
                 <button onClick={() => setAiModal({ show: false, course: null })}>✕</button>
              </div>
              <div className="p-10 space-y-6">
                 <p className="text-gray-500 font-medium leading-relaxed italic">"Hello! I am your personal AI tutor for {aiModal.course}. Ask me any technical question and I'll explain it simply."</p>
                 <div className="relative">
                    <input 
                       placeholder="Ask a question..."
                       className="w-full pl-6 pr-12 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none focus:ring-4 focus:ring-indigo-600/10 font-bold"
                    />
                    <button className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-600 font-black">➡</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color, sub }) => {
  const colors = {
    indigo: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600',
    blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600',
    amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600',
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 group">
      <div className={`p-4 ${colors[color]} rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform`}>
        <Icon size={28} />
      </div>
      <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-3xl font-black text-gray-800 dark:text-white tracking-tighter">{value}</h3>
      <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-tight">{sub}</p>
    </div>
  );
};

const RecommendationCard = ({ title, desc, level, duration }) => (
  <div className="p-8 border border-gray-50 dark:border-gray-700 rounded-[2rem] hover:border-indigo-200 dark:hover:border-indigo-900 transition-all cursor-pointer group hover:bg-indigo-50/10">
    <div className="flex justify-between items-start mb-2">
      <h4 className="text-xl font-black text-gray-800 dark:text-white uppercase tracking-tight group-hover:text-indigo-600 transition">{title}</h4>
      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{level}</span>
    </div>
    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">{desc}</p>
    <div className="flex items-center text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] space-x-4">
       <span>{duration}</span>
       <span className="text-gray-200">•</span>
       <span>New Lessons Added</span>
    </div>
  </div>
);

export default StudentDashboard;
