"use client";

import {
  CATEGORY_TITLES,
  componentsInCategory,
  type ComponentCategory,
} from "@/data/materials";
import { MARK_MAIN_PATH, MARK_SWOOSH_PATH } from "@/lib/brand";
import MolvraLogo from "./MolvraLogo";

/**
 * Full non-WebGL experience: a static illustration of the cleat in the
 * reference colorway plus the complete material system as ordinary,
 * fully accessible page sections. Nothing educational is lost — only the
 * real-time 3D rendering.
 */

const CATEGORY_ORDER: ComponentCategory[] = [
  "fit",
  "comfort",
  "performance",
  "traction",
];

function CleatIllustration() {
  return (
    <svg
      viewBox="0 0 640 300"
      className="mx-auto w-full max-w-3xl"
      role="img"
      aria-label="Side view of the MOLVRA cleat: a low-profile black boot with a white heel structure, white soleplate, conical studs and the white MOLVRA mark on the side."
    >
      {/* Soleplate + studs (white) */}
      <path
        d="M60 218 C 120 208, 300 208, 420 212 C 500 215, 560 218, 588 224 L 588 236 C 500 244, 140 244, 60 238 Z"
        fill="#EFEDE6"
      />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 92 + i * 56;
        return (
          <path key={i} d={`M${x} 240 l6 22 l10 0 l6 -22 Z`} fill="#EFEDE6" />
        );
      })}
      {/* Black upper */}
      <path
        d="M78 216 C 84 170, 96 128, 128 108 C 150 95, 176 92, 200 100 C 228 82, 268 72, 306 84 C 360 100, 430 150, 500 178 C 540 194, 570 204, 586 220 C 480 226, 160 226, 78 216 Z"
        fill="#0C0C0D"
      />
      {/* Knit collar */}
      <path
        d="M118 112 C 140 96, 170 90, 198 100 L 190 122 C 168 112, 144 116, 128 128 Z"
        fill="#111112"
      />
      {/* White heel counter */}
      <path
        d="M78 216 C 82 180, 90 148, 106 128 C 118 140, 124 166, 126 190 L 130 218 C 112 218, 92 217, 78 216 Z"
        fill="#EFEDE6"
      />
      {/* Laces */}
      <g stroke="#161617" strokeWidth="7" strokeLinecap="round">
        <path d="M212 108 L 262 122" />
        <path d="M226 100 L 276 116" />
        <path d="M242 94 L 292 110" />
      </g>
      {/* MOLVRA mark on the lateral wall */}
      <g transform="translate(300 130) scale(0.28)">
        <path d={MARK_MAIN_PATH} fill="#F2F1EC" />
        <path d={MARK_SWOOSH_PATH} fill="#F2F1EC" />
      </g>
      {/* Fit-zone hint inside the heel */}
      <path
        d="M96 200 C 98 178, 104 158, 112 146"
        fill="none"
        stroke="#5D7F4C"
        strokeWidth="3"
        strokeDasharray="4 6"
      />
    </svg>
  );
}

export default function StaticFallback() {
  return (
    <div className="static-fallback bg-nearblack text-ivory">
      <header className="site-header">
        <span className="text-ivory">
          <MolvraLogo className="text-sm" />
        </span>
      </header>

      <section className="px-6 pb-16 pt-28 text-center">
        <p className="stage-kicker mx-auto w-fit">Molvra</p>
        <h2 className="hero-tagline mt-4">Made to fit your game</h2>
        <p className="mx-auto mt-4 max-w-md text-silver">
          A performance cleat shaped around the athlete. Your browser cannot
          show the interactive 3D model, so the complete material system is
          presented here as text.
        </p>
        <div className="mt-10">
          <CleatIllustration />
        </div>
      </section>

      <section
        className="mx-auto max-w-4xl px-6 pb-24"
        aria-label="Material system"
      >
        {CATEGORY_ORDER.map((cat) => (
          <section key={cat} aria-labelledby={`fb-${cat}`} className="mt-12">
            <h3 id={`fb-${cat}`} className="explorer-cat">
              {CATEGORY_TITLES[cat]}
            </h3>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {componentsInCategory(cat).map((comp) => (
                <li key={comp.id} className="value-card">
                  <h4 className="flex items-center gap-2 font-display text-sm text-ivory">
                    <span
                      className="molvra-label-dot"
                      data-moldable={comp.moldable}
                      aria-hidden="true"
                    />
                    {comp.title}
                  </h4>
                  <p className="mt-2 text-sm text-silver">
                    {comp.shortDescription}
                  </p>
                  <p className="mt-2 text-xs text-silver/70">
                    {comp.technicalDescription}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </div>
  );
}
