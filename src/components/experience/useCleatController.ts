"use client";

import { type RefObject, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ManagedMaterial } from "@/lib/three/materialFactory";
import { cleatRuntime } from "@/lib/three/modelRegistry";
import { getComponentByMesh } from "@/data/materials";
import { SCROLL_STAGES } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";
import { lengthX } from "@/lib/three/cleatGeometry";

/**
 * The single per-frame brain of the cleat. It drives the view modes
 * (exterior / x-ray / exploded), the construction-stage ramps, heel
 * ghosting, the molding sequence, selection dimming and stage accents
 * for ANY model whose meshes follow /docs/MODEL_MESH_SCHEMA.md — the
 * procedural proxy and the production GLB register their meshes through
 * the same interface.
 */

export type ControlledEntry = {
  name: string;
  mesh: THREE.Mesh;
  managed: ManagedMaterial;
  base: THREE.Vector3;
  group: "root" | "insole";
};

export const INSOLE_GROUP_BASE = new THREE.Vector3(0, 0.038, 0);
const INSOLE_DISPLAY_POS = new THREE.Vector3(0, 0.58, 0.34);
const HEEL_PIVOT = new THREE.Vector3(lengthX(0.11), 0.3, 0);

/**
 * Global vertical lift applied to every part while the build is exploded,
 * so the downward-fanning chassis layers stay above the display pedestal
 * instead of sinking through it. LabelOverlay applies the same lift to
 * its anchors and ProductCamera raises its framing target to match.
 */
export const EXPLODE_LIFT = 1.0;

const _target = new THREE.Vector3();

const ramp = (p: number, from: number, to: number) =>
  THREE.MathUtils.clamp((p - from) / (to - from), 0, 1);

