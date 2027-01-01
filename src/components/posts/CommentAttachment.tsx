import { ExternalLink, FileImage, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { commentAttachmentKind } from "../../services/postService";

export function CommentAttachment({
  filePath,
  fileName,
  getFileUrl,
}: {
  filePath: string;
  fileName: string;
  getFileUrl: (filePath: string) => Promise<string>;
}) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const kind = commentAttachmentKind(filePath || fileName);

  useEffect(() => {
    let active = true;
    setUrl("");
    setError("");
    getFileUrl(filePath)
      .then((next) => {
        if (active) setUrl(next);
      })
      .catch(() => {
        if (active) setError("Couldn’t load this attachment.");
      });
    return () => {
      active = false;
    };
  }, [filePath, getFileUrl]);

  if (error) {
    return (
      <p role="alert" className="mt-2 text-xs text-red-600">
        {error}
      </p>
    );
  }

  if (!url) {
    return (
      <p className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-wash px-3 py-1.5 text-xs text-muted">
        {kind === "image" ? <FileImage size={14} aria-hidden /> : <FileText size={14} aria-hidden />}
        Loading attachment…
      </p>
    );
  }

  if (kind === "image") {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title={`Open ${fileName} in a new tab`}
        className="group mt-2 block w-fit max-w-full"
      >
        <img
          src={url}
          alt={fileName}
          loading="lazy"
          className="max-h-64 max-w-full rounded-2xl border border-rule bg-white object-contain shadow-sm transition-shadow group-hover:shadow-md"
        />
        <span className="mt-1 flex max-w-full items-center gap-1 text-xs text-muted">
          <FileImage size={13} aria-hidden />
          <span className="max-w-[15rem] truncate">{fileName}</span>
          <ExternalLink size={12} aria-hidden />
        </span>
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open ${fileName} in a new tab`}
      className="mt-2 inline-flex max-w-full items-center gap-2 rounded-full border border-rule bg-wash px-3.5 py-1.5 text-xs font-medium text-deep hover:border-brand hover:bg-peach"
    >
      <FileText size={15} aria-hidden />
      <span className="max-w-[15rem] truncate">{fileName}</span>
      <ExternalLink size={13} aria-hidden />
    </a>
  );
}
