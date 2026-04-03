import React, { useState, useEffect } from 'react';
import { forumService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare, Search, Plus, Filter, ThumbsUp, MessageCircle,
  Shield, X, CheckCircle2, Clock, Flame, Tag, BookOpen, Sparkles, User
} from 'lucide-react';

const timeAgo = (dateStr) => {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const CATEGORIES = ['All', 'Programming', 'Web Development', 'Data Science', 'DevOps', 'Database'];

const Forum = () => {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); 
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expandedDoubt, setExpandedDoubt] = useState(null);

  const [formData, setFormData] = useState({
    title: '', description: '', course: '', tags: ''
  });

  const loadDoubts = async () => {
    setLoading(true);
    try {
      const data = await forumService.getDoubts();
      setDoubts(data);
    } catch (err) {
      console.error("Error loading doubts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDoubts(); }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        course: formData.course || 'General',
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        studentName: isAnonymous ? 'Anonymous User' : (user?.name || 'Student'),
        isAnonymous
      };
      
      const newDoubt = await forumService.postDoubt(payload);
      setDoubts(prev => [newDoubt, ...prev]);
      
      setShowPostModal(false);
      setFormData({ title: '', description: '', course: '', tags: '' });
      setIsAnonymous(false);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = doubts.filter(d => {
    const matchSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        d.course?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        d.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchFilter = activeFilter === 'all' || d.status === activeFilter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-950 text-white py-16 px-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest mb-4">
              <Sparkles size={14} className="text-amber-300" />
              <span>Collective Intelligence</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">Ask Anything.</h1>
            <p className="text-indigo-100/70 text-lg font-medium max-w-lg">
              Get answers from experienced mentors and fellow students in the AdaptiveLMS community.
            </p>
          </div>
          <button
            onClick={() => setShowPostModal(true)}
            className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black shadow-2xl hover:bg-indigo-50 transition active:scale-95 flex items-center"
          >
            <Plus size={20} className="mr-2" /> Start Discussion
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-10">

        {/* Filter Toolbar */}
        <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-8 flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search discussions..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-700/50 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-indigo-600 transition font-bold text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {['all', 'unanswered', 'answered'].map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider transition ${
                  activeFilter === f
                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {f === 'all' ? 'All' : f === 'unanswered' ? 'Pending' : 'Solved'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-white dark:bg-gray-800 rounded-3xl animate-pulse border border-gray-100 dark:border-gray-700" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {filtered.map(doubt => (
              <div
                key={doubt._id}
                onClick={() => setExpandedDoubt(expandedDoubt === doubt._id ? null : doubt._id)}
                className={`group bg-white dark:bg-gray-800 rounded-3xl shadow-sm border cursor-pointer transition-all duration-300 overflow-hidden ${
                  expandedDoubt === doubt._id
                    ? 'border-indigo-300 ring-4 ring-indigo-50 dark:ring-indigo-900/10'
                    : 'border-gray-100 dark:border-gray-700 hover:border-indigo-200 hover:shadow-md'
                }`}
              >
                <div className="p-8">
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm ${
                        doubt.isAnonymous
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                          : 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                      }`}>
                        {doubt.isAnonymous ? <Shield size={20} /> : (doubt.studentName?.charAt(0) || <User size={20} />)}
                      </div>
                      <div>
                        <p className="font-black text-gray-800 dark:text-white">
                          {doubt.isAnonymous ? 'Anonymous Student' : doubt.studentName}
                        </p>
                        <div className="flex items-center space-x-3 text-xs font-bold text-gray-400 mt-0.5">
                          <span className="flex items-center"><Clock size={12} className="mr-1" /> {timeAgo(doubt.createdAt)}</span>
                          <span className="text-gray-300">•</span>
                          <span className="text-indigo-600 dark:text-indigo-400">{doubt.course}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      doubt.status === 'answered'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}>
                      {doubt.status === 'answered' ? 'Solved' : 'Open'}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-gray-800 dark:text-white mb-4 leading-snug group-hover:text-indigo-600 transition-colors">
                    {doubt.title}
                  </h3>

                  {expandedDoubt === doubt._id && (
                    <div className="mb-6 animate-in slide-in-from-top-2 duration-300 space-y-6">
                       <div className="bg-gray-50 dark:bg-gray-700/30 p-6 rounded-2xl border-l-4 border-indigo-500">
                          <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg font-medium">
                            {doubt.description}
                          </p>
                       </div>

                       {/* Replies Section */}
                       {doubt.replies?.length > 0 && (
                         <div className="space-y-4 ml-8">
                           <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest flex items-center">
                             <MessageCircle size={14} className="mr-2" /> {doubt.replies.length} Mentor Responses
                           </h4>
                           {doubt.replies.map((reply, rIdx) => (
                             <div key={rIdx} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900 shadow-sm">
                               <div className="flex items-center space-x-3 mb-2">
                                 <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-[10px] font-black">
                                   {reply.teacherName?.charAt(0) || 'T'}
                                 </div>
                                 <div>
                                   <p className="text-xs font-black text-gray-800 dark:text-white">{reply.teacherName || 'Master Mentor'}</p>
                                   <p className="text-[10px] text-gray-400 font-bold uppercase">{timeAgo(reply.createdAt)}</p>
                                 </div>
                               </div>
                               <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-relaxed">
                                 {reply.content}
                               </p>
                             </div>
                           ))}
                         </div>
                       )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-6 border-t border-gray-50 dark:border-gray-700">
                    <div className="flex items-center space-x-6">
                      <button className="flex items-center space-x-2 text-gray-400 hover:text-indigo-600 transition font-black text-xs uppercase tracking-widest">
                        <ThumbsUp size={16} /> <span>Upvote</span>
                      </button>
                      <button className="flex items-center space-x-2 text-gray-400 font-black text-xs uppercase tracking-widest">
                        <MessageCircle size={16} /> <span>{doubt.replies?.length || 0} Replies</span>
                      </button>
                    </div>
                    {doubt.tags?.length > 0 && (
                      <div className="hidden sm:flex gap-2">
                        {doubt.tags.map(tag => (
                          <span key={tag} className="px-3 py-1 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-[10px] font-black rounded-lg uppercase tracking-widest">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Doubt Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <form
            onSubmit={handlePost}
            className="bg-white dark:bg-gray-800 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in fade-in duration-300"
          >
            <div className="bg-indigo-600 p-8 text-white relative">
              <h2 className="text-2xl font-black">Help the Community</h2>
              <p className="text-indigo-100 text-sm mt-1 uppercase tracking-widest font-bold">Post your doubt</p>
              <button 
                type="button" 
                onClick={() => setShowPostModal(false)}
                className="absolute top-8 right-8 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Subject Header</label>
                <input
                  type="text" required
                  placeholder="What are you struggling with?"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-none outline-none focus:ring-2 focus:ring-indigo-600 transition font-bold"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Full Context</label>
                <textarea
                  rows="4" required
                  placeholder="Provide logs, code snippets, or error messages..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-none outline-none focus:ring-2 focus:ring-indigo-600 transition font-bold resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Target Course</label>
                  <input
                    type="text"
                    placeholder="General"
                    value={formData.course}
                    onChange={e => setFormData({ ...formData, course: e.target.value })}
                    className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-none outline-none focus:ring-2 focus:ring-indigo-600 transition font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Meta Tags</label>
                  <input
                    type="text"
                    placeholder="React, Hook, Fix"
                    value={formData.tags}
                    onChange={e => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-none outline-none focus:ring-2 focus:ring-indigo-600 transition font-bold"
                  />
                </div>
              </div>

              {/* Anonymous Toggle */}
              <div
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`flex items-center justify-between p-5 rounded-2xl cursor-pointer border-2 transition-all ${
                  isAnonymous
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/10'
                    : 'border-gray-100 dark:border-gray-700 bg-gray-50/50'
                }`}
              >
                <div className="flex items-center space-x-3">
                   <Shield className={isAnonymous ? 'text-indigo-600' : 'text-gray-400'} size={24} />
                   <div>
                     <p className="text-sm font-black text-gray-800 dark:text-white">Post Anonymously</p>
                     <p className="text-[10px] font-bold text-gray-400">Keep your identity hidden</p>
                   </div>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${isAnonymous ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                   <div className={`w-4 h-4 bg-white rounded-full transition-transform ${isAnonymous ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 active:scale-95 transition disabled:opacity-50"
              >
                {submitting ? 'Broadcasting...' : 'Broadcast Doubt'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Forum;
