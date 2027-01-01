import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import type { Comment, Post, Vote } from "../types";

const COMMENT_BUCKET = "study-resources";
export const COMMENT_ATTACHMENT_MAX_MB = 20;
const COMMENT_ATTACHMENT_MAX_BYTES = COMMENT_ATTACHMENT_MAX_MB * 1024 * 1024;

const commentAttachmentTypes: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const commentAttachmentExtensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const COMMENT_ATTACHMENT_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,.webp,.gif,.avif,application/pdf,image/png,image/jpeg,image/webp,image/gif,image/avif";

function commentAttachmentFormat(file: File) {
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : "";
  const mime = commentAttachmentTypes[ext] ?? file.type.toLowerCase();
  const canonicalExt = commentAttachmentExtensions[mime];
  return canonicalExt ? { mime, ext: canonicalExt } : null;
}

export function validateCommentAttachment(file: File) {
  if (!commentAttachmentFormat(file)) {
    return "Attach a photo (PNG, JPG, WebP, GIF or AVIF) or a PDF.";
  }
  if (file.size === 0) return "That file is empty.";
  if (file.size > COMMENT_ATTACHMENT_MAX_BYTES) {
    return `That file is larger than ${COMMENT_ATTACHMENT_MAX_MB} MB.`;
  }
  return null;
}

export function commentAttachmentKind(name: string): "image" | "pdf" {
  return name.toLowerCase().endsWith(".pdf") ? "pdf" : "image";
}

