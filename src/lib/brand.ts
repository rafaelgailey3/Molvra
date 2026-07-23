/**
 * MOLVRA brand constants — single source of truth for the mark geometry.
 *
 * Traced from the official MOLVRA logo reference supplied by the founder
 * (white lambda mark with doubled swept wings over the MOLVRA wordmark).
 * Every usage — header, loader, favicon, 3D decals, static fallback and
 * the files in /public/brand — derives from these two paths.
 *
 * Path space: 460 × 360; the mark itself occupies x 62–400, y 44–256.
 * MARK_VIEWBOX crops tightly around the mark with a little padding.
 */

export const MARK_VIEWBOX = "54 36 354 228";

/** Lambda: thin left leg rising to a sharp apex, wide wing sweeping
 *  down-right to a needle tip. */
export const MARK_MAIN_PATH =
  "M176,44 C 250,72 328,130 400,198 C 316,162 240,116 186,102 " +
  "C 152,154 112,208 78,252 L 62,256 C 102,190 142,110 176,44 Z";

/** Lower wing: shorter parallel echo nested in the notch beneath. */
export const MARK_SWOOSH_PATH =
  "M198,128 C 252,148 300,184 346,222 C 288,202 238,172 190,158 Z";

export const TAGLINE = "Made to fit your game";

export const BRAND_COLORS = {
  nearblack: "#050505",
  ivory: "#F7F7F4",
  moss: "#39592D",
  mossSoft: "#5D7F4C",
  silver: "#A7A7A7",
} as const;
