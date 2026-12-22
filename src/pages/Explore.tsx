import {
  AudioLines,
  Bookmark,
  Download,
  ExternalLink,
  FileImage,
  FileText,
  Presentation,
  ThumbsUp,
  Trash2,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PillTabs } from "../components/common/Motion";
import { EmptyState } from "../components/states";
import { ButtonLink } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useSubjects } from "../hooks/useSubjects";
import { resourceKind, types, useResources, type ResourceKind } from "../services/resourceService";

const openInNewTab = (href: string) => {
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  link.remove();
};

function MediaPreview({
  filePath,
  kind,
  getFileUrl,
}: {
  filePath: string;
  kind: ResourceKind;
  getFileUrl: (filePath: string) => Promise<string>;
}) {
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    setUrl("");
    setErr("");
    getFileUrl(filePath)
      .then((u) => {
        if (active) setUrl(u);
      })
      .catch((e) => {
        if (active) setErr(e instanceof Error ? e.message : "Could not open file.");
      });
    return () => {
      active = false;
    };
  }, [filePath, getFileUrl]);

  if (err) return <p role="alert" className="mt-2 text-red-700">{err}</p>;
  if (!url) return <p className="mt-2 text-muted">Loading preview…</p>;

  return (
    <div className="mt-3 space-y-2">
      {kind === "image" && <img src={url} alt="" className="max-h-80 w-full rounded-2xl bg-white object-contain" />}
      {kind === "video" && <video controls preload="metadata" src={url} className="max-h-80 w-full rounded-2xl bg-black" />}
      {kind === "audio" && <audio controls preload="metadata" src={url} className="w-full" />}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
      >
        <ExternalLink size={15} aria-hidden />
        Open in new tab
      </a>
    </div>
  );
}

