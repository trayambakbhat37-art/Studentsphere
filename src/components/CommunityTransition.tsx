import { useEffect, useRef } from "react";

const css = `
.ct{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#FFF7F0;color:#2B1A12;cursor:pointer}
.ct-row{display:flex;flex-direction:column;gap:14px;width:min(420px,92%)}
.ct-p{display:flex;align-items:center;gap:12px}.ct-p:nth-child(2){flex-direction:row-reverse}
.ct-b{padding:14px 16px;border-radius:14px;background:#fff;border:1px solid #E7B896;font-size:18px;font-weight:500;line-height:1.4;animation:ct-pop .4s cubic-bezier(.22,1,.36,1) var(--d) both}
.ct-t{display:block;opacity:0;animation:ct-type .3s ease-out calc(var(--d) + .4s) forwards}
.ct-dots{display:block;height:0;letter-spacing:3px;animation:ct-gone .01s linear calc(var(--d) + .4s) forwards}
.ct-p svg{flex:none;width:56px;animation:ct-talk .3s ease-in-out calc(var(--d) + .4s) 2}
@keyframes ct-pop{from{opacity:0;transform:translateY(12px) scale(.92)}}
@keyframes ct-type{to{opacity:1}}
@keyframes ct-gone{to{visibility:hidden}}
@keyframes ct-talk{50%{transform:translateY(-5px)}}
`;

const people = [
  { text: "How does recursion work?", shirt: "#EA580C" },
  { text: "A function calls itself.", shirt: "#0F766E" },
  { text: "Add a base case too!", shirt: "#1D4ED8" },
];

/** Transition for the Community tab. The parent needs position: relative and a min-height. */
export default function CommunityTransition({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), 3400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="ct" onClick={() => done.current()}>
      <style>{css}</style>
      <div className="ct-row">
        {people.map((p, i) => (
          <div className="ct-p" key={p.text} style={{ "--d": `${0.2 + i * 0.75}s` } as React.CSSProperties}>
            <div className="ct-b"><span className="ct-dots">•••</span><span className="ct-t">{p.text}</span></div>
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <path d="M8 80C8 36 72 36 72 80Z" fill={p.shirt} />
              <circle cx="40" cy="28" r="19" fill="#C68A5E" />
              <path d="M21 28C19 0 61 0 59 24C48 15 34 16 27 30Z" fill="#2B1A12" />
              <circle cx="33" cy="30" r="2.2" fill="#2B1A12" /><circle cx="47" cy="30" r="2.2" fill="#2B1A12" />
              <path d="M34 38q6 5 12 0" fill="none" stroke="#2B1A12" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        ))}
      </div>
      <strong>Ask, answer and learn together</strong>
    </div>
  );
}
