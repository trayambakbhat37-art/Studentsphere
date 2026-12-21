import type { ReactNode } from "react";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return <p role="status" className="py-10 text-muted motion-safe:animate-pulse">{label}…</p>;
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-y border-rule py-12">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-2 max-w-prose text-muted">{children}</div>
    </section>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="border-l-4 border-red-700 py-2 pl-4">
      <p>{message}</p>
      {onRetry && <button onClick={onRetry} className="mt-2 text-sm font-medium text-deep underline">Try again</button>}
    </div>
  );
}
