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
import { api } from '../api';
import TurnstileWidget from './TurnstileWidget';
import { hasTurnstileKey } from '../site/turnstileKey';


const Comment = memo(({ comment, formatDate, isPinned = false }) => {
  const [avatarBroken, setAvatarBroken] = useState(false);

  return (
  <article
    className={`border ${
      isPinned ? 'border-accent/40 bg-surface-deep' : 'border-line bg-surface'
    } p-4 transition-colors duration-200 ease-craft`}
  >
    {isPinned && (
      <div className="mb-3 flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-accentbright">
        <Pin className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Pinned</span>
      </div>
    )}
    <div className="flex items-start gap-3">
      {comment.profile_image && !avatarBroken ? (
        <img
          src={comment.profile_image}
          alt={`${comment.user_name} profile`}
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full border border-line object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setAvatarBroken(true)}
        />
      ) : (
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-quiet"
          aria-hidden="true"
        >
          <UserCircle2 className="w-5 h-5" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center justify-between gap-4">
          <h4 className="truncate text-sm font-medium text-ink">{comment.user_name}</h4>
          <time className="shrink-0 text-xs text-quiet">{formatDate(comment.created_at)}</time>
        </div>
        <p className="text-sm leading-relaxed text-muted break-words">{comment.content}</p>
        {comment.admin_reply && (
          <div className="mt-3 border-l border-accent bg-surface-deep py-2 pl-3 pr-3">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-tight2 text-accentbright">
              <CornerDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reply from Maceng</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted break-words">
              {comment.admin_reply}
            </p>
          </div>
        )}
      </div>
    </div>
  </article>
  );
});
Comment.displayName = 'Comment';

const CommentForm = memo(({ onSubmit, isSubmitting }) => {
  const [newComment, setNewComment] = useState('');
  const [userName, setUserName] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [widgetState, setWidgetState] = useState('loading');
  const NEEDS_TOKEN = hasTurnstileKey();

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!newComment.trim() || !userName.trim()) return;
      if (honeypot) return;
      if (NEEDS_TOKEN && !turnstileToken) return;

      const ok = await onSubmit({ newComment, userName, honeypot, turnstileToken });

      setResetKey((k) => k + 1);
      if (ok) {
        setNewComment('');
        setUserName('');
      }
    },
    [newComment, userName, honeypot, turnstileToken, onSubmit, NEEDS_TOKEN],
  );

  const submitDisabled = isSubmitting || (NEEDS_TOKEN && !turnstileToken);

  const fieldClass =
    'w-full border border-line bg-surface-deep px-4 py-3 text-sm text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="comment-name" className="block text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
          Name
        </label>
        <input
          id="comment-name"
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          maxLength={30}
          placeholder="Your name"
          className={fieldClass}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="comment-message" className="block text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
          Message
        </label>
        <textarea
          id="comment-message"
          value={newComment}
          maxLength={500}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write your message"
          rows={4}
          className={`${fieldClass} resize-none`}
          required
        />
      </div>

      <TurnstileWidget
        onVerify={setTurnstileToken}
        onStatus={setWidgetState}
        resetKey={resetKey}
      />
      {NEEDS_TOKEN && widgetState === 'loading' && !turnstileToken && (
        <p className="text-xs text-quiet" role="status">
          Menyiapkan verifikasi.
        </p>
      )}

      <div aria-hidden="true" className="absolute -left-[9999px]">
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
        className="inline-flex h-11 w-full items-center justify-center gap-2 border border-accent text-sm font-medium text-accentbright transition-colors duration-200 ease-craft hover:border-accent-warm hover:text-accent-warm disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Posting</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Post Comment</span>
          </>
        )}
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
    let cancelled = false;

    fetchComments();

    // Polling hanya saat tab terlihat: tab latar tidak perlu memanggil server tiap 30 detik.
    const timer = setInterval(() => {
      if (cancelled || document.visibilityState !== 'visible') return;
      fetchComments();
    }, 30_000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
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
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(date);
  }, []);

  const totalComments = comments.length + (pinnedComment ? 1 : 0);

  return (
    <div className="w-full">
      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h3 className="flex items-center gap-2 text-sm uppercase tracking-tight2 text-quiet">
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          Comments
        </h3>
        <span className="text-xs text-quiet tabular-nums">{totalComments}</span>
      </div>

      <div className="space-y-5">
        {error && (
          <div role="alert" className="flex items-start gap-2 border border-accent bg-surface-deep p-3 text-accentbright">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs leading-relaxed">{error}</p>
          </div>
        )}

        {successMsg && (
          <div role="status" className="flex items-start gap-2 border border-line bg-surface-deep p-3 text-ink">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs leading-relaxed">{successMsg}</p>
          </div>
        )}

        <CommentForm onSubmit={handleCommentSubmit} isSubmitting={isSubmitting} />

        <div className="max-h-[360px] space-y-3 overflow-y-auto overflow-x-hidden pt-1 pr-1">
          {pinnedComment && <Comment comment={pinnedComment} formatDate={formatDate} isPinned />}

          {comments.length === 0 && !pinnedComment ? (
            <div className="border border-line bg-surface py-10 text-center">
              <UserCircle2 className="mx-auto mb-2 h-8 w-8 text-quiet" aria-hidden="true" />
              <p className="text-xs text-quiet">Belum ada komentar yang tampil.</p>
            </div>
          ) : (
            comments.map((comment) => (
              <Comment key={comment.id} comment={comment} formatDate={formatDate} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Komentar;
