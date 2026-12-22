import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ProgressButton } from "../components/common/Motion";
import { useSubjects } from "../hooks/useSubjects";
import {
  allowedFileAccept,
  MAX_FILE_MB,
  typeForFileName,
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
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const field = "w-full rounded-full border border-rule bg-white px-4 py-2.5 shadow-sm";
  const areaField = "w-full rounded-2xl border border-rule bg-white px-4 py-2.5 shadow-sm";

  useEffect(() => {
    if (!subject && subjects.length) setSubject(subjects[0]);
  }, [subject, subjects]);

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

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!file) return setError("Choose a file to upload.");
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    const chosenSubject = subject || subjects[0] || "";
    if (!chosenSubject) return setError("Choose a subject before publishing.");
    setError("");
    setBusy(true);
    try {
      await uploadAndAdd({
        title: get("title"),
        subject: chosenSubject,
        type,
        notes: get("notes"),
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
        Share PDF, PPT, Word, Excel, text notes, images, audio or video (up to {MAX_FILE_MB} MB).
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files[0]);
        }}
        className={`rounded-3xl border-2 border-dashed p-8 text-center transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
          dragging ? "scale-[1.01] border-deep bg-wash shadow-lg" : "border-brand bg-peach"
        }`}
      >
        <p className="text-sm font-medium">{file ? `${file.name} (${formatSize(file.size)})` : "Drop a file here"}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-deep">
            {file ? "Choose another file" : "Choose a file"}
            <input
              type="file"
              accept={allowedFileAccept}
              className="sr-only"
              onChange={(e) => {
                pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {file && (
            <button type="button" onClick={() => pick(undefined)} className="rounded-full px-4 py-2 text-sm font-medium text-deep hover:bg-white/70">
              Remove
            </button>
          )}
        </div>
      </div>
      <input name="title" required pattern=".*\S.*" maxLength={150} aria-label="Title" placeholder="Title" className={field} />
      <textarea name="notes" maxLength={1000} aria-label="Description" placeholder="Description" className={areaField} />
      <select
        name="subject"
        aria-label="Subject"
        className={field}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        disabled={!subjects.length}
      >
        {!subjects.length && <option value="">Loading subjects…</option>}
        {subjects.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <select name="type" aria-label="Resource type" className={field} value={type} onChange={(e) => setType(e.target.value)}>
        {types.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      <ProgressButton busy={busy} label="Publish" busyLabel="Uploading…" />
    </form>
  );
}
