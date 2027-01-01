import { useEffect, useRef } from "react";

const words = ["DSA", "DBMS", "Maths", "Physics", "Python", "Circuits", "OS", "Networks", "C", "AI", "Java", "Web", "Chemistry", "English"];

/** Explore tab transition: a sphere of subjects spins, then you fly into it. Parent needs position: relative. */
export default function ExploreTransition({ onDone }: { onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const el = box.current;
    if (!el) {
      done.current();
      return;
    }
    const tags = Array.from(el.querySelectorAll<HTMLSpanElement>("span"));
    let frame = 0;
    let start = 0;
    const draw = (now: number) => {
      start = start || now;
      const t = (now - start) / 1000;
      const dive = Math.max(0, (t - 1.8) / 0.8);
      const radius = Math.min(el.clientWidth * 0.36, 150) * (1 - Math.pow(1 - Math.min(t / 0.9, 1), 3)) * (1 + dive * dive * 4);
      const turn = t * 1.8;
      tags.forEach((tag, i) => {
        const y = 1 - (2 * (i + 0.5)) / tags.length;
        const ring = Math.sqrt(1 - y * y);
        const a = i * 2.39996 + turn;
        const z = Math.sin(a) * ring;
        const depth = (z + 1) / 2;
        tag.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * ring * radius}px, ${y * radius}px) scale(${0.6 + depth * 0.7})`;
        tag.style.opacity = String((0.25 + depth * 0.75) * Math.max(0, 1 - dive));
        tag.style.zIndex = String(Math.round(depth * 100));
      });
      if (t < 2.6) frame = requestAnimationFrame(draw);
      else done.current();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={box} onClick={() => done.current()} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 20, overflow: "hidden", background: "#FFF7F0", cursor: "pointer" }}>
      {words.map((w, i) => (
        <span key={w} style={{ position: "absolute", left: "50%", top: "50%", opacity: 0, padding: "8px 14px", borderRadius: 999, whiteSpace: "nowrap", font: "700 17px 'Plus Jakarta Sans', sans-serif", background: i % 3 ? "#FFFFFF" : "#C2410C", color: i % 3 ? "#2B1A12" : "#FFFFFF", border: "1px solid #FDBA74" }}>{w}</span>
      ))}
    </div>
  );
}
