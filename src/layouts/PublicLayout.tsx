import { Link, Outlet, useLocation } from "react-router";
import { BackButton } from "../components/common/BackButton";
import { ButtonLink, Logo } from "../components/ui";

export function PublicLayout() {
  const { pathname } = useLocation();
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5">
      <header className="flex items-center justify-between border-b-2 border-ink py-4">
        <Logo />
        <nav className="flex items-center gap-4 sm:gap-6">
          <span className="hidden gap-5 text-sm md:flex"><Link to="/">Home</Link><Link to="/explore">Explore</Link><Link to="/communities">Communities</Link>{pathname === "/" && <a href="#how">About</a>}</span>
          <Link to="/login" className="text-sm font-medium hover:underline">Log in</Link>
          <ButtonLink to="/register">Join</ButtonLink>
        </nav>
      </header>
      <main className="flex-1"><div className="mt-3 flex"><BackButton /></div><Outlet /></main>
      <footer className="border-t border-rule py-6 text-sm text-muted">Learn together. Share knowledge. Grow together.</footer>
    </div>
  );
}
