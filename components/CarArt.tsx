import type { Body } from "@/lib/cars";

// Dibujo del auto hecho con SVG (no usa imágenes de internet)
export default function CarArt({ body, color }: { body: Body; color: string }) {
  const cabin =
    body === "sport"
      ? "M62 56 L88 33 L132 33 L156 56 Z"
      : body === "muscle"
        ? "M58 56 L76 35 L130 35 L152 56 Z"
        : "M56 56 L70 28 L126 28 L148 56 Z";

  return (
    <svg viewBox="0 0 200 100" className="car-art" role="img" aria-label="Auto de colección">
      <ellipse cx="100" cy="90" rx="82" ry="5" fill="rgba(0,0,0,0.35)" />
      <path d={cabin} fill={color} />
      <path d={cabin} fill="rgba(255,255,255,0.22)" transform="translate(0 0) scale(0.82) translate(22 11)" />
      <rect x="14" y="52" width="172" height="24" rx="9" fill={color} />
      <rect x="14" y="64" width="172" height="6" fill="rgba(0,0,0,0.18)" />
      {body === "sport" && <rect x="16" y="44" width="26" height="5" rx="2" fill="#111" />}
      <rect x="176" y="57" width="9" height="7" rx="2" fill="#fde047" />
      <rect x="15" y="57" width="8" height="7" rx="2" fill="#ef4444" />
      <g>
        <circle cx="52" cy="76" r="14" fill="#111" />
        <circle cx="52" cy="76" r="7" fill="#9ca3af" />
        <circle cx="150" cy="76" r="14" fill="#111" />
        <circle cx="150" cy="76" r="7" fill="#9ca3af" />
      </g>
    </svg>
  );
}
