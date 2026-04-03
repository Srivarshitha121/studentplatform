import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, BookOpen, ExternalLink, Image as ImageIcon, X, Loader2, PlusCircle, Trash } from 'lucide-react';
import { courseService } from '../../services/api';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'Beginner',
    duration: '',
    image: '',
    syllabus: [
      { title: 'Module 1', lessons: [{ title: 'Lesson 1', content: '' }] }
    ]
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await courseService.getAll();
      setCourses(data);
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const addModule = () => {
    setFormData({
      ...formData,
      syllabus: [...formData.syllabus, { title: `Module ${formData.syllabus.length + 1}`, lessons: [{ title: 'Lesson 1', content: '' }] }]
    });
  };

  const addLesson = (moduleIdx) => {
    const newSyllabus = [...formData.syllabus];
    newSyllabus[moduleIdx].lessons.push({ title: `Lesson ${newSyllabus[moduleIdx].lessons.length + 1}`, content: '' });
    setFormData({ ...formData, syllabus: newSyllabus });
  };

  const updateLesson = (moduleIdx, lessonIdx, field, value) => {
    const newSyllabus = [...formData.syllabus];
    newSyllabus[moduleIdx].lessons[lessonIdx][field] = value;
    setFormData({ ...formData, syllabus: newSyllabus });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await courseService.createCourse(formData);
      setShowModal(false);
      fetchCourses();
      setFormData({
        title: '',
        description: '',
        level: 'Beginner',
        duration: '',
        image: '',
        syllabus: [{ title: 'Module 1', lessons: [{ title: 'Lesson 1', content: '' }] }]
      });
    } catch (err) {
      alert("Error saving course");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course and its syllabus?")) return;
    try {
      await courseService.deleteCourse(id);
      fetchCourses();
    } catch (err) {
      alert("Error deleting course");
    }
  };

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.level.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-gray-800 p-10 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-10 hidden md:block">
              <BookOpen size={120} className="text-indigo-600" />
           </div>
           <div>
              <h1 className="text-4xl font-black text-gray-800 dark:text-white uppercase tracking-tight">Program Management</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Create and refine educational content for the global student catalog.</p>
           </div>
           <button 
             onClick={() => setShowModal(true)}
             className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition active:scale-95 flex items-center"
           >
             <Plus size={18} className="mr-2" /> Launch New Program
           </button>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
           <Search className="text-gray-400 ml-4 mr-3" size={20} />
           <input 
             type="text" 
             placeholder="Search active courses..." 
             className="w-full bg-transparent outline-none dark:text-white font-bold py-2"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>

        {loading ? (
          <div className="text-center py-20">
             <Loader2 className="animate-spin text-indigo-600 mx-auto" size={40} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => (
              <div key={course._id} className="bg-white dark:bg-gray-800 rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col group hover:shadow-2xl transition duration-500">
                <div className="h-48 relative">
                   <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                   <div className="absolute top-6 left-6">
                      <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md ${
                        course.level === 'Beginner' ? 'bg-emerald-100/90 text-emerald-700' :
                        course.level === 'Intermediate' ? 'bg-amber-100/90 text-amber-700' : 'bg-indigo-100/90 text-indigo-700'
                      }`}>
                        {course.level}
                      </span>
                   </div>
                </div>
                <div className="p-8 flex-grow flex flex-col">
                  <h3 className="text-xl font-black text-gray-800 dark:text-white uppercase tracking-tight mb-4 group-hover:text-indigo-600 transition">{course.title}</h3>
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50 dark:border-gray-700">
                     <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{course.students} Learners</span>
                     <div className="flex space-x-2">
                        <button className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-gray-400 hover:text-indigo-600 transition"><Edit size={18} /></button>
                        <button 
                          onClick={() => handleDelete(course._id)}
                          className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-gray-400 hover:text-rose-600 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                     </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
             <div className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in duration-300">
                <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-indigo-600 text-white">
                   <h2 className="text-2xl font-black uppercase tracking-tight">Create Educational Content</h2>
                   <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition"><X size={24} /></button>
                </div>
                
                <form onSubmit={handleSubmit} className="overflow-y-auto p-10 space-y-10">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="md:col-span-2">
                         <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Course Title</label>
                         <input 
                           type="text" required
                           className="w-full px-6 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-4 focus:ring-indigo-600/10 font-bold dark:text-white"
                           value={formData.title}
                           onChange={(e) => setFormData({...formData, title: e.target.value})}
                         />
                      </div>
                      <div>
                         <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Target Difficulty</label>
                         <select 
                           className="w-full px-6 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-4 focus:ring-indigo-600/10 font-bold dark:text-white"
                           value={formData.level}
                           onChange={(e) => setFormData({...formData, level: e.target.value})}
                         >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                         </select>
                      </div>
                      <div>
                         <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Banner Image URL</label>
                         <input 
                           type="text" required
                           className="w-full px-6 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-4 focus:ring-indigo-600/10 font-bold dark:text-white"
                           value={formData.image}
                           placeholder="https://images.unsplash.com/..."
                           onChange={(e) => setFormData({...formData, image: e.target.value})}
                         />
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="flex justify-between items-center">
                         <h3 className="text-lg font-black uppercase tracking-tight text-indigo-600">Course Syllabus</h3>
                         <button type="button" onClick={addModule} className="flex items-center text-xs font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700">
                            <PlusCircle size={16} className="mr-2" /> Add Module
                         </button>
                      </div>
                      
                      {formData.syllabus.map((module, mIdx) => (
                        <div key={mIdx} className="p-8 bg-gray-50 dark:bg-gray-800 rounded-[2rem] border border-gray-100 dark:border-gray-700 space-y-6">
                           <input 
                             className="bg-transparent text-xl font-black uppercase tracking-tight outline-none focus:text-indigo-600 transition w-full"
                             value={module.title}
                             onChange={(e) => {
                               const newSyllabus = [...formData.syllabus];
                               newSyllabus[mIdx].title = e.target.value;
                               setFormData({...formData, syllabus: newSyllabus});
                             }}
                           />
                           
                           <div className="space-y-4">
                              {module.lessons.map((lesson, lIdx) => (
                                <div key={lIdx} className="bg-white dark:bg-gray-700/50 p-6 rounded-2xl border border-gray-50 dark:border-gray-700 space-y-4">
                                   <input 
                                     placeholder="Lesson Title"
                                     className="w-full bg-transparent font-bold outline-none border-b border-gray-100 dark:border-gray-600 pb-2"
                                     value={lesson.title}
                                     onChange={(e) => updateLesson(mIdx, lIdx, 'title', e.target.value)}
                                   />
                                   <textarea 
                                     placeholder="Educational Content (Markdown/Text)"
                                     className="w-full bg-transparent text-sm min-h-[100px] outline-none"
                                     value={lesson.content}
                                     onChange={(e) => updateLesson(mIdx, lIdx, 'content', e.target.value)}
                                   />
                                </div>
                              ))}
                              <button type="button" onClick={() => addLesson(mIdx)} className="w-full py-3 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl text-xs font-black uppercase tracking-widest text-gray-400 hover:text-indigo-600 hover:border-indigo-100 transition">
                                 + Add Lesson to {module.title}
                              </button>
                           </div>
                        </div>
                      ))}
                   </div>

                   <div className="flex gap-4 pt-8">
                      <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 bg-gray-100 dark:bg-gray-800 text-gray-500 rounded-2xl font-black uppercase tracking-widest">Discard</button>
                      <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition">Publish Program</button>
                   </div>
                </form>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseManagement;

