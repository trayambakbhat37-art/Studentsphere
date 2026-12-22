import { User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";

export function PillTabs({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative grid auto-cols-fr grid-flow-col rounded-full bg-white p-1 text-sm shadow-sm">
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-full bg-brand shadow-sm transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${options.indexOf(value) * 100}%)` }}
      />
      {options.map((o) => (
        <button
          type="button"
          key={o}
          aria-pressed={o === value}
          onClick={() => onChange(o)}
          className="relative rounded-full px-4 py-1.5 capitalize transition-colors duration-300"
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Skeleton() {
  return (
    <div role="status" aria-label="Loading posts" className="space-y-4">
      {[0, 1].map((i) => <div key={i} className="animate-pulse space-y-3 rounded-2xl bg-white p-5">{[["w-1/3"], ["w-2/3"], ["w-full"]].map(([w]) => <div key={w} className={`h-4 rounded-full bg-peach ${w}`} />)}</div>)}
    </div>
  );
}

export function ProgressButton({ busy, label, busyLabel = "Saving…" }: { busy: boolean; label: string; busyLabel?: string }) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className={`relative overflow-hidden rounded-full py-2.5 font-medium transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
        busy
          ? "w-full cursor-wait bg-peach"
          : "w-44 bg-brand shadow-sm hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
      }`}
    >
      {busy && <span aria-hidden className="fill absolute inset-0 origin-left bg-brand" />}
      <span className="relative">{busy ? busyLabel : label}</span>
    </button>
  );
}

export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { signOut } = useAuth();
  const go = useNavigate();
  useEffect(() => {
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="grid size-10 place-items-center rounded-full bg-brand shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
      >
        <User size={18} />
      </button>
      <div
        role="menu"
        className={`absolute top-12 right-0 z-20 w-44 origin-top-right rounded-3xl bg-white p-2 text-sm shadow-xl transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
          open ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none invisible -translate-y-2 scale-95 opacity-0"
        }`}
      >
        {[["/profile", "My profile"], ["/saved", "Saved posts"], ["/", "Front page"]].map(([to, t]) => (
          <Link key={to} to={to} role="menuitem" onClick={() => setOpen(false)} className="block rounded-full px-3.5 py-2 font-medium transition-colors duration-300 hover:bg-wash">
            {t}
          </Link>
        ))}
        <button
          type="button"
          role="menuitem"
          onClick={async () => {
            setOpen(false);
            await signOut();
            go("/login", { replace: true });
          }}
          className="mt-1 block w-full rounded-full px-3.5 py-2 text-left font-medium text-red-600 transition-colors duration-300 hover:bg-red-50"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
