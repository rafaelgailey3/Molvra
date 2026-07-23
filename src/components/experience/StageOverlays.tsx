"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getComponent, type MaterialComponent } from "@/data/materials";
import { SCROLL_STAGES } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";

/**
 * Stage narration: kicker, headline, copy, the per-stage mold tool and
 * the concept-visualization caption. Content re-renders only on stage
 * change; the fade envelope over scroll progress is applied imperatively
 * so scrolling never re-renders React.
 */

function StageTools({ stageId }: { stageId: string }) {
  const moldAmount = useExperienceStore((s) => s.moldAmount);
  const setMoldAmount = useExperienceStore((s) => s.setMoldAmount);

  if (stageId === "tech-mold") {
    return (
      <div className="stage-tool">
        <div className="stage-tool-labels">
          <span>Before</span>
          <span>After</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={moldAmount}
          onChange={(e) => setMoldAmount(Number(e.target.value))}
          aria-label="Heel molding: drag from before to after fitting"
          className="molvra-range"
        />
        <p className="stage-tool-hint">Drag to mold the fit zone</p>
      </div>
    );
  }
  return null;
}

/** Mobile bottom sheet: one active label at a time. */
function MobileLabelSheet({ stageIndex }: { stageIndex: number }) {
  const selectedId = useExperienceStore((s) => s.selectedId);
  const select = useExperienceStore((s) => s.select);
  const stage = SCROLL_STAGES[stageIndex];
  const comps = useMemo(
    () =>
      stage.labels
        .map((id) => getComponent(id))
        .filter((c): c is MaterialComponent => c !== undefined)
        .slice(0, 6),
    [stage],
  );
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => setActiveIdx(0), [stageIndex]);

  if (comps.length === 0) return null;
  const active =
    (selectedId ? getComponent(selectedId) : undefined) ??
    comps[Math.min(activeIdx, comps.length - 1)];

  return (
    <div
      className="label-sheet md:hidden"
      role="region"
      aria-label="Material details"
    >
      <div className="label-sheet-chips" role="tablist">
        {comps.map((c, i) => (
          <button
            key={c.id}
            role="tab"
            type="button"
            aria-selected={active.id === c.id}
            className="label-chip"
            data-active={active.id === c.id}
            onClick={() => {
              setActiveIdx(i);
              select(c.id);
            }}
          >
            <span
              className="molvra-label-dot"
              data-moldable={c.moldable}
              aria-hidden="true"
            />
            {c.categoryLabel}
          </button>
        ))}
      </div>
      <p className="label-sheet-title">{active.title}</p>
      <p className="label-sheet-copy">{active.shortDescription}</p>
    </div>
  );
}

export default function StageOverlays() {
  const stageIndex = useExperienceStore((s) => s.stageIndex);
  const loaded = useExperienceStore((s) => s.loaded);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stage = SCROLL_STAGES[stageIndex];

  /* Fade envelope over stage progress, applied without re-rendering */
  useEffect(() => {
    const unsub = useExperienceStore.subscribe((s) => {
      const el = wrapRef.current;
      if (!el) return;
      const p = s.stageProgress;
      // The hero is visible immediately; the last stage never fades out.
      const fadeIn = s.stageIndex === 0 ? 1 : Math.min(1, p / 0.12);
      const fadeOut =
        s.stageIndex === SCROLL_STAGES.length - 1
          ? 1
          : Math.min(1, (1 - p) / 0.18);
      const o = Math.min(fadeIn, fadeOut);
      el.style.opacity = String(Math.max(0, Math.min(1, o)));
    });
    return unsub;
  }, []);

  const isBrandStage = stage.id === "hero" || stage.id === "outro";
  const alignRight = stageIndex % 2 === 1;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div ref={wrapRef} className="h-full w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className={`stage-copy ${
              alignRight ? "stage-copy-right" : "stage-copy-left"
            } ${isBrandStage ? "stage-copy-center" : ""}`}
          >
            <p className="stage-kicker">{stage.kicker}</p>
            {isBrandStage ? (
              <h2 className="hero-tagline mt-3">{stage.headline}</h2>
            ) : (
              <h2 className="stage-headline">{stage.headline}</h2>
            )}
            {stage.copy ? <p className="stage-body">{stage.copy}</p> : null}
            {stage.conceptNote ? (
              <p className="stage-concept-note">{stage.conceptNote}</p>
            ) : null}
            <div className="pointer-events-auto">
              <StageTools stageId={stage.id} />
            </div>
            {stage.id === "outro" ? (
              <div className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-3">
                <a href="#technology" className="molvra-cta">
                  Explore the fit system
                </a>
                <a href="#story" className="molvra-cta-secondary">
                  Meet Molvra
                </a>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {stage.id === "hero" && loaded ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="hero-hints"
            aria-hidden="true"
          >
            <span className="hero-hint">
              <span className="hero-hint-line" />
              Scroll to explore
            </span>
            <span className="hero-hint">Drag to rotate</span>
          </motion.div>
        ) : null}
      </div>

      <div className="pointer-events-auto">
        <MobileLabelSheet stageIndex={stageIndex} />
      </div>
    </div>
  );
}
