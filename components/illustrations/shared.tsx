import type { ReactNode } from "react";
import type { HousePalette } from "@/lib/house-data";

export type IllustrationVariant = "full" | "silhouette";

export interface IllustrationProps {
  variant?: IllustrationVariant;
  className?: string;
  /** Bila diisi, SVG diberi label aksesibel; bila tidak, dianggap dekoratif. */
  title?: string;
}

/** Warna siluet lembut (satu warna untuk seluruh bentuk). */
export const SILHOUETTE_FILL = "#D7CFBE";

export function makeInk(variant: IllustrationVariant) {
  const sil = variant === "silhouette";
  return { sil, c: (color: string) => (sil ? SILHOUETTE_FILL : color) };
}

interface CanvasProps extends IllustrationProps {
  palette: HousePalette;
  children: ReactNode;
}

/** Kanvas 200x160 dengan langit dan tanah lembut. */
export function Canvas({ palette, variant = "full", className, title, children }: CanvasProps) {
  const sil = variant === "silhouette";
  return (
    <svg
      viewBox="0 0 200 160"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {!sil && <ellipse cx="100" cy="84" rx="94" ry="70" fill={palette.sky} />}
      <ellipse cx="100" cy="146" rx="88" ry="9" fill={sil ? "#E8E2D4" : palette.base} />
      {children}
    </svg>
  );
}
