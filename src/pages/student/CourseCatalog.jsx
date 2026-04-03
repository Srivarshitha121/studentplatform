import React, { useState, useEffect } from 'react';
import { courseService, learningService, adminService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Search, Clock, BookOpen, Star, ChevronRight, Users, 
  Filter, Zap, Lock, X, PlayCircle, FileText, CheckCircle, ArrowLeft, Send
} from 'lucide-react';

const LEVEL_CONFIG = {
  Beginner:     { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', dot: 'bg-emerald-500' },
  Intermediate: { color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',     dot: 'bg-amber-500'   },
  Advanced:     { color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',         dot: 'bg-rose-500'    },
};

const LessonContentModal = ({ lesson, onClose }) => {
  if (!lesson) return null;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-8 bg-indigo-600 text-white flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Learning Module</p>
            <h3 className="text-2xl font-black">{lesson.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition">
            <X size={24} />
          </button>
        </div>
        <div className="p-10">
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed font-medium">
              {lesson.content}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="mt-10 w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition"
          >
            Mark as Completed
          </button>
        </div>
      </div>
    </div>
  );
};

const CourseDetailsModal = ({ course, isOpen, onClose, isEnrolled, onEnroll }) => {
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  if (!isOpen) return null;

  const handleEnroll = async () => {
    setEnrolling(true);
    await onEnroll(course._id);
    setEnrolling(false);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
          
          <div className="relative h-64 flex-shrink-0">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent" />
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/40 text-white rounded-xl backdrop-blur-md transition-all"
            >
              <X size={24} />
            </button>
            <div className="absolute bottom-8 left-8 right-8">
              <div className="flex items-center space-x-2 mb-3">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${LEVEL_CONFIG[course.level]?.color}`}>
                  {course.level}
                </span>
                <span className="flex items-center text-white/80 text-xs font-bold">
                  <Clock size={14} className="mr-1" /> {course.duration}
                </span>
              </div>
              <h2 className="text-3xl font-black text-white leading-tight">{course.title}</h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              
              <div className="lg:col-span-2 space-y-10">
                <section>
                  <h3 className="text-xl font-black text-gray-800 dark:text-white mb-4 flex items-center">
                    <FileText className="mr-2 text-indigo-600" size={20} /> About this course
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-medium">
                    {course.description}
                  </p>
                </section>

                <section>
                  <h3 className="text-xl font-black text-gray-800 dark:text-white mb-6 flex items-center">
                    <PlayCircle className="mr-2 text-indigo-600" size={20} /> Program Curriculum
                  </h3>
                  <div className="space-y-6">
                    {course.syllabus?.map((module, mIdx) => (
                      <div key={mIdx} className="space-y-3">
                        <h4 className="text-xs uppercase font-black tracking-widest text-gray-400 flex items-center">
                          <span className="w-6 h-6 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center mr-2 text-gray-500">{mIdx + 1}</span>
                          {module.title}
                        </h4>
                        <div className="grid gap-3">
                          {module.lessons?.map((lesson, lIdx) => (
                            <div 
                              key={lIdx}
                              onClick={() => isEnrolled && setSelectedLesson(lesson)}
                              className={`p-5 rounded-2xl border transition-all flex items-center justify-between ${
                                isEnrolled 
                                  ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 cursor-pointer hover:border-indigo-400 hover:shadow-lg hover:-translate-x-1' 
                                  : 'bg-gray-50 dark:bg-gray-800/50 border-transparent opacity-60'
                              }`}
                            >
                              <div className="flex items-center space-x-4">
                                <div className={`p-2 rounded-xl ${isEnrolled ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'bg-gray-200 text-gray-400'}`}>
                                  <PlayCircle size={18} />
                                </div>
                                <span className="font-bold text-gray-700 dark:text-gray-200">{lesson.title}</span>
                              </div>
                              {!isEnrolled && <Lock size={16} className="text-gray-400" />}
                              {isEnrolled && <ChevronRight size={16} className="text-indigo-400" />}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="space-y-8">
                <div className="p-8 bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl border border-indigo-100 dark:border-indigo-800/30">
                  <h4 className="font-black text-indigo-900 dark:text-indigo-300 mb-6 uppercase text-xs tracking-widest">What's included:</h4>
                  <ul className="space-y-4">
                    {['Progress certificate', 'Interactive Quizzes', 'Live Forum Access', 'Adaptive Paths'].map((f, i) => (
                      <li key={i} className="flex items-start space-x-3 text-sm font-bold text-indigo-700 dark:text-indigo-400">
                        <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {isEnrolled ? (
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-800/30 text-center">
                    <CheckCircle className="mx-auto text-emerald-500 mb-2" size={32} />
                    <p className="font-black text-emerald-700 dark:text-emerald-400 text-lg uppercase tracking-tight">Access Granted</p>
                    <p className="text-xs font-bold text-emerald-600/70 mt-1 uppercase tracking-widest">You are enrolled!</p>
                  </div>
                ) : (
                  <button 
                    disabled={enrolling}
                    onClick={handleEnroll}
                    className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition active:scale-95 disabled:opacity-50"
                  >
                    {enrolling ? 'Processing...' : 'Enroll in Course'}
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
      <LessonContentModal lesson={selectedLesson} onClose={() => setSelectedLesson(null)} />
    </>
  );
};

const CourseCatalog = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [totalLearners, setTotalLearners] = useState(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const allCourses = await courseService.getAll();
      setCourses(allCourses);
      if (user?.email) {
        const studentEnrollments = await learningService.getEnrollments(user.email);
        setEnrollments(studentEnrollments.map(e => e._id));
      }
      const stats = await adminService.getDashboardStats();
      setTotalLearners(stats.totalStudents);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [user]);

  const handleEnroll = async (courseId) => {
    if (!user?.email) return;
    await learningService.enroll(courseId, user.email);
    setEnrollments(prev => [...prev, courseId]);
    // Optionally refresh courses to show updated count if logic is added to API
  };

  const filtered = courses.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchLevel = filterLevel === 'All' || c.level === filterLevel;
    return matchSearch && matchLevel;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-950 text-white py-20 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="max-w-2xl text-center md:text-left">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest mb-6">
              <Zap size={14} className="text-amber-300" />
              <span>Personalized Learning</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tighter">
              Master your <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">Future</span>.
            </h1>
            <p className="text-indigo-100/70 text-lg md:text-xl font-medium max-w-xl">
              Gain market-ready skills with our adaptive course library.
            </p>
          </div>
          <div className="hidden lg:grid grid-cols-2 gap-4">
             {[
               { label: 'Active Learners', val: totalLearners > 0 ? totalLearners.toLocaleString() : '1' },
               { label: 'Success Rate', val: '99%' }
             ].map((stat, i) => (
               <div key={i} className="bg-white/5 backdrop-blur-sm p-8 rounded-[2.5rem] border border-white/10 text-center min-w-[180px]">
                 <div className="text-4xl font-black text-amber-300 mb-1">{stat.val}</div>
                 <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">{stat.label}</div>
               </div>
             ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex flex-col md:flex-row gap-6 mb-16 items-center justify-between">
          <div className="flex bg-white dark:bg-gray-800 p-1.5 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700">
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map(btn => (
              <button
                key={btn}
                onClick={() => setFilterLevel(btn)}
                className={`px-8 py-3.5 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-all ${
                  filterLevel === btn 
                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' 
                    : 'text-gray-400 hover:text-gray-700'
                }`}
              >
                {btn}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search concepts..."
              className="w-full pl-16 pr-6 py-5 rounded-[2rem] bg-white dark:bg-gray-800 border-none outline-none shadow-sm focus:ring-4 focus:ring-indigo-600/10 transition font-bold"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-96 bg-white dark:bg-gray-800 rounded-[3rem] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {filtered.map(course => (
              <div 
                key={course._id} 
                className="group bg-white dark:bg-gray-800 rounded-[3rem] overflow-hidden border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900 shadow-sm hover:shadow-2xl hover:-translate-y-4 transition-all duration-500 flex flex-col h-full"
              >
                <div className="h-64 relative overflow-hidden">
                  <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-8 left-8">
                    <span className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest backdrop-blur-xl ${LEVEL_CONFIG[course.level]?.color}`}>
                      {course.level}
                    </span>
                  </div>
                  {enrollments.includes(course._id) && (
                    <div className="absolute top-8 right-8">
                      <div className="bg-emerald-500 text-white p-2 rounded-full shadow-lg">
                        <CheckCircle size={20} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-10 flex flex-col flex-1">
                  <div className="flex items-center space-x-6 mb-4 text-[10px] font-black uppercase tracking-widest text-indigo-600">
                    <span className="flex items-center"><Clock size={14} className="mr-2" /> {course.duration}</span>
                    <span className="flex items-center text-gray-400"><Users size={14} className="mr-2" /> {course.students} Learners</span>
                  </div>
                  <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-4 leading-tight group-hover:text-indigo-600 transition-colors">
                    {course.title}
                  </h3>
                  <div className="flex-1" />
                  <div className="flex items-center justify-between pt-8 border-t border-gray-50 dark:border-gray-700">
                    <div className="flex items-center space-x-1 text-amber-400">
                      <Star size={16} className="fill-amber-400" />
                      <span className="font-black text-sm text-gray-800 dark:text-white">{course.rating}</span>
                    </div>
                    <button 
                      onClick={() => setSelectedCourse(course)}
                      className="px-8 py-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition shadow-sm"
                    >
                      {enrollments.includes(course._id) ? 'Continue' : 'View Program'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCourse && (
        <CourseDetailsModal 
          course={selectedCourse} 
          isOpen={!!selectedCourse} 
          onClose={() => setSelectedCourse(null)} 
          isEnrolled={enrollments.includes(selectedCourse._id)}
          onEnroll={handleEnroll}
        />
      )}
    </div>
  );
};

export default CourseCatalog;
