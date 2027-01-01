import { Link, Outlet, useLocation } from "react-router";
import { BackButton } from "../components/common/BackButton";
import { ButtonLink, Logo } from "../components/ui";

export function PublicLayout() {
  const { pathname } = useLocation();
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5">
      <header className="flex items-center justify-between gap-3 border-b-2 border-ink py-4">
        <Logo className="h-6 min-[360px]:h-7 sm:h-9" />
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <span className="hidden items-center gap-1 md:flex">
            <Link to="/" className="rounded-full px-3 py-1.5 font-medium transition-colors duration-300 hover:bg-wash">Home</Link>
            <Link to="/explore" className="rounded-full px-3 py-1.5 font-medium transition-colors duration-300 hover:bg-wash">Explore</Link>
            <Link to="/communities" className="rounded-full px-3 py-1.5 font-medium transition-colors duration-300 hover:bg-wash">Communities</Link>
            {pathname === "/" && <a href="#how" className="rounded-full px-3 py-1.5 font-medium transition-colors duration-300 hover:bg-wash">About</a>}
          </span>
          <Link to="/login" className="rounded-full px-3 py-1.5 font-medium transition-colors duration-300 hover:bg-wash">Log in</Link>
          <ButtonLink to="/register">Join</ButtonLink>
        </nav>
      </header>
      <main className="flex-1"><div className="mt-3 flex"><BackButton /></div><Outlet /></main>
      <footer className="border-t border-rule py-6 text-sm text-muted">Learn together. Share what helps. Grow every semester.</footer>
    </div>
  );
}
