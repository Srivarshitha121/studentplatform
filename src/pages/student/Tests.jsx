import React, { useState, useEffect } from 'react';
import { BookMarked, Play, CheckCircle, Clock, BarChart3, ChevronRight, HelpCircle, Loader2, Sparkles } from 'lucide-react';
import { courseService, learningService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import QuizPlayer from '../../components/student/QuizPlayer';

const Tests = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [activeQuiz, setActiveQuiz] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const allCourses = await courseService.getAll();
      // Only show courses that have a quiz defined
      setCourses(allCourses.filter(c => c.quiz && c.quiz.length > 0));
      
      if (user?.email) {
        const userResults = await learningService.getResults(user.email);
        setResults(userResults);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [user]);

  const getBestScore = (courseTitle) => {
    const courseResults = results.filter(r => r.courseTitle === courseTitle);
    if (courseResults.length === 0) return null;
    const scores = courseResults.map(r => parseInt(r.score));
    return Math.max(...scores);
  };

  const filteredCourses = courses.filter(c => {
    const bestScore = getBestScore(c.title);
    if (filter === 'all') return true;
    if (filter === 'completed') return bestScore !== null && bestScore >= 80;
    if (filter === 'available') return bestScore === null || bestScore < 80;
    return true;
  });

  if (activeQuiz) {
    return (
      <QuizPlayer 
        quiz={activeQuiz.quiz} 
        courseTitle={activeQuiz.title} 
        onClose={() => {
          setActiveQuiz(null);
          loadData(); // Refresh results after test
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-3">
              <Sparkles size={14} />
              <span>Skill Validation</span>
            </div>
            <h1 className="text-4xl font-black text-gray-800 dark:text-white flex items-center tracking-tight">
              Tests & Quiz Hub
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Challenge yourself with topic-wise quizzes and earn certificates.</p>
          </div>
          
          <div className="flex bg-white dark:bg-gray-800 p-1.5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
             {['All', 'Available', 'Completed'].map(f => (
               <button
                 key={f}
                 onClick={() => setFilter(f.toLowerCase())}
                 className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === f.toLowerCase() ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none' : 'text-gray-400 hover:text-gray-600'}`}
               >
                 {f}
               </button>
             ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
             <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
             <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Loading Question Bank...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => {
              const bestScore = getBestScore(course.title);
              const isCompleted = bestScore !== null && bestScore >= 80;

              return (
                <div key={course._id} className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col group transition hover:shadow-2xl hover:-translate-y-2">
                  
                  <div className="flex justify-between items-start mb-6">
                    <span className="px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-xl">
                      {course.level}
                    </span>
                    <div className="flex items-center text-xs font-black text-amber-500 uppercase tracking-widest">
                       <BarChart3 size={14} className="mr-1.5" /> XP Points
                    </div>
                  </div>

                  <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-6 leading-tight group-hover:text-indigo-600 transition">
                    {course.title}
                  </h3>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm font-bold">
                      <HelpCircle size={18} className="mr-2 text-indigo-400" /> {course.quiz.length} Qs
                    </div>
                    <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm font-bold">
                      <Clock size={18} className="mr-2 text-indigo-400" /> {course.duration}
                    </div>
                  </div>

                  <div className="mt-auto pt-8 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between">
                    {isCompleted ? (
                       <div className="flex items-center space-x-3">
                         <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600">
                           <CheckCircle size={20} />
                         </div>
                         <div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Best Score</div>
                            <div className="font-black text-gray-800 dark:text-white leading-none text-xl">{bestScore}%</div>
                         </div>
                       </div>
                    ) : (
                       <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-lg">
                         {bestScore === null ? 'Never Attempted' : `Last: ${bestScore}%`}
                       </div>
                    )}

                    <button 
                      onClick={() => setActiveQuiz(course)}
                      className={`flex items-center px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition shadow-lg ${
                        isCompleted 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 hover:bg-gray-200 shadow-none' 
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 dark:shadow-none'
                      }`}
                    >
                      {isCompleted ? 'Re-take' : 'Start Now'}
                      <ChevronRight size={14} className="ml-1.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredCourses.length === 0 && (
          <div className="text-center py-32 bg-white dark:bg-gray-800 rounded-[3rem] border border-gray-100 dark:border-gray-700">
             <BookMarked size={64} className="mx-auto text-gray-200 dark:text-gray-700 mb-6" />
             <p className="text-gray-500 dark:text-gray-400 font-black text-lg uppercase tracking-widest">No tests matches your filter</p>
             <button onClick={() => setFilter('all')} className="mt-6 text-indigo-600 font-black uppercase text-xs tracking-[0.2em] hover:underline">Clear all filters</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tests;
