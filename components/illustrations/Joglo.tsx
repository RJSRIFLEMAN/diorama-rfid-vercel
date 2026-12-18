import { HOUSE_BY_ID } from "@/lib/house-data";
import { Canvas, makeInk, type IllustrationProps } from "./shared";

/** Rumah Joglo: atap bertingkat yang tinggi dengan pendopo terbuka di tengah. */
export default function Joglo({ variant = "full", className, title }: IllustrationProps) {
  const p = HOUSE_BY_ID.jateng.palette;
  const { sil, c } = makeInk(variant);
  return (
    <Canvas palette={p} variant={variant} className={className} title={title}>
      <rect x="26" y="128" width="148" height="14" rx="4" fill={c(p.base)} />
      <rect x="60" y="86" width="80" height="44" fill={c(p.wall)} />
      {!sil && <rect x="89" y="100" width="22" height="30" rx="3" fill={p.accent} />}
      {[42, 68, 126, 152].map((x) => (
        <rect key={x} x={x} y="92" width="7" height="38" rx="2" fill={c(p.roofDark)} />
      ))}
      <polygon points="12,96 56,66 144,66 188,96" fill={c(p.roof)} />
      {!sil && <path d="M12 96 H188" stroke={p.roofDark} strokeWidth="5" strokeLinecap="round" />}
      {!sil &&
        [0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M${56 + i * 22} 66 L${12 + i * 44} 96`}
            stroke={p.roofDark}
            strokeOpacity="0.45"
            strokeWidth="2"
          />
        ))}
      <polygon points="60,68 82,40 118,40 140,68" fill={c(p.roofDark)} />
      <polygon points="84,42 100,18 116,42" fill={c(p.roof)} />
      <rect x="98" y="8" width="4" height="12" rx="2" fill={c(p.roofDark)} />
    </Canvas>
  );
}
