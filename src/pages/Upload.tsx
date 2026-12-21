import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ProgressButton } from "../components/common/Motion";
import { useSubjects } from "../hooks/useSubjects";
import {
  allowedFileAccept,
  isAllowedResourceLink,
  MAX_FILE_MB,
  typeForFileName,
  typeForLink,
  types,
  useResources,
  validateResourceFile,
} from "../services/resourceService";

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function Upload() {
  const { uploadAndAdd } = useResources();
  const go = useNavigate();
  const subjects = useSubjects();
  const [file, setFile] = useState<File>();
  const [type, setType] = useState(types[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = "w-full rounded-xl border border-rule bg-white px-4 py-2.5";

  const pick = (f?: File) => {
    if (!f) {
      setFile(undefined);
      setError("");
      return;
    }
    const problem = validateResourceFile(f);
    setFile(problem ? undefined : f);
    setError(problem ?? "");
    if (!problem) setType(typeForFileName(f.name));
  };

  const onLink = (value: string) => {
    const url = value.trim();
    if (isAllowedResourceLink(url)) setType(typeForLink(url));
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k)).trim();
    const url = get("url");
    if (!file && !url) return setError("Add a file or a link.");
    if (url && !isAllowedResourceLink(url)) {
      return setError("Use a YouTube or Google Drive link starting with https://");
    }
    setError("");
    setBusy(true);
    try {
      await uploadAndAdd({
        title: get("title"),
        subject: get("subject"),
        type,
        notes: get("notes"),
        url: url || undefined,
        file,
      });
      go("/explore");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-3">
      <h1 className="text-3xl">Upload resource</h1>
      <p className="text-sm text-muted">
        Share PDF, PPT, Word, Excel, text notes, images, audio or video (up to {MAX_FILE_MB} MB), or a YouTube/Google Drive link.
      </p>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
        className="block cursor-pointer rounded-2xl border-2 border-dashed border-brand bg-peach p-8 text-center"
      >
        {file ? `${file.name} (${formatSize(file.size)})` : "Drop a file here, or choose one"}
        <input
          type="file"
          accept={allowedFileAccept}
          className="mx-auto mt-3 block max-w-full text-sm"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </label>
      <input
        name="url"
        type="url"
        aria-label="Link"
        placeholder="Or paste a YouTube or Drive link"
        className={field}
        onChange={(e) => onLink(e.target.value)}
      />
      <input name="title" required pattern=".*\S.*" maxLength={150} aria-label="Title" placeholder="Title" className={field} />
      <textarea name="notes" maxLength={1000} aria-label="Description" placeholder="Description" className={field} />
      <select name="subject" aria-label="Subject" className={field}>
        {subjects.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <select name="type" aria-label="Resource type" className={field} value={type} onChange={(e) => setType(e.target.value)}>
        {types.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <ProgressButton busy={busy} label="Publish" />
    </form>
  );
}
