import React, { useState, useEffect } from 'react';
import { Search, Eye, Filter, Loader2, Sparkles, Target, User, ShieldAlert } from 'lucide-react';
import { adminService } from '../../services/api';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const data = await adminService.getSystemUsers();
        setStudents(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();

    // LIVE UPDATE: Sync student list across all open tabs
    const handleStorageChange = (e) => {
      if (e.key === 'ADAPTIVE_LMS_DB') {
        fetchStudents();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-gray-800 p-10 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-10 hidden md:block">
              <User size={120} className="text-indigo-600" />
           </div>
           <div>
              <h1 className="text-4xl font-black text-gray-800 dark:text-white uppercase tracking-tight">Student Management</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Monitor active learners and analyze skill-level distributions across the platform.</p>
           </div>
           <div className="flex items-center space-x-4">
              <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100">
                 {students.length} Total Learners
              </div>
           </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-grow">
             <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
             <input 
               type="text" 
               placeholder="Search by name or email..." 
               className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-none outline-none focus:ring-4 focus:ring-indigo-600/10 transition font-bold dark:text-white"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
          <button className="px-8 py-4 bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-gray-100 transition whitespace-nowrap">
             <Filter size={18} className="inline mr-2" /> Quick Filter
          </button>
        </div>

        {/* Table View */}
        <div className="bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <th className="p-8">Student Identity</th>
                <th className="p-8">Learner Level</th>
                <th className="p-8">Course Count</th>
                <th className="p-8">Cumulative Score</th>
                <th className="p-8">Oversight Status</th>
                <th className="p-8 text-center">Intervention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
              {filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition duration-300 group">
                  <td className="p-8">
                     <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center text-indigo-600 font-black uppercase text-xl group-hover:scale-110 transition">
                           {student.name.charAt(0)}
                        </div>
                        <div>
                           <h4 className="font-black text-gray-800 dark:text-white uppercase tracking-tight text-lg">{student.name}</h4>
                           <p className="text-xs text-gray-400 font-medium">{student.email}</p>
                        </div>
                     </div>
                  </td>
                  <td className="p-8">
                    <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      student.level === 'Advanced' ? 'bg-indigo-100 text-indigo-600' :
                      student.level === 'Intermediate' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {student.level}
                    </span>
                  </td>
                  <td className="p-8 text-lg font-black text-gray-700 dark:text-gray-200">
                     {student.courses} Programs
                  </td>
                  <td className="p-8">
                    <div className="flex items-center space-x-4">
                      <div className="w-24 bg-gray-100 dark:bg-gray-700 rounded-full h-3">
                        <div className="bg-indigo-600 h-full rounded-full shadow-[0_0_10px_rgba(79,70,229,0.5)] transition-all" style={{ width: `${student.score}%` }}></div>
                      </div>
                      <span className="font-black text-gray-800 dark:text-white text-sm">{student.score}%</span>
                    </div>
                  </td>
                  <td className="p-8">
                    {student.risk === 'high' ? (
                      <div className="flex items-center text-rose-500 space-x-2">
                         <ShieldAlert size={16} />
                         <span className="text-[10px] font-black uppercase tracking-widest">High Risk Case</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-emerald-500 space-x-2">
                         <Target size={16} />
                         <span className="text-[10px] font-black uppercase tracking-widest">On Mastery Track</span>
                      </div>
                    )}
                  </td>
                  <td className="p-8 text-center">
                    <button className="p-4 bg-gray-50 dark:bg-gray-700/30 text-gray-400 hover:text-indigo-600 hover:bg-white transition rounded-2xl shadow-sm border border-transparent hover:border-indigo-100 active:scale-95">
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-20 text-center text-gray-400 font-black uppercase tracking-[0.2em] text-xs">
                    No active students matching search registry.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentManagement;
