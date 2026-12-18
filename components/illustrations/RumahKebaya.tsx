import { HOUSE_BY_ID } from "@/lib/house-data";
import { Canvas, makeInk, type IllustrationProps } from "./shared";

/** Rumah Kebaya (Betawi): atap pelana dengan tepi berlipat dan teras di depan. */
export default function RumahKebaya({ variant = "full", className, title }: IllustrationProps) {
  const p = HOUSE_BY_ID.jakarta.palette;
  const { sil, c } = makeInk(variant);
  const folds = Array.from({ length: 9 }, (_, i) => `${26 + i * 18.5},${i % 2 === 0 ? 92 : 102}`).join(" ");
  return (
    <Canvas palette={p} variant={variant} className={className} title={title}>
      <rect x="22" y="130" width="156" height="12" rx="4" fill={c(p.base)} />
      <rect x="44" y="86" width="112" height="44" fill={c(p.wall)} />
      {!sil && (
        <>
          <path d="M88 130 V110 a12 12 0 0 1 24 0 V130 Z" fill={p.accent} />
          <rect x="54" y="98" width="22" height="18" rx="3" fill={p.accent} />
          <rect x="124" y="98" width="22" height="18" rx="3" fill={p.accent} />
          <path d="M65 98 V116 M54 107 H76 M135 98 V116 M124 107 H146" stroke={p.wall} strokeWidth="2" />
        </>
      )}
      <rect x="40" y="118" width="120" height="3" rx="1.5" fill={c(p.roofDark)} />
      {[46, 58, 70, 82, 112, 124, 136, 148].map((x) => (
        <rect key={x} x={x} y="121" width="3" height="9" fill={c(p.roofDark)} />
      ))}
      <polygon points="24,92 100,44 176,92" fill={c(p.roof)} />
      <polygon points={`${folds} 174,92 26,92`} fill={c(p.roofDark)} />
      {!sil && (
        <path d="M100 44 V90 M62 68 L48 92 M138 68 L152 92" stroke={p.roofDark} strokeOpacity="0.4" strokeWidth="2" />
      )}
      <rect x="95" y="36" width="10" height="10" rx="3" fill={c(p.roofDark)} />
    </Canvas>
  );
}
