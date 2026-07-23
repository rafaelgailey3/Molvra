"use client";

import { useEffect, useMemo, useRef } from "react";
import { LEXICON_WORDS } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";

/**
 * The football-lexicon background: oversized vocabulary at very low
 * opacity with slow scroll parallax, layered behind the 3D model, plus
 * faint pitch geometry — penalty-box fragments, a center-circle arc,
 * tactical paths and boot-pressure contour lines. Deliberately restrained.
 */

type WordSpec = {
  word: string;
  top: number;
  left: number;
  depth: number;
  size: number;
  outline: boolean;
};

function buildWordField(): WordSpec[] {
  // Deterministic layout — no hydration mismatch, some words bleed
  // outside the viewport on purpose.
  return LEXICON_WORDS.map((word, i) => {
    const phase = (i * 137.5) % 100;
    return {
      word,
      top: (i / LEXICON_WORDS.length) * 340 + ((i * 53) % 18),
      left: i % 2 === 0 ? -6 + (phase % 30) : 40 + (phase % 55),
      depth: 0.25 + ((i * 29) % 60) / 100,
      size: 9 + ((i * 41) % 9),
      outline: i % 3 === 0,
    };
  });
}

export default function LexiconBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const words = useMemo(buildWordField, []);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    return useExperienceStore.subscribe((s) => {
      rootRef.current?.style.setProperty("--sp", String(s.storyProgress));
    });
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="lexicon" aria-hidden="true">
      {/* Pitch geometry */}
      <svg className="lexicon-pitch" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#F7F7F4" strokeWidth="1">
          {/* Penalty-box fragment */}
          <path d="M-40 620 H 280 V 430 H 90" opacity="0.05" />
          <path d="M40 560 H 200 V 480" opacity="0.04" />
          {/* Center-circle arc */}
          <circle cx="1180" cy="180" r="210" opacity="0.05" />
          <circle cx="1180" cy="180" r="6" opacity="0.06" />
          {/* Tactical movement paths */}
          <path
            d="M140 720 C 320 640, 380 520, 560 500 S 880 560, 1040 430"
            strokeDasharray="3 10"
            opacity="0.07"
          />
          <path
            d="M980 760 C 900 660, 940 580, 1100 540"
            strokeDasharray="3 10"
            opacity="0.05"
          />
          {/* Boot-pressure contour lines */}
          <g opacity="0.05" transform="translate(950 640)">
            <ellipse cx="0" cy="0" rx="90" ry="40" />
            <ellipse cx="4" cy="2" rx="64" ry="27" />
            <ellipse cx="8" cy="4" rx="40" ry="16" />
            <ellipse cx="10" cy="5" rx="18" ry="7" />
          </g>
          {/* Coordinate marks */}
          <g opacity="0.07" stroke="#A7A7A7">
            <path d="M320 240 h14 M327 233 v14" />
            <path d="M780 660 h14 M787 653 v14" />
            <path d="M540 120 h14 M547 113 v14" />
          </g>
        </g>
      </svg>

      {words.map((w) => (
        <span
          key={w.word}
          className="lexicon-word"
          data-outline={w.outline}
          style={{
            top: `${w.top}vh`,
            left: `${w.left}vw`,
            fontSize: `${w.size}vw`,
            transform: `translate3d(0, calc(var(--sp, 0) * ${-w.depth * 220}px), 0)`,
          }}
        >
          {w.word}
        </span>
      ))}
    </div>
  );
}
