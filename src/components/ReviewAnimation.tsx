const css = `
.ra-arm{animation:ra-tap .22s ease-in-out infinite alternate}
@keyframes ra-tap{to{transform:translateY(3px)}}
.ra-head{transform-origin:201px 185px;animation:ra-nod 1.75s ease-in-out infinite}
@keyframes ra-nod{50%{transform:rotate(6deg) translateY(2px)}}
.ra-body{animation:ra-breathe 1.75s ease-in-out infinite}
@keyframes ra-breathe{50%{transform:translateY(-3px)}}
.ra-eye{transform-box:fill-box;transform-origin:center;animation:ra-blink 3.5s infinite}
@keyframes ra-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.ra-ln{transform-box:fill-box;transform-origin:left;animation:ra-type 3.5s cubic-bezier(.4,0,.2,1) infinite backwards}
@keyframes ra-type{0%{transform:scaleX(0)}35%,90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.ra-star{animation:ra-lit 3.5s ease-in-out infinite backwards}
@keyframes ra-lit{0%{opacity:.2}14%,48%{opacity:1}66%,100%{opacity:.2}}
@media (prefers-reduced-motion:reduce){.ra *{animation:none!important}}
`;

const star = "M0-13L4-4H13L6 2L9 12L0 6L-9 12L-6 2L-13-4H-4Z";

export default function ReviewAnimation() {
  return (
    <svg viewBox="80 40 540 340" role="img" aria-label="A student writing a review" className="ra w-full max-w-sm">
      <style>{css}</style>
      <rect x="110" y="190" width="30" height="150" rx="8" fill="#fdba74" />
      <path className="ra-body" d="M140 320Q135 205 200 190Q262 200 262 320Z" fill="#ea580c" />
      <g className="ra-head">
      <rect x="188" y="168" width="26" height="30" fill="#d99a6c" />
      <circle cx="202" cy="142" r="40" fill="#e8ad7f" />
      <path d="M161 146Q154 94 205 96Q250 98 242 132Q212 134 192 116Q182 140 161 146Z" fill="#1c1917" />
      <circle className="ra-eye" cx="218" cy="142" r="4" fill="#1c1917" />
      <path d="M212 162Q222 169 232 161" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M330 304H430L455 222H360Z" fill="#44403c" />
      <circle cx="394" cy="262" r="9" fill="#f97316" />
      <rect x="282" y="300" width="150" height="10" rx="4" fill="#78716c" />
      <path className="ra-arm" d="M185 232Q200 305 302 290" fill="none" stroke="#f97316" strokeWidth="26" strokeLinecap="round" />
      <circle className="ra-arm" cx="312" cy="290" r="12" fill="#e8ad7f" />
      <rect x="80" y="310" width="520" height="14" rx="4" fill="#c2410c" />
      <path d="M120 324V370M560 324V370" stroke="#9a3412" strokeWidth="12" />
      <path d="M360 60H590Q604 60 604 74V180Q604 194 590 194H410L370 218L384 194H360Q346 194 346 180V74Q346 60 360 60Z" fill="#fff7ed" stroke="#fdba74" strokeWidth="2" />
      {[200, 180, 130].map((w, i) => (
        <rect key={w} className="ra-ln" x="372" y={84 + i * 22} width={w} height="10" rx="5" fill="#a8a29e" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${386 + i * 34} 166)`}>
          <path className="ra-star" d={star} fill="#f97316" style={{ animationDelay: `${1.2 + i * 0.12}s` }} />
        </g>
      ))}
    </svg>
  );
}
