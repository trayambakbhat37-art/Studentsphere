import { ArrowBigDown, ArrowBigUp, Bookmark, FileText, Flag, MessageSquare, Pencil, Share2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { PostStore } from "../../services/postService";
import type { Post } from "../../types";

export function PostCard({ post, store }: { post: Post; store: PostStore }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editBody, setEditBody] = useState(post.body);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [editingComment, setEditingComment] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [posting, setPosting] = useState(false);
  // Runs a change and tells the user if it did not reach the server.
  const run = async (action: Promise<boolean>, success = "") => {
    setNote("");
    const ok = await action;
    setNote(ok ? success : "That didn’t save. Please try again.");
    return ok;
  };
  const mine = store.votes[post.id] ?? 0;
  const saved = store.saved.includes(post.id);
  const isOwner = user?.id === post.userId;
  const btn = "flex items-center gap-1.5 rounded-md p-2 text-sm hover:bg-wash";
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: post.title, text: post.body });
      else {
        await navigator.clipboard.writeText(`${post.title} (StudySphere)`);
        setNote("Title copied");
      }
    } catch {
      setNote("Couldn’t copy");
    }
  };
  return (
    <article className="rounded-xl border border-rule bg-white p-4 sm:p-5">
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
            if (await run(store.edit(post.id, editTitle.trim(), editBody.trim()))) setEditing(false);
          }}
        >
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
            className="w-full rounded-md border border-rule px-3 py-2 font-medium"
          />
          <textarea
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            required
            rows={3}
            className="w-full rounded-md border border-rule px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button className="rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="rounded-md px-3 py-1.5 text-sm">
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
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-wash p-3 text-sm">
          <FileText size={18} aria-hidden />
          {post.attachment}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1">
        <button className={btn} aria-label="Upvote" aria-pressed={mine === 1} onClick={() => void run(store.vote(post.id, 1))}>
          <ArrowBigUp size={18} className={mine === 1 ? "fill-brand text-deep" : ""} />
        </button>
        <span className="min-w-6 text-center text-sm font-semibold">{post.votes + mine}</span>
        <button className={btn} aria-label="Downvote" aria-pressed={mine === -1} onClick={() => void run(store.vote(post.id, -1))}>
          <ArrowBigDown size={18} className={mine === -1 ? "fill-ink" : ""} />
        </button>
        <button className={btn} aria-expanded={open} onClick={() => setOpen(!open)}>
          <MessageSquare size={16} />
          {post.comments.length}
          <span className="sr-only">comments</span>
        </button>
        <button className={btn} aria-pressed={saved} onClick={() => void run(store.toggleSave(post.id))}>
          <Bookmark size={16} className={saved ? "fill-brand text-deep" : ""} />
          {saved ? "Saved" : "Save"}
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
            <button className={btn} aria-label="Edit post" onClick={() => setEditing(!editing)}>
              <Pencil size={16} />
              Edit
            </button>
            <button
              className={`${btn} text-red-600`}
              aria-label="Delete post"
              onClick={() => {
                if (window.confirm("Delete this post?")) void run(store.remove(post.id));
              }}
            >
              <Trash2 size={16} />
              Delete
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
                className="flex gap-2 py-1"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (commentDraft.trim() && (await run(store.editComment(post.id, c.id, commentDraft.trim())))) setEditingComment("");
                }}
              >
                <input aria-label="Edit comment" required maxLength={500} value={commentDraft} onChange={(e) => setCommentDraft(e.target.value)} className="min-w-0 flex-1 rounded-md border border-rule px-3 py-1" />
                <button className="font-medium text-deep">Save</button>
                <button type="button" onClick={() => setEditingComment("")}>Cancel</button>
              </form>
            ) : (
              <p key={c.id} className="py-1">
                <b>{c.author}</b> {c.content}
                {c.userId === user?.id && (
                  <>
                    <button type="button" className="ml-2 text-deep underline" onClick={() => { setEditingComment(c.id); setCommentDraft(c.content); }}>Edit</button>
                    <button type="button" className="ml-2 text-red-600 underline" onClick={() => { if (window.confirm("Delete this comment?")) void run(store.removeComment(post.id, c.id)); }}>Delete</button>
                  </>
                )}
              </p>
            ),
          )}
          <form
            className="mt-2 flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!text.trim() || posting) return;
              setPosting(true);
              if (await run(store.comment(post.id, text.trim()))) setText("");
              setPosting(false);
            }}
          >
            <input
              aria-label="Comment"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="Add a comment"
              className="min-w-0 flex-1 rounded-md border border-rule px-3 py-2"
            />
            <button disabled={posting} className="rounded-md bg-brand px-4 font-medium text-white disabled:opacity-60">Post</button>
          </form>
        </div>
      )}
    </article>
  );
}