export function usePosts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [saved, setSaved] = useState<string[]>([]);
  const [saving, setSaving] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const savedRef = useRef<string[]>([]);
  const pendingSaves = useRef(new Set<string>());

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: fetchError } = await supabase
      .from("posts")
      .select(`
        id,
        user_id,
        title,
        body,
        subject_id,
        created_at,
        profiles:user_id (username, full_name),
        subjects:subject_id (name),
        comments (*, profiles:user_id (username, full_name)),
        votes (user_id, value)
      `)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const userVotes: Record<string, Vote> = {};
    const mapped: Post[] = (data ?? []).map((row: any) => {
      const voteRows = (row.votes ?? []) as { user_id: string; value: number }[];
      let totalVotes = 0;
      for (const vr of voteRows) {
        if (user && vr.user_id === user.id) {
          userVotes[row.id] = (vr.value === 1 ? 1 : -1) as Vote;
        } else {
          totalVotes += vr.value;
        }
      }
      const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      const subject = Array.isArray(row.subjects) ? row.subjects[0] : row.subjects;
      const comments = [...((row.comments ?? []) as any[])]
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
        .map((c) => {
          const who = Array.isArray(c.profiles) ? c.profiles[0] : c.profiles;
          return {
            id: c.id,
            userId: c.user_id,
            author: who?.username || who?.full_name || "student",
            content: c.content,
            attachmentPath: c.attachment_path || undefined,
            attachmentName: c.attachment_name || undefined,
          };
        });

      return {
        id: row.id,
        userId: row.user_id,
        author: profile?.username || profile?.full_name || "student",
        title: row.title,
        body: row.body,
        subject: subject?.name || "General",
        subjectId: row.subject_id,
        votes: totalVotes,
        comments,
        createdAt: row.created_at,
      };
    });

    if (user) {
      const { data: saveRows, error: saveError } = await supabase.from("post_saves").select("post_id").eq("user_id", user.id);
      if (saveError) setError(saveError.message);
      const savedIds = (saveRows ?? []).map((row) => row.post_id);
      savedRef.current = savedIds;
      setSaved(savedIds);
    } else {
      savedRef.current = [];
      setSaved([]);
    }

    setVotes(userVotes);
    setPosts(mapped);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchPosts();
  }, [fetchPosts]);

  const vote = async (postId: string, v: Vote) => {
    if (!user) return false;
    const current = votes[postId] ?? 0;
    const next: Vote = current === v ? 0 : v;
    setVotes((s) => ({ ...s, [postId]: next }));

    const { error: voteError } =
      next === 0
        ? await supabase.from("votes").delete().eq("post_id", postId).eq("user_id", user.id)
        : await supabase
            .from("votes")
            .upsert({ post_id: postId, user_id: user.id, value: next }, { onConflict: "post_id,user_id" });
    if (voteError) setVotes((s) => ({ ...s, [postId]: current }));
    return !voteError;
  };

  const toggleSave = async (postId: string) => {
    if (!user) return false;
    if (pendingSaves.current.has(postId)) return true;
    const exists = savedRef.current.includes(postId);
    pendingSaves.current.add(postId);
    setSaving((s) => [...s, postId]);
    let saveError: unknown = null;

    if (exists) {
      const { data: deleted, error } = await supabase
        .from("post_saves")
        .delete()
        .eq("user_id", user.id)
        .eq("post_id", postId)
        .select("post_id");
      saveError = error;
      // RLS can turn a blocked delete into zero rows with no error; check before pretending it worked.
      if (!error && !deleted?.length) {
        const { data: stillSaved, error: verifyError } = await supabase
          .from("post_saves")
          .select("post_id")
          .eq("user_id", user.id)
          .eq("post_id", postId)
          .maybeSingle();
        if (verifyError || stillSaved) saveError = verifyError ?? new Error("Could not remove saved post.");
      }
    } else {
      const { error } = await supabase
        .from("post_saves")
        .upsert({ user_id: user.id, post_id: postId }, { onConflict: "user_id,post_id", ignoreDuplicates: true });
      saveError = error;
    }

    pendingSaves.current.delete(postId);
    setSaving((s) => s.filter((id) => id !== postId));
    if (saveError) return false;
    const next = exists ? savedRef.current.filter((id) => id !== postId) : [...savedRef.current, postId];
    savedRef.current = next;
    setSaved(next);
    return true;
  };

  // The database creates the notification for the post's owner.
  const comment = async (postId: string, text: string, attachment?: File | null) => {
    if (!user) return false;
    let uploadedPath: string | undefined;
    let attachmentName: string | undefined;

    if (attachment) {
      const problem = validateCommentAttachment(attachment);
      if (problem) {
        setError(problem);
        return false;
      }
      const format = commentAttachmentFormat(attachment)!;
      const dot = attachment.name.lastIndexOf(".");
      const base =
        (dot >= 0 ? attachment.name.slice(0, dot) : attachment.name)
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .slice(0, 80) || "attachment";
      const storagePath = `${user.id}/comments/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}.${format.ext}`;
      const { error: uploadError } = await supabase.storage
        .from(COMMENT_BUCKET)
        .upload(storagePath, attachment, { contentType: format.mime });
      if (uploadError) return false;
      uploadedPath = storagePath;
      attachmentName = attachment.name.slice(0, 200) || `${base}.${format.ext}`;
    }

    const payload: Record<string, unknown> = { post_id: postId, user_id: user.id, content: text };
    if (uploadedPath && attachmentName) {
      payload.attachment_path = uploadedPath;
      payload.attachment_name = attachmentName;
    }

    const { data, error: commentError } = await supabase
      .from("comments")
      .insert(payload)
      .select("id, profiles:user_id (username, full_name)")
      .single();
    if (commentError) {
      if (uploadedPath) await supabase.storage.from(COMMENT_BUCKET).remove([uploadedPath]);
      return false;
    }
    const row = data as any;
    const who = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const added: Comment = {
      id: row.id,
      userId: user.id,
      author: who?.username || who?.full_name || "student",
      content: text,
      attachmentPath: uploadedPath,
      attachmentName,
    };
    setPosts((p) => p.map((x) => (x.id === postId ? { ...x, comments: [...x.comments, added] } : x)));
    return true;
  };

  const getAttachmentUrl = useCallback(async (filePath: string, expiresIn = 3600) => {
    const { data, error: urlError } = await supabase.storage.from(COMMENT_BUCKET).createSignedUrl(filePath, expiresIn);
    if (urlError) throw urlError;
    return data.signedUrl;
  }, []);

  const editComment = async (postId: string, commentId: string, content: string) => {
    if (!user) return false;
    const { data: updated, error: editError } = await supabase
      .from("comments")
      .update({ content })
      .eq("id", commentId)
      .eq("user_id", user.id)
      .select("id");
    if (editError || !updated?.length) return false;
    setPosts((p) => p.map((x) => (x.id === postId ? { ...x, comments: x.comments.map((c) => (c.id === commentId ? { ...c, content } : c)) } : x)));
    return true;
  };

  const removeComment = async (postId: string, commentId: string) => {
    if (!user) return false;
    const { data: deleted, error: deleteError } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId)
      .eq("user_id", user.id)
      .select("id, attachment_path");
    if (deleteError || !deleted?.length) return false;
    const attachmentPath = (deleted[0] as { attachment_path?: string | null }).attachment_path;
    if (attachmentPath) {
      const { error: fileError } = await supabase.storage.from(COMMENT_BUCKET).remove([attachmentPath]);
      if (fileError) console.warn("Could not remove comment attachment from storage:", fileError.message);
    }
    setPosts((p) => p.map((x) => (x.id === postId ? { ...x, comments: x.comments.filter((c) => c.id !== commentId) } : x)));
    return true;
  };

  const report = async (postId: string, reason: string) => {
    if (!user) return false;
    const { error: reportError } = await supabase
      .from("reports")
      .insert({ reporter_id: user.id, content_type: "post", content_id: postId, reason });
    return !reportError;
  };

  const create = async (title: string, body: string, subjectName: string) => {
    if (!user) return false;
    const { data: subjectRow } = await supabase
      .from("subjects")
      .select("id")
      .eq("name", subjectName)
      .maybeSingle();

    const { error: insertErr } = await supabase.from("posts").insert({
      user_id: user.id,
      title,
      body,
      subject_id: subjectRow?.id ?? null,
    });
    if (insertErr) return false;
    await fetchPosts();
    return true;
  };

  const edit = async (postId: string, title: string, body: string) => {
    if (!user) return false;
    const { data: updated, error: updateErr } = await supabase
      .from("posts")
      .update({ title, body })
      .eq("id", postId)
      .eq("user_id", user.id)
      .select("id");
    if (updateErr || !updated?.length) return false;
    setPosts((p) => p.map((x) => (x.id === postId ? { ...x, title, body } : x)));
    return true;
  };

  const remove = async (postId: string) => {
    if (!user) return false;
    const { data: deleted, error: delErr } = await supabase
      .from("posts")
      .delete()
      .eq("id", postId)
      .eq("user_id", user.id)
      .select("id");
    if (delErr || !deleted?.length) return false;
    setPosts((p) => p.filter((x) => x.id !== postId));
    savedRef.current = savedRef.current.filter((x) => x !== postId);
    setSaved(savedRef.current);
    setVotes((v) => {
      const next = { ...v };
      delete next[postId];
      return next;
    });
    return true;
  };

  return {
    posts,
    votes,
    saved,
    saving,
    loading,
    error,
    vote,
    toggleSave,
    comment,
    getAttachmentUrl,
    editComment,
    removeComment,
    report,
    create,
    edit,
    remove,
    refresh: fetchPosts,
  };
}

export type PostStore = ReturnType<typeof usePosts>;
