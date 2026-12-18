import { HOUSE_BY_ID } from "@/lib/house-data";
import { Canvas, makeInk, type IllustrationProps } from "./shared";

/** Rumoh Aceh: rumah panggung dengan banyak tiang kayu dan atap pelana yang curam. */
export default function RumohAceh({ variant = "full", className, title }: IllustrationProps) {
  const p = HOUSE_BY_ID.aceh.palette;
  const { sil, c } = makeInk(variant);
  return (
    <Canvas palette={p} variant={variant} className={className} title={title}>
      {[38, 58, 78, 98, 118, 138, 158].map((x) => (
        <rect key={x} x={x} y="98" width="6" height="40" rx="2" fill={c(p.roofDark)} />
      ))}
      {[38, 58, 78, 98, 118, 138, 158].map((x) => (
        <ellipse key={`b${x}`} cx={x + 3} cy="139" rx="7" ry="3" fill={c(p.base)} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={10 + i * 7} y={132 - i * 10} width="14" height="4" rx="1.5" fill={c(p.base)} />
      ))}
      <rect x="30" y="90" width="140" height="9" rx="2" fill={c(p.roofDark)} />
      <rect x="40" y="62" width="120" height="28" fill={c(p.wall)} />
      {!sil && (
        <>
          {[54, 93, 132].map((x) => (
            <rect key={x} x={x} y="68" width="14" height="14" rx="2" fill={p.accent} />
          ))}
          <path
            d="M40 88 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5 l6 -5 6 5"
            fill="none"
            stroke={p.accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </>
      )}
      <polygon points="22,66 100,12 178,66" fill={c(p.roof)} />
      <polygon points="22,62 178,62 178,68 22,68" fill={c(p.roofDark)} />
      <polygon points="54,62 100,28 146,62" fill={c(p.wall)} />
      {!sil && (
        <>
          <polygon points="76,60 100,42 124,60" fill={p.accent} />
          <polygon points="90,58 100,50 110,58" fill={p.wall} />
        </>
      )}
      <polygon points="94,14 100,2 106,14" fill={c(p.roofDark)} />
      <polygon points="22,66 16,60 30,60" fill={c(p.roofDark)} />
      <polygon points="178,66 184,60 170,60" fill={c(p.roofDark)} />
    </Canvas>
  );
}
