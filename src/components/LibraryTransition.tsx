import { useEffect, useRef } from "react";

const ART = '<path d="M194 20V192M306 20V192M194 70H306M194 130H306M194 190H306M10 195H310" stroke="#9A3412" stroke-width="6"/><g stroke-width="13" stroke-linecap="butt"><path d="M235 67V26M277 127V94" stroke="#0F766E"/><path d="M253 67V32M211 187V148" stroke="#B45309"/><path d="M277 67V24M247 127V84M287 187V152" stroke="#1D4ED8"/><path d="M227 127V90M233 187V144" stroke="#BE123C"/></g><path data-p="bl" stroke="#172554" stroke-width="10"/><path data-p="ba" stroke="#A8714B" stroke-width="8"/><path data-p="torso" stroke="#EA580C" stroke-width="27"/><path data-p="fl" stroke="#1E3A8A" stroke-width="10"/><g data-p="head"><circle r="17" fill="#C68A5E"/><path d="M-19 0C-22-27 22-27 20-7C8-15-5-14-11 4Z" fill="#2B1A12"/><circle cx="9" cy="0" r="2.2" fill="#2B1A12"/><path d="M6 8q4 3 7 0" stroke="#2B1A12" stroke-width="1.6"/></g><g data-p="book"><rect x="-7" y="-20" width="14" height="40" rx="2" fill="#FACC15"/><path d="M-4-13H4M-4 13H4" stroke="#92400E" stroke-width="2"/></g><path data-p="fa" stroke="#C68A5E" stroke-width="8"/>';
function playBoy(svg: SVGSVGElement) {
  svg.setAttribute("viewBox", "0 0 320 210");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.innerHTML = ART;
  const set = (p: string, k: string, v: string) => svg.querySelector(`[data-p="${p}"]`)!.setAttribute(k, v);
  const cl = (v: number) => Math.max(0, Math.min(1, v));
  const e = (t: number, a: number, b: number) => { const v = cl((t - a) / (b - a)); return v * v * v * (v * (v * 6 - 15) + 10); };
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  const limb = (x: number, y: number, tx: number, ty: number, l: number, s: number) => {
    const d = Math.min(Math.hypot(tx - x, ty - y), 2 * l - 0.01), b = Math.atan2(ty - y, tx - x), a = b + s * Math.acos(d / (2 * l));
    return `M${x} ${y}L${x + l * Math.cos(a)} ${y + l * Math.sin(a)}L${x + d * Math.cos(b)} ${y + d * Math.sin(b)}`;
  };
  const draw = (t: number) => {
    const u = cl(t / 1.4), d = 192 * (u < 0.75 ? (u * 8) / 7 : 1 - ((1 - u) * (1 - u) * 16) / 7);
    const x = d - 26, walk = 1 - e(t, 1.15, 1.45), bob = -Math.abs(Math.sin((d / 32) * Math.PI)) * 3 * walk;
    const sx = x + e(t, 1.6, 2) * (1 - e(t, 2.4, 3)) * 4, sy = 112 + bob, hy = 150 + bob;
    ["fl", "bl"].forEach((id, i) => {
      const p = (d / 64 + i * 0.5) % 1, off = p < 0.5 ? 16 - p * 64 : (p - 0.5) * 64 - 16;
      const lift = p < 0.5 ? 0 : Math.sin((p - 0.5) * 2 * Math.PI) * 9;
      set(id, "d", limb(x, hy, x + mix(i ? -6 : 7, off, walk), 191 - lift * walk, 22, -1));
    });
    set("torso", "d", `M${x} ${hy - 4}L${sx} ${sy + 5}`);
    const sw = Math.sin((d / 32) * Math.PI) * 16 * walk, r = e(t, 1.55, 2.1), pull = e(t, 2.4, 3.1);
    const hx = mix(mix(sx - sw, 201, r), sx + 19, pull), h = mix(mix(sy + 44, 100, r), 136, pull) - Math.sin(r * Math.PI) * 8;
    set("fa", "d", limb(sx, sy + 3, hx, h, 23, 1));
    set("ba", "d", limb(sx, sy + 3, mix(sx + sw, sx + 14, pull), mix(sy + 44, 142, pull), 23, 1));
    set("book", "transform", `translate(${t > 2.4 ? hx + 5 : 206} ${t > 2.4 ? h + 8 : 108}) rotate(${-14 * pull})`);
    set("head", "transform", `translate(${sx + 1} ${sy - 23}) rotate(${-14 * e(t, 1.45, 1.9) * (1 - e(t, 2.5, 3)) + 14 * e(t, 2.9, 3.4)})`);
  };
  let frame = 0, start = 0;
  const step = (now: number) => { start = start || now; const t = ((now - start) / 1000) * 1.5; draw(t); if (t < 3.5) frame = requestAnimationFrame(step); };
  draw(0);
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/** Full-area transition for the Library tab. The parent needs position: relative and a min-height. */
export default function LibraryTransition({ onDone }: { onDone: () => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), 2600);
    const stop = ref.current ? playBoy(ref.current) : undefined;
    return () => {
      window.clearTimeout(timer);
      stop?.();
    };
  }, []);

  return (
    <div onClick={() => done.current()} style={{ position: "absolute", inset: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center", background: "#FFF7F0", cursor: "pointer" }}>
      <svg ref={ref} aria-hidden="true" style={{ width: "min(440px, 92%)" }} />
    </div>
  );
}
