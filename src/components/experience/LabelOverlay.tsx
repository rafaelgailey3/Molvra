"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getComponent, type MaterialComponent } from "@/data/materials";
import { SCROLL_STAGES } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";
import { cleatRuntime } from "@/lib/three/modelRegistry";
import { EXPLODE_LIFT, INSOLE_GROUP_BASE } from "./useCleatController";

/**
 * Angle-aware material labels, rendered as a DOM overlay outside the
 * canvas and projected from 3D anchors every animation frame.
 *
 * Behavior:
 * - labels whose anchor faces the camera fade in; hidden faces fade out
 * - at most MAX_VISIBLE labels at once, ranked by how directly they face
 *   the camera (hovered / selected components always win)
 * - vertical overlap is resolved per side by minimum spacing
 * - the one-sentence explanation reveals on hover/focus; clicking locks
 *   the label open and focuses the camera on the component
 */

const MAX_VISIBLE = 5;
const MIN_GAP = 84;
const CARD_W = 248;
const SHOE_CENTER = new THREE.Vector3(0.1, 0.3, 0);

const _anchor = new THREE.Vector3();
const _outward = new THREE.Vector3();
const _toCam = new THREE.Vector3();
const _proj = new THREE.Vector3();

const INSOLE_IDS = new Set(["footbed", "poron-pads"]);

type NodeRefs = {
  root: HTMLDivElement | null;
  line: SVGLineElement | null;
  card: HTMLButtonElement | null;
};

