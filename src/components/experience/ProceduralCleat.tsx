"use client";

import { useRef } from "react";
import * as THREE from "three";
import { type ThreeEvent } from "@react-three/fiber";
import {
  getCleatResources,
  type MeshDef,
} from "@/lib/three/cleatResources";
import { registerMesh, unregisterMesh } from "@/lib/three/modelRegistry";
import { getComponentByMesh } from "@/data/materials";
import { useExperienceStore } from "@/store/experienceStore";
import {
  INSOLE_GROUP_BASE,
  useCleatController,
  type ControlledEntry,
} from "./useCleatController";

/**
 * The procedural development proxy of the MOLVRA cleat.
 *
 * Geometry, materials and textures come from the page-lifetime singleton
 * in /src/lib/three/cleatResources.ts — nothing here is created or
 * disposed per mount, so StrictMode double-invocation, Fast Refresh and
 * quality-tier re-renders can never leave meshes without materials
 * (the root cause of the old disappearing-shoe bug).
 *
 * Every component from /src/data/materials.ts is a separately named mesh
 * on a shared lofted last, so the experience code (labels, explode,
 * x-ray, selection) behaves identically when a production GLB replaces
 * this proxy. Internally labeled: development proxy, not the final model.
 */
export default function ProceduralCleat() {
  const resources = getCleatResources();
  const insoleRef = useRef<THREE.Group>(null);
  const heelFormRef = useRef<THREE.Mesh>(null);
  const entriesRef = useRef(new Map<string, ControlledEntry>());

  useCleatController({
    entries: entriesRef,
    insoleGroup: insoleRef,
    heelForm: heelFormRef,
    formMaterial: resources.formMaterial,
  });

  const handleClick = (name: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const comp = getComponentByMesh(name);
    if (!comp) return;
    const s = useExperienceStore.getState();
    s.select(s.selectedId === comp.id ? null : comp.id);
  };

  const handleOver = (name: string) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const comp = getComponentByMesh(name);
    if (comp) {
      useExperienceStore.getState().hover(comp.id);
      document.body.style.cursor = "pointer";
    }
  };

  const handleOut = () => {
    useExperienceStore.getState().hover(null);
    document.body.style.cursor = "auto";
  };

  const refFor = (def: MeshDef) => (mesh: THREE.Mesh | null) => {
    if (mesh) {
      const managed = resources.materials.get(def.name);
      if (managed) {
        entriesRef.current.set(def.name, {
          name: def.name,
          mesh,
          managed,
          base: new THREE.Vector3(...def.basePosition),
          group: def.group,
        });
      }
      registerMesh(def.name, mesh);
    } else {
      entriesRef.current.delete(def.name);
      unregisterMesh(def.name);
    }
  };

  const renderDef = (def: MeshDef) => {
    const managed = resources.materials.get(def.name);
    if (!managed) return null;
    return (
      <mesh
        key={def.name}
        name={def.name}
        ref={refFor(def)}
        geometry={def.geometry}
        material={managed.material}
        position={def.basePosition}
        castShadow
        receiveShadow
        onClick={handleClick(def.name)}
        onDoubleClick={handleClick(def.name)}
        onPointerOver={handleOver(def.name)}
        onPointerOut={handleOut}
      />
    );
  };

  return (
    <group name="MolvraCleat">
      {resources.defs.filter((def) => def.group === "root").map(renderDef)}
      <group
        ref={insoleRef}
        name="InsoleGroup"
        position={INSOLE_GROUP_BASE.toArray()}
      >
        {resources.defs.filter((def) => def.group === "insole").map(renderDef)}
      </group>
      <mesh
        ref={heelFormRef}
        name="FootForm_Heel"
        geometry={resources.footForms.heel}
        material={resources.formMaterial}
        visible={false}
      />
    </group>
  );
}
