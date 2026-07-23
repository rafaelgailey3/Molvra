"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CATEGORY_TITLES,
  componentsInCategory,
  type ComponentCategory,
} from "@/data/materials";
import { useExperienceStore } from "@/store/experienceStore";

/**
 * "Inside Molvra" — the material explorer drawer. Lists every component
 * by category; selecting one focuses the camera, isolates the mesh and
 * shows the technical description. Fully keyboard accessible.
 */

const CATEGORY_ORDER: ComponentCategory[] = [
  "fit",
  "comfort",
  "performance",
  "traction",
];

export default function MaterialExplorer() {
  const open = useExperienceStore((s) => s.explorerOpen);
  const setOpen = useExperienceStore((s) => s.setExplorerOpen);
  const selectedId = useExperienceStore((s) => s.selectedId);
  const select = useExperienceStore((s) => s.select);
  const resetView = useExperienceStore((s) => s.resetView);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", duration: 0.35, ease: "easeOut" }}
          className="explorer"
          role="dialog"
          aria-modal="false"
          aria-label="Inside Molvra — material explorer"
          ref={panelRef}
          tabIndex={-1}
        >
          <div className="explorer-head">
            <div>
              <p className="stage-kicker">Material explorer</p>
              <h2 className="explorer-title">Inside Molvra</h2>
            </div>
            <button
              type="button"
              className="tool-button"
              aria-label="Close material explorer"
              onClick={() => {
                setOpen(false);
                resetView();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="explorer-body">
            {CATEGORY_ORDER.map((cat) => (
              <section key={cat} aria-labelledby={`explorer-${cat}`}>
                <h3 id={`explorer-${cat}`} className="explorer-cat">
                  {CATEGORY_TITLES[cat]}
                </h3>
                <ul className="explorer-list">
                  {componentsInCategory(cat).map((comp) => {
                    const active = selectedId === comp.id;
                    const expanded = expandedId === comp.id;
                    return (
                      <li key={comp.id}>
                        <button
                          type="button"
                          className="explorer-item"
                          data-active={active}
                          aria-expanded={expanded}
                          onClick={() => {
                            const next = active ? null : comp.id;
                            select(next);
                            setExpandedId(next);
                          }}
                        >
                          <span
                            className="molvra-label-dot"
                            data-moldable={comp.moldable}
                            aria-hidden="true"
                          />
                          <span className="explorer-item-title">
                            {comp.title}
                          </span>
                          {comp.moldable ? (
                            <span className="explorer-badge">Moldable</span>
                          ) : null}
                        </button>
                        {expanded ? (
                          <div className="explorer-detail">
                            <p>{comp.shortDescription}</p>
                            <p className="explorer-detail-tech">
                              {comp.technicalDescription}
                            </p>
                            <dl className="info-panel-meta">
                              <div>
                                <dt>Material</dt>
                                <dd>{comp.material}</dd>
                              </div>
                              <div>
                                <dt>Location</dt>
                                <dd>{comp.location}</dd>
                              </div>
                            </dl>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