export default function LabelOverlay() {
  const stageIndex = useExperienceStore((s) => s.stageIndex);
  const selectedId = useExperienceStore((s) => s.selectedId);
  const labelsOn = useExperienceStore((s) => s.labelsOn);
  const loaded = useExperienceStore((s) => s.loaded);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<string, NodeRefs>());

  const comps = useMemo(() => {
    const stage = SCROLL_STAGES[stageIndex];
    const ids = new Set(stage.labels);
    if (selectedId) ids.add(selectedId);
    return [...ids]
      .map((id) => getComponent(id))
      .filter((c): c is MaterialComponent => c !== undefined);
  }, [stageIndex, selectedId]);

  useEffect(() => {
    if (!loaded || !labelsOn || comps.length === 0) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const camera = cleatRuntime.camera;
      const container = containerRef.current;
      if (!camera || !container) return;
      const { clientWidth: w, clientHeight: h } = container;
      if (w === 0 || h === 0) return;

      const s = useExperienceStore.getState();

      type Placed = {
        comp: MaterialComponent;
        refs: NodeRefs;
        x: number;
        y: number;
        score: number;
      };
      const placed: Placed[] = [];

      for (const comp of comps) {
        const refs = nodeRefs.current.get(comp.id);
        if (!refs?.root) continue;

        _anchor.set(...comp.labelAnchor);
        if (INSOLE_IDS.has(comp.id) && cleatRuntime.insoleOut > 0.01) {
          _anchor.sub(INSOLE_GROUP_BASE).applyMatrix4(cleatRuntime.insoleMatrix);
        }
        _anchor.x +=
          comp.explodeDirection[0] * comp.explodeDistance * cleatRuntime.explode;
        _anchor.y +=
          comp.explodeDirection[1] * comp.explodeDistance * cleatRuntime.explode;
        _anchor.z +=
          comp.explodeDirection[2] * comp.explodeDistance * cleatRuntime.explode;
        // match the controller's whole-assembly explode lift
        _anchor.y += EXPLODE_LIFT * cleatRuntime.explode;

        // Facing: does this anchor point toward the camera?
        _outward.subVectors(_anchor, SHOE_CENTER).normalize();
        _toCam.subVectors(camera.position, SHOE_CENTER).normalize();
        let score = _outward.dot(_toCam);
        // Interior components become "facing" in x-ray / exploded views
        if (comp.interiorLabel) score += cleatRuntime.xray * 0.7;
        if (comp.id === s.selectedId) score = 2;
        else if (comp.id === s.hoveredId) score = Math.max(score, 1.5);

        _proj.copy(_anchor).project(camera);
        const x = (_proj.x * 0.5 + 0.5) * w;
        const y = (-_proj.y * 0.5 + 0.5) * h;
        const onScreen =
          _proj.z < 1 && x > 8 && x < w - 8 && y > 60 && y < h - 60;

        placed.push({ comp, refs, x, y, score: onScreen ? score : -2 });
      }

      // Rank and pick the labels that face the camera most directly
      const ranked = [...placed].sort((a, b) => b.score - a.score);
      const visible = new Set(
        ranked
          .filter((p) => p.score > 0.02)
          .slice(0, MAX_VISIBLE)
          .map((p) => p.comp.id),
      );

      // Resolve vertical overlap per screen side
      for (const side of [0, 1]) {
        const column = ranked
          .filter(
            (p) =>
              visible.has(p.comp.id) && (side === 0 ? p.x < w / 2 : p.x >= w / 2),
          )
          .sort((a, b) => a.y - b.y);
        let lastY = -Infinity;
        for (const p of column) {
          let cy = p.y;
          if (cy - lastY < MIN_GAP) cy = lastY + MIN_GAP;
          lastY = cy;
          const sideSign = side === 0 ? -1 : 1;
          const cardX =
            sideSign === 1
              ? Math.min(p.x + 64, w - CARD_W - 12)
              : Math.max(p.x - 64 - CARD_W, 12);
          const cardY = Math.min(Math.max(cy - 24, 12), h - 120);

          if (p.refs.root) {
            p.refs.root.style.transform = `translate(${cardX}px, ${cardY}px)`;
            p.refs.root.style.opacity = "1";
            p.refs.root.dataset.visible = "true";
          }
          if (p.refs.line) {
            // Leader from the anchor to the card's nearest edge, in the
            // node's local space (line svg is positioned over the card)
            const ex = sideSign === 1 ? 0 : CARD_W;
            const ey = 22;
            p.refs.line.setAttribute("x1", String(p.x - cardX));
            p.refs.line.setAttribute("y1", String(p.y - cardY));
            p.refs.line.setAttribute("x2", String(ex));
            p.refs.line.setAttribute("y2", String(ey));
          }
        }
      }

      for (const p of placed) {
        if (!visible.has(p.comp.id) && p.refs.root) {
          p.refs.root.style.opacity = "0";
          p.refs.root.dataset.visible = "false";
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [comps, loaded, labelsOn]);

  if (!labelsOn || comps.length === 0) return null;

  return (
    <div ref={containerRef} className="label-overlay" aria-hidden={false}>
      {comps.map((comp) => (
        <div
          key={comp.id}
          className="label-node"
          data-visible="false"
          ref={(el) => {
            const refs = nodeRefs.current.get(comp.id) ?? {
              root: null,
              line: null,
              card: null,
            };
            refs.root = el;
            nodeRefs.current.set(comp.id, refs);
          }}
        >
          <svg
            className="label-leader"
            width="1"
            height="1"
            style={{ overflow: "visible" }}
            aria-hidden="true"
          >
            <line
              ref={(el) => {
                const refs = nodeRefs.current.get(comp.id);
                if (refs) refs.line = el;
              }}
              x1="0"
              y1="0"
              x2="0"
              y2="0"
              stroke={comp.moldable ? "#5D7F4C" : "#8B8B87"}
              strokeWidth="1"
              opacity="0.75"
            />
          </svg>
          <button
            type="button"
            className="label-card"
            data-locked={selectedId === comp.id}
            onClick={() => {
              const s = useExperienceStore.getState();
              s.select(s.selectedId === comp.id ? null : comp.id);
            }}
            onPointerEnter={() => useExperienceStore.getState().hover(comp.id)}
            onPointerLeave={() => useExperienceStore.getState().hover(null)}
            aria-label={`${comp.title}. ${comp.shortDescription}`}
          >
            <span className="label-card-category">
              <span
                className="molvra-label-dot"
                data-moldable={comp.moldable}
                aria-hidden="true"
              />
              {comp.categoryLabel}
              {comp.moldable ? " · moldable" : ""}
            </span>
            <span className="label-card-title">{comp.title}</span>
            <span className="label-card-copy">{comp.shortDescription}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
