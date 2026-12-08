import { useEffect, useState, useMemo, useRef } from "react";
import { api } from "../../api";
import {
  MessageSquare,
  Pin,
  Trash2,
  PinOff,
  Calendar,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  ShieldAlert,
  Reply,
  CornerDownRight,
} from "lucide-react";

const PAGE_SIZE = 10;

const Card = ({ children, className = "" }) => (
  <div className={`relative group ${className}`}>
    <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-500 pointer-events-none" />
    <div className="relative bg-white/5 backdrop-blur-xl border border-white/12 rounded-2xl h-full">
      {children}
    </div>
  </div>
);

const STATUS_BADGE = {
  pending: "bg-amber-500/15 border-amber-500/30 text-amber-300",
  approved: "bg-emerald-500/15 border-emerald-500/30 text-emerald-300",
  spam: "bg-rose-500/15 border-rose-500/30 text-rose-300",
};

const STATUS_LABEL = {
  pending: "Pending",
  approved: "Approved",
  spam: "Spam",
};

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [replyingId, setReplyingId] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [savingId, setSavingId] = useState(null);
  const initialFilterSetRef = useRef(false);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const data = await api.get("/api/admin/comments");
      const list = data || [];
      setComments(list);
      if (!initialFilterSetRef.current) {
        initialFilterSetRef.current = true;
        if (list.some((c) => c.status === "pending")) {
          setFilter("pending");
        }
      }
    } catch (error) {
      console.error("Failed to load comments:", error.message);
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
    try {
      await api.patch(`/api/comments/${id}/moderate`, payload);
      await fetchComments();
    } catch (error) {
      console.error("Failed to moderate comment:", error);
      alert(`Failed to update comment: ${error.message}`);
    } finally {
      setSavingId(null);
    }
  };

  const startReply = (comment) => {
    if (replyingId === comment.id) {
      setReplyingId(null);
      setReplyDraft("");
    } else {
      setReplyingId(comment.id);
      setReplyDraft(comment.admin_reply || "");
    }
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
    } catch (error) {
      console.error("Failed to update pin status:", error);
      alert(`Failed to update pin status: ${error.message}`);
    }
    fetchComments();
  };

  const remove = async (id) => {
    if (!confirm("Delete this comment?")) return;
    try {
      await api.del(`/api/comments/${id}`);
    } catch (error) {
      console.error("Failed to delete comment:", error);
      alert(`Failed to delete comment: ${error.message}`);
    }
    fetchComments();
  };

  const pendingCount = comments.filter((c) => c.status === "pending").length;
  const approvedCount = comments.filter((c) => c.status === "approved").length;
  const spamCount = comments.filter((c) => c.status === "spam").length;
  const pinnedCount = comments.filter((c) => c.is_pinned).length;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-xl blur opacity-50 pointer-events-none" />
            <div className="relative w-9 h-9 bg-[#030014] rounded-xl border border-white/15 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Comments</h1>
            <p className="text-gray-500 text-xs">
              {comments.length} total · {pendingCount} pending · {pinnedCount} pinned
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
          {[
            { value: "pending", label: "Pending", count: pendingCount },
            { value: "approved", label: "Approved", count: approvedCount },
            { value: "spam", label: "Spam", count: spamCount },
            { value: "pinned", label: "Pinned", count: pinnedCount },
            { value: "all", label: "All", count: comments.length },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm transition-all duration-200 ${
                filter === tab.value
                  ? "bg-gradient-to-r from-indigo-500/25 to-purple-500/20 border border-indigo-500/35 text-white font-medium"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {tab.label}
              <span
                className={`px-1.5 py-0.5 rounded-full text-xs ${
                  filter === tab.value
                    ? "bg-indigo-500/25 text-indigo-300"
                    : "bg-white/8 text-gray-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Pending", value: pendingCount, color: "text-amber-400" },
          { label: "Approved", value: approvedCount, color: "text-emerald-400" },
          { label: "Spam", value: spamCount, color: "text-rose-400" },
          { label: "Pinned", value: pinnedCount, color: "text-purple-400" },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="p-3 sm:p-4">
              <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
              <p className={`text-xl sm:text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, message, or reply..."
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-gray-200 placeholder-gray-600 text-sm outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {search && (
        <p className="text-xs text-gray-500 -mt-3">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &quot;{search}&quot;
        </p>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-white/10 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : paginated.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <MessageSquare className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">
              {search
                ? "No comments match your search."
                : `No ${filter === "all" ? "" : filter + " "}comments yet.`}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {paginated.map((comment) => {
            const status = comment.status || "approved";
            const isReplying = replyingId === comment.id;
            const isBusy = savingId === comment.id;

            return (
              <div key={comment.id} className="relative group">
                {comment.is_pinned && (
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-2xl blur opacity-15 pointer-events-none" />
                )}
                <div
                  className={`relative bg-white/5 backdrop-blur-xl border rounded-2xl px-4 py-4 sm:px-5 transition-all duration-200 ${
                    comment.is_pinned
                      ? "border-indigo-500/30"
                      : "border-white/10 hover:border-white/18"
                  }`}
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center shrink-0">
                      <img
                        src={comment.profile_image || "/default-avatar.webp"}
                        alt="Avatar"
                        loading="lazy"
                        decoding="async"
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">
                          {highlightMatch(comment.user_name || "Anonymous", search)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${
                            STATUS_BADGE[status] || STATUS_BADGE.approved
                          }`}
                        >
                          {STATUS_LABEL[status] || status}
                        </span>
                        {comment.is_pinned && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 text-xs">
                            <Pin className="w-2.5 h-2.5" /> Pinned
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-gray-500 text-xs ml-auto shrink-0">
                          <Calendar className="w-3 h-3" />
                          {formatDate(comment.created_at)}
                        </span>
                      </div>

                      <p className="text-gray-300 text-sm leading-relaxed">
                        {highlightMatch(comment.content || "", search)}
                      </p>

                      {comment.admin_reply && !isReplying && (
                        <div className="pl-3 border-l-2 border-indigo-500/40 bg-indigo-500/5 rounded-r-lg py-2 pr-3 space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-300">
                            <CornerDownRight className="w-3.5 h-3.5" />
                            <span>Reply from Maceng</span>
                          </div>
                          <p className="text-gray-300 text-xs leading-relaxed">
                            {highlightMatch(comment.admin_reply, search)}
                          </p>
                        </div>
                      )}

                      {isReplying && (
                        <div className="pt-1 space-y-2">
                          <textarea
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            maxLength={500}
                            rows={2}
                            placeholder="Write an admin reply (leave blank to clear)..."
                            className="w-full bg-[#0d0d22] border border-white/15 rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-600 outline-none focus:border-indigo-500/60 resize-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => saveReply(comment)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-500/25 border border-indigo-500/40 text-indigo-200 text-xs hover:bg-indigo-500/35 disabled:opacity-50"
                            >
                              {isBusy ? "Saving..." : "Save Reply"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(null);
                                setReplyDraft("");
                              }}
                              className="px-3 py-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                      {status !== "approved" && (
                        <button
                          onClick={() => moderate(comment.id, { status: "approved" })}
                          disabled={isBusy}
                          title="Approve"
                          className="p-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 transition-all duration-200 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {status !== "spam" && (
                        <button
                          onClick={() => moderate(comment.id, { status: "spam" })}
                          disabled={isBusy}
                          title="Mark Spam"
                          className="p-2 rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all duration-200 disabled:opacity-50"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => startReply(comment)}
                        title="Reply"
                        className={`p-2 rounded-lg border transition-all duration-200 ${
                          isReplying || comment.admin_reply
                            ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20"
                            : "border-white/10 text-gray-500 hover:text-indigo-300 hover:border-indigo-500/25"
                        }`}
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => pin(comment.id, !comment.is_pinned)}
                        title={comment.is_pinned ? "Unpin" : "Pin"}
                        className={`p-2 rounded-lg border transition-all duration-200 ${
                          comment.is_pinned
                            ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20"
                            : "border-white/10 text-gray-500 hover:text-indigo-400 hover:border-indigo-500/25"
                        }`}
                      >
                        {comment.is_pinned ? (
                          <PinOff className="w-3.5 h-3.5" />
                        ) : (
                          <Pin className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => remove(comment.id)}
                        title="Delete"
                        className="p-2 rounded-lg border border-white/10 text-gray-500 hover:text-red-400 hover:border-red-500/20 hover:bg-red-500/5 transition-all duration-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="text-xs text-gray-500">
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
              )
              .reduce((acc, p, i, arr) => {
                if (i > 0 && arr[i - 1] !== p - 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`dots-${i}`} className="px-2 text-gray-600 text-xs">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`min-w-[32px] h-8 px-2 rounded-lg text-xs border transition-all duration-200 ${
                      page === p
                        ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300 font-medium"
                        : "border-white/10 text-gray-400 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function highlightMatch(text, query) {
  if (!query.trim()) return text;
  const regex = new RegExp(
    `(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "gi",
  );
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-indigo-500/30 text-indigo-200 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
