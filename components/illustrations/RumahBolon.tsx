import { HOUSE_BY_ID } from "@/lib/house-data";
import { Canvas, makeInk, type IllustrationProps } from "./shared";

/** Rumah Bolon (Batak): rumah panggung, dinding miring, atap besar melengkung seperti pelana. */
export default function RumahBolon({ variant = "full", className, title }: IllustrationProps) {
  const p = HOUSE_BY_ID.batak.palette;
  const { sil, c } = makeInk(variant);
  return (
    <Canvas palette={p} variant={variant} className={className} title={title}>
      {[46, 64, 82, 112, 130, 148].map((x) => (
        <rect key={x} x={x} y="104" width="6" height="34" rx="2" fill={c(p.roofDark)} />
      ))}
      <rect x="38" y="98" width="124" height="8" rx="2" fill={c(p.roofDark)} />
      <polygon points="52,98 148,98 156,66 44,66" fill={c(p.wall)} />
      {!sil && (
        <>
          <rect x="92" y="76" width="16" height="22" rx="2" fill={p.accent} />
          <path
            d="M50 88 l7 -6 7 6 7 -6 7 6 M114 88 l7 -6 7 6 7 -6 7 6"
            fill="none"
            stroke={p.accent}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </>
      )}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="88" y={108 + i * 7} width="24" height="4" rx="1.5" fill={c(p.base)} />
      ))}
      <path d="M34 68 L166 68 L198 28 Q100 58 2 28 Z" fill={c(p.roof)} />
      <path d="M34 68 L166 68 L170 61 L30 61 Z" fill={c(p.roofDark)} />
      <polygon points="2,28 12,12 24,32" fill={c(p.roof)} />
      <polygon points="198,28 188,12 176,32" fill={c(p.roof)} />
      {!sil && (
        <path
          d="M40 62 Q44 48 28 36 M160 62 Q156 48 172 36 M100 66 V50"
          fill="none"
          stroke={p.roofDark}
          strokeOpacity="0.5"
          strokeWidth="2"
        />
      )}
    </Canvas>
  );
}
