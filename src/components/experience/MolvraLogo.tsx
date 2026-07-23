import {
  MARK_MAIN_PATH,
  MARK_SWOOSH_PATH,
  MARK_VIEWBOX,
} from "@/lib/brand";

/**
 * The MOLVRA mark + wordmark, inline so it inherits currentColor.
 * Geometry comes from /src/lib/brand.ts — the single source of truth
 * shared with the 3D decals and the public /brand SVG files.
 */
export default function MolvraLogo({
  className,
  withWordmark = true,
}: {
  className?: string;
  withWordmark?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <svg
        viewBox={MARK_VIEWBOX}
        className="h-[1.35em] w-auto"
        role="img"
        aria-label="MOLVRA"
      >
        <path d={MARK_MAIN_PATH} fill="currentColor" />
        <path d={MARK_SWOOSH_PATH} fill="currentColor" />
      </svg>
      {withWordmark ? (
        <span className="font-display text-[0.82em] uppercase tracking-[0.34em]">
          Molvra
        </span>
      ) : null}
    </span>
  );
}
