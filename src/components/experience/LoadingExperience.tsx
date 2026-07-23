"use client";

import { useEffect, useRef, useState } from "react";
import { useExperienceStore } from "@/store/experienceStore";
import MolvraLogo from "./MolvraLogo";

/**
 * Premium loading state: black field, wordmark, a thin progress line, a
 * rotating wireframe outline of the cleat and staged status text. The
 * progress is choreographed to a minimum runtime so the reveal never
 * flashes, and completes as soon as the first frame has rendered.
 */

const MESSAGES = [
  "Loading structure",
  "Preparing materials",
  "Calibrating fit system",
  "Ready",
];

export default function LoadingExperience() {
  const loaded = useExperienceStore((s) => s.loaded);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const [progress, setProgress] = useState(0);
  const [gone, setGone] = useState(false);
  const start = useRef<number | null>(null);

  useEffect(() => {
    // Wall-clock driven (not rAF) so the loader completes even in
    // throttled or background tabs.
    const minDuration = reducedMotion ? 400 : 1700;
    if (start.current === null) start.current = Date.now();
    const id = window.setInterval(() => {
      const elapsed = Date.now() - (start.current ?? Date.now());
      const timed = Math.min(1, elapsed / minDuration);
      // Hold at 92% until the first frame has actually rendered
      const cap = loaded ? 1 : 0.92;
      setProgress((p) => Math.max(p, Math.min(timed, cap)));
      if (timed >= 1 && loaded) {
        window.clearInterval(id);
        window.setTimeout(() => setGone(true), 450);
      }
    }, 90);
    return () => window.clearInterval(id);
  }, [loaded, reducedMotion]);

  if (gone) return null;

  const msg =
    MESSAGES[
      Math.min(MESSAGES.length - 1, Math.floor(progress * MESSAGES.length))
    ];

  return (
    <div
      className="loader"
      data-done={progress >= 1}
      role="status"
      aria-label={`Loading the Molvra experience: ${msg}`}
    >
      <MolvraLogo className="text-ivory text-lg" />
      <svg
        viewBox="0 0 320 140"
        className="loader-wire"
        aria-hidden="true"
      >
        <g
          fill="none"
          stroke="#A7A7A7"
          strokeWidth="1"
          opacity="0.55"
        >
          {/* Wireframe side profile of the cleat */}
          <path
            className="loader-wire-path"
            d="M18 106 C 30 96, 40 78, 44 62 C 47 50, 56 40, 70 38 C 92 35, 118 44, 150 56 C 190 71, 236 82, 272 88 C 288 91, 300 96, 302 104 L 302 108 C 260 112, 80 112, 22 110 Z"
          />
          <path
            className="loader-wire-path"
            d="M44 64 C 60 74, 96 86, 132 92 M70 40 C 84 52, 110 66, 148 76"
          />
          <path
            className="loader-wire-path"
            d="M40 112 l0 8 M84 113 l0 8 M136 113 l0 8 M196 113 l0 8 M252 113 l0 8"
          />
          <circle className="loader-wire-path" cx="212" cy="80" r="7" />
        </g>
      </svg>
      <div className="loader-track" aria-hidden="true">
        <div
          className="loader-bar"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
      <div className="loader-meta" aria-hidden="true">
        <span>{msg}</span>
        <span>{Math.round(progress * 100)}%</span>
      </div>
    </div>
  );
}