export function Explore({ library = false }: { library?: boolean }) {
  const s = useResources();
  const { user } = useAuth();
  const subjects = useSubjects();
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("latest");
  const [tab, setTab] = useState("saved");
  const [open, setOpen] = useState("");
  const [fileError, setFileError] = useState("");
  const [deleting, setDeleting] = useState("");

  const inLibrary = (r: (typeof s.all)[number]) =>
    !library || (tab === "saved" ? s.saved.includes(r.id) : s.added.some((a) => a.id === r.id));
  const matching = s.all.filter(
    (r) =>
      inLibrary(r) &&
      (!subject || r.subject === subject) &&
      (!type || r.type === type) &&
      `${r.title} ${r.subject} ${r.notes}`.toLowerCase().includes(q.toLowerCase()),
  );
  let list = matching;
  if (sort === "helpful") list = [...list].sort((a, b) => b.helpful - a.helpful);
  const hasItems = s.all.some(inLibrary);

  const field = "rounded-full border border-rule bg-white px-4 py-2 text-sm shadow-sm transition-all duration-300 hover:border-brand focus:shadow-md";
  const chipBase =
    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60";
  const chip = (active: boolean) => `${chipBase} ${active ? "bg-brand text-ink hover:bg-coral" : "bg-wash text-ink hover:bg-peach"}`;
  const actionButton =
    "inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0";

  async function openStoredFile(filePath: string) {
    setFileError("");
    try {
      const signedUrl = await s.getFileUrl(filePath);
      openInNewTab(signedUrl);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Could not open file.");
    }
  }

  async function deleteResource(id: string) {
    if (deleting) return;
    if (!window.confirm("Delete this upload? The post and its file will be removed permanently.")) return;
    setFileError("");
    setDeleting(id);
    const ok = await s.remove(id);
    setDeleting("");
    if (ok) setOpen((current) => (current === id ? "" : current));
  }

  const emptyAction = library && tab === "saved"
    ? { to: "/explore", label: "Browse resources" }
    : { to: "/upload", label: "Upload a resource" };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">{library ? "My library" : "Explore resources"}</h1>
      {library && (
        <div className="flex flex-wrap items-center gap-3">
          <PillTabs options={["saved", "uploads"]} value={tab} onChange={(next) => { setTab(next); setOpen(""); }} />
          <ButtonLink to="/saved" quiet>Saved posts</ButtonLink>
        </div>
      )}
      <input
        type="search"
        aria-label="Search resources"
        placeholder="Search topics, notes or lectures…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className={`${field} w-full py-3 focus:bg-white`}
      />
      <div className="flex flex-wrap gap-2">
        <select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={field}>
          <option value="">All subjects</option>
          {subjects.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className={field}>
          <option value="">All types</option>
          {types.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <PillTabs options={["latest", "helpful"]} value={sort} onChange={setSort} />
      </div>
      {(s.error || fileError) && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">
          {s.error || fileError}
        </p>
      )}
      {s.loading ? (
        <p className="text-sm text-muted">Loading resources…</p>
      ) : !list.length ? (
        <EmptyState title={hasItems ? "No matching resources" : "Nothing here yet"}>
          {hasItems ? (
            <p>Try a different search or filter.</p>
          ) : (
            <ButtonLink to={emptyAction.to}>{emptyAction.label}</ButtonLink>
          )}
        </EmptyState>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((r) => {
          const kept = s.saved.includes(r.id);
          const liked = s.marked.includes(r.id);
          const mine = Boolean(user && r.userId === user.id);
          const kind = resourceKind(r.type, r.filePath);
          const isMedia = kind === "image" || kind === "video" || kind === "audio";
          const Icon = kind === "image" ? FileImage : kind === "video" ? Video : kind === "audio" ? AudioLines : kind === "slides" ? Presentation : FileText;
          return (
            <article key={r.id} className="rise lift overflow-hidden rounded-3xl bg-white">
              <div className="flex h-24 items-end justify-between bg-linear-to-br from-brand to-sun p-4">
                <Icon size={36} aria-hidden />
                <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow-sm">{r.type}</span>
              </div>
              <div className="p-4">
                <h2 className="text-lg">{r.title}</h2>
                <p className="text-sm text-muted">
                  {r.subject}, shared by {r.by}
                </p>
                {open === r.id && (
                  <div className="rise mt-3 rounded-2xl bg-wash p-3 text-sm">
                    <p>{r.notes || "No description."}</p>
                    {r.url && (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
                      >
                        <ExternalLink size={15} aria-hidden />
                        Open link
                      </a>
                    )}
                    {r.filePath && isMedia && (
                      <MediaPreview filePath={r.filePath} kind={kind} getFileUrl={s.getFileUrl} />
                    )}
                    {r.filePath && !isMedia && (
                      <button
                        type="button"
                        onClick={() => void openStoredFile(r.filePath!)}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
                      >
                        <Download size={15} aria-hidden />
                        Open / download file
                      </button>
                    )}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={actionButton}
                    aria-expanded={open === r.id}
                    onClick={() => {
                      setFileError("");
                      setOpen(open === r.id ? "" : r.id);
                    }}
                  >
                    {open === r.id ? "Close" : "View"}
                  </button>
                  <button type="button" className={chip(liked)} aria-pressed={liked} onClick={() => void s.toggleHelpful(r.id)}>
                    <ThumbsUp size={14} className={liked ? "fill-ink" : ""} aria-hidden />
                    {r.helpful + (liked ? 1 : 0)}
                    <span className="sr-only">helpful</span>
                  </button>
                  <button type="button" className={chip(kept)} aria-pressed={kept} onClick={() => void s.toggleSave(r.id)}>
                    <Bookmark size={14} className={kept ? "fill-ink" : ""} aria-hidden />
                    {kept ? "Saved" : "Save"}
                  </button>
                  {mine && (
                    <button
                      type="button"
                      disabled={deleting === r.id}
                      className={`${chipBase} bg-red-50 text-red-700 hover:bg-red-100`}
                      onClick={() => void deleteResource(r.id)}
                    >
                      <Trash2 size={14} aria-hidden />
                      {deleting === r.id ? "Deleting…" : "Delete"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
