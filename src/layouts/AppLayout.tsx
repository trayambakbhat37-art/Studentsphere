import { Bell, Bookmark, Compass, House, Library, Upload, User, Users } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { BackButton } from "../components/common/BackButton";
import { ProfileMenu } from "../components/common/Motion";
import { Search } from "lucide-react";
import { Logo } from "../components/ui";

const links = [
  ["/home", "Home", House, true], ["/explore", "Explore", Compass, true], ["/communities", "Groups", Users, false],
  ["/upload", "Upload", Upload, true], ["/library", "Library", Library, false], ["/saved", "Saved", Bookmark, true],
  ["/notifications", "Alerts", Bell, false], ["/profile", "Profile", User, true],
] as const;

export function AppLayout() {
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const go = useNavigate();
  const [pill, setPill] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const [search, setSearch] = useState(false);
  const [still, setStill] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.dataset.motion);
  useLayoutEffect(() => {
    const move = () => {
      const el = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
      setPill(el ? { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight } : { left: 0, top: 0, width: 0, height: 0 });
    };
    move();
    addEventListener("resize", move);
    return () => removeEventListener("resize", move);
  }, [pathname]);
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[5rem_1fr] lg:grid-cols-[14rem_1fr]">
      <header className="flex justify-between border-b border-rule bg-white p-4 md:hidden">
        <Logo />
        <span className="flex gap-4">
          <NavLink to="/communities" aria-label="Groups"><Users /></NavLink>
          <NavLink to="/library" aria-label="Library"><Library /></NavLink>
          <NavLink to="/notifications" aria-label="Notifications"><Bell /></NavLink>
        </span>
      </header>
      <nav ref={nav} aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-rule bg-brand pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-dvh md:flex-col md:justify-start md:border-t-0 md:border-r md:pt-4">
        <span aria-hidden className="absolute rounded-xl bg-white transition-all duration-300" style={pill} />
        <span className="mb-4 hidden px-5 lg:block"><Logo /></span>
        {links.map(([to, label, Icon, mobile]) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `relative ${mobile ? "flex" : "hidden md:flex"} flex-col items-center gap-1 p-2 text-xs lg:flex-row lg:gap-3 lg:px-5 lg:py-2.5 lg:text-sm ${isActive ? "font-semibold text-deep" : "text-ink"}`}>
            <Icon size={19} aria-hidden />{label}
          </NavLink>
        ))}
      </nav>
      <main className="w-full max-w-5xl px-4 pt-4 pb-24 md:px-8">
        <div className="mb-4 flex items-center justify-end gap-3">
          <BackButton />
          <form className="flex items-center rounded-full bg-white" onSubmit={(e) => { e.preventDefault(); go(`/home?q=${encodeURIComponent(String(new FormData(e.currentTarget).get("q")))}`); }}>
            <input name="q" aria-label="Search posts" tabIndex={search ? 0 : -1} placeholder="Search…" className={`rounded-full bg-transparent transition-all duration-300 ${search ? "w-36 px-3 py-2 sm:w-64" : "w-0"}`} />
            <button type="button" aria-label="Toggle search" aria-expanded={search} onClick={(e) => { setSearch(!search); const input = e.currentTarget.form?.querySelector("input"); if (!search) input?.focus(); else if (input?.value.trim()) e.currentTarget.form?.requestSubmit(); }} className="grid size-10 place-items-center rounded-full"><Search size={18} /></button>
          </form>
          {still && <button className="rounded-full border border-rule bg-white px-3 py-2 text-xs" onClick={() => { document.documentElement.dataset.motion = "on"; setStill(false); }}>Animate</button>}
          <ProfileMenu />
        </div>
        <div key={pathname} className="rise"><Outlet /></div>
      </main>
    </div>
  );
}
