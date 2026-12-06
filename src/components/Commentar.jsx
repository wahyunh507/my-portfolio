import { useState, useEffect, useRef, useCallback, memo } from "react";
import {
  MessageCircle,
  UserCircle2,
  Loader2,
  AlertCircle,
  Send,
  ImagePlus,
  X,
  Pin,
} from "lucide-react";
import { supabase } from "../supabase";

const Comment = memo(({ comment, formatDate, isPinned = false }) => (
  <div
    className={`p-4 rounded-xl border transition-colors duration-150 ${
      isPinned
        ? "bg-[#1E293B] border-[#38BDF8]/35"
        : "bg-[#0B1120] border-slate-700/50"
    }`}
  >
    {isPinned && (
      <div className="flex items-center gap-1.5 mb-2.5 text-[#38BDF8]">
        <Pin className="w-3.5 h-3.5" strokeWidth={1.5} />
        <span className="text-xs font-medium">Pinned comment</span>
      </div>
    )}
    <div className="flex items-start gap-3">
      {comment.profile_image ? (
        <img
          src={comment.profile_image}
          alt={`${comment.user_name} avatar`}
          className="w-9 h-9 rounded-full object-cover border border-slate-700/60 shrink-0"
          loading="lazy"
        />
      ) : (
        <div className="w-9 h-9 rounded-full bg-[#111827] border border-slate-700/60 flex items-center justify-center text-[#94A3B8] shrink-0">
          <UserCircle2 className="w-5 h-5" strokeWidth={1.5} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <h4 className="text-sm font-medium text-[#F8FAFC] truncate">
              {comment.user_name}
            </h4>
            {isPinned && (
              <span className="px-2 py-0.5 rounded bg-[#F97316]/10 border border-[#F97316]/30 font-mono text-[11px] text-[#FB923C]">
                Author
              </span>
            )}
          </div>
          <span className="font-mono text-xs text-[#94A3B8] whitespace-nowrap">
            {formatDate(comment.created_at)}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-[#CBD5E1] break-words leading-relaxed">
          {comment.content}
        </p>
      </div>
    </div>
  </div>
));
Comment.displayName = "Comment";

const COOLDOWN_SECONDS = 30;
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

const getRemainingCooldown = () => {
  const last = Number(localStorage.getItem("lastCommentSubmittedAt") || 0);
  return Math.max(0, Math.ceil((last + COOLDOWN_SECONDS * 1000 - Date.now()) / 1000));
};

const CommentForm = memo(({ onSubmit, isSubmitting }) => {
  const [newComment, setNewComment] = useState("");
  const [userName, setUserName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [cooldown, setCooldown] = useState(getRemainingCooldown);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown(getRemainingCooldown()), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_AVATAR_SIZE) {
      alert("File size must be less than 2MB. Please choose a smaller image.");
      if (e.target) e.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      if (e.target) e.target.value = "";
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  }, []);

  const handleTextareaChange = useCallback((e) => {
    setNewComment(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (honeypot) {
        setNewComment("");
        setUserName("");
        return;
      }
      if (cooldown > 0 || !newComment.trim() || !userName.trim()) return;

      const success = await onSubmit({ newComment, userName, imageFile });
      if (!success) return;

      localStorage.setItem("lastCommentSubmittedAt", String(Date.now()));
      setCooldown(COOLDOWN_SECONDS);
      setNewComment("");
      setUserName("");
      setImagePreview(null);
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    },
    [newComment, userName, honeypot, cooldown, imageFile, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="comment-name" className="block text-sm font-medium text-[#CBD5E1]">
          Name <span className="text-[#FB923C]">*</span>
        </label>
        <input
          id="comment-name"
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          maxLength={40}
          placeholder="Your name"
          className="w-full h-10 px-3.5 rounded-lg bg-[#0B1120] border border-slate-700/60 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none transition-colors duration-150"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="comment-body" className="block text-sm font-medium text-[#CBD5E1]">
          Comment <span className="text-[#FB923C]">*</span>
        </label>
        <textarea
          id="comment-body"
          ref={textareaRef}
          value={newComment}
          maxLength={300}
          onChange={handleTextareaChange}
          placeholder="Leave a note or feedback"
          className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1120] border border-slate-700/60 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none transition-colors duration-150 resize-none min-h-[96px]"
          required
        />
      </div>

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-[#CBD5E1]">
          Avatar <span className="text-[#94A3B8] font-normal">(optional)</span>
        </span>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0B1120] border border-slate-700/60">
          {imagePreview ? (
            <div className="flex items-center gap-3">
              <img
                src={imagePreview}
                alt="Avatar preview"
                className="w-11 h-11 rounded-full object-cover border border-slate-700/60"
              />
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setImageFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 text-xs font-medium text-red-300 hover:bg-red-500/25 transition-colors duration-150"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                Remove
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 w-full">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-700/60 text-xs font-medium text-[#F8FAFC] transition-colors duration-150"
              >
                <ImagePlus className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
                <span>Choose photo</span>
              </button>
              <span className="font-mono text-xs text-[#94A3B8]">Max 2 MB</span>
            </div>
          )}
        </div>
      </div>

      {/* Honeypot for spam bots */}
      <div
        style={{ position: "absolute", left: "-9999px", top: "-9999px" }}
        aria-hidden="true"
      >
        <label htmlFor="website-honeypot">Website</label>
        <input
          id="website-honeypot"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || cooldown > 0}
        className="w-full h-11 rounded-lg bg-[#1E293B] hover:bg-slate-700/80 border border-slate-700/60 hover:border-[#38BDF8]/50 text-[#F8FAFC] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
            <span>Posting...</span>
          </>
        ) : cooldown > 0 ? (
          <span className="font-mono tabular-nums text-xs">
            Wait {cooldown}s before posting again
          </span>
        ) : (
          <>
            <Send className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
            <span>Post comment</span>
          </>
        )}
      </button>
    </form>
  );
});
CommentForm.displayName = "CommentForm";

