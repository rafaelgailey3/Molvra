import * as THREE from "three";
import {
  foamTexture,
  grainTexture,
  heelWordmarkTexture,
  knitTexture,
  microTexture,
  perforationTexture,
  sideLogoTexture,
  soleLogoTexture,
  weaveTexture,
} from "./proceduralTextures";

/**
 * One physically-based material per mesh name, in the reference
 * colorway: near-black upper and collar, white heel counter and
 * soleplate/studs, restrained MOLVRA-green only on the fit system.
 *
 * Materials are created once per page (see cleatResources.ts) and kept
 * in a registry so the runtime (x-ray, ghosting, selection dimming,
 * clipping) can adjust them without hunting through the scene graph.
 */

export type ManagedMaterial = {
  material: THREE.MeshPhysicalMaterial;
  baseOpacity: number;
  /** participates in the lateral cutaway clipping plane */
  clips: boolean;
  /** treated as outer shell in x-ray mode (fades out) */
  shell: boolean;
  /** highlighted structural element in x-ray mode */
  structural: boolean;
  /** moldable fit-system part (green accent ramp) */
  moldable: boolean;
  /** alpha-textured brand decal — must always stay transparent */
  decal: boolean;
};

export type MaterialRegistry = Map<string, ManagedMaterial>;

const MOSS = "#5D7F4C";
const NEUTRAL = "#B9B9B4";

type Spec = {
  color: string;
  roughness: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  opacity?: number;
  emissive?: string;
  bump?: THREE.Texture | null;
  bumpScale?: number;
  map?: THREE.Texture | null;
  alphaMap?: THREE.Texture | null;
  clips?: boolean;
  shell?: boolean;
  structural?: boolean;
  moldable?: boolean;
  envMapIntensity?: number;
  polygonOffsetUnits?: number;
};

function make(spec: Spec): ManagedMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.color),
    roughness: spec.roughness,
    metalness: spec.metalness ?? 0.02,
    clearcoat: spec.clearcoat ?? 0,
    clearcoatRoughness: spec.clearcoatRoughness ?? 0.4,
    side: THREE.DoubleSide,
    envMapIntensity: spec.envMapIntensity ?? 0.7,
  });
  if (spec.map) material.map = spec.map;
  if (spec.bump) {
    material.bumpMap = spec.bump;
    material.bumpScale = spec.bumpScale ?? 0.0035;
  }
  material.emissive = new THREE.Color(spec.emissive ?? NEUTRAL);
  material.emissiveIntensity = 0;
  const baseOpacity = spec.opacity ?? 1;
  if (baseOpacity < 1) {
    material.transparent = true;
    material.opacity = baseOpacity;
  }
  if (spec.polygonOffsetUnits) {
    material.polygonOffset = true;
    material.polygonOffsetFactor = -1;
    material.polygonOffsetUnits = -spec.polygonOffsetUnits;
  }
  return {
    material,
    baseOpacity,
    clips: spec.clips ?? true,
    shell: spec.shell ?? false,
    structural: spec.structural ?? false,
    moldable: spec.moldable ?? false,
    decal: false,
  };
}

/** Transparent decal material carrying a brand texture. */
function makeDecal(map: THREE.Texture): ManagedMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    map,
    transparent: true,
    roughness: 0.5,
    metalness: 0.02,
    side: THREE.DoubleSide,
    envMapIntensity: 0.4,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: false,
  });
  material.emissive = new THREE.Color(NEUTRAL);
  material.emissiveIntensity = 0;
  return {
    material,
    baseOpacity: 1,
    clips: true,
    shell: true,
    structural: false,
    moldable: false,
    decal: true,
  };
}

