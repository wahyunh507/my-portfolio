import { useEffect, useState, useMemo } from "react";
import { supabase } from "../../supabase";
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
} from "lucide-react";

const PAGE_SIZE = 10;

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl bg-[#1E293B] border border-[#475569]/50 h-full ${className}`}
  >
    {children}
  </div>
);

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchComments = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("portfolio_comments")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    setComments(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const pin = async (id, value) => {
    await supabase
      .from("portfolio_comments")
      .update({ is_pinned: value })
      .eq("id", id);
    fetchComments();
  };

  const remove = async (id) => {
    if (!confirm("Delete this comment?")) return;
    await supabase.from("portfolio_comments").delete().eq("id", id);
    fetchComments();
  };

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
    let result =
      filter === "pinned" ? comments.filter((c) => c.is_pinned) : comments;
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (c) =>
          (c.user_name || "").toLowerCase().includes(q) ||
          (c.content || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [comments, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#1E293B] border border-[#475569]/60 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#F8FAFC]">Comments</h1>
            <p className="font-mono tabular-nums text-xs text-[#94A3B8]">
              {comments.length} total · {pinnedCount} pinned
            </p>
          </div>
        </div>

        <div className="flex gap-1 p-1 rounded-xl bg-[#1E293B] border border-[#475569]/50">
          {[
            { value: "all", label: "All", count: comments.length },
            { value: "pinned", label: "Pinned", count: pinnedCount },
          ].map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#0F172A] text-[#F8FAFC] border border-[#475569]/60"
                    : "text-[#94A3B8] hover:text-[#F8FAFC] border border-transparent"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total", value: comments.length },
          { label: "Pinned", value: pinnedCount },
          { label: "Unpinned", value: comments.length - pinnedCount },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="p-4">
              <p className="text-xs text-[#94A3B8]">{stat.label}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-medium text-[#F8FAFC]">
                {stat.value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none"
          strokeWidth={1.5}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search comments"
          className="w-full h-10 bg-[#1E293B] border border-[#475569]/60 rounded-lg pl-10 pr-10 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F8FAFC] transition-colors duration-150"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {search && (
        <p className="font-mono text-xs text-[#94A3B8] -mt-3">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &quot;{search}&quot;
        </p>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-7 h-7 border-2 border-[#475569] border-t-[#0284C7] rounded-full animate-spin" />
        </div>
      ) : paginated.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <MessageSquare
              className="w-8 h-8 text-[#64748B] mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="text-sm text-[#94A3B8]">
              {search
                ? "No comments match your search."
                : filter === "pinned"
                ? "No pinned comments."
                : "No comments yet."}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginated.map((comment) => (
            <div
              key={comment.id}
              className={`rounded-xl bg-[#1E293B] border p-4 sm:p-5 transition-colors duration-150 ${
                comment.is_pinned ? "border-[#BAE6FD]/45" : "border-[#475569]/50"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={comment.profile_image || "/default-avatar.jpg"}
                  alt="Avatar"
                  className="w-9 h-9 rounded-full object-cover border border-[#475569]/60 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-medium text-[#F8FAFC]">
                      {highlightMatch(comment.user_name || "Anonymous", search)}
                    </span>
                    {comment.is_pinned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0D9488]/20 border border-[#0D9488]/40 font-mono text-[11px] text-[#BAE6FD]">
                        <Pin className="w-2.5 h-2.5" strokeWidth={1.5} />
                        Pinned
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#64748B] ml-auto shrink-0">
                      <Calendar className="w-3 h-3" strokeWidth={1.5} />
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    {highlightMatch(comment.content || "", search)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => pin(comment.id, !comment.is_pinned)}
                    title={comment.is_pinned ? "Unpin" : "Pin"}
                    aria-label={comment.is_pinned ? "Unpin comment" : "Pin comment"}
                    className={`p-2 rounded-lg border transition-colors duration-150 ${
                      comment.is_pinned
                        ? "border-[#0D9488]/50 bg-[#0D9488]/15 text-[#BAE6FD]"
                        : "border-[#475569]/60 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B]"
                    }`}
                  >
                    {comment.is_pinned ? (
                      <PinOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <Pin className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(comment.id)}
                    aria-label="Delete comment"
                    className="p-2 rounded-lg border border-[#475569]/60 text-[#94A3B8] hover:text-red-300 hover:border-red-500/40 hover:bg-red-500/10 transition-colors duration-150"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="font-mono tabular-nums text-xs text-[#94A3B8]">
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
              className="p-1.5 rounded-lg border border-[#475569]/60 text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-35 transition-colors duration-150"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
              )
              .reduce((acc, p, i, arr) => {
                if (i > 0 && arr[i - 1] !== p - 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`dots-${i}`} className="px-2 text-[#64748B] text-xs">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`min-w-[32px] h-8 px-2 rounded-lg font-mono tabular-nums text-xs border transition-colors duration-150 ${
                      page === p
                        ? "bg-[#0F172A] border-[#0284C7] text-[#F8FAFC] font-medium"
                        : "border-[#475569]/60 text-[#94A3B8] hover:text-[#F8FAFC]"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Next page"
              className="p-1.5 rounded-lg border border-[#475569]/60 text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-35 transition-colors duration-150"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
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
    "gi"
  );
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-[#E0F2FE] text-[#0F172A] rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}
