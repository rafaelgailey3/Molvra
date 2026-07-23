import * as THREE from "three";
import {
  buildCollarBand,
  buildCollarTube,
  buildExtrudedFootprint,
  buildHeelDecalPatch,
  buildHeelFootForm,
  buildInsoleComfort,
  buildInsoleEva,
  buildInsoleFootForm,
  buildInsoleTopCover,
  buildLaces,
  buildPressurePad,
  buildShellPatch,
  buildSideDecalPatch,
  buildSoleDecalPlane,
  buildSoleplate,
  buildStuds,
  buildTongue,
  buildTorsionSpine,
  lengthX,
  mergeCompat,
} from "./cleatGeometry";
import {
  createMaterialRegistry,
  type MaterialRegistry,
} from "./materialFactory";

/**
 * Page-lifetime singleton for every geometry, material and texture of the
 * procedural cleat.
 *
 * WHY THIS EXISTS — the disappearing-shoe fix. The previous implementation
 * created these resources in a component useMemo and disposed + CLEARED the
 * registry in the effect cleanup. React StrictMode runs that cleanup once
 * at mount, so the memoized registry was left empty and every later
 * re-render (Fast Refresh, quality-tier change) mapped each mesh to an
 * undefined material and rendered nothing. Building the resources once at
 * module level makes every mount and re-render idempotent; the GPU copies
 * are released with the WebGL context, and the CPU copies are a few MB
 * that live exactly as long as the page.
 */

export type MeshDef = {
  name: string;
  geometry: THREE.BufferGeometry;
  basePosition: [number, number, number];
  group: "root" | "insole";
};

export type CleatResources = {
  defs: MeshDef[];
  materials: MaterialRegistry;
  clipPlane: THREE.Plane;
  formMaterial: THREE.MeshPhysicalMaterial;
  footForms: { heel: THREE.BufferGeometry; insole: THREE.BufferGeometry };
};

