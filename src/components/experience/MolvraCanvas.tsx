"use client";

import {
  Component,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import {
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_NEAR,
  STAGE_POSES,
} from "@/data/cameraPoses";
import { useExperienceStore } from "@/store/experienceStore";
import MolvraModel from "./MolvraModel";
import ProductCamera from "./ProductCamera";
import SceneLighting from "./SceneLighting";
import ForceLines from "./ForceLines";

/** Marks the experience loaded once the first frame has been rendered. */
function FrameReady() {
  useFrame(() => {
    const s = useExperienceStore.getState();
    if (!s.loaded) s.setLoaded(true);
  });
  return null;
}

/**
 * Pauses rendering while the experience is scrolled out of the viewport.
 * Hidden-tab throttling is left to the browser (rAF is already suspended
 * in background tabs; forcing frameloop "never" on visibility would also
 * break headless test environments that report a hidden document).
 */
function FrameloopGovernor({ active }: { active: boolean }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    setFrameloop(active ? "always" : "never");
  }, [active, setFrameloop]);
  return null;
}

/**
 * Handles WebGL context loss: prevents the default (which would leave a
 * permanently blank canvas), pauses the frameloop, and resumes rendering
 * when the browser restores the context.
 */
function ContextLossGuard({ onLost }: { onLost: (lost: boolean) => void }) {
  const gl = useThree((s) => s.gl);
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      setFrameloop("never");
      onLost(true);
    };
    const handleRestored = () => {
      setFrameloop("always");
      onLost(false);
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    canvas.addEventListener("webglcontextrestored", handleRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
      canvas.removeEventListener("webglcontextrestored", handleRestored);
    };
  }, [gl, setFrameloop, onLost]);
  return null;
}

/** Error boundary around the 3D scene with a retry action. */
class SceneErrorBoundary extends Component<
  { onRetry: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[Molvra] 3D scene error:", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="scene-error" role="alert">
          <p>
            The 3D model could not be displayed. Your device may be low on
            graphics memory.
          </p>
          <button
            type="button"
            className="molvra-button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRetry();
            }}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function dprRange(quality: string): [number, number] | number {
  if (quality === "high") return [1, 1.75];
  if (quality === "medium") return [1, 1.25];
  return 1;
}

export default function MolvraCanvas({ active }: { active: boolean }) {
  const quality = useExperienceStore((s) => s.quality);
  const setQuality = useExperienceStore((s) => s.setQuality);
  const [contextLost, setContextLost] = useState(false);
  const [attempt, setAttempt] = useState(0);

  return (
    <SceneErrorBoundary onRetry={() => setAttempt((a) => a + 1)}>
      <Canvas
        key={attempt}
        dpr={dprRange(quality)}
        shadows
        camera={{
          fov: CAMERA_FOV,
          near: CAMERA_NEAR,
          far: CAMERA_FAR,
          position: STAGE_POSES.heroDark.position,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        aria-hidden="true"
        className="!absolute inset-0"
      >
        <PerformanceMonitor
          onDecline={() =>
            setQuality(
              useExperienceStore.getState().quality === "high"
                ? "medium"
                : "low",
            )
          }
          flipflops={2}
        >
          <Suspense fallback={null}>
            <fog attach="fog" args={["#050604", 7.5, 17]} />
            <SceneLighting />
            <MolvraModel />
            <ForceLines />
            <ProductCamera />
            <FrameReady />
          </Suspense>
        </PerformanceMonitor>
        <FrameloopGovernor active={active && !contextLost} />
        <ContextLossGuard onLost={setContextLost} />
        <AdaptiveDpr />
      </Canvas>
      {contextLost ? (
        <div className="scene-error" role="alert">
          <p>Graphics were interrupted. Restoring the 3D view…</p>
          <button
            type="button"
            className="molvra-button"
            onClick={() => {
              setContextLost(false);
              setAttempt((a) => a + 1);
            }}
          >
            Reload 3D view
          </button>
        </div>
      ) : null}
    </SceneErrorBoundary>
  );
}