export function createMaterialRegistry(): MaterialRegistry {
  const grain = grainTexture();
  const weave = weaveTexture();
  const foam = foamTexture();
  const perf = perforationTexture();
  const micro = microTexture();
  const knit = knitTexture();

  const registry: MaterialRegistry = new Map();

  /* Black upper system ---------------------------------------------- */
  registry.set(
    "Upper_Shell",
    make({
      color: "#0b0b0c",
      roughness: 0.56,
      bump: grain,
      bumpScale: 0.0045,
      shell: true,
    }),
  );
  registry.set(
    "Toe_Overlay",
    make({
      color: "#0a0a0b",
      roughness: 0.7,
      bump: grain,
      bumpScale: 0.006,
      shell: true,
    }),
  );
  registry.set(
    "Forefoot_Touch_Film",
    make({
      color: "#070708",
      roughness: 0.36,
      clearcoat: 0.3,
      clearcoatRoughness: 0.5,
      opacity: 0.55,
      bump: micro,
      bumpScale: 0.002,
      shell: true,
    }),
  );
  const cageSpec: Spec = {
    color: "#0d0d0f",
    roughness: 0.5,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55,
    structural: true,
    shell: true,
  };
  registry.set("Support_Cage_Medial", make(cageSpec));
  registry.set("Support_Cage_Lateral", make(cageSpec));
  registry.set("Eyestay_Reinforcement", make(cageSpec));
  registry.set(
    "Laces",
    make({
      color: "#0c0c0d",
      roughness: 0.82,
      bump: weave,
      bumpScale: 0.003,
      shell: true,
    }),
  );
  registry.set(
    "Tongue_Outer",
    make({
      color: "#0e0e0f",
      roughness: 0.72,
      bump: perf,
      bumpScale: 0.0035,
      shell: true,
    }),
  );
  registry.set(
    "Tongue_Spacer_Mesh",
    make({ color: "#161617", roughness: 0.92, bump: foam, bumpScale: 0.005 }),
  );
  registry.set(
    "Collar_Outer",
    make({
      color: "#0b0b0c",
      roughness: 0.85,
      bump: knit,
      bumpScale: 0.006,
      shell: true,
    }),
  );
  registry.set(
    "Collar_Foam",
    make({ color: "#191919", roughness: 0.95, bump: foam }),
  );
  registry.set(
    "Collar_Lining",
    make({ color: "#201f1d", roughness: 0.88, bump: weave }),
  );

  /* White heel structure -------------------------------------------- */
  registry.set(
    "Heel_Counter_Rigid",
    make({
      color: "#edebe4",
      roughness: 0.34,
      clearcoat: 0.3,
      clearcoatRoughness: 0.42,
      structural: true,
      shell: true,
      envMapIntensity: 0.8,
    }),
  );
  registry.set(
    "Heel_Insert_Moldable",
    make({
      color: "#39592d",
      roughness: 0.42,
      clearcoat: 0.15,
      opacity: 0.85,
      emissive: MOSS,
      moldable: true,
      structural: true,
    }),
  );
  const padSpec: Spec = {
    color: "#1d1d1e",
    roughness: 0.95,
    bump: foam,
    bumpScale: 0.006,
  };
  registry.set("Heel_Pad_Medial", make(padSpec));
  registry.set("Heel_Pad_Lateral", make(padSpec));
  registry.set("Achilles_Pad", make(padSpec));
  registry.set(
    "Heel_Lining",
    make({ color: "#232220", roughness: 0.86, bump: weave, bumpScale: 0.003 }),
  );

  /* Footbed ---------------------------------------------------------- */
  registry.set(
    "Insole_Top_Cover",
    make({
      color: "#141415",
      roughness: 0.85,
      bump: perf,
      bumpScale: 0.004,
      clips: false,
    }),
  );
  registry.set(
    "Insole_PU_Comfort",
    make({
      color: "#1e1e1f",
      roughness: 0.96,
      bump: foam,
      bumpScale: 0.006,
      clips: false,
    }),
  );
  registry.set(
    "Insole_EVA_Moldable",
    make({
      color: "#2c2c2e",
      roughness: 0.6,
      bump: foam,
      bumpScale: 0.004,
      clips: false,
    }),
  );
  const ppadSpec: Spec = {
    color: "#46543e",
    roughness: 0.9,
    bump: foam,
    emissive: MOSS,
    moldable: true,
    clips: false,
  };
  registry.set("Pressure_Pad_First_Metatarsal", make(ppadSpec));
  registry.set("Pressure_Pad_Fifth_Metatarsal", make(ppadSpec));
  registry.set("Pressure_Pad_Heel", make(ppadSpec));

  /* Chassis ---------------------------------------------------------- */
  registry.set(
    "Strobel_Board",
    make({ color: "#1e1e20", roughness: 0.9, bump: weave, bumpScale: 0.002 }),
  );
  registry.set(
    "Upper_Plate_Bond",
    make({
      color: "#d8d4c8",
      roughness: 0.3,
      opacity: 0.35,
      clips: false,
    }),
  );
  registry.set(
    "Midfoot_Torsion_Spine",
    make({
      color: "#101012",
      roughness: 0.4,
      metalness: 0.08,
      clearcoat: 0.3,
      structural: true,
    }),
  );
  registry.set(
    "Soleplate_TPU",
    make({
      color: "#f0eee7",
      roughness: 0.3,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
      structural: true,
      envMapIntensity: 0.85,
    }),
  );
  const studSpec: Spec = {
    color: "#f0eee7",
    roughness: 0.32,
    clearcoat: 0.45,
    clearcoatRoughness: 0.32,
    structural: true,
    envMapIntensity: 0.8,
  };
  registry.set("Studs_Forefoot", make(studSpec));
  registry.set("Studs_Heel", make(studSpec));

  /* Brand decals ----------------------------------------------------- */
  registry.set("Molvra_Logo_Lateral", makeDecal(sideLogoTexture(false)));
  registry.set("Molvra_Logo_Medial", makeDecal(sideLogoTexture(true)));
  registry.set("Molvra_Wordmark_Heel", makeDecal(heelWordmarkTexture()));
  registry.set("Molvra_Logo_Sole", makeDecal(soleLogoTexture()));

  return registry;
}

export function disposeMaterialRegistry(registry: MaterialRegistry): void {
  for (const managed of registry.values()) managed.material.dispose();
  registry.clear();
}