function buildMeshDefs(): MeshDef[] {
  const defs: MeshDef[] = [];
  const at = (
    name: string,
    geometry: THREE.BufferGeometry,
    basePosition: [number, number, number] = [0, 0, 0],
    group: "root" | "insole" = "root",
  ) => defs.push({ name, geometry, basePosition, group });

  /* Upper system ---------------------------------------------------- */
  at(
    "Upper_Shell",
    buildShellPatch({ t0: 0.015, t1: 0.99, s0: 0, s1: 1, tSteps: 76, sSteps: 56 }),
  );
  at(
    "Toe_Overlay",
    mergeCompat([
      buildShellPatch({
        t0: 0.79,
        t1: 0.995,
        s0: 0.03,
        s1: 0.97,
        offset: 0.011,
        tSteps: 24,
        sSteps: 36,
      }),
      // T-toe stem running back along the vamp centerline
      buildShellPatch({
        t0: 0.63,
        t1: 0.8,
        s0: 0.42,
        s1: 0.58,
        offset: 0.011,
        tSteps: 12,
        sSteps: 10,
      }),
    ]),
  );
  at(
    "Forefoot_Touch_Film",
    buildShellPatch({
      t0: 0.56,
      t1: 0.9,
      s0: 0.03,
      s1: 0.44,
      offset: 0.006,
      tSteps: 26,
      sSteps: 22,
    }),
  );
  at(
    "Support_Cage_Medial",
    buildShellPatch({
      t0: 0.3,
      t1: 0.63,
      s0: 0.06,
      s1: 0.34,
      offset: 0.007,
      tSteps: 22,
      sSteps: 16,
    }),
  );
  at(
    "Support_Cage_Lateral",
    buildShellPatch({
      t0: 0.3,
      t1: 0.63,
      s0: 0.66,
      s1: 0.94,
      offset: 0.007,
      tSteps: 22,
      sSteps: 16,
    }),
  );
  at(
    "Eyestay_Reinforcement",
    mergeCompat([
      buildShellPatch({
        t0: 0.32,
        t1: 0.75,
        s0: 0.0,
        s1: 0.07,
        offset: 0.009,
        tSteps: 24,
        sSteps: 6,
      }),
      buildShellPatch({
        t0: 0.32,
        t1: 0.75,
        s0: 0.93,
        s1: 1,
        offset: 0.009,
        tSteps: 24,
        sSteps: 6,
      }),
    ]),
  );
  at("Laces", buildLaces());
  at("Tongue_Outer", buildTongue(0));
  at("Tongue_Spacer_Mesh", buildTongue(-0.016));
  at("Collar_Outer", buildCollarBand(0.085));
  at("Collar_Foam", buildCollarTube(0.024, 0.96));
  at("Collar_Lining", buildCollarTube(0.018, 0.93));

  /* White heel structure -------------------------------------------- */
  // Curved front edge: full height at the rear, sweeping down toward the
  // sole as it runs forward — the reference's white quarter shape.
  at(
    "Heel_Counter_Rigid",
    buildShellPatch({
      t0: 0.005,
      t1: 0.3,
      s0: 0.05,
      s1: 0.95,
      offset: 0.015,
      tSteps: 30,
      sSteps: 40,
      sBounds: (t) => {
        const k = THREE.MathUtils.smoothstep(t, 0.1, 0.3) * 0.34;
        return [0.05 + k, 0.95 - k];
      },
    }),
  );
  at(
    "Heel_Insert_Moldable",
    buildShellPatch({
      t0: 0.01,
      t1: 0.21,
      s0: 0.16,
      s1: 0.84,
      offset: -0.022,
      tSteps: 22,
      sSteps: 30,
    }),
  );
  const padBulge =
    (t0: number, t1: number, s0: number, s1: number) =>
    (t: number, s: number) => {
      const ft = (t - t0) / (t1 - t0);
      const fs = (s - s0) / (s1 - s0);
      return -0.02 * Math.sin(ft * Math.PI) * Math.sin(fs * Math.PI);
    };
  at(
    "Heel_Pad_Medial",
    buildShellPatch({
      t0: 0.05,
      t1: 0.17,
      s0: 0.1,
      s1: 0.28,
      offset: -0.04,
      tSteps: 12,
      sSteps: 10,
      displace: padBulge(0.05, 0.17, 0.1, 0.28),
    }),
  );
  at(
    "Heel_Pad_Lateral",
    buildShellPatch({
      t0: 0.05,
      t1: 0.17,
      s0: 0.72,
      s1: 0.9,
      offset: -0.04,
      tSteps: 12,
      sSteps: 10,
      displace: padBulge(0.05, 0.17, 0.72, 0.9),
    }),
  );
  at(
    "Achilles_Pad",
    buildShellPatch({
      t0: 0.005,
      t1: 0.06,
      s0: 0.36,
      s1: 0.64,
      offset: -0.038,
      tSteps: 8,
      sSteps: 10,
      displace: padBulge(0.005, 0.06, 0.36, 0.64),
    }),
  );
  at(
    "Heel_Lining",
    buildShellPatch({
      t0: 0.005,
      t1: 0.25,
      s0: 0.08,
      s1: 0.92,
      offset: -0.055,
      tSteps: 24,
      sSteps: 32,
    }),
  );

  /* Chassis --------------------------------------------------------- */
  at("Soleplate_TPU", buildSoleplate(), [0, 0.02, 0]);
  at("Studs_Forefoot", buildStuds("forefoot"), [0, 0.02, 0]);
  at("Studs_Heel", buildStuds("heel"), [0, 0.02, 0]);
  at("Midfoot_Torsion_Spine", buildTorsionSpine(), [0, 0.02, 0]);
  at("Strobel_Board", buildExtrudedFootprint(0.01, 0.96, 0.98, 0.002), [
    0, 0.037, 0,
  ]);
  at("Upper_Plate_Bond", buildExtrudedFootprint(0.006, 1.0, 1.0, 0.001), [
    0, 0.0265, 0,
  ]);

  /* Footbed (own group so it can lift out of the shoe) --------------- */
  at("Insole_EVA_Moldable", buildInsoleEva(), [0, 0.03, 0], "insole");
  at("Insole_PU_Comfort", buildInsoleComfort(), [0, 0.05, 0], "insole");
  at("Insole_Top_Cover", buildInsoleTopCover(), [0, 0.058, 0], "insole");
  at(
    "Pressure_Pad_First_Metatarsal",
    buildPressurePad(),
    [lengthX(0.66) * 0.92, 0.053, -0.19],
    "insole",
  );
  at(
    "Pressure_Pad_Fifth_Metatarsal",
    buildPressurePad(),
    [lengthX(0.6) * 0.92, 0.053, 0.25],
    "insole",
  );
  at(
    "Pressure_Pad_Heel",
    buildPressurePad(0.1),
    [lengthX(0.12) * 0.92, 0.053, 0],
    "insole",
  );

  /* Brand decals ----------------------------------------------------- */
  at("Molvra_Logo_Lateral", buildSideDecalPatch(true));
  at("Molvra_Logo_Medial", buildSideDecalPatch(false));
  at("Molvra_Wordmark_Heel", buildHeelDecalPatch());
  at("Molvra_Logo_Sole", buildSoleDecalPlane());

  return defs;
}

let resources: CleatResources | null = null;

/** Lazily builds (once per page) and returns the shared cleat resources. */
export function getCleatResources(): CleatResources {
  if (!resources) {
    resources = {
      defs: buildMeshDefs(),
      materials: createMaterialRegistry(),
      clipPlane: new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.75),
      formMaterial: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F7F7F4"),
        roughness: 0.35,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
      footForms: { heel: buildHeelFootForm(), insole: buildInsoleFootForm() },
    };
  }
  return resources;
}
