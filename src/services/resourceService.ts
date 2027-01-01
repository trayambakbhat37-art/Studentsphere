import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

export interface Resource {
  id: string;
  userId: string;
  title: string;
  subject: string;
  type: string;
  by: string;
  notes: string;
  url?: string;
  filePath?: string;
  helpful: number;
  createdAt?: string;
}

export const types = [
  "PDF notes",
  "PPT",
  "Document",
  "Text notes",
  "Image",
  "Video",
  "Audio",
  "Study guide",
];

export type ResourceKind = "image" | "video" | "audio" | "pdf" | "slides" | "document" | "text" | "other";

export const MAX_FILE_MB = 50;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

const mimeTypes: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  txt: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export const allowedFileAccept = Object.keys(mimeTypes).map((ext) => `.${ext}`).join(",");

const kindByExt: Record<string, ResourceKind> = {
  pdf: "pdf",
  doc: "document",
  docx: "document",
  xls: "document",
  xlsx: "document",
  ppt: "slides",
  pptx: "slides",
  txt: "text",
  md: "text",
  csv: "text",
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  avif: "image",
  mp3: "audio",
  m4a: "audio",
  wav: "audio",
  ogg: "audio",
  mp4: "video",
  webm: "video",
  mov: "video",
};

function fileExtension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}

