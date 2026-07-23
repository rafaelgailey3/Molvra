"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CAMERA_CONSTRAINTS,
  STAGE_POSES,
  type CameraPose,
} from "@/data/cameraPoses";
import { SCROLL_STAGES } from "@/data/scrollStages";
import { getComponent } from "@/data/materials";
import { useExperienceStore } from "@/store/experienceStore";
import { cleatRuntime } from "@/lib/three/modelRegistry";
import { EXPLODE_LIFT } from "./useCleatController";
import {
  cameraBus,
  releaseManualOrbit,
  resetCameraBus,
} from "@/lib/three/cameraBus";

/**
 * The camera rig. Scroll drives a scripted pose per stage; manual orbit
 * offsets from the input bus are layered on top in spherical space, so
 * the rig never fights the user — scripted travel resumes when the story
 * moves to the next stage and the offsets gently decay.
 */

const _pos = new THREE.Vector3();
const _tgt = new THREE.Vector3();
const _sph = new THREE.Spherical();
const _off = new THREE.Vector3();

function poseFor(key: string): CameraPose {
  return STAGE_POSES[key] ?? STAGE_POSES.reveal;
}

const smoothstep = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

export default function ProductCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const look = useRef(new THREE.Vector3(-0.55, 0.34, 0));
  const lastStage = useRef(0);
  const decaying = useRef(false);

  const resetToken = useExperienceStore((s) => s.resetToken);
  useEffect(() => {
    resetCameraBus();
    decaying.current = false;
  }, [resetToken]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const s = useExperienceStore.getState();
    const stage = SCROLL_STAGES[s.stageIndex];
    cleatRuntime.camera = camera;

    /* Stage transitions release manual control back to the script */
    if (s.stageIndex !== lastStage.current) {
      lastStage.current = s.stageIndex;
      decaying.current = true;
      releaseManualOrbit();
    }
    if (decaying.current && !cameraBus.dragging) {
      const l = 3.5;
      cameraBus.theta = THREE.MathUtils.damp(cameraBus.theta, 0, l, delta);
      cameraBus.phi = THREE.MathUtils.damp(cameraBus.phi, 0, l, delta);
      cameraBus.zoom = THREE.MathUtils.damp(cameraBus.zoom, 1, l, delta);
      if (
        Math.abs(cameraBus.theta) < 0.001 &&
        Math.abs(cameraBus.phi) < 0.001 &&
        Math.abs(cameraBus.zoom - 1) < 0.001
      ) {
        decaying.current = false;
      }
    } else if (cameraBus.dragging) {
      decaying.current = false;
    }

    /* Gentle idle rotation in the browsing stages, paused on interaction */
    const idleSpin = stage.id === "hero" || stage.effects.freeCamera;
    if (
      idleSpin &&
      !cameraBus.dragging &&
      !cameraBus.userTouched &&
      !s.reducedMotion &&
      !s.selectedId
    ) {
      cameraBus.theta += delta * 0.05;
    }

    /* Scripted pose ---------------------------------------------------- */
    const selected = s.selectedId ? getComponent(s.selectedId) : undefined;
    if (selected) {
      _pos.set(...selected.cameraPosition);
      _tgt.set(...selected.cameraTarget);
    } else {
      const cur = poseFor(stage.poseKey);
      const nextStage =
        SCROLL_STAGES[Math.min(s.stageIndex + 1, SCROLL_STAGES.length - 1)];
      const nxt = poseFor(nextStage.poseKey);
      const k = smoothstep((s.stageProgress - 0.62) / 0.38);
      _pos.set(
        THREE.MathUtils.lerp(cur.position[0], nxt.position[0], k),
        THREE.MathUtils.lerp(cur.position[1], nxt.position[1], k),
        THREE.MathUtils.lerp(cur.position[2], nxt.position[2], k),
      );
      _tgt.set(
        THREE.MathUtils.lerp(cur.target[0], nxt.target[0], k),
        THREE.MathUtils.lerp(cur.target[1], nxt.target[1], k),
        THREE.MathUtils.lerp(cur.target[2], nxt.target[2], k),
      );
    }

    /* Manual offsets in spherical space -------------------------------- */
    _off.subVectors(_pos, _tgt);
    _sph.setFromVector3(_off);
    // Narrow viewports (portrait/mobile) get extra distance so the full
    // silhouette stays framed; 16:9 and wider is unaffected.
    const aspectComp = THREE.MathUtils.clamp(1.45 / camera.aspect, 1, 2.1);
    _sph.radius *= aspectComp;
    // Pull back while the build is exploded so the full vertical stack
    // stays framed regardless of which stage the user triggered it from,
    // and raise the framing target to follow the assembly's pedestal lift.
    _sph.radius *= 1 + cleatRuntime.explode * 0.72;
    _tgt.y += cleatRuntime.explode * (EXPLODE_LIFT * 0.55);
    _sph.theta += cameraBus.theta;
    _sph.phi = THREE.MathUtils.clamp(
      _sph.phi + cameraBus.phi,
      CAMERA_CONSTRAINTS.minPolar,
      CAMERA_CONSTRAINTS.maxPolar,
    );
    _sph.radius = THREE.MathUtils.clamp(
      _sph.radius * cameraBus.zoom,
      CAMERA_CONSTRAINTS.minDistance,
      CAMERA_CONSTRAINTS.maxDistance,
    );
    _off.setFromSpherical(_sph);
    _pos.addVectors(_tgt, _off);

    /* Damped application ------------------------------------------------ */
    const lambda = s.reducedMotion ? 30 : cameraBus.dragging ? 16 : 4.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _pos.x, lambda, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _pos.y, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _pos.z, lambda, delta);
    look.current.x = THREE.MathUtils.damp(look.current.x, _tgt.x, lambda, delta);
    look.current.y = THREE.MathUtils.damp(look.current.y, _tgt.y, lambda, delta);
    look.current.z = THREE.MathUtils.damp(look.current.z, _tgt.z, lambda, delta);
    camera.lookAt(look.current);
  });

  return null;
}
