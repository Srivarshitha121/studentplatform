import React, { useState, useEffect } from 'react';
import { Users, AlertTriangle, CheckCircle, TrendingUp, Sparkles, MessageSquare, ShieldCheck, Zap, Loader2, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { forumService, courseService, adminService } from '../../services/api';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalStudents: 0, atRisk: 0, avgCompletion: 0, activeDoubts: 0, learningGaps: 0 });
  const [atRiskStudents, setAtRiskStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacherStats = async () => {
      try {
        const dashboardStats = await adminService.getDashboardStats();
        const allStudents = await adminService.getSystemUsers();
        setStats(dashboardStats);
        setAtRiskStudents(allStudents.filter(s => s.risk === 'high'));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherStats();

    // LIVE UPDATE: Sync dashboard across all open tabs
    const handleStorageChange = (e) => {
      if (e.key === 'ADAPTIVE_LMS_DB') {
        fetchTeacherStats();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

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
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform text-indigo-600 hidden md:block">
             <ShieldCheck size={140} />
          </div>
          <div className="relative z-10 w-full md:w-auto">
            <div className="inline-flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-4">
              <Zap size={14} className="fill-indigo-600" />
              <span>Institutional Oversight</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-800 dark:text-white tracking-tight leading-tight">
              Welcome back, <br className="md:hidden" /> {user?.displayName?.split(' ')[0] || 'Professor'}! 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium text-sm">Monitoring <span className="text-indigo-600 font-black">4 Active Programs</span> across {stats.totalStudents || 0} enrolled students.</p>
          </div>
          <div className="mt-6 md:mt-0 relative z-10">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[1.5rem] flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-indigo-100 dark:shadow-none uppercase">
               {user?.displayName?.charAt(0) || 'P'}
            </div>
          </div>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <TeacherStatCard 
            icon={Users} 
            label="Total Enrollment" 
            value={stats.totalStudents.toLocaleString()} 
            color="blue"
            trend="+12% vs last month"
          />
          <TeacherStatCard 
            icon={AlertTriangle} 
            label="Learning Gaps" 
            value={stats.atRisk} 
            color="rose"
            trend="Priority review needed"
          />
          <TeacherStatCard 
            icon={CheckCircle} 
            label="Completion Rate" 
            value={`${stats.avgCompletion}%`} 
            color="emerald"
            trend="Up 4% this week"
          />
          <TeacherStatCard 
            icon={MessageSquare} 
            label="Pending Doubts" 
            value={stats.activeDoubts} 
            color="amber"
            trend="Needs resolution"
          />
        </div>

        {/* Intervention & Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-10 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-8">
               <h2 className="text-2xl font-black text-gray-800 dark:text-white uppercase tracking-tight">Critical Interventions</h2>
               <button className="text-[10px] font-black uppercase text-rose-600 hover:underline">View All Risk Cases</button>
            </div>
            <div className="space-y-4">
              {atRiskStudents.length > 0 ? atRiskStudents.map((student, i) => (
                <RiskItem 
                  key={i}
                  name={student.name} 
                  reason={`Score: ${student.score}% – Risk Detected`} 
                  severity="high" 
                />
              )) : (
                <p className="text-gray-400 font-bold text-center py-10">No critical interventions currently required.</p>
              )}
            </div>
          </div>
          
          <div className="bg-indigo-600 p-10 rounded-[3rem] shadow-2xl text-white flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles size={24} />
              </div>
              <h2 className="text-2xl font-black mb-4 uppercase tracking-tight">Adaptive Insights</h2>
              <p className="text-indigo-100 font-medium leading-relaxed">
                Platform analytics suggest students are struggling with the "Asynchronous Patterns" module in Advanced React.
              </p>
            </div>
            <button className="mt-10 w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center">
              <span>Optimization Report</span>
              <ArrowUpRight size={16} className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TeacherStatCard = ({ icon: Icon, label, value, color, trend }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30',
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all group">
      <div className={`p-4 ${colors[color]} rounded-2xl w-fit mb-6 group-hover:rotate-6 transition-transform`}>
        <Icon size={28} />
      </div>
      <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-3xl font-black text-gray-800 dark:text-white tracking-tighter">{value}</h3>
      <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-tight italic opacity-70">{trend}</p>
    </div>
  );
};

const RiskItem = ({ name, reason, severity }) => (
  <div className={`p-6 rounded-[2rem] border transition-all flex flex-col md:flex-row justify-between items-center gap-4 ${
    severity === 'high' 
      ? 'bg-rose-50/50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-900/30' 
      : 'bg-amber-50/50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-900/30'
  }`}>
    <div className="flex items-center space-x-4">
       <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black ${
         severity === 'high' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
       }`}>
         {name.charAt(0)}
       </div>
       <div>
          <h4 className="font-black text-gray-800 dark:text-white uppercase tracking-tight">{name}</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{reason}</p>
       </div>
    </div>
    <button className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition active:scale-95 ${
      severity === 'high' ? 'bg-rose-600 text-white shadow-lg shadow-rose-100' : 'bg-amber-600 text-white'
    }`}>Review Profile</button>
  </div>
);

export default TeacherDashboard;
