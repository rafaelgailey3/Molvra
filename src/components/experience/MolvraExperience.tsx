"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { STAGE_COUNT } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";
import { isWebGLAvailable, prefersReducedMotion } from "@/lib/three/webgl";
import { nudgeOrbit, nudgeZoom, cameraBus } from "@/lib/three/cameraBus";
import { cleatRuntime } from "@/lib/three/modelRegistry";
import MolvraCanvas from "./MolvraCanvas";
import ScrollDirector from "./ScrollDirector";
import StageOverlays from "./StageOverlays";
import ExperienceControls, { InfoPanel } from "./ExperienceControls";
import LabelOverlay from "./LabelOverlay";
import MaterialExplorer from "./MaterialExplorer";
import LoadingExperience from "./LoadingExperience";
import LexiconBackground from "./LexiconBackground";
import StaticFallback from "./StaticFallback";
import MolvraLogo from "./MolvraLogo";

const STORY_ID = "molvra-story";

type Pointer = { id: number; x: number; y: number };

/**
 * Client-side orchestrator: WebGL / reduced-motion detection, the pinned
 * story layout, and all manual input (drag rotate, pinch zoom, keyboard).
 */
export default function MolvraExperience() {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [canvasActive, setCanvasActive] = useState(true);
  const storyRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const pointers = useRef<Map<number, Pointer>>(new Map());
  const dragTotal = useRef(0);
  const pinchDist = useRef(0);
  const inputCounts = useRef({ downs: 0, moves: 0 });

  const explorerOpen = useExperienceStore((s) => s.explorerOpen);
  const setExplorerOpen = useExperienceStore((s) => s.setExplorerOpen);
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(prefersReducedMotion());
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setReducedMotion]);

  /* Read-only state hook used by the Playwright suite */
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__molvra = {
      state: () => {
        const s = useExperienceStore.getState();
        return {
          loaded: s.loaded,
          stageIndex: s.stageIndex,
          mode: s.mode,
          selectedId: s.selectedId,
          reducedMotion: s.reducedMotion,
          explode: cleatRuntime.explode,
          xray: cleatRuntime.xray,
          camera: {
            theta: cameraBus.theta,
            phi: cameraBus.phi,
            zoom: cameraBus.zoom,
          },
          input: {
            dragging: cameraBus.dragging,
            ...inputCounts.current,
          },
        };
      },
    };
  }, []);

  /* Pause rendering when the story is out of the viewport */
  useEffect(() => {
    const el = storyRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setCanvasActive(entry.isIntersecting),
      { threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [webglOk]);

  /* Manual interaction ------------------------------------------------ */
  const onPointerDown = useCallback((e: ReactPointerEvent) => {
    inputCounts.current.downs += 1;
    pointers.current.set(e.pointerId, {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    });
    if (pointers.current.size === 1) {
      cameraBus.dragging = true;
      dragTotal.current = 0;
      useExperienceStore.getState().setUserInteracting(true);
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchDist.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }, []);

  const onPointerMove = useCallback((e: ReactPointerEvent) => {
    inputCounts.current.moves += 1;
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    pointers.current.set(e.pointerId, {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    });

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist.current > 0 && dist > 0) {
        nudgeZoom(pinchDist.current / dist);
      }
      pinchDist.current = dist;
      return;
    }
    if (!cameraBus.dragging) return;
    dragTotal.current += Math.abs(dx) + Math.abs(dy);
    nudgeOrbit(-dx * 0.0055, -dy * 0.0038);
  }, []);

  const endPointer = useCallback((e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      cameraBus.dragging = false;
      cameraBus.lastDragDistance = dragTotal.current;
      useExperienceStore.getState().setUserInteracting(false);
    }
  }, []);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    const s = useExperienceStore.getState();
    switch (e.key) {
      case "ArrowLeft":
        nudgeOrbit(0.08, 0);
        e.preventDefault();
        break;
      case "ArrowRight":
        nudgeOrbit(-0.08, 0);
        e.preventDefault();
        break;
      case "ArrowUp":
        nudgeOrbit(0, -0.05);
        e.preventDefault();
        break;
      case "ArrowDown":
        nudgeOrbit(0, 0.05);
        e.preventDefault();
        break;
      case "+":
      case "=":
        nudgeZoom(0.88);
        break;
      case "-":
      case "_":
        nudgeZoom(1.14);
        break;
      case "r":
      case "R":
        s.resetView();
        break;
      case "Escape":
        s.select(null);
        break;
    }
  }, []);

  if (webglOk === null) {
    return <div className="min-h-screen bg-[#050505]" aria-hidden="true" />;
  }

  if (!webglOk) {
    return <StaticFallback />;
  }

  return (
    <>
      <LoadingExperience />
      <LexiconBackground />
      <ScrollDirector storyId={STORY_ID} />

      <header className="site-header">
        <a href="#top" className="text-ivory" aria-label="MOLVRA home">
          <MolvraLogo className="text-sm" />
        </a>
        <button
          type="button"
          className="molvra-button"
          aria-haspopup="dialog"
          aria-expanded={explorerOpen}
          onClick={() => setExplorerOpen(!explorerOpen)}
        >
          Inside Molvra
        </button>
      </header>

      <div
        id={STORY_ID}
        ref={storyRef}
        className="relative"
        style={{ height: `${STAGE_COUNT * 100}vh` }}
      >
        {/* Sentinels used by the reduced-motion stage observer */}
        {Array.from({ length: STAGE_COUNT }, (_, i) => (
          <div
            key={i}
            data-stage-sentinel={i}
            className="pointer-events-none absolute left-0 h-screen w-px"
            style={{ top: `${i * 100}vh` }}
            aria-hidden="true"
          />
        ))}

        <div
          ref={stickyRef}
          className="sticky top-0 h-screen overflow-hidden"
          role="application"
          aria-label="Interactive 3D model of the MOLVRA cleat. Use arrow keys to rotate, plus and minus to zoom, R to reset, Escape to clear the selection."
          tabIndex={0}
          style={{ touchAction: "pan-y" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onKeyDown={onKeyDown}
        >
          <MolvraCanvas active={canvasActive} />
          <LabelOverlay />
          <StageOverlays />
          <ExperienceControls />
          <InfoPanel />
        </div>
      </div>

      <MaterialExplorer />

      {/* Screen-reader narrative of the 3D story */}
      <div className="sr-only">
        <h2>About the MOLVRA cleat construction</h2>
        <p>
          The MOLVRA cleat pairs a black engineered microfiber upper and
          knit collar with a white TPU heel counter and a white PA12/TPU
          soleplate carrying conical traction studs. Fit is personalized in
          targeted zones only: a thermoformable TPU fit zone inside the
          heel and quarter, a removable OrthoLite footbed, and optional
          PORON pads under pressure-prone areas. The heel counter,
          soleplate and studs never change shape.
        </p>
      </div>
    </>
  );
}
