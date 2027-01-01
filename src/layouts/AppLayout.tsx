import { Bell, Bookmark, Compass, House, Library, Search, Upload, User, Users } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { BackButton } from "../components/common/BackButton";
import { ProfileMenu } from "../components/common/Motion";
import { Logo } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { prefetchSubjects } from "../hooks/useSubjects";
import { prefetchResources } from "../services/resourceService";

const links = [
  ["/home", "Home", House, true], ["/explore", "Explore", Compass, true], ["/communities", "Groups", Users, false],
  ["/upload", "Upload", Upload, true], ["/library", "Library", Library, false], ["/saved", "Saved", Bookmark, true],
  ["/notifications", "Alerts", Bell, false], ["/profile", "Profile", User, true],
] as const;

export function AppLayout() {
  const nav = useRef<HTMLElement>(null);
  const { user } = useAuth();
  const { pathname } = useLocation();
  const go = useNavigate();
  const [pill, setPill] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const [search, setSearch] = useState(false);

  useEffect(() => {
    prefetchSubjects();
    if (user) prefetchResources(user.id);
  }, [user]);

  useLayoutEffect(() => {
    let live = true;
    const el = nav.current;
    const move = () => {
      if (!live) return;
      const active = el?.querySelector<HTMLElement>('[aria-current="page"]');
      setPill(
        active
          ? { left: active.offsetLeft, top: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight }
          : { left: 0, top: 0, width: 0, height: 0 },
      );
    };
    move();
    addEventListener("resize", move);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(move) : null;
    if (el && observer) observer.observe(el);
    if (document.fonts?.ready) void document.fonts.ready.then(move);
    return () => {
      live = false;
      removeEventListener("resize", move);
      observer?.disconnect();
    };
  }, [pathname]);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[5rem_1fr] lg:grid-cols-[14rem_1fr]">
      <header className="flex justify-between border-b border-rule bg-white p-4 md:hidden">
        <Logo className="h-7 sm:h-8" />
        <span className="flex items-center gap-1">
          {([
            ["/communities", "Groups", Users],
            ["/library", "Library", Library],
            ["/notifications", "Notifications", Bell],
          ] as const).map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              state={
                to === "/library"
                  ? { libraryTransition: true }
                  : to === "/communities"
                    ? { communityTransition: true }
                    : undefined
              }
              aria-label={label}
              className={({ isActive }) =>
                `grid size-10 place-items-center rounded-full transition-all duration-300 hover:bg-wash ${isActive ? "bg-wash text-deep" : ""}`
              }
            >
              <Icon size={20} />
            </NavLink>
          ))}
        </span>
      </header>
      <nav
        ref={nav}
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-rule bg-brand pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-dvh md:flex-col md:justify-start md:border-t-0 md:border-r md:pt-4"
      >
        <span
          aria-hidden
          className="absolute rounded-full bg-white shadow-sm transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
          style={pill}
        />
        <span className="relative mb-5 hidden px-4 lg:flex">
          <span className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-3 py-2 shadow-sm">
            <Logo className="h-8" />
          </span>
        </span>
        {links.map(([to, label, Icon, mobile]) => (
          <NavLink
            key={to}
            to={to}
            state={
              to === "/explore"
                ? { exploreTransition: true }
                : to === "/library"
                  ? { libraryTransition: true }
                  : to === "/communities"
                    ? { communityTransition: true }
                    : undefined
            }
            className={({ isActive }) =>
              `relative mx-1 my-0.5 ${mobile ? "flex" : "hidden md:flex"} flex-col items-center gap-1 rounded-full p-2 text-xs transition-all duration-300 lg:flex-row lg:gap-3 lg:px-5 lg:py-2.5 lg:text-sm ${
                isActive ? "font-semibold text-deep" : "text-ink hover:bg-white/25"
              }`
            }
          >
            <Icon size={19} aria-hidden />{label}
          </NavLink>
        ))}
      </nav>
      <main className="w-full max-w-5xl px-4 pt-4 pb-24 md:px-8">
        <div className="mb-4 flex items-center justify-end gap-2 sm:gap-3">
          <BackButton />
          <form
            className="flex items-center rounded-full bg-white shadow-sm transition-shadow duration-300 focus-within:shadow-md"
            onSubmit={(e) => {
              e.preventDefault();
              const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
              go(q ? `/home?q=${encodeURIComponent(q)}` : "/home");
            }}
          >
            <input
              name="q"
              aria-label="Search posts"
              tabIndex={search ? 0 : -1}
              placeholder="Search…"
              className={`min-w-0 rounded-full bg-transparent transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
                search ? "w-24 px-2 py-2 min-[360px]:w-36 min-[360px]:px-3 sm:w-64" : "w-0 px-0"
              }`}
            />
            <button
              type="button"
              aria-label="Toggle search"
              aria-expanded={search}
              onClick={(e) => {
                setSearch(!search);
                const input = e.currentTarget.form?.querySelector("input");
                if (!search) input?.focus();
                else if (input?.value.trim()) e.currentTarget.form?.requestSubmit();
              }}
              className="grid size-10 place-items-center rounded-full hover:bg-wash"
            >
              <Search size={18} />
            </button>
          </form>
          <ProfileMenu />
        </div>
        <div key={pathname} className="rise"><Outlet /></div>
      </main>
    </div>
  );
}
