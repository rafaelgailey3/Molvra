"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { SCROLL_STAGES } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";
import { pitchTexture } from "@/lib/three/pitchTexture";

/**
 * Premium lit-pitch staging: a softly warm key, neutral fill and rim over
 * a dark soccer field — restrained mowing bands and faint markings that
 * melt into darkness, with a distant floodlight glow on the horizon. The
 * cinematic opening ramps the lights up from near-darkness (stage
 * `lightReveal` ranges) so the shoe emerges rim-first. No neon, no clutter.
 */

const FULL = {
  ambient: 0.22,
  key: 55,
  fill: 0.5,
  rim: 26,
  top: 0.24,
  bounce: 0.3,
};

export default function SceneLighting() {
  const quality = useExperienceStore((s) => s.quality);
  const shadowSize = quality === "high" ? 1024 : 512;

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.SpotLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.SpotLight>(null);
  const topRef = useRef<THREE.DirectionalLight>(null);
  const bounceRef = useRef<THREE.DirectionalLight>(null);
  const stagingRef = useRef<THREE.Group>(null);
  const groundMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pitch = useMemo(() => pitchTexture(), []);

  useFrame(({ camera }) => {
    const s = useExperienceStore.getState();
    const stage = SCROLL_STAGES[s.stageIndex];
    let reveal = 1;
    if (!s.reducedMotion && stage.effects.lightReveal) {
      const [from, to] = stage.effects.lightReveal;
      reveal = from + (to - from) * THREE.MathUtils.clamp(s.stageProgress, 0, 1);
    }
    // The rim leads the reveal (heel and logo read first), the key follows.
    const rimReveal = Math.min(1, reveal * 1.6);
    const keyReveal = THREE.MathUtils.clamp((reveal - 0.18) / 0.82, 0, 1);

    if (ambientRef.current) ambientRef.current.intensity = FULL.ambient * keyReveal;
    if (keyRef.current) keyRef.current.intensity = FULL.key * keyReveal;
    if (fillRef.current) fillRef.current.intensity = FULL.fill * keyReveal;
    if (rimRef.current) rimRef.current.intensity = FULL.rim * rimReveal;
    if (topRef.current) topRef.current.intensity = FULL.top * keyReveal;

    // Below deck level the display staging fades away so the outsole can
    // be inspected (a real shoe on a real plinth would hide its sole);
    // the under-light comes up to carry the white plate.
    const under = THREE.MathUtils.clamp((-camera.position.y - 0.1) / 0.5, 0, 1);
    if (bounceRef.current)
      bounceRef.current.intensity = (FULL.bounce + under * 0.5) * keyReveal;
    const stagingOpacity = 1 - under;
    if (stagingRef.current) {
      stagingRef.current.visible = stagingOpacity > 0.03;
      // fade every staged material (pedestal, ring, pitch) together
      stagingRef.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = mesh.material as THREE.Material & { opacity: number };
        if (!mat || Array.isArray(mat)) return;
        if (mat.userData.baseOpacity === undefined) {
          mat.userData.baseOpacity = mat.opacity;
        }
        mat.opacity = mat.userData.baseOpacity * stagingOpacity;
      });
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.22} color="#efece6" />

      {/* Softly warm key — controlled, never orange */}
      <spotLight
        ref={keyRef}
        position={[3.2, 4.2, 2.6]}
        angle={0.55}
        penumbra={1}
        intensity={55}
        color="#f5eee2"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-bias={-0.0004}
      />
      {/* Neutral fill */}
      <directionalLight
        ref={fillRef}
        position={[-3.4, 2.2, -2.4]}
        intensity={0.5}
        color="#e9e9e7"
      />
      {/* Thin neutral rim from behind-lateral — reveals the white heel first */}
      <spotLight
        ref={rimRef}
        position={[-4.2, 1.4, 3.4]}
        angle={0.5}
        penumbra={1}
        intensity={26}
        color="#efede6"
      />
      {/* Soft top */}
      <directionalLight
        ref={topRef}
        position={[0, 5, 0]}
        intensity={0.24}
        color="#f4f2ec"
      />
      {/* Low bounce so the sole view is never pitch black */}
      <directionalLight
        ref={bounceRef}
        position={[0.5, -4, 1]}
        intensity={0.3}
        color="#dcdad2"
      />

      <Environment resolution={quality === "high" ? 256 : 128} frames={1}>
        <color attach="background" args={["#050505"]} />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#f2ede2"
          position={[3, 3, 2]}
          scale={[3, 2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#efece7"
          position={[-4, 2, -2]}
          scale={[3, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.0}
          color="#eceae2"
          position={[-3, 1, 4]}
          scale={2}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#f5f3ec"
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[4, 4, 1]}
        />
      </Environment>

      {/* distant floodlight glow, low on the horizon behind the shoe */}
      <mesh position={[-7, 1.2, -6]} rotation={[0, Math.PI / 4, 0]}>
        <planeGeometry args={[7, 2.6]} />
        <meshBasicMaterial
          color="#22281f"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[6.5, 1.5, -7]} rotation={[0, -Math.PI / 5, 0]}>
        <planeGeometry args={[6, 2.2]} />
        <meshBasicMaterial
          color="#1d211c"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <group ref={stagingRef}>
        <ContactShadows
          position={[0.1, -0.2, 0]}
          opacity={0.72}
          scale={6}
          blur={2.6}
          far={1.8}
          resolution={quality === "high" ? 512 : 256}
          color="#000000"
          frames={Infinity}
        />

        {/* premium product pedestal: low graphite disc + base + moss ring */}
        <mesh position={[0.1, -0.255, 0]} receiveShadow>
          <cylinderGeometry args={[2.02, 2.06, 0.1, 72]} />
          <meshPhysicalMaterial
            color="#0e0f10"
            roughness={0.42}
            metalness={0.35}
            clearcoat={0.5}
            clearcoatRoughness={0.35}
            envMapIntensity={0.5}
            transparent
          />
        </mesh>
        <mesh position={[0.1, -0.315, 0]} receiveShadow>
          <cylinderGeometry args={[2.32, 2.36, 0.035, 72]} />
          <meshPhysicalMaterial
            color="#0a0b0c"
            roughness={0.6}
            metalness={0.2}
            transparent
          />
        </mesh>
        {/* hairline accent ring set into the pedestal top edge */}
        <mesh position={[0.1, -0.207, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.02, 0.006, 8, 96]} />
          <meshBasicMaterial color="#5D7F4C" transparent opacity={0.55} />
        </mesh>

        {/* the pitch: dark grass, mowing bands, faint markings, vignette */}
        <mesh
          position={[0.1, -0.335, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <circleGeometry args={[9, 48]} />
          <meshStandardMaterial
            ref={groundMatRef}
            map={pitch}
            color="#d2d6d0"
            roughness={0.96}
            metalness={0}
            transparent
          />
        </mesh>
      </group>
    </>
  );
}