export function useCleatController(opts: {
  entries: RefObject<Map<string, ControlledEntry>>;
  insoleGroup: RefObject<THREE.Group | null>;
  heelForm?: RefObject<THREE.Mesh | null>;
  formMaterial?: THREE.MeshPhysicalMaterial;
}) {
  const smooth = useRef({
    explode: 0,
    insoleOut: 0,
    heelForm: 0,
    xray: 0,
    dim: 0,
    heelGhost: 1,
    mold: 0,
    highlight: 0,
  });

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const s = useExperienceStore.getState();
    const stage = SCROLL_STAGES[s.stageIndex];
    const fx = stage.effects;
    const lambda = s.reducedMotion ? 30 : 6;
    const d = (cur: number, tgt: number) =>
      THREE.MathUtils.damp(cur, tgt, lambda, delta);
    const sm = smooth.current;

    /* Targets: manual mode wins, otherwise the story drives ----------- */
    let xrayTarget = 0;
    let explodeTarget = 0;
    if (s.modeManual) {
      xrayTarget = s.mode === "xray" ? 1 : 0;
      explodeTarget = s.mode === "exploded" ? 1 : 0;
    } else {
      if (fx.xrayRamp) xrayTarget = ramp(s.stageProgress, 0.05, 0.4);
      if (fx.explodeRamp) explodeTarget = ramp(s.stageProgress, 0.45, 0.85);
    }

    const insoleOutTarget = fx.insoleOut
      ? Math.min(1, 0.2 + s.stageProgress * 1.6)
      : 0;
    const dimTarget = s.selectedId ? 1 : 0;
    const heelGhostTarget =
      fx.heelCounterOpacity !== undefined ? fx.heelCounterOpacity : 1;
    const moldTarget = fx.moldSlider ? s.moldAmount : 0;
    const highlightTarget = fx.highlight?.length ? 1 : 0;

    sm.explode = d(sm.explode, explodeTarget);
    sm.insoleOut = d(sm.insoleOut, insoleOutTarget);
    sm.heelForm = d(sm.heelForm, fx.footForm === "heel" ? 0.24 : 0);
    sm.xray = d(sm.xray, xrayTarget);
    sm.dim = d(sm.dim, dimTarget);
    sm.heelGhost = d(sm.heelGhost, heelGhostTarget);
    sm.mold = d(sm.mold, moldTarget);
    sm.highlight = d(sm.highlight, highlightTarget);

    cleatRuntime.explode = sm.explode;
    cleatRuntime.insoleOut = sm.insoleOut;
    cleatRuntime.xray = sm.xray;

    /* Footbed group transform ----------------------------------------- */
    const insole = opts.insoleGroup.current;
    if (insole) {
      const k = sm.insoleOut;
      insole.position.lerpVectors(INSOLE_GROUP_BASE, INSOLE_DISPLAY_POS, k);
      // Lean the footbed toward the camera (+Z side) so its perforated
      // top cover, not its underside, presents during the comfort stage.
      insole.rotation.x = 0.85 * k;
      insole.updateMatrixWorld();
      cleatRuntime.insoleMatrix.copy(insole.matrixWorld);
    }

    const highlightIds = new Set(fx.highlight ?? []);

    /* Per-mesh updates ----------------------------------------------- */
    for (const entry of opts.entries.current.values()) {
      const { name, mesh, managed, base, group } = entry;
      const comp = getComponentByMesh(name);
      const mat = managed.material;

      // Position: base + component explode vector (+ footbed layer lift)
      let ex = sm.explode;
      if (group === "insole") ex = Math.min(1, sm.explode + sm.insoleOut);
      _target.copy(base);
      if (comp) {
        _target.x += comp.explodeDirection[0] * comp.explodeDistance * ex;
        _target.y += comp.explodeDirection[1] * comp.explodeDistance * ex;
        _target.z += comp.explodeDirection[2] * comp.explodeDistance * ex;
      }
      // Whole-assembly lift keeps every exploded layer above the pedestal
      _target.y += EXPLODE_LIFT * sm.explode;
      mesh.position.copy(_target);

      // Molding deformation (concept visualization — pivot scaling only)
      if (name === "Heel_Insert_Moldable") {
        mesh.scale.set(
          1 - 0.02 * sm.mold,
          1 - 0.03 * sm.mold,
          1 - 0.11 * sm.mold,
        );
        mesh.position.x += HEEL_PIVOT.x * 0.02 * sm.mold;
        mesh.position.y += HEEL_PIVOT.y * 0.03 * sm.mold;
      }

      // Opacity model: start from base, apply ghost/x-ray/selection
      let opacity = managed.baseOpacity;
      let emissive = 0;

      if (name === "Heel_Counter_Rigid" || name === "Molvra_Wordmark_Heel") {
        opacity *= sm.heelGhost;
      }

      // The bonding film only appears deep in the exploded view or x-ray.
      if (name === "Upper_Plate_Bond") {
        opacity *= Math.max(ramp(sm.explode, 0.45, 0.7), sm.xray);
      }

      if (sm.xray > 0.01) {
        if (managed.shell && !managed.structural)
          opacity = THREE.MathUtils.lerp(opacity, 0.1, sm.xray);
        else if (managed.shell && managed.structural)
          opacity = THREE.MathUtils.lerp(opacity, 0.55, sm.xray);
        if (managed.structural) emissive += 0.16 * sm.xray;
        if (managed.moldable) emissive += 0.45 * sm.xray;
      }

      if (s.selectedId && comp) {
        if (comp.id !== s.selectedId) {
          opacity = THREE.MathUtils.lerp(opacity, opacity * 0.12, sm.dim);
        } else {
          emissive += 0.16 * sm.dim;
        }
      }
      if (s.hoveredId && comp && comp.id === s.hoveredId) emissive += 0.14;

      // Technology-stage accents
      if (comp && highlightIds.has(comp.id)) {
        emissive += 0.18 * sm.highlight;
      }
      if (name === "Heel_Insert_Moldable" && fx.moldSlider) {
        emissive += 0.22 + sm.mold * (1 - sm.mold) * 1.2 + sm.mold * 0.2;
      }

      if (managed.decal) {
        // Alpha-textured decals must keep blending enabled at all times.
        mat.transparent = true;
        mat.depthWrite = false;
      } else {
        mat.transparent = opacity < 0.995 || managed.baseOpacity < 1;
        mat.depthWrite = opacity > 0.5;
      }
      mat.opacity = opacity;
      mat.emissiveIntensity = emissive;

      mesh.visible = opacity > 0.015;
    }

    /* Foot form -------------------------------------------------------- */
    const heelForm = opts.heelForm?.current;
    if (heelForm) {
      heelForm.visible = sm.heelForm > 0.01;
      heelForm.scale.set(1, 1, 1 - 0.02 * sm.mold);
    }
    if (opts.formMaterial) {
      opts.formMaterial.opacity = sm.heelForm;
    }
  });
}
