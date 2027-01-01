import { useEffect, useState } from "react";

const css = `
.intro{--e:cubic-bezier(.22,1,.36,1);position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#fff;cursor:pointer;animation:intro-out .9s cubic-bezier(.76,0,.24,1) 2.5s forwards}
.intro svg{width:clamp(64px,16vw,112px);flex:none}
.intro-disc{transform-origin:50px 50px;animation:intro-disc 1s var(--e) both}
.intro-book{stroke-dasharray:1;stroke-dashoffset:1;animation:intro-draw 1.1s cubic-bezier(.65,0,.35,1) .3s forwards}
.intro-dot{opacity:0;animation:intro-dot .8s var(--e) .95s forwards}
.intro-name{overflow:hidden;white-space:nowrap;max-width:0;opacity:0;font:800 clamp(32px,8vw,68px)/1.3 'Plus Jakarta Sans',Arial,sans-serif;color:#2B1A12;animation:intro-name 1s var(--e) 1.15s forwards}
.intro-name span{color:#C2410C}
@keyframes intro-disc{from{transform:scale(.6);opacity:0}}
@keyframes intro-draw{to{stroke-dashoffset:0}}
@keyframes intro-dot{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
@keyframes intro-name{to{max-width:7em;opacity:1;padding-left:20px}}
@keyframes intro-out{from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 0 100% 0);visibility:hidden}}
`;

export default function IntroAnimation() {
  const [show, setShow] = useState(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return !sessionStorage.getItem("intro-seen");
  });

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem("intro-seen", "1");
      setShow(false);
    }, 3450);
    return () => window.clearTimeout(timer);
  }, [show]);

  if (!show) return null;

  return (
    <div className="intro" onClick={() => { sessionStorage.setItem("intro-seen", "1"); setShow(false); }} aria-hidden="true">
      <style>{css}</style>
      <svg viewBox="0 0 100 100">
        <circle className="intro-disc" cx="50" cy="50" r="50" fill="#EA580C" />
        <path className="intro-book" pathLength={1} d="M50 38C42 31 31 30 22 33V68C31 65 42 66 50 73C58 66 69 65 78 68V33C69 30 58 31 50 38V73" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round" />
        <circle className="intro-dot" cx="50" cy="22" r="6" fill="#fff" />
      </svg>
      <div className="intro-name">Study<span>Sphere</span></div>
    </div>
  );
}