export function validateResourceFile(file: File): string | null {
  if (!mimeTypes[fileExtension(file.name)]) {
    return `Choose a PDF, PPT, Word, Excel, text, image, audio or video file up to ${MAX_FILE_MB} MB.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `That file is larger than ${MAX_FILE_MB} MB.`;
  }
  return null;
}

export function typeForFileName(name: string) {
  switch (kindByExt[fileExtension(name)]) {
    case "image":
      return "Image";
    case "video":
      return "Video";
    case "audio":
      return "Audio";
    case "slides":
      return "PPT";
    case "text":
      return "Text notes";
    case "document":
      return "Document";
    default:
      return "PDF notes";
  }
}

export function resourceKind(type: string, filePath?: string): ResourceKind {
  if (filePath) {
    const kind = kindByExt[fileExtension(filePath)];
    if (kind) return kind;
  }
  const label = type.toLowerCase();
  if (label.includes("image") || label.includes("photo")) return "image";
  if (label.includes("video")) return "video";
  if (label.includes("audio")) return "audio";
  if (label.includes("pdf")) return "pdf";
  if (label.includes("ppt") || label.includes("slide")) return "slides";
  if (label.includes("text")) return "text";
  return "other";
}

const RESOURCE_FRESH_MS = 30_000;

interface ResourceSnapshot {
  all: Resource[];
  saved: string[];
  marked: string[];
}

type ResourceLoad = { snapshot: ResourceSnapshot } | { error: string };

let resourceCache: (ResourceSnapshot & { key: string; at: number }) | null = null;
let resourceInFlight: { key: string; promise: Promise<ResourceLoad> } | null = null;
let resourceRevision = 0;

const resourceKey = (userId?: string) => userId ?? "guest";

// One query fetches the resources, their helpful marks and the signed-in user's bookmarks.
async function loadResourceSnapshot(userId?: string): Promise<ResourceLoad> {
  const { data, error: resErr } = await supabase
    .from("resources")
    .select(`
      id,
      user_id,
      title,
      description,
      resource_type,
      file_path,
      external_url,
      created_at,
      profiles:user_id (username, full_name),
      subjects:subject_id (name),
      resource_helpful (user_id),
      bookmarks (resource_id)
    `)
    .order("created_at", { ascending: false });

  if (resErr) return { error: resErr.message };

  const rows = (data ?? []) as any[];
  const mapped: Resource[] = rows.map((row: any) => {
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const subject = Array.isArray(row.subjects) ? row.subjects[0] : row.subjects;
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      subject: subject?.name || "General",
      type: row.resource_type,
      by: profile?.username || profile?.full_name || "student",
      notes: row.description || "",
      url: row.external_url || undefined,
      filePath: row.file_path || undefined,
      // Others' marks only; the signed-in user's own is added on screen.
      helpful: (row.resource_helpful ?? []).filter((m: any) => m.user_id !== userId).length,
      createdAt: row.created_at,
    };
  });
  const marked = rows
    .filter((row: any) => (row.resource_helpful ?? []).some((m: any) => m.user_id === userId))
    .map((row: any) => row.id as string);
  const saved = Array.from(
    new Set(
      rows.flatMap((row: any) =>
        ((row.bookmarks ?? []) as { resource_id: string }[]).map((bookmark) => bookmark.resource_id),
      ),
    ),
  );
  return { snapshot: { all: mapped, saved, marked } };
}

function loadResources(userId?: string, force = false): Promise<ResourceLoad> {
  const key = resourceKey(userId);
  const cached = resourceCache?.key === key ? resourceCache : null;
  if (!force && cached && Date.now() - cached.at < RESOURCE_FRESH_MS) {
    return Promise.resolve({ snapshot: cached });
  }
  if (!force && resourceInFlight?.key === key) return resourceInFlight.promise;
  const revision = ++resourceRevision;
  let request: Promise<ResourceLoad>;
  request = loadResourceSnapshot(userId)
    .then((result) => {
      if ("snapshot" in result && revision === resourceRevision) {
        resourceCache = { key, at: Date.now(), ...result.snapshot };
      }
      return result;
    })
    .finally(() => {
      if (resourceInFlight?.promise === request) resourceInFlight = null;
    });
  resourceInFlight = { key, promise: request };
  return request;
}

export function prefetchResources(userId?: string) {
  void loadResources(userId);
}

function patchResourceCache(key: string, patch: Partial<ResourceSnapshot>) {
  if (resourceCache?.key === key) resourceCache = { ...resourceCache, ...patch, at: Date.now() };
}

export function useResources() {
  const { user } = useAuth();
  const userId = user?.id;
  const initial = resourceCache?.key === resourceKey(userId) ? resourceCache : null;
  const [all, setAll] = useState<Resource[]>(() => initial?.all ?? []);
  const [saved, setSaved] = useState<string[]>(() => initial?.saved ?? []);
  const [marked, setMarked] = useState<string[]>(() => initial?.marked ?? []);
  const [saving, setSaving] = useState<string[]>([]);
  const [marking, setMarking] = useState<string[]>([]);
  const [loading, setLoading] = useState(() => !initial);
  const [error, setError] = useState("");
  const savedRef = useRef<string[]>([]);
  const markedRef = useRef<string[]>([]);
  const pendingSaves = useRef(new Set<string>());
  const pendingMarks = useRef(new Set<string>());
  const requestRef = useRef(0);

  const fetchResources = useCallback(async (force = false) => {
    const id = ++requestRef.current;
    const key = resourceKey(userId);
    const cached = resourceCache?.key === key ? resourceCache : null;
    if (cached) {
      setAll(cached.all);
      savedRef.current = cached.saved;
      setSaved(cached.saved);
      markedRef.current = cached.marked;
      setMarked(cached.marked);
      setLoading(false);
    } else {
      setAll([]);
      savedRef.current = [];
      setSaved([]);
      markedRef.current = [];
      setMarked([]);
      setLoading(true);
    }
    setError("");
    const result = await loadResources(userId, force);
    if (id !== requestRef.current) return;
    if ("error" in result) {
      setError(result.error);
      setLoading(false);
      return;
    }
    const snapshot = result.snapshot;
    setAll(snapshot.all);
    savedRef.current = snapshot.saved;
    setSaved(snapshot.saved);
    markedRef.current = snapshot.marked;
    setMarked(snapshot.marked);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void fetchResources();
    return () => {
      requestRef.current += 1;
    };
  }, [fetchResources]);

  const toggle = async (table: "bookmarks" | "resource_helpful", on: boolean, resourceId: string) => {
    if (!user) return false;
    setError("");
    if (on) {
      const { data: deleted, error: deleteError } = await supabase
        .from(table)
        .delete()
        .eq("user_id", user.id)
        .eq("resource_id", resourceId)
        .select("resource_id");
      if (deleteError) {
        setError("That didn’t save. Please try again.");
        return false;
      }
      if (!deleted?.length) {
        // RLS can turn a blocked delete into zero rows with no error; verify that it is really gone.
        const { data: stillThere, error: verifyError } = await supabase
          .from(table)
          .select("resource_id")
          .eq("user_id", user.id)
          .eq("resource_id", resourceId)
          .maybeSingle();
        if (verifyError || stillThere) {
          setError("That didn’t save. Please try again.");
          return false;
        }
      }
      return true;
    }
    const { error: insertError } = await supabase
      .from(table)
      .upsert({ user_id: user.id, resource_id: resourceId }, { onConflict: "user_id,resource_id", ignoreDuplicates: true });
    if (insertError) {
      setError("That didn’t save. Please try again.");
      return false;
    }
    return true;
  };

  const toggleSave = async (resourceId: string) => {
    if (!user) return false;
    if (pendingSaves.current.has(resourceId)) return true;
    pendingSaves.current.add(resourceId);
    setSaving((l) => [...l, resourceId]);
    const on = savedRef.current.includes(resourceId);
    const ok = await toggle("bookmarks", on, resourceId);
    pendingSaves.current.delete(resourceId);
    setSaving((l) => l.filter((id) => id !== resourceId));
    if (!ok) return false;
    const next = on ? savedRef.current.filter((x) => x !== resourceId) : [...savedRef.current, resourceId];
    savedRef.current = next;
    setSaved(next);
    patchResourceCache(resourceKey(user?.id), { saved: next });
    return true;
  };

  const toggleHelpful = async (resourceId: string) => {
    if (!user) return false;
    if (pendingMarks.current.has(resourceId)) return true;
    pendingMarks.current.add(resourceId);
    setMarking((l) => [...l, resourceId]);
    const on = markedRef.current.includes(resourceId);
    const ok = await toggle("resource_helpful", on, resourceId);
    pendingMarks.current.delete(resourceId);
    setMarking((l) => l.filter((id) => id !== resourceId));
    if (!ok) return false;
    const next = on ? markedRef.current.filter((x) => x !== resourceId) : [...markedRef.current, resourceId];
    markedRef.current = next;
    setMarked(next);
    patchResourceCache(resourceKey(user?.id), { marked: next });
    return true;
  };

  const uploadAndAdd = async (params: {
    title: string;
    subject: string;
    type: string;
    notes: string;
    file: File;
  }) => {
    if (!user) throw new Error("You must be signed in to upload.");
    if (!params.title.trim()) throw new Error("Add a title for your resource.");
    const problem = validateResourceFile(params.file);
    if (problem) throw new Error(problem);
    const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${user.id}/${Date.now()}-${safeName}`;
    const { error: upErr } = await supabase.storage
      .from("study-resources")
      // Some systems report no file type, so take it from the extension.
      .upload(storagePath, params.file, {
        contentType: mimeTypes[fileExtension(safeName)] ?? params.file.type ?? "application/octet-stream",
      });
    if (upErr) throw upErr;
    const filePath = storagePath;

    const { data: subjectRow } = await supabase
      .from("subjects")
      .select("id")
      .eq("name", params.subject)
      .maybeSingle();

    const { error: insErr } = await supabase.from("resources").insert({
      user_id: user.id,
      subject_id: subjectRow?.id ?? null,
      title: params.title,
      description: params.notes,
      resource_type: params.type,
      file_path: filePath,
    });
    if (insErr) {
      await supabase.storage.from("study-resources").remove([filePath]);
      throw insErr;
    }

    await fetchResources(true);
  };

  const getFileUrl = useCallback(async (filePath: string, expiresIn = 3600) => {
    const { data, error: urlErr } = await supabase.storage
      .from("study-resources")
      .createSignedUrl(filePath, expiresIn);
    if (urlErr) throw urlErr;
    return data.signedUrl;
  }, []);

  const remove = async (resourceId: string) => {
    if (!user) {
      setError("You must be signed in to delete resources.");
      return false;
    }
    setError("");
    const target = all.find((r) => r.id === resourceId);
    const { data: deleted, error: delErr } = await supabase
      .from("resources")
      .delete()
      .eq("id", resourceId)
      .eq("user_id", user.id)
      .select("id");
    if (delErr) {
      setError("Couldn’t delete that resource. Please try again.");
      return false;
    }
    if (!deleted?.length) {
      setError("You can only delete resources you uploaded.");
      return false;
    }

    if (target?.filePath) {
      const { error: fileErr } = await supabase.storage.from("study-resources").remove([target.filePath]);
      if (fileErr) console.warn("Could not remove resource file from storage:", fileErr.message);
    }
    setAll((l) => l.filter((x) => x.id !== resourceId));
    savedRef.current = savedRef.current.filter((x) => x !== resourceId);
    setSaved(savedRef.current);
    markedRef.current = markedRef.current.filter((x) => x !== resourceId);
    setMarked(markedRef.current);
    const key = resourceKey(user.id);
    if (resourceCache?.key === key) {
      patchResourceCache(key, {
        all: resourceCache.all.filter((x) => x.id !== resourceId),
        saved: savedRef.current,
        marked: markedRef.current,
      });
    }
    return true;
  };

  const added = user ? all.filter((r) => r.userId === user.id) : [];

  return {
    all,
    added,
    saved,
    marked,
    saving,
    marking,
    loading,
    error,
    toggleSave,
    toggleHelpful,
    uploadAndAdd,
    getFileUrl,
    remove,
    refresh: fetchResources,
  };
}
