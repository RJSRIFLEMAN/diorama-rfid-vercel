import { HOUSE_BY_ID } from "@/lib/house-data";
import { Canvas, makeInk, type IllustrationProps } from "./shared";

/** Rumah Adat Bali: beberapa bangunan dalam satu halaman, dengan gerbang candi bentar. */
export default function RumahBali({ variant = "full", className, title }: IllustrationProps) {
  const p = HOUSE_BY_ID.bali.palette;
  const { sil, c } = makeInk(variant);
  return (
    <Canvas palette={p} variant={variant} className={className} title={title}>
      <rect x="18" y="100" width="46" height="30" fill={c(p.wall)} />
      <polygon points="8,102 41,76 74,102" fill={c(p.roof)} />
      <polygon points="23,84 41,62 59,84" fill={c(p.roofDark)} />
      {!sil && <rect x="35" y="110" width="12" height="20" rx="2" fill={p.accent} />}
      <rect x="140" y="100" width="46" height="30" fill={c(p.wall)} />
      <polygon points="130,102 163,78 196,102" fill={c(p.roof)} />
      <polygon points="143,86 163,64 183,86" fill={c(p.roofDark)} />
      <polygon points="153,70 163,48 173,70" fill={c(p.roof)} />
      {!sil && <rect x="157" y="110" width="12" height="20" rx="2" fill={p.accent} />}
      <rect x="6" y="118" width="188" height="24" fill={c(p.wall)} />
      <rect x="6" y="114" width="188" height="6" rx="2" fill={c(p.base)} />
      {!sil &&
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <path key={i} d={`M${14 + i * 20} 122 V140`} stroke={p.base} strokeWidth="2" />
        ))}
      {!sil && <rect x="94" y="104" width="12" height="38" fill={p.accent} />}
      <polygon
        points="94,142 94,78 88,78 88,86 82,86 82,94 76,94 76,102 70,102 70,142"
        fill={c(p.roofDark)}
      />
      <polygon
        points="106,142 106,78 112,78 112,86 118,86 118,94 124,94 124,102 130,102 130,142"
        fill={c(p.roofDark)}
      />
    </Canvas>
  );
}
