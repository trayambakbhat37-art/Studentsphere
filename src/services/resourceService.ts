import { useCallback, useEffect, useState } from "react";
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

export const types = ["PDF notes", "PPT", "Document", "YouTube lecture", "Google Drive", "Study guide"];

const mimeTypes: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

export function useResources() {
  const { user } = useAuth();
  const [all, setAll] = useState<Resource[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [marked, setMarked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError("");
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
        resource_helpful (user_id)
      `)
      .order("created_at", { ascending: false });

    if (resErr) {
      setError(resErr.message);
      setLoading(false);
      return;
    }

    const mapped: Resource[] = (data ?? []).map((row: any) => {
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
        helpful: (row.resource_helpful ?? []).filter((m: any) => m.user_id !== user?.id).length,
        createdAt: row.created_at,
      };
    });

    setAll(mapped);
    setMarked(
      (data ?? []).filter((row: any) => (row.resource_helpful ?? []).some((m: any) => m.user_id === user?.id)).map((row: any) => row.id),
    );

    if (user) {
      const { data: bmData } = await supabase
        .from("bookmarks")
        .select("resource_id")
        .eq("user_id", user.id);
      setSaved((bmData ?? []).map((b) => b.resource_id));
    } else {
      setSaved([]);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchResources();
  }, [fetchResources]);

  const toggle = async (table: "bookmarks" | "resource_helpful", on: boolean, resourceId: string) => {
    if (!user) return false;
    setError("");
    const { error: toggleError } = on
      ? await supabase.from(table).delete().eq("user_id", user.id).eq("resource_id", resourceId)
      : await supabase.from(table).insert({ user_id: user.id, resource_id: resourceId });
    if (toggleError) setError("That didn’t save. Please try again.");
    return !toggleError;
  };

  const toggleSave = async (resourceId: string) => {
    const on = saved.includes(resourceId);
    if (await toggle("bookmarks", on, resourceId)) {
      setSaved((l) => (on ? l.filter((x) => x !== resourceId) : [...l, resourceId]));
    }
  };

  const toggleHelpful = async (resourceId: string) => {
    const on = marked.includes(resourceId);
    if (await toggle("resource_helpful", on, resourceId)) {
      setMarked((l) => (on ? l.filter((x) => x !== resourceId) : [...l, resourceId]));
    }
  };

  const uploadAndAdd = async (params: {
    title: string;
    subject: string;
    type: string;
    notes: string;
    url?: string;
    file?: File;
  }) => {
    if (!user) throw new Error("You must be signed in to upload.");
    let filePath: string | null = null;

    if (params.file) {
      const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${user.id}/${Date.now()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from("study-resources")
        // Some systems report no file type, so take it from the extension.
        .upload(storagePath, params.file, { contentType: mimeTypes[safeName.split(".").pop()!.toLowerCase()] });
      if (upErr) throw upErr;
      filePath = storagePath;
    }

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
      external_url: params.url ?? null,
    });
    if (insErr) {
      if (filePath) await supabase.storage.from("study-resources").remove([filePath]);
      throw insErr;
    }

    await fetchResources();
  };

  const getFileUrl = async (filePath: string) => {
    const { data, error: urlErr } = await supabase.storage
      .from("study-resources")
      .createSignedUrl(filePath, 300);
    if (urlErr) throw urlErr;
    return data.signedUrl;
  };

  const remove = async (resourceId: string) => {
    if (!user) return;
    const target = all.find((r) => r.id === resourceId);
    const { error: delErr } = await supabase
      .from("resources")
      .delete()
      .eq("id", resourceId)
      .eq("user_id", user.id);
    if (delErr) return setError("Couldn’t delete that resource. Please try again.");

    if (target?.filePath) {
      await supabase.storage.from("study-resources").remove([target.filePath]);
    }
    setAll((l) => l.filter((x) => x.id !== resourceId));
  };

  const added = user ? all.filter((r) => r.userId === user.id) : [];

  return {
    all,
    added,
    saved,
    marked,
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
