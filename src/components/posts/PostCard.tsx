import {
  ArrowBigDown,
  ArrowBigUp,
  Bookmark,
  FileImage,
  FileText,
  Flag,
  MessageSquare,
  Paperclip,
  Pencil,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  COMMENT_ATTACHMENT_ACCEPT,
  COMMENT_ATTACHMENT_MAX_MB,
  validateCommentAttachment,
  type PostStore,
} from "../../services/postService";
import type { Post } from "../../types";
import { CommentAttachment } from "./CommentAttachment";

function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PostCard({ post, store }: { post: Post; store: PostStore }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editBody, setEditBody] = useState(post.body);
  const [text, setText] = useState("");
  const [replyFile, setReplyFile] = useState<File>();
  const [note, setNote] = useState("");
  const [editingComment, setEditingComment] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Runs a change and tells the user if it did not reach the server.
  const run = async (action: Promise<boolean>, success = "") => {
    setNote("");
    const ok = await action;
    setNote(ok ? success : "That didn’t go through. Please try again.");
    return ok;
  };
  const mine = store.votes[post.id] ?? 0;
  const saved = store.saved.includes(post.id);
  const isOwner = user?.id === post.userId;
  const iconBtn = "grid size-10 place-items-center rounded-full hover:bg-wash";
  const btn = "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium hover:bg-wash";
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: post.body });
        setNote("Shared");
      } else {
        await navigator.clipboard.writeText(`${post.title} (StudySphere)`);
        setNote("Title copied");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setNote("Couldn’t share");
    }
  };
  return (
    <article className="rounded-2xl border border-rule bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-5">
      <p className="flex items-center gap-2 text-sm text-muted">
        <span className="grid size-7 place-items-center rounded-full bg-ink text-xs text-white">
          {(post.author[0] || "S").toUpperCase()}
        </span>
        {post.author} in {post.subject}
      </p>
      {editing ? (
        <form
          className="mt-3 space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const title = editTitle.trim();
            const body = editBody.trim();
            if (!title || !body) {
              setNote("Title and details can’t be empty.");
              return;
            }
            if (await run(store.edit(post.id, title, body))) setEditing(false);
          }}
        >
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
            maxLength={150}
            aria-label="Post title"
            className="w-full rounded-full border border-rule bg-white px-4 py-2 font-medium"
          />
          <textarea
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            required
            maxLength={2000}
            rows={3}
            aria-label="Post details"
            className="w-full rounded-2xl border border-rule bg-white px-4 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button className="rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-coral">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="rounded-full px-4 py-1.5 text-sm font-medium hover:bg-wash">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h3 className="mt-3 text-xl">{post.title}</h3>
          <p className="mt-1 text-muted">{post.body}</p>
        </>
      )}
      {post.attachment && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-wash p-3 text-sm">
          <FileText size={18} aria-hidden />
          {post.attachment}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1">
        <button className={iconBtn} aria-label="Upvote" aria-pressed={mine === 1} onClick={() => void run(store.vote(post.id, 1))}>
          <ArrowBigUp size={18} className={mine === 1 ? "fill-brand text-deep" : ""} />
        </button>
        <span className="min-w-6 text-center text-sm font-semibold">{post.votes + mine}</span>
        <button className={iconBtn} aria-label="Downvote" aria-pressed={mine === -1} onClick={() => void run(store.vote(post.id, -1))}>
          <ArrowBigDown size={18} className={mine === -1 ? "fill-ink" : ""} />
        </button>
        <button className={btn} aria-expanded={open} onClick={() => setOpen(!open)}>
          <MessageSquare size={16} />
          {post.comments.length}
          <span className="sr-only">comments</span>
        </button>
        <button
          className={`${btn} disabled:cursor-wait disabled:opacity-60`}
          aria-pressed={saved}
          aria-busy={store.saving.includes(post.id)}
          disabled={store.saving.includes(post.id)}
          onClick={() => void run(store.toggleSave(post.id))}
        >
          <Bookmark size={16} className={saved ? "fill-brand text-deep" : ""} />
          {store.saving.includes(post.id) ? "Saving…" : saved ? "Saved" : "Save"}
        </button>
        <button className={btn} onClick={share}>
          <Share2 size={16} />
          Share
        </button>
        {!isOwner && (
          <button
            className={btn}
            onClick={() => {
              const reason = window.prompt("Why are you reporting this post?")?.trim();
              if (reason) void run(store.report(post.id, reason.slice(0, 500)), "Report sent");
            }}
          >
            <Flag size={16} />
            Report
          </button>
        )}
        {isOwner && (
          <>
            <button
              className={btn}
              aria-label="Edit post"
              aria-expanded={editing}
              onClick={() => {
                if (!editing) {
                  setEditTitle(post.title);
                  setEditBody(post.body);
                }
                setEditing(!editing);
              }}
            >
              <Pencil size={16} />
              Edit
            </button>
            <button
              disabled={deleting}
              className={`${btn} text-red-600 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60`}
              aria-label="Delete post"
              onClick={async () => {
                if (deleting) return;
                if (!window.confirm("Delete this post? This can’t be undone.")) return;
                setDeleting(true);
                const ok = await run(store.remove(post.id));
                if (!ok) setDeleting(false);
              }}
            >
              <Trash2 size={16} />
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </>
        )}
        <span role="status" className="text-sm text-muted">
          {note}
        </span>
      </div>
      {open && (
        <div className="mt-3 border-t border-rule pt-3 text-sm">
          {post.comments.map((c) =>
            editingComment === c.id ? (
              <form
                key={c.id}
                className="flex flex-wrap items-center gap-2 py-1.5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const draft = commentDraft.trim();
                  if (!draft && !c.attachmentPath) {
                    setNote("Comment can’t be empty.");
                    return;
                  }
                  if (await run(store.editComment(post.id, c.id, draft))) setEditingComment("");
                }}
              >
                <input
                  aria-label="Edit comment"
                  maxLength={500}
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  className="min-w-0 flex-1 rounded-full border border-rule bg-white px-4 py-1.5"
                />
                <button className="rounded-full bg-brand px-3.5 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-coral">Save</button>
                <button type="button" onClick={() => setEditingComment("")} className="rounded-full px-3.5 py-1.5 text-sm font-medium hover:bg-wash">
                  Cancel
                </button>
              </form>
            ) : (
              <div key={c.id} className="py-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="min-w-0 break-words">
                    <b>{c.author}</b>
                    {c.content ? <> {c.content}</> : null}
                  </p>
                  {c.userId === user?.id && (
                    <span className="flex items-center gap-1">
                      <button
                        type="button"
                        className="rounded-full px-2.5 py-1 text-xs font-medium text-deep hover:bg-wash"
                        onClick={() => {
                          setEditingComment(c.id);
                          setCommentDraft(c.content);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="rounded-full px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        onClick={() => {
                          if (window.confirm("Delete this comment?")) void run(store.removeComment(post.id, c.id));
                        }}
                      >
                        Delete
                      </button>
                    </span>
                  )}
                </div>
                {c.attachmentPath && (
                  <CommentAttachment
                    filePath={c.attachmentPath}
                    fileName={c.attachmentName || "Attachment"}
                    getFileUrl={store.getAttachmentUrl}
                  />
                )}
              </div>
            ),
          )}
          <form
            className="mt-2 space-y-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const content = text.trim();
              if (!content && !replyFile) {
                setNote("Add a comment or attach a photo or PDF.");
                return;
              }
              if (posting) return;
              setPosting(true);
              const ok = await run(store.comment(post.id, content, replyFile));
              if (ok) {
                setText("");
                setReplyFile(undefined);
              }
              setPosting(false);
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                aria-label="Comment"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={500}
                placeholder="Add a comment"
                className="min-w-0 flex-1 rounded-full border border-rule bg-white px-4 py-2"
              />
              <label
                title="Attach photo or PDF"
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-deep shadow-sm transition-colors hover:border-brand hover:bg-wash focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-deep"
              >
                <Paperclip size={16} aria-hidden />
                <span className="sr-only">Attach photo or PDF</span>
                <input
                  type="file"
                  accept={COMMENT_ATTACHMENT_ACCEPT}
                  disabled={posting}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    const problem = validateCommentAttachment(file);
                    if (problem) {
                      setReplyFile(undefined);
                      setNote(problem);
                      return;
                    }
                    setReplyFile(file);
                    setNote("");
                  }}
                />
              </label>
              <button
                disabled={posting}
                className="rounded-full bg-brand px-4 py-2 font-medium text-ink shadow-sm hover:bg-coral disabled:cursor-wait disabled:opacity-60"
              >
                {posting ? (replyFile ? "Uploading…" : "Posting…") : "Post"}
              </button>
            </div>
            {replyFile && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-wash px-3 py-2 text-xs">
                {replyFile.type === "application/pdf" || replyFile.name.toLowerCase().endsWith(".pdf") ? (
                  <FileText size={15} aria-hidden />
                ) : (
                  <FileImage size={15} aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate font-medium">{replyFile.name}</span>
                <span className="text-muted">{formatFileSize(replyFile.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${replyFile.name}`}
                  disabled={posting}
                  onClick={() => setReplyFile(undefined)}
                  className="grid size-7 place-items-center rounded-full hover:bg-peach disabled:opacity-60"
                >
                  <X size={14} aria-hidden />
                </button>
              </div>
            )}
            <p className="text-xs text-muted">Photos or PDF up to {COMMENT_ATTACHMENT_MAX_MB} MB.</p>
          </form>
        </div>
      )}
    </article>
  );
}
