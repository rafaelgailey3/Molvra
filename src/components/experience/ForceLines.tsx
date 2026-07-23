"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SCROLL_STAGES } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";

/**
 * Concept-visualization overlay for the traction stage: directional force
 * paths for acceleration and cutting, drawn as animated dashed lines under
 * the soleplate. Purely illustrative — labeled as such in the UI.
 */
export default function ForceLines() {
  const groupRef = useRef<THREE.Group>(null);
  const opacity = useRef(0);

  const lines = useMemo(() => {
    const mk = (pts: [number, number, number][], color: string) => {
      const curve = new THREE.CatmullRomCurve3(
        pts.map((p) => new THREE.Vector3(...p)),
      );
      const geometry = new THREE.BufferGeometry().setFromPoints(
        curve.getPoints(50),
      );
      const material = new THREE.LineDashedMaterial({
        color: new THREE.Color(color),
        dashSize: 0.09,
        gapSize: 0.06,
        transparent: true,
        opacity: 0,
      });
      const line = new THREE.Line(geometry, material);
      line.computeLineDistances();
      return line;
    };
    return [
      // Acceleration: straight drive off the forefoot
      mk(
        [
          [0.1, -0.34, 0],
          [0.9, -0.34, 0],
          [1.9, -0.3, 0],
        ],
        "#5D7F4C",
      ),
      // Cutting: lateral push
      mk(
        [
          [0.55, -0.34, 0.1],
          [0.8, -0.34, 0.7],
          [1.1, -0.3, 1.3],
        ],
        "#A7A7A7",
      ),
      mk(
        [
          [0.55, -0.34, -0.1],
          [0.8, -0.34, -0.7],
          [1.1, -0.3, -1.3],
        ],
        "#A7A7A7",
      ),
      // Braking arc at the heel
      mk(
        [
          [-1.0, -0.34, -0.5],
          [-1.5, -0.34, 0],
          [-1.0, -0.34, 0.5],
        ],
        "#A7A7A7",
      ),
    ];
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const s = useExperienceStore.getState();
    const active = SCROLL_STAGES[s.stageIndex].effects.forceLines === true;
    opacity.current = THREE.MathUtils.damp(
      opacity.current,
      active ? 0.55 : 0,
      6,
      delta,
    );
    const group = groupRef.current;
    if (!group) return;
    group.visible = opacity.current > 0.02;
    const time = state.clock.elapsedTime;
    lines.forEach((line, i) => {
      const mat = line.material as THREE.LineDashedMaterial;
      // Gentle travelling pulse — no frantic motion
      const pulse = s.reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(time * 1.4 + i);
      mat.opacity = opacity.current * pulse;
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {lines.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
    </group>
  );
}
