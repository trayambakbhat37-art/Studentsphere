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

export function Logo({ className = "h-8 sm:h-9" }: { className?: string }) {
  return (
    <Link to="/" aria-label="StudySphere home" className="inline-flex shrink-0 items-center rounded-full">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 500 100"
        width="500"
        height="100"
        aria-hidden="true"
        focusable="false"
        className={`${className} w-auto`}
      >
        <circle cx="50" cy="50" r="50" fill="#EA580C" />
        <path
          d="M50 38C42 31 31 30 22 33V68C31 65 42 66 50 73C58 66 69 65 78 68V33C69 30 58 31 50 38ZM50 38V73"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="50" cy="22" r="6" fill="#FFFFFF" />
        <text x="120" y="70" fontFamily="'Plus Jakarta Sans', Arial, sans-serif" fontSize="56" fontWeight="800" fill="#2B1A12">
          Study<tspan fill="#C2410C">Sphere</tspan>
        </text>
      </svg>
    </Link>
  );
}
