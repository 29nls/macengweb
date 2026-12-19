import { useEffect, useState, useMemo, useRef } from "react";
import { api } from "../../api";
import {
  MessageSquare,
  Pin,
  Trash2,
  PinOff,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  ShieldAlert,
  Reply,
  CornerDownRight,
} from "lucide-react";
import { labelClass } from "../../components/ui/Field";

const PAGE_SIZE = 10;

const Card = ({ children, className = "" }) => (
  <div className={`border border-line bg-surface ${className}`}>{children}</div>
);

const STATUS_PILL = {
  pending: "border-accent text-accent",
  approved: "border-line text-ink",
  spam: "border-line text-quiet",
};

const STATUS_LABEL = {
  pending: "Pending",
  approved: "Approved",
  spam: "Spam",
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
};

const highlightMatch = (text, query) => {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return text.split(regex).map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-accent/25 text-ink px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
};

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [replyingId, setReplyingId] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [savingId, setSavingId] = useState(null);
  const initialFilterSetRef = useRef(false);

  const fetchComments = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get("/api/admin/comments");
      const list = data || [];
      setComments(list);
      if (!initialFilterSetRef.current) {
        initialFilterSetRef.current = true;
        if (list.some((c) => c.status === "pending")) setFilter("pending");
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const moderate = async (id, payload) => {
    setSavingId(id);
    setError("");
    try {
      await api.patch(`/api/comments/${id}/moderate`, payload);
      await fetchComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const startReply = (comment) => {
    if (replyingId === comment.id) {
      setReplyingId(null);
      setReplyDraft("");
      return;
    }
    setReplyingId(comment.id);
    setReplyDraft(comment.admin_reply || "");
  };

  const saveReply = async (comment) => {
    await moderate(comment.id, {
      status: comment.status || "approved",
      admin_reply: replyDraft,
    });
    setReplyingId(null);
    setReplyDraft("");
  };

  const pin = async (id, value) => {
    try {
      await api.patch(`/api/comments/${id}/pin`, { is_pinned: value });
      await fetchComments();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this comment?")) return;
    try {
      await api.del(`/api/comments/${id}`);
      await fetchComments();
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingCount = comments.filter((c) => c.status === "pending").length;
  const approvedCount = comments.filter((c) => c.status === "approved").length;
  const spamCount = comments.filter((c) => c.status === "spam").length;
  const pinnedCount = comments.filter((c) => c.is_pinned).length;

  const filtered = useMemo(() => {
    let result = comments;
    if (filter === "pending") result = comments.filter((c) => c.status === "pending");
    else if (filter === "approved") result = comments.filter((c) => c.status === "approved");
    else if (filter === "spam") result = comments.filter((c) => c.status === "spam");
    else if (filter === "pinned") result = comments.filter((c) => c.is_pinned);

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (c) =>
          (c.user_name || "").toLowerCase().includes(q) ||
          (c.content || "").toLowerCase().includes(q) ||
          (c.admin_reply || "").toLowerCase().includes(q),
      );
    }
    return result;
  }, [comments, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const TABS = [
    { value: "pending", label: "Pending", count: pendingCount },
    { value: "approved", label: "Approved", count: approvedCount },
    { value: "spam", label: "Spam", count: spamCount },
    { value: "pinned", label: "Pinned", count: pinnedCount },
    { value: "all", label: "All", count: comments.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-xl font-medium tracking-tight2 text-ink">Comments</h1>
          <p className="mt-1 text-xs text-quiet tabular-nums">
            {comments.length} total, {pendingCount} pending, {pinnedCount} pinned
          </p>
        </div>

        <div role="group" aria-label="Comment filters" className="flex flex-wrap gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={filter === tab.value}
              onClick={() => setFilter(tab.value)}
              className={`inline-flex h-11 items-center gap-1.5 border px-3 text-xs transition-colors duration-200 ease-craft ${
                filter === tab.value
                  ? "border-accent text-ink"
                  : "border-line-control text-quiet hover:border-ink/70 hover:text-muted"
              }`}
            >
              <span>{tab.label}</span>
              <span className="tabular-nums text-quiet">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="comment-search" className={labelClass}>
          Search
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 w-4 h-4 -translate-y-1/2 text-quiet"
            aria-hidden="true"
          />
          <input
            id="comment-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, message, or reply"
            className="h-11 w-full border border-line-control bg-surface-deep pl-10 pr-12 text-sm text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-quiet transition-colors hover:text-ink"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {search && (
        <p className="text-xs text-quiet tabular-nums">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &quot;{search}&quot;
        </p>
      )}

      {error && (
        <p role="alert" className="border border-accent p-3 text-xs text-accent">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span
            className="h-6 w-6 animate-spin rounded-full border border-line border-t-accent"
            role="status"
            aria-label="Loading comments"
          />
        </div>
      ) : paginated.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <MessageSquare className="mx-auto mb-3 h-8 w-8 text-quiet" aria-hidden="true" />
            <p className="text-xs text-quiet">
              {search
                ? "No comments match your search."
                : `No ${filter === "all" ? "" : filter + " "}comments.`}
            </p>
          </div>
        </Card>
      ) : (
        <ul className="space-y-2.5">
          {paginated.map((comment) => {
            const status = comment.status || "approved";
            const isReplying = replyingId === comment.id;
            const isBusy = savingId === comment.id;

            return (
              <li key={comment.id}>
                <Card>
                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-ink">
                        {highlightMatch(comment.user_name || "Anonymous", search)}
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[11px] uppercase tracking-tight2 ${
                          STATUS_PILL[status] || STATUS_PILL.approved
                        }`}
                      >
                        {STATUS_LABEL[status] || status}
                      </span>
                      {comment.is_pinned && (
                        <span className="inline-flex items-center gap-1 border border-line px-2 py-0.5 text-[11px] uppercase tracking-tight2 text-muted">
                          <Pin className="w-2.5 h-2.5" aria-hidden="true" /> Pinned
                        </span>
                      )}
                      <time className="ml-auto shrink-0 text-xs text-quiet tabular-nums">
                        {formatDate(comment.created_at)}
                      </time>
                    </div>

                    <p className="text-sm leading-relaxed text-muted">
                      {highlightMatch(comment.content || "", search)}
                    </p>

                    {comment.admin_reply && !isReplying && (
                      <div className="border-l border-accent bg-surface-deep py-2 pl-3 pr-3">
                        <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-tight2 text-accent">
                          <CornerDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reply from Maceng</span>
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {highlightMatch(comment.admin_reply, search)}
                        </p>
                      </div>
                    )}

                    {isReplying && (
                      <div className="space-y-2 pt-1">
                        <label htmlFor={`reply-${comment.id}`} className="block text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
                          Admin reply
                        </label>
                        <textarea
                          id={`reply-${comment.id}`}
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          maxLength={500}
                          rows={2}
                          placeholder="Leave blank to clear the reply"
                          className="w-full resize-none border border-line-control bg-surface-deep px-3 py-2 text-xs text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => saveReply(comment)}
                            className="inline-flex h-11 items-center border border-accent px-3 text-xs text-accent transition-colors duration-200 hover:bg-accentbright hover:border-accentbright hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {isBusy ? "Saving" : "Save Reply"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingId(null);
                              setReplyDraft("");
                            }}
                            className="inline-flex h-11 items-center border border-line-control px-3 text-xs text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-line-soft pt-3">
                      {status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => moderate(comment.id, { status: "approved" })}
                          disabled={isBusy}
                          title="Approve"
                          aria-label="Approve comment"
                          className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors duration-200 hover:border-accent hover:text-accent disabled:opacity-40"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                      {status !== "spam" && (
                        <button
                          type="button"
                          onClick={() => moderate(comment.id, { status: "spam" })}
                          disabled={isBusy}
                          title="Mark Spam"
                          aria-label="Mark comment as spam"
                          className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors duration-200 hover:border-accent hover:text-accent disabled:opacity-40"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startReply(comment)}
                        title="Reply"
                        aria-label="Reply to comment"
                        aria-expanded={isReplying}
                        className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors duration-200 hover:border-accent hover:text-accent"
                      >
                        <Reply className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => pin(comment.id, !comment.is_pinned)}
                        title={comment.is_pinned ? "Unpin" : "Pin"}
                        aria-label={comment.is_pinned ? "Unpin comment" : "Pin comment"}
                        aria-pressed={comment.is_pinned}
                        className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors duration-200 hover:border-accent hover:text-accent"
                      >
                        {comment.is_pinned ? (
                          <PinOff className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(comment.id)}
                        title="Delete"
                        aria-label="Delete comment"
                        className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-quiet transition-colors duration-200 hover:border-accent hover:text-accent"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-quiet tabular-nums">
            Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
              className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors hover:border-ink/70 hover:text-ink disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, i, arr) => {
                if (i > 0 && arr[i - 1] !== p - 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`dots-${i}`} className="px-2 text-xs text-quiet">
                    ...
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-current={page === p ? "page" : undefined}
                    className={`h-11 min-w-[44px] border px-2 text-xs transition-colors duration-200 ${
                      page === p
                        ? "border-accent text-ink"
                        : "border-line-control text-quiet hover:border-ink/70 hover:text-muted"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Next page"
              className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors hover:border-ink/70 hover:text-ink disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