const Komentar = () => {
  const [comments, setComments] = useState([]);
  const [pinnedComment, setPinnedComment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPinnedComment = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from("portfolio_comments")
          .select("*")
          .eq("is_pinned", true)
          .single();

        if (fetchError && fetchError.code !== "PGRST116") return;
        if (data) setPinnedComment(data);
      } catch {
        // Silent fail for optional pinned comment
      }
    };

    fetchPinnedComment();
  }, []);

  useEffect(() => {
    const fetchComments = async () => {
      const { data, error: fetchError } = await supabase
        .from("portfolio_comments")
        .select("*")
        .eq("is_pinned", false)
        .order("created_at", { ascending: false });

      if (!fetchError) setComments(data || []);
    };

    fetchComments();

    const subscription = supabase
      .channel("portfolio_comments")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "portfolio_comments",
          filter: "is_pinned=eq.false",
        },
        () => {
          fetchComments();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const uploadImage = useCallback(async (imageFile) => {
    if (!imageFile) return null;

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `profile-images/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("profile-images")
      .upload(filePath, imageFile);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("profile-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }, []);

  const handleCommentSubmit = useCallback(
    async ({ newComment, userName, imageFile }) => {
      setError("");
      setIsSubmitting(true);

      try {
        const profileImageUrl = await uploadImage(imageFile);

        const { error: insertError } = await supabase
          .from("portfolio_comments")
          .insert([
            {
              content: newComment,
              user_name: userName,
              profile_image: profileImageUrl,
              is_pinned: false,
              created_at: new Date().toISOString(),
            },
          ]);

        if (insertError) throw insertError;
        return true;
      } catch (err) {
        setError("Failed to post comment. Please try again.");
        console.error("Error adding comment:", err);
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [uploadImage]
  );

  const formatDate = useCallback((timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  }, []);

  const totalComments = comments.length + (pinnedComment ? 1 : 0);

  return (
    <div className="rounded-2xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <MessageCircle className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
          <h3 className="text-base font-medium text-[#F8FAFC]">Guestbook</h3>
        </div>
        <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
          {totalComments} {totalComments === 1 ? "entry" : "entries"}
        </span>
      </div>

      <div className="p-6 space-y-6">
        {error && (
          <div className="flex items-center gap-2 p-3.5 text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <p>{error}</p>
          </div>
        )}

        <CommentForm onSubmit={handleCommentSubmit} isSubmitting={isSubmitting} />

        <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1 pt-2 border-t border-slate-700/40">
          {pinnedComment && (
            <Comment comment={pinnedComment} formatDate={formatDate} isPinned />
          )}

          {comments.length === 0 && !pinnedComment ? (
            <div className="text-center py-8">
              <UserCircle2
                className="w-8 h-8 text-[#94A3B8] mx-auto mb-2"
                strokeWidth={1.5}
              />
              <p className="text-sm text-[#94A3B8]">
                No comments yet. Leave the first note.
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                formatDate={formatDate}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Komentar;
