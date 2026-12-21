import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

export function BackButton() {
  const { key, pathname } = useLocation();
  const go = useNavigate();
  if (pathname === "/") return null;
  // "default" means this is the first page opened, so there is no history to return to.
  return (
    <button onClick={() => (key === "default" ? go("/") : go(-1))} className="mr-auto flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-white px-3 text-sm font-medium shadow-sm">
      <ArrowLeft size={16} aria-hidden />Back
    </button>
  );
}
