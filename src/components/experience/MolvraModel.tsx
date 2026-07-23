"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  checkGlbAvailable,
  GLB_URL,
  GLB_URL_MOBILE,
  registerMesh,
  unregisterMesh,
} from "@/lib/three/modelRegistry";
import type { ManagedMaterial } from "@/lib/three/materialFactory";
import { getComponentByMesh, ALL_MESH_NAMES } from "@/data/materials";
import { useExperienceStore } from "@/store/experienceStore";
import ProceduralCleat from "./ProceduralCleat";
import {
  INSOLE_GROUP_BASE,
  useCleatController,
  type ControlledEntry,
} from "./useCleatController";

/**
 * Model switcher: renders the production GLB from /public/models when one
 * exists, otherwise the procedural proxy. Both register their meshes with
 * the shared registry and are driven by the same controller, so swapping
 * assets requires no application changes — only mesh names that follow
 * /docs/MODEL_MESH_SCHEMA.md.
 *
 * The GLB is Draco-compressed; the decoder is self-hosted at /public/draco
 * (no CDN dependency).
 */

const DRACO_PATH = "/draco/";

const STRUCTURAL = new Set([
  "Support_Cage_Medial",
  "Support_Cage_Lateral",
  "Eyestay_Reinforcement",
  "Heel_Counter_Rigid",
  "Heel_Insert_Moldable",
  "Midfoot_Torsion_Spine",
  "Soleplate_TPU",
  "Studs_Forefoot",
  "Studs_Heel",
]);

const SHELL = new Set([
  "Upper_Shell",
  "Toe_Overlay",
  "Forefoot_Touch_Film",
  "Support_Cage_Medial",
  "Support_Cage_Lateral",
  "Eyestay_Reinforcement",
  "Laces",
  "Tongue_Outer",
  "Collar_Outer",
  "Heel_Counter_Rigid",
  "Achilles_Tab",
  "Molvra_Logo_Lateral",
  "Molvra_Logo_Medial",
  "Molvra_Wordmark_Heel",
  "Molvra_Logo_Sole",
]);

const MOLDABLE = new Set(["Heel_Insert_Moldable"]);

/** Meshes that exist for staging (not selectable components). */
const NON_COMPONENT = new Set(["FootForm_Heel"]);

