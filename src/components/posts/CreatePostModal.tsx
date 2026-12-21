import { useEffect, useRef, useState } from "react";
import { ProgressButton } from "../common/Motion";
import { useSubjects } from "../../hooks/useSubjects";

export function CreatePostModal({ onClose, onCreate }: { onClose: () => void; onCreate: (t: string, b: string, s: string) => Promise<boolean> }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const subjects = useSubjects();
  const field = "w-full rounded-md border border-rule px-3 py-2";
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(32rem,92vw)] rounded-xl p-6 text-ink backdrop:bg-ink/40">
      <h2 className="text-2xl">Create post</h2>
      <form className="mt-4 space-y-3" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const [t, b, s] = ["title", "body", "subject"].map((k) => String(f.get(k)).trim());
        if (!t || !b || busy) return;
        setBusy(true);
        setError("");
        if (await onCreate(t, b, s)) return onClose();
        setBusy(false);
        setError("Your post wasn’t published. Please try again.");
      }}>
        <input name="title" aria-label="Title" placeholder="Title" required pattern=".*\S.*" maxLength={150} className={field} />
        <textarea name="body" aria-label="Details" placeholder="What do you want to share or ask?" required maxLength={2000} rows={4} className={field} />
        <select name="subject" aria-label="Subject" className={field}>{subjects.map((s) => <option key={s}>{s}</option>)}</select>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md px-4 py-2">Cancel</button>
          <ProgressButton busy={busy} label="Publish post" />
        </div>
      </form>
    </dialog>
  );
}
