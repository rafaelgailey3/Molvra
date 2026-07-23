/**
 * MOLVRA brand constants — single source of truth for the mark geometry.
 *
 * The original vector file of the MOLVRA logo was not available in this
 * repository, so the mark is a careful reconstruction of the supplied
 * reference imagery (see /docs/ASSET_GAP_REPORT.md). When the official
 * .svg/.ai file arrives, update these two paths and the files in
 * /public/brand — every other usage (header, loader, 3D decals, static
 * fallback) derives from here.
 *
 * Path space: 400 × 200, mark occupies x 20–392, y 17–182.
 */

export const MARK_VIEWBOX = "0 0 400 200";

/** Main form: small left peak, V notch, tall summit, long right tail. */
export const MARK_MAIN_PATH =
  "M22,178 C 42,140 64,106 88,80 L 104,96 C 100,106 102,116 110,126 " +
  "C 132,84 160,50 196,33 C 232,17 268,27 296,53 C 322,77 350,97 380,107 " +
  "L 380,113 C 344,117 310,105 280,81 C 254,60 226,53 200,63 " +
  "C 170,75 144,106 128,148 L 102,126 L 64,174 Z";

/** Echoing lower swoosh. */
export const MARK_SWOOSH_PATH =
  "M172,100 C 212,134 256,152 298,148 C 322,145 344,134 360,118 " +
  "L 364,124 C 352,148 322,166 286,170 C 240,175 196,152 166,114 " +
  "C 162,108 164,102 172,100 Z";

export const TAGLINE = "Made to fit your game";

export const BRAND_COLORS = {
  nearblack: "#050505",
  ivory: "#F7F7F4",
  moss: "#39592D",
  mossSoft: "#5D7F4C",
  silver: "#A7A7A7",
} as const;
