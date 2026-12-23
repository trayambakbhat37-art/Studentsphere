import { useEffect, useRef, useState } from "react";
import { ProgressButton } from "../common/Motion";
import { useSubjects } from "../../hooks/useSubjects";

export function CreatePostModal({ onClose, onCreate }: { onClose: () => void; onCreate: (t: string, b: string, s: string) => Promise<boolean> }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [subject, setSubject] = useState("");
  const subjects = useSubjects();
  useEffect(() => {
    if (!subject && subjects.length) setSubject(subjects[0]);
  }, [subject, subjects]);
  const selectedSubject = subject || subjects[0] || "";
  const field = "w-full rounded-full border border-rule bg-white px-4 py-2.5 shadow-sm";
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="rise m-auto w-[min(32rem,92vw)] rounded-3xl bg-white p-6 text-ink shadow-2xl backdrop:bg-ink/40"
    >
      <h2 className="text-2xl">Create post</h2>
      <form
        className="mt-4 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const t = String(f.get("title") ?? "").trim();
          const b = String(f.get("body") ?? "").trim();
          if (!t || !b || busy) return;
          if (!selectedSubject) {
            setError("Choose a subject first.");
            return;
          }
          setBusy(true);
          setError("");
          if (await onCreate(t, b, selectedSubject)) return onClose();
          setBusy(false);
          setError("Your post wasn’t published. Please try again.");
        }}
      >
        <input name="title" aria-label="Title" placeholder="Title" required pattern=".*\S.*" maxLength={150} className={field} />
        <textarea
          name="body"
          aria-label="Details"
          placeholder="What do you want to share or ask?"
          required
          maxLength={2000}
          rows={4}
          className="w-full rounded-2xl border border-rule bg-white px-4 py-2.5 shadow-sm"
        />
        <select
          name="subject"
          aria-label="Subject"
          className={field}
          value={selectedSubject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={!subjects.length}
        >
          {!subjects.length && <option value="">Loading subjects…</option>}
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium hover:bg-wash">
            Cancel
          </button>
          <ProgressButton busy={busy} label="Publish post" busyLabel="Publishing…" />
        </div>
      </form>
    </dialog>
  );
}
