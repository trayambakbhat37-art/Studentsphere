import type { ReactNode } from "react";
import { Link } from "react-router";

export function ButtonLink({ to, children, quiet = false }: { to: string; children: ReactNode; quiet?: boolean }) {
  const look = quiet ? "border border-ink bg-white/80 hover:bg-wash" : "bg-brand text-ink hover:bg-coral";
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 ${look}`}
    >
      {children}
    </Link>
  );
}

export function Logo() {
  return <Link to="/" className="rounded-full font-serif text-xl font-semibold">StudySphere</Link>;
}
