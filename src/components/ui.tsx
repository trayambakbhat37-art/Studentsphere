import type { ReactNode } from "react";
import { Link } from "react-router";

export function ButtonLink({ to, children, quiet = false }: { to: string; children: ReactNode; quiet?: boolean }) {
  const look = quiet ? "border border-ink hover:bg-wash" : "bg-brand text-ink hover:bg-coral";
  return <Link to={to} className={`inline-block rounded-sm px-5 py-2.5 text-sm font-medium ${look}`}>{children}</Link>;
}

export function Logo() {
  return <Link to="/" className="font-serif text-xl font-semibold">StudySphere</Link>;
}