function GlbCleat({ url }: { url: string }) {
  const { scene } = useGLTF(url, DRACO_PATH);
  const insoleRef = useRef<THREE.Group>(null);
  const heelFormRef = useRef<THREE.Mesh | null>(null);
  const entriesRef = useRef(new Map<string, ControlledEntry>());

  const prepared = useMemo(() => {
    const known = new Set([...ALL_MESH_NAMES, ...NON_COMPONENT]);
    const root = new THREE.Group();
    root.name = "MolvraCleat";
    const insole = new THREE.Group();
    insole.name = "InsoleGroup";
    insole.position.copy(INSOLE_GROUP_BASE);
    const entries: ControlledEntry[] = [];
    let footForm: THREE.Mesh | null = null;
    let formMaterial: THREE.MeshPhysicalMaterial | undefined;

    const source = scene.clone(true);
    source.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    source.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshes.push(obj as THREE.Mesh);
    });
    for (const mesh of meshes) {
      if (!known.has(mesh.name) && process.env.NODE_ENV !== "production") {
        console.warn(
          `[Molvra] GLB mesh "${mesh.name}" is not in the mesh schema — it will render but has no label or behavior.`,
        );
      }
      // Unique physical material per mesh so runtime effects never bleed
      const src = Array.isArray(mesh.material)
        ? (mesh.material[0] as THREE.MeshPhysicalMaterial)
        : (mesh.material as THREE.MeshPhysicalMaterial);
      const mat = new THREE.MeshPhysicalMaterial();
      if (src && src.isMaterial) {
        mat.color.copy(src.color ?? new THREE.Color("#111111"));
        mat.map = src.map ?? null;
        mat.normalMap = src.normalMap ?? null;
        if (src.normalScale) mat.normalScale.copy(src.normalScale);
        mat.roughnessMap = src.roughnessMap ?? null;
        mat.metalnessMap = src.metalnessMap ?? null;
        mat.aoMap = src.aoMap ?? null;
        mat.roughness = src.roughness ?? 0.6;
        mat.metalness = src.metalness ?? 0;
        mat.transparent = src.transparent ?? false;
        mat.opacity = src.opacity ?? 1;
        // carry glTF clearcoat / transmission through (plate, studs)
        if (typeof src.clearcoat === "number") mat.clearcoat = src.clearcoat;
        if (typeof src.transmission === "number" && src.transmission > 0) {
          mat.transmission = src.transmission;
          mat.thickness = 0.05;
        }
        mat.ior = typeof src.ior === "number" ? src.ior : 1.45;
      }
      mat.side = THREE.DoubleSide;
      mat.emissive.set(MOLDABLE.has(mesh.name) ? "#5D7F4C" : "#B9B9B4");
      mat.emissiveIntensity = 0;
      mesh.material = mat;

      // Preserve the FULL world transform (decals carry node rotations)
      const world = new THREE.Vector3();
      const quat = new THREE.Quaternion();
      const scl = new THREE.Vector3();
      mesh.matrixWorld.decompose(world, quat, scl);

      if (mesh.name === "FootForm_Heel") {
        footForm = mesh;
        formMaterial = mat;
        mat.transparent = true;
        mat.opacity = 0;
        mat.depthWrite = false;
        mesh.visible = false;
        root.add(mesh);
        mesh.position.copy(world);
        mesh.quaternion.copy(quat);
        mesh.scale.copy(scl);
        continue;
      }

      const underInsole =
        mesh.name.startsWith("Insole_") || mesh.name.startsWith("Pressure_Pad");
      const parent = underInsole ? insole : root;
      if (underInsole) world.sub(INSOLE_GROUP_BASE);
      parent.add(mesh);
      mesh.position.copy(world);
      mesh.quaternion.copy(quat);
      mesh.scale.copy(scl);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const managed: ManagedMaterial = {
        material: mat,
        baseOpacity: mat.transparent ? mat.opacity : 1,
        clips: true,
        shell: SHELL.has(mesh.name),
        structural: STRUCTURAL.has(mesh.name),
        moldable: MOLDABLE.has(mesh.name),
        decal: mesh.name.startsWith("Molvra_"),
      };
      entries.push({
        name: mesh.name,
        mesh,
        managed,
        base: mesh.position.clone(),
        group: underInsole ? "insole" : "root",
      });
    }
    root.add(insole);
    return { root, insole, entries, footForm, formMaterial };
  }, [scene]);

  useEffect(() => {
    const map = entriesRef.current;
    insoleRef.current = prepared.insole;
    heelFormRef.current = prepared.footForm;
    for (const entry of prepared.entries) {
      map.set(entry.name, entry);
      registerMesh(entry.name, entry.mesh);
    }
    return () => {
      for (const entry of prepared.entries) {
        map.delete(entry.name);
        unregisterMesh(entry.name);
      }
    };
  }, [prepared]);

  useCleatController({
    entries: entriesRef,
    insoleGroup: insoleRef,
    heelForm: heelFormRef,
    formMaterial: prepared.formMaterial,
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const comp = getComponentByMesh(e.object.name);
    if (!comp) return;
    const s = useExperienceStore.getState();
    s.select(s.selectedId === comp.id ? null : comp.id);
  };
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const comp = getComponentByMesh(e.object.name);
    if (comp) {
      useExperienceStore.getState().hover(comp.id);
      document.body.style.cursor = "pointer";
    }
  };
  const onOut = () => {
    useExperienceStore.getState().hover(null);
    document.body.style.cursor = "auto";
  };

  return (
    <primitive
      object={prepared.root}
      onClick={onClick}
      onPointerOver={onOver}
      onPointerOut={onOut}
    />
  );
}

export default function MolvraModel() {
  const [glbAvailable, setGlbAvailable] = useState<boolean | null>(null);
  const [url, setUrl] = useState(GLB_URL);

  useEffect(() => {
    let mounted = true;
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches;
    const chosen = isMobile ? GLB_URL_MOBILE : GLB_URL;
    checkGlbAvailable().then((ok) => {
      if (!mounted) return;
      setUrl(chosen);
      setGlbAvailable(ok);
      if (ok) useGLTF.preload(chosen, DRACO_PATH);
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (glbAvailable === null) return null;
  return glbAvailable ? <GlbCleat url={url} /> : <ProceduralCleat />;
}
