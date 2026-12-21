import { User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";

export function PillTabs({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative grid auto-cols-fr grid-flow-col rounded-full bg-white p-1 text-sm">
      <span aria-hidden className="absolute inset-y-1 left-1 rounded-full bg-brand transition-transform duration-300" style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${options.indexOf(value) * 100}%)` }} />
      {options.map((o) => <button key={o} aria-pressed={o === value} onClick={() => onChange(o)} className="relative px-4 py-1.5 capitalize">{o}</button>)}
    </div>
  );
}

export function Skeleton() {
  return (
    <div role="status" aria-label="Loading posts" className="space-y-4">
      {[0, 1].map((i) => <div key={i} className="animate-pulse space-y-3 rounded-xl bg-white p-5">{["w-1/3", "w-2/3", "w-full"].map((w) => <div key={w} className={`h-4 rounded bg-peach ${w}`} />)}</div>)}
    </div>
  );
}

export function ProgressButton({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button disabled={busy} className={`relative overflow-hidden rounded-full py-2.5 font-medium transition-all duration-300 ${busy ? "w-full bg-peach" : "w-44 bg-brand"}`}>
      {busy && <span aria-hidden className="fill absolute inset-0 origin-left bg-brand" />}
      <span className="relative">{busy ? "Saving…" : label}</span>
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
      <button aria-label="Account menu" aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-10 place-items-center rounded-full bg-brand"><User size={18} /></button>
      <div className={`absolute top-12 right-0 z-20 w-44 origin-top-right rounded-xl bg-white p-2 text-sm shadow-xl transition-all duration-200 ${open ? "scale-100 opacity-100" : "invisible scale-50 opacity-0"}`}>
        {[["/profile", "My profile"], ["/saved", "Saved posts"], ["/", "Front page"]].map(([to, t]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-wash">{t}</Link>)}
        <button
          type="button"
          onClick={async () => {
            setOpen(false);
            await signOut();
            go("/login", { replace: true });
          }}
          className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-red-600 hover:bg-wash"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
