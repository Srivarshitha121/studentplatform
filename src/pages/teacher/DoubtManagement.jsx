import React, { useState, useEffect } from 'react';
import { forumService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  MessageSquare, AlertCircle, Check, Trash2, Reply, 
  Clock, User, Shield, X, Send, Loader2 
} from 'lucide-react';

const timeAgo = (dateStr) => {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const ReplyModal = ({ doubt, onClose, onReply }) => {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onReply(doubt._id, content);
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="bg-indigo-600 p-8 text-white relative">
          <h2 className="text-2xl font-black">Mentor Response</h2>
          <p className="text-indigo-100 text-sm mt-1 uppercase tracking-widest font-bold">Replying to: {doubt.title}</p>
          <button type="button" onClick={onClose} className="absolute top-8 right-8 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition">
            <X size={20} />
          </button>
        </div>
        <div className="p-8 space-y-6">
          <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-2xl">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Student's Doubt</p>
            <p className="text-gray-600 dark:text-gray-300 font-medium italic">"{doubt.description}"</p>
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Your Answer</label>
            <textarea 
              autoFocus required
              placeholder="Provide a clear, helpful solution..."
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-none outline-none focus:ring-2 focus:ring-indigo-600 transition font-bold min-h-[150px] resize-none"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            disabled={submitting}
            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-2xl hover:bg-indigo-700 transition flex items-center justify-center space-x-2"
          >
            {submitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            <span>{submitting ? 'Sending...' : 'Send Solution'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

const DoubtManagement = () => {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedDoubt, setSelectedDoubt] = useState(null);

  const loadDoubts = async () => {
    setLoading(true);
    try {
      const data = await forumService.getDoubts();
      setDoubts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDoubts(); }, []);

  const handleReply = async (doubtId, content) => {
    try {
      await forumService.addReply(doubtId, {
        teacherName: user?.displayName || 'Expert Mentor',
        content
      });
      loadDoubts(); // Refresh list
    } catch (err) {
      console.error(err);
    }
  };

  const filteredDoubts = doubts.filter(doubt => {
    if (filter === 'all') return true;
    return doubt.status === filter;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-4xl font-black text-gray-800 dark:text-white flex items-center tracking-tight">
              <MessageSquare className="mr-4 text-indigo-600" size={36} /> Doubt Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Review, answer, or moderate student doubts across all courses.</p>
          </div>
          
          <div className="flex bg-white dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            {['all', 'unanswered', 'answered'].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition ${filter === f ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {f === 'all' ? 'All Feed' : f === 'unanswered' ? 'Pending' : 'Resolved'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
            <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Syncing Doubt Repository...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredDoubts.map(doubt => (
              <div key={doubt._id} className={`bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-sm border-l-8 transition-all hover:shadow-xl ${doubt.status === 'unanswered' ? 'border-amber-400' : 'border-emerald-500'}`}>
                <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-lg">{doubt.course}</span>
                      <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest flex items-center">
                        <Clock size={12} className="mr-1.5" /> {timeAgo(doubt.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-800 dark:text-white leading-tight mb-2">{doubt.title}</h3>
                    <p className="text-gray-500 dark:text-gray-400 font-medium line-clamp-2 italic">"{doubt.description}"</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      doubt.status === 'answered'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200'
                    }`}>
                      {doubt.status === 'answered' ? 'Resolved' : 'Needs Attention'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between pt-8 border-t border-gray-50 dark:border-gray-700 gap-6">
                  <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${doubt.isAnonymous ? 'bg-gray-100 text-gray-400' : 'bg-indigo-100 text-indigo-600'}`}>
                        {doubt.isAnonymous ? <Shield size={16} /> : <User size={16} />}
                      </div>
                      <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
                        {doubt.isAnonymous ? 'Anonymous' : doubt.studentName}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      {doubt.tags?.map(tag => (
                        <span key={tag} className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">#{tag}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button 
                      onClick={() => setSelectedDoubt(doubt)}
                      className="flex items-center px-8 py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 dark:shadow-none"
                    >
                      <Reply size={16} className="mr-2" /> {doubt.status === 'answered' ? 'Update Reply' : 'Submit Answer'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredDoubts.length === 0 && (
               <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-[3rem] border border-gray-100 dark:border-gray-700">
                 <MessageSquare size={48} className="mx-auto text-gray-200 mb-4" />
                 <p className="font-black text-gray-400 uppercase tracking-widest text-xs">No active doubts in this list</p>
               </div>
            )}
          </div>
        )}
      </div>

      {selectedDoubt && (
        <ReplyModal 
          doubt={selectedDoubt} 
          onClose={() => setSelectedDoubt(null)} 
          onReply={handleReply} 
        />
      )}
    </div>
  );
};

export default DoubtManagement;
