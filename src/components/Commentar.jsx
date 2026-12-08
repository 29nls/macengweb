import { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  MessageCircle,
  UserCircle2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Send,
  Pin,
  CornerDownRight,
} from 'lucide-react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { api } from '../api';
import TurnstileWidget from './TurnstileWidget';

const HAS_TURNSTILE = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

const Comment = memo(({ comment, formatDate, isPinned = false }) => (
  <div
    className={`px-4 pt-4 pb-3 rounded-xl border transition-all group hover:shadow-lg hover:-translate-y-0.5 ${
      isPinned
        ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/30 hover:bg-gradient-to-r hover:from-indigo-500/15 hover:to-purple-500/15'
        : 'bg-white/5 border-white/10 hover:bg-white/10'
    }`}
  >
    {isPinned && (
      <div className="flex items-center gap-2 mb-3 text-indigo-400">
        <Pin className="w-4 h-4" />
        <span className="text-xs font-medium uppercase tracking-wide">Pinned Comment</span>
      </div>
    )}
    <div className="flex items-start gap-3">
      {comment.profile_image ? (
        <img
          src={comment.profile_image}
          alt={`${comment.user_name}'s profile`}
          className={`w-10 h-10 rounded-full object-cover border-2 flex-shrink-0 ${
            isPinned ? 'border-indigo-500/50' : 'border-indigo-500/30'
          }`}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div
          className={`p-2 rounded-full text-indigo-400 group-hover:bg-indigo-500/30 transition-colors ${
            isPinned ? 'bg-indigo-500/30' : 'bg-indigo-500/20'
          }`}
        >
          <UserCircle2 className="w-5 h-5" />
        </div>
      )}
      <div className="flex-grow min-w-0">
        <div className="flex items-center justify-between gap-4 mb-2">
          <div className="flex items-center gap-2">
            <h4 className={`font-medium truncate ${isPinned ? 'text-indigo-200' : 'text-white'}`}>
              {comment.user_name}
            </h4>
            {isPinned && (
              <span className="px-2 py-0.5 text-xs bg-indigo-500/20 text-indigo-300 rounded-full">
                Admin
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap">
            {formatDate(comment.created_at)}
          </span>
        </div>
        <p className="text-gray-300 text-sm break-words leading-relaxed relative bottom-1">
          {comment.content}
        </p>
        {comment.admin_reply && (
          <div className="mt-2.5 pl-3 border-l-2 border-indigo-500/40 bg-indigo-500/5 rounded-r-lg py-2 pr-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-300">
              <CornerDownRight className="w-3.5 h-3.5" />
              <span>Reply from Maceng</span>
            </div>
            <p className="text-gray-300 text-xs break-words leading-relaxed">
              {comment.admin_reply}
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
));
Comment.displayName = 'Comment';

const CommentForm = memo(({ onSubmit, isSubmitting }) => {
  const [newComment, setNewComment] = useState('');
  const [userName, setUserName] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const textareaRef = useRef(null);

  const handleTextareaChange = useCallback((e) => {
    setNewComment(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!newComment.trim() || !userName.trim()) return;
      if (honeypot) return;
      if (HAS_TURNSTILE && !turnstileToken) return;

      const ok = await onSubmit({
        newComment,
        userName,
        honeypot,
        turnstileToken,
      });

      setResetKey((k) => k + 1);
      if (ok) {
        setNewComment('');
        setUserName('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
      }
    },
    [newComment, userName, honeypot, turnstileToken, onSubmit],
  );

  const submitDisabled = isSubmitting || (HAS_TURNSTILE && !turnstileToken);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2" data-aos="fade-up" data-aos-duration="1000">
        <label className="block text-sm font-medium text-white">
          Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          maxLength={30}
          placeholder="Enter your name"
          className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
          required
        />
      </div>

      <div className="space-y-2" data-aos="fade-up" data-aos-duration="1200">
        <label className="block text-sm font-medium text-white">
          Message <span className="text-red-400">*</span>
        </label>
        <textarea
          ref={textareaRef}
          value={newComment}
          maxLength={500}
          onChange={handleTextareaChange}
          placeholder="Write your message here..."
          className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none min-h-[120px]"
          required
        />
      </div>

      <TurnstileWidget onVerify={setTurnstileToken} resetKey={resetKey} />

      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
        <label htmlFor="hp-website">Website</label>
        <input
          id="hp-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={submitDisabled}
        data-aos="fade-up"
        data-aos-duration="1000"
        className="relative w-full h-12 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-xl font-medium text-white overflow-hidden group transition-all duration-300 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
      >
        <div className="absolute inset-0 bg-white/20 translate-y-12 group-hover:translate-y-0 transition-transform duration-300" />
        <div className="relative flex items-center justify-center gap-2">
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Posting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Post Comment</span>
            </>
          )}
        </div>
      </button>
    </form>
  );
});
CommentForm.displayName = 'CommentForm';

const Komentar = () => {
  const [comments, setComments] = useState([]);
  const [pinnedComment, setPinnedComment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    AOS.init({
      once: false,
      duration: 1000,
    });
  }, []);

  const fetchComments = useCallback(async () => {
    try {
      const data = await api.get('/api/comments');
      const list = Array.isArray(data) ? data : [];
      setPinnedComment(list.find((c) => c.is_pinned) || null);
      setComments(list.filter((c) => !c.is_pinned));
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  }, []);

  useEffect(() => {
    fetchComments();
    const timer = setInterval(fetchComments, 30_000);
    return () => clearInterval(timer);
  }, [fetchComments]);

  const lastSubmitRef = useRef(0);

  const handleCommentSubmit = useCallback(
    async ({ newComment, userName, honeypot, turnstileToken }) => {
      if (honeypot) return false;
      const now = Date.now();
      if (now - lastSubmitRef.current < 60_000) {
        setSuccessMsg('');
        setError('Please wait a minute before posting another comment.');
        return false;
      }

      setError('');
      setSuccessMsg('');
      setIsSubmitting(true);

      try {
        await api.post('/api/comments', {
          content: newComment,
          user_name: userName,
          website: honeypot,
          turnstileToken,
        });

        lastSubmitRef.current = now;
        setSuccessMsg('Komentar dikirim dan menunggu persetujuan admin.');
        return true;
      } catch (err) {
        setError(err.message || 'Failed to post comment. Please try again.');
        console.error('Error adding comment: ', err);
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const formatDate = useCallback((timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  }, []);

  const totalComments = comments.length + (pinnedComment ? 1 : 0);

  return (
    <div
      className="w-full bg-gradient-to-b from-white/10 to-white/5 rounded-2xl backdrop-blur-xl shadow-xl"
      data-aos="fade-up"
      data-aos-duration="1000"
    >
      <div className="p-6 border-b border-white/10" data-aos="fade-down" data-aos-duration="800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/20">
            <MessageCircle className="w-6 h-6 text-indigo-400" />
          </div>
          <h3 className="text-xl font-semibold text-white">
            Comments <span className="text-indigo-400">({totalComments})</span>
          </h3>
        </div>
      </div>
      <div className="p-6 space-y-6">
        {error && (
          <div
            className="flex items-center gap-2 p-4 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl"
            data-aos="fade-in"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {successMsg && (
          <div
            className="flex items-center gap-2 p-4 text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl"
            role="status"
          >
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{successMsg}</p>
          </div>
        )}

        <div>
          <CommentForm onSubmit={handleCommentSubmit} isSubmitting={isSubmitting} />
        </div>

        <div
          className="space-y-4 h-[328px] overflow-y-auto overflow-x-hidden custom-scrollbar pt-1 pr-1"
          data-aos="fade-up"
          data-aos-delay="200"
        >
          {pinnedComment && (
            <div data-aos="fade-down" data-aos-duration="800">
              <Comment comment={pinnedComment} formatDate={formatDate} isPinned={true} />
            </div>
          )}

          {comments.length === 0 && !pinnedComment ? (
            <div className="text-center py-8" data-aos="fade-in">
              <UserCircle2 className="w-12 h-12 text-indigo-400 mx-auto mb-3 opacity-50" />
              <p className="text-gray-400">No comments yet. Start the conversation!</p>
            </div>
          ) : (
            comments.map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                formatDate={formatDate}
                isPinned={false}
              />
            ))
          )}
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.5);
          border-radius: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.7);
        }
      `}</style>
    </div>
  );
};

export default Komentar;
