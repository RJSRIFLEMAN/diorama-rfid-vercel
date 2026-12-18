import { HOUSE_BY_ID } from "@/lib/house-data";
import { Canvas, makeInk, type IllustrationProps } from "./shared";

/** Honai (Papua): rumah bulat berdinding kayu dengan atap kubah dari jerami. */
export default function Honai({ variant = "full", className, title }: IllustrationProps) {
  const p = HOUSE_BY_ID.papua.palette;
  const { sil, c } = makeInk(variant);
  return (
    <Canvas palette={p} variant={variant} className={className} title={title}>
      <rect x="12" y="126" width="38" height="4" rx="2" fill={c(p.accent)} />
      <rect x="150" y="126" width="38" height="4" rx="2" fill={c(p.accent)} />
      {[16, 28, 40, 156, 168, 180].map((x) => (
        <rect key={x} x={x} y="118" width="4" height="20" rx="2" fill={c(p.accent)} />
      ))}
      <path d="M58 96 H142 V132 Q100 144 58 132 Z" fill={c(p.wall)} />
      {!sil &&
        [70, 82, 94, 106, 118, 130].map((x) => (
          <path key={x} d={`M${x} 98 V137`} stroke={p.roofDark} strokeOpacity="0.3" strokeWidth="2" />
        ))}
      <path d="M91 139 V118 a9 9 0 0 1 18 0 V139 Z" fill={c(p.roofDark)} />
      <ellipse cx="100" cy="98" rx="60" ry="9" fill={c(p.roofDark)} />
      <path d="M46 98 C46 56 72 36 100 34 C128 36 154 56 154 98 Z" fill={c(p.roof)} />
      {!sil &&
        [-36, -18, 0, 18, 36].map((dx) => (
          <path
            key={dx}
            d={`M${100 + dx * 0.2} 38 Q${100 + dx * 0.9} 60 ${100 + dx * 1.35} 97`}
            fill="none"
            stroke={p.roofDark}
            strokeOpacity="0.5"
            strokeWidth="2"
          />
        ))}
      <ellipse cx="100" cy="33" rx="5" ry="4" fill={c(p.roofDark)} />
    </Canvas>
  );
}
