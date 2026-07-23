"use client";

import { useExperienceStore, type ViewMode } from "@/store/experienceStore";
import { getComponent } from "@/data/materials";
import { nudgeZoom } from "@/lib/three/cameraBus";

/**
 * Labeled view controls: EXTERIOR / X-RAY / EXPLODED mode switch plus
 * LABELS and RESET, with a small zoom rail. Every control is named —
 * no unexplained icon column.
 */

const MODES: Array<{ mode: ViewMode; label: string }> = [
  { mode: "exterior", label: "Exterior" },
  { mode: "xray", label: "X-Ray" },
  { mode: "exploded", label: "Exploded" },
];

export function InfoPanel() {
  const selectedId = useExperienceStore((s) => s.selectedId);
  const resetView = useExperienceStore((s) => s.resetView);
  const comp = selectedId ? getComponent(selectedId) : undefined;
  if (!comp) return null;

  return (
    <aside className="info-panel" aria-live="polite">
      <p className="stage-kicker flex items-center gap-2">
        <span
          className="molvra-label-dot"
          data-moldable={comp.moldable}
          aria-hidden="true"
        />
        {comp.categoryLabel}
        {comp.moldable ? " · heat-moldable" : " · fixed structure"}
      </p>
      <h3 className="info-panel-title">{comp.title}</h3>
      <p className="info-panel-copy">{comp.shortDescription}</p>
      <dl className="info-panel-meta">
        <div>
          <dt>Material</dt>
          <dd>{comp.material}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{comp.location}</dd>
        </div>
        <div>
          <dt>Purpose</dt>
          <dd>{comp.function}</dd>
        </div>
      </dl>
      <button type="button" className="molvra-button mt-4" onClick={resetView}>
        Reset view
      </button>
    </aside>
  );
}

export default function ExperienceControls() {
  const mode = useExperienceStore((s) => s.mode);
  const modeManual = useExperienceStore((s) => s.modeManual);
  const setMode = useExperienceStore((s) => s.setMode);
  const labelsOn = useExperienceStore((s) => s.labelsOn);
  const toggleLabels = useExperienceStore((s) => s.toggleLabels);
  const resetView = useExperienceStore((s) => s.resetView);

  return (
    <>
      <div className="mode-bar" role="toolbar" aria-label="View mode controls">
        {MODES.map((m) => (
          <button
            key={m.mode}
            type="button"
            className="mode-button"
            aria-pressed={mode === m.mode && (m.mode !== "exterior" || modeManual)}
            onClick={() => setMode(m.mode)}
          >
            {m.label}
          </button>
        ))}
        <span className="mode-sep" aria-hidden="true" />
        <button
          type="button"
          className="mode-button"
          aria-pressed={labelsOn}
          onClick={toggleLabels}
        >
          Labels
        </button>
        <button type="button" className="mode-button" onClick={resetView}>
          Reset
        </button>
      </div>

      <div className="toolbar" role="toolbar" aria-label="Zoom controls">
        <button
          type="button"
          className="tool-button"
          aria-label="Zoom in"
          onClick={() => nudgeZoom(0.85)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M16 16l4 4M11 8.5v5M8.5 11h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        <button
          type="button"
          className="tool-button"
          aria-label="Zoom out"
          onClick={() => nudgeZoom(1.18)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M16 16l4 4M8.5 11h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </>
  );
}
