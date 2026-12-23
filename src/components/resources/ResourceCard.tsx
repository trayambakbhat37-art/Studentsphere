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
import { resourceKind, type Resource, type ResourceKind } from "../../services/resourceService";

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

interface ResourceCardProps {
  resource: Resource;
  saved: boolean;
  liked: boolean;
  mine: boolean;
  saving?: boolean;
  marking?: boolean;
  getFileUrl: (filePath: string) => Promise<string>;
  onToggleSave: () => Promise<boolean>;
  onToggleHelpful: () => Promise<boolean>;
  onDelete?: () => Promise<boolean>;
}

export function ResourceCard({
  resource: r,
  saved,
  liked,
  mine,
  saving = false,
  marking = false,
  getFileUrl,
  onToggleSave,
  onToggleHelpful,
  onDelete,
}: ResourceCardProps) {
  const [open, setOpen] = useState(false);
  const [fileError, setFileError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const kind = resourceKind(r.type, r.filePath);
  const isMedia = kind === "image" || kind === "video" || kind === "audio";
  const Icon = kind === "image" ? FileImage : kind === "video" ? Video : kind === "audio" ? AudioLines : kind === "slides" ? Presentation : FileText;

  const chipBase =
    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60";
  const chip = (active: boolean) => `${chipBase} ${active ? "bg-brand text-ink hover:bg-coral" : "bg-wash text-ink hover:bg-peach"}`;
  const actionButton =
    "inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0";

  async function openStoredFile(filePath: string) {
    setFileError("");
    try {
      const signedUrl = await getFileUrl(filePath);
      openInNewTab(signedUrl);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Could not open file.");
    }
  }

  async function deleteResource() {
    if (!onDelete || deleting) return;
    if (!window.confirm("Delete this upload? The post and its file will be removed permanently.")) return;
    setFileError("");
    setDeleting(true);
    const ok = await onDelete();
    setDeleting(false);
    if (ok) setOpen(false);
  }

  return (
    <article className="rise lift overflow-hidden rounded-3xl bg-white">
      <div className="flex h-24 items-end justify-between bg-linear-to-br from-brand to-sun p-4">
        <Icon size={36} aria-hidden />
        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow-sm">{r.type}</span>
      </div>
      <div className="p-4">
        <h2 className="text-lg">{r.title}</h2>
        <p className="text-sm text-muted">
          {r.subject}, shared by {r.by}
        </p>
        {open && (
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
            {r.filePath && isMedia && <MediaPreview filePath={r.filePath} kind={kind} getFileUrl={getFileUrl} />}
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
            {fileError && <p role="alert" className="mt-2 text-red-700">{fileError}</p>}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={actionButton}
            aria-expanded={open}
            onClick={() => {
              setFileError("");
              setOpen(!open);
            }}
          >
            {open ? "Close" : "View"}
          </button>
          <button
            type="button"
            className={chip(liked)}
            aria-pressed={liked}
            aria-busy={marking}
            disabled={marking}
            onClick={() => void onToggleHelpful()}
          >
            <ThumbsUp size={14} className={liked ? "fill-ink" : ""} aria-hidden />
            {r.helpful + (liked ? 1 : 0)}
            <span className="sr-only">helpful</span>
          </button>
          <button
            type="button"
            className={chip(saved)}
            aria-pressed={saved}
            aria-busy={saving}
            disabled={saving}
            onClick={() => void onToggleSave()}
          >
            <Bookmark size={14} className={saved ? "fill-ink" : ""} aria-hidden />
            {saving ? "Saving…" : saved ? "Saved" : "Save"}
          </button>
          {mine && onDelete && (
            <button
              type="button"
              disabled={deleting}
              className={`${chipBase} bg-red-50 text-red-700 hover:bg-red-100`}
              onClick={() => void deleteResource()}
            >
              <Trash2 size={14} aria-hidden />
              {deleting ? "Deleting…" : "Delete"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
