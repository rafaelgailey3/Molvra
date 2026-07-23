import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Merge helper that tolerates mixed indexed / non-indexed inputs
 * (ExtrudeGeometry is non-indexed; Box/Tube/Cylinder are indexed) and
 * strips non-shared attributes so mergeGeometries never bails.
 */
export function mergeCompat(
  geos: THREE.BufferGeometry[],
): THREE.BufferGeometry {
  const prepped = geos.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    for (const key of Object.keys(ng.attributes)) {
      if (key !== "position" && key !== "normal" && key !== "uv") {
        ng.deleteAttribute(key);
      }
    }
    if (!ng.attributes.uv) {
      const count = ng.attributes.position.count;
      ng.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2),
      );
    }
    return ng;
  });
  const merged = mergeGeometries(prepped, false);
  merged.computeVertexNormals();
  return merged;
}

/**
 * Procedural proxy geometry for the Molvra cleat.
 *
 * The shoe is described as a lofted surface: a footprint/height/throat
 * profile along the length of the shoe (t: 0 = heel, 1 = toe) and a
 * cross-section ring at every station (s: 0 = top-medial throat edge,
 * 0.5 = under the foot, 1 = top-lateral throat edge). Every named
 * component is a patch of that shared surface, an offset of it, or a
 * sweep along one of its edges — which keeps all parts in perfect
 * registration, like a real lasted shoe.
 *
 * Axes: +X toe, +Y up, +Z lateral. This is a development proxy, not a
 * production-accurate model — see /docs/BLENDER_MODEL_BRIEF.md.
 */

/* ------------------------------------------------------------------ */
/* 1D profile interpolation                                            */
/* ------------------------------------------------------------------ */

type ControlPoint = [number, number];

function makeProfile(points: ControlPoint[]): (t: number) => number {
  return (t: number) => {
    const n = points.length;
    if (t <= points[0][0]) return points[0][1];
    if (t >= points[n - 1][0]) return points[n - 1][1];
    let i = 0;
    while (i < n - 2 && points[i + 1][0] < t) i++;
    const [t0, v0] = points[i];
    const [t1, v1] = points[i + 1];
    const u = (t - t0) / (t1 - t0);
    // Hermite with central-difference tangents for smooth C1 profiles
    const m0 =
      i > 0
        ? (v1 - points[i - 1][1]) / (t1 - points[i - 1][0])
        : (v1 - v0) / (t1 - t0);
    const m1 =
      i < n - 2
        ? (points[i + 2][1] - v0) / (points[i + 2][0] - t0)
        : (v1 - v0) / (t1 - t0);
    const h = t1 - t0;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * v0 +
      (u3 - 2 * u2 + u) * h * m0 +
      (-2 * u3 + 3 * u2) * v1 +
      (u3 - u2) * h * m1
    );
  };
}

export const SHOE_LENGTH = { heelX: -1.35, toeX: 1.55 };

export const lengthX = (t: number) =>
  SHOE_LENGTH.heelX + (SHOE_LENGTH.toeX - SHOE_LENGTH.heelX) * t;

/** Outsole half-width along the shoe. Narrow waist, wide ball, tapered toe. */
export const halfWidth = makeProfile([
  [0, 0.07],
  [0.05, 0.26],
  [0.14, 0.385],
  [0.28, 0.39],
  [0.44, 0.365],
  [0.6, 0.44],
  [0.74, 0.495],
  [0.86, 0.45],
  [0.95, 0.28],
  [1, 0.06],
]);

/** Height of the upper's top line (collar / throat / vamp). */
export const topHeight = makeProfile([
  [0, 0.5],
  [0.07, 0.62],
  [0.18, 0.58],
  [0.32, 0.53],
  [0.48, 0.47],
  [0.64, 0.4],
  [0.78, 0.32],
  [0.9, 0.22],
  [1, 0.1],
]);

/** Half-width of the top opening (ankle collar into lace throat).0 = closed vamp. */
export const topGap = makeProfile([
  [0, 0.13],
  [0.1, 0.165],
  [0.24, 0.155],
  [0.4, 0.125],
  [0.58, 0.1],
  [0.7, 0.06],
  [0.78, 0],
  [1, 0],
]);

/** Y of the feather line (where the upper meets the plate). Adds toe spring. */
export function soleTopY(t: number): number {
  let y = 0.02;
  if (t > 0.82) y += (t - 0.82) ** 2 * 2.6;
  if (t < 0.07) y += (0.07 - t) ** 2 * 5;
  return y;
}

/* ------------------------------------------------------------------ */
/* Cross-section / surface                                             */
/* ------------------------------------------------------------------ */

const _v = new THREE.Vector3();

/**
 * Half cross-section, from under the foot (q = 0) to the top edge (q = 1),
 * in local (z, y) at station t. Bottom run, feather, then a wall bezier
 * that bulges near the sole and tucks in toward the throat.
 */
function halfSection(t: number, q: number): { z: number; y: number } {
  const w = halfWidth(t) * 0.985;
  const yb = soleTopY(t);
  const h = Math.max(topHeight(t), yb + 0.06);
  const g = topGap(t);

  const BOTTOM = 0.22;
  if (q <= BOTTOM) {
    const u = q / BOTTOM;
    return { z: w * 0.9 * u, y: yb + 0.008 * u };
  }
  const u = (q - BOTTOM) / (1 - BOTTOM);
  // Cubic bezier for the wall
  const p0z = w * 0.9;
  const p0y = yb + 0.008;
  const c1z = w * 1.06;
  const c1y = yb + (h - yb) * 0.34;
  const c2z = g + (w - g) * 0.22;
  const c2y = h - (h - yb) * 0.1;
  const p3z = g;
  const p3y = h;
  const iu = 1 - u;
  const z =
    iu * iu * iu * p0z + 3 * iu * iu * u * c1z + 3 * iu * u * u * c2z + u * u * u * p3z;
  const y =
    iu * iu * iu * p0y + 3 * iu * iu * u * c1y + 3 * iu * u * u * c2y + u * u * u * p3y;
  return { z, y };
}

/** Point on the upper surface. s: 0 top-medial → 0.5 bottom → 1 top-lateral. */
export function surfacePoint(
  t: number,
  s: number,
  out?: THREE.Vector3,
): THREE.Vector3 {
  const target = out ?? new THREE.Vector3();
  const lateral = s >= 0.5;
  const q = lateral ? (s - 0.5) * 2 : (0.5 - s) * 2;
  const { z, y } = halfSection(t, q);
  target.set(lengthX(t), y, lateral ? z : -z);
  return target;
}

const _pa = new THREE.Vector3();
const _pb = new THREE.Vector3();
const _pc = new THREE.Vector3();
const _pd = new THREE.Vector3();
const _dt = new THREE.Vector3();
const _ds = new THREE.Vector3();

/** Outward surface normal via finite differences. */
export function surfaceNormal(
  t: number,
  s: number,
  out?: THREE.Vector3,
): THREE.Vector3 {
  const target = out ?? new THREE.Vector3();
  const e = 0.004;
  const t0 = Math.max(0.001, t - e);
  const t1 = Math.min(0.999, t + e);
  const s0 = Math.max(0.001, s - e);
  const s1 = Math.min(0.999, s + e);
  surfacePoint(t1, s, _pa);
  surfacePoint(t0, s, _pb);
  surfacePoint(t, s1, _pc);
  surfacePoint(t, s0, _pd);
  _dt.subVectors(_pa, _pb);
  _ds.subVectors(_pc, _pd);
  target.crossVectors(_ds, _dt).normalize();
  // Ensure the normal points away from the section centroid
  surfacePoint(t, s, _v);
  const cy = (soleTopY(t) + topHeight(t)) * 0.5;
  const rx = 0;
  const ry = _v.y - cy;
  const rz = _v.z - rx;
  if (target.y * ry + target.z * rz < 0 && s > 0.05 && s < 0.95) {
    target.negate();
  }
  if (s <= 0.05 || s >= 0.95) {
    // Near the throat edges bias slightly outward/up for stable offsets
    if (target.y < 0) target.negate();
  }
  return target;
}

/* ------------------------------------------------------------------ */
/* Patch builder                                                       */
/* ------------------------------------------------------------------ */

export type PatchOptions = {
  t0: number;
  t1: number;
  s0: number;
  s1: number;
  tSteps?: number;
  sSteps?: number;
  /** push along surface normal (positive = outside the shoe) */
  offset?: number;
  /** optional per-t override of the s range, for shaped patches */
  sBounds?: (t: number) => [number, number];
  /** optional extra displacement, e.g. pad bulges */
  displace?: (t: number, s: number, n: THREE.Vector3) => number;
  /** map UVs 0..1 across the patch (for decals) instead of tiling */
  uv01?: boolean;
};

export function buildShellPatch(opts: PatchOptions): THREE.BufferGeometry {
  const {
    t0,
    t1,
    s0,
    s1,
    tSteps = 48,
    sSteps = 40,
    offset = 0,
    sBounds,
    displace,
    uv01 = false,
  } = opts;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i <= tSteps; i++) {
    const ft = i / tSteps;
    const t = t0 + (t1 - t0) * ft;
    let sa = s0;
    let sb = s1;
    if (sBounds) [sa, sb] = sBounds(t);
    for (let j = 0; j <= sSteps; j++) {
      const fs = j / sSteps;
      const s = sa + (sb - sa) * fs;
      surfacePoint(t, s, p);
      surfaceNormal(t, s, n);
      let d = offset;
      if (displace) d += displace(t, s, n);
      p.addScaledVector(n, d);
      positions.push(p.x, p.y, p.z);
      if (uv01) uvs.push(ft, fs);
      else uvs.push(ft * 4, fs * 2);
    }
  }
  const cols = sSteps + 1;
  for (let i = 0; i < tSteps; i++) {
    for (let j = 0; j < sSteps; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Footprint shapes and extrusions                                     */
/* ------------------------------------------------------------------ */

export function footprintShape(scale = 1, widthScale = 1): THREE.Shape {
  const shape = new THREE.Shape();
  const N = 64;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    pts.push([lengthX(t) * scale, halfWidth(t) * widthScale * scale]);
  }
  for (let i = N; i >= 0; i--) {
    const t = i / N;
    pts.push([lengthX(t) * scale, -halfWidth(t) * widthScale * scale]);
  }
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  return shape;
}

/**
 * Extrudes the footprint downward: top face at y = 0, bottom at y = -depth.
 * Shape-plane y maps to world +z (lateral).
 */
export function buildExtrudedFootprint(
  depth: number,
  scale = 1,
  widthScale = 1,
  bevel = 0.012,
): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(footprintShape(scale, widthScale), {
    depth: Math.max(0.002, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    steps: 1,
  });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, bevel > 0 ? bevel : 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Soleplate, spine, studs                                             */
/* ------------------------------------------------------------------ */

export function buildSoleplate(): THREE.BufferGeometry {
  // Slim plate that follows the upper's footprint closely — no tray lip.
  const plate = buildExtrudedFootprint(0.055, 1.0, 1.015, 0.01);
  // Reinforcement ribs through the midfoot underside
  const ribs: THREE.BufferGeometry[] = [];
  for (const zf of [-0.45, 0.45]) {
    const rib = new THREE.BoxGeometry(0.7, 0.016, 0.038);
    const t = 0.36;
    rib.translate(lengthX(t), -0.055, zf * halfWidth(t) * 0.55);
    ribs.push(rib);
  }
  return mergeCompat([plate, ...ribs]);
}

/**
 * The PEBA reinforcement: a Y-shaped web under the midfoot, visible as a
 * dark rib against the white plate (as in the reference outsole view).
 */
export function buildTorsionSpine(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const spine = (x0: number, z0: number, x1: number, z1: number, w: number) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const geo = new THREE.BoxGeometry(len, 0.018, w);
    geo.rotateY(-Math.atan2(dz, dx));
    geo.translate((x0 + x1) / 2, -0.062, (z0 + z1) / 2);
    return geo;
  };
  // Stem through the waist, forking toward the forefoot stud rows
  parts.push(spine(lengthX(0.16), 0, lengthX(0.44), 0, 0.07));
  parts.push(spine(lengthX(0.44), 0, lengthX(0.62), 0.19, 0.05));
  parts.push(spine(lengthX(0.44), 0, lengthX(0.62), -0.18, 0.05));
  return mergeCompat(parts);
}

const FOREFOOT_STUDS: Array<{ t: number; zf: number }> = [
  { t: 0.93, zf: 0.34 },
  { t: 0.93, zf: -0.32 },
  { t: 0.82, zf: 0.68 },
  { t: 0.82, zf: -0.64 },
  { t: 0.7, zf: 0.74 },
  { t: 0.7, zf: -0.7 },
  { t: 0.63, zf: 0.06 },
];

const HEEL_STUDS: Array<{ t: number; zf: number }> = [
  { t: 0.06, zf: 0.42 },
  { t: 0.06, zf: -0.42 },
  { t: 0.17, zf: 0.66 },
  { t: 0.17, zf: -0.64 },
];

export function buildStuds(kind: "forefoot" | "heel"): THREE.BufferGeometry {
  const list = kind === "forefoot" ? FOREFOOT_STUDS : HEEL_STUDS;
  const parts: THREE.BufferGeometry[] = [];
  for (const stud of list) {
    // Conical FG studs with a soft shoulder — no blades, no copies.
    const cone = new THREE.CylinderGeometry(0.03, 0.056, 0.1, 16, 1);
    const base = new THREE.CylinderGeometry(0.06, 0.068, 0.022, 16, 1);
    const x = lengthX(stud.t);
    const z = stud.zf * halfWidth(stud.t) * 0.8;
    cone.translate(x, -0.115, z);
    base.translate(x, -0.072, z);
    parts.push(cone, base);
  }
  return mergeCompat(parts);
}

/* ------------------------------------------------------------------ */
/* Collar, tongue, laces                                               */
/* ------------------------------------------------------------------ */

export function collarCurve(tFront = 0.36): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const steps = 14;
  // Medial edge, front → heel
  for (let i = 0; i <= steps; i++) {
    const t = tFront - (tFront - 0.03) * (i / steps);
    pts.push(surfacePoint(t, 0).clone());
  }
  // Around the back of the ankle opening
  const g = topGap(0.02);
  const hTop = topHeight(0.02);
  for (let i = 1; i < 8; i++) {
    const a = i / 8;
    const z = -g * Math.cos(a * Math.PI);
    const x = lengthX(0.03) - Math.sin(a * Math.PI) * 0.1;
    pts.push(new THREE.Vector3(x, hTop, z));
  }
  // Lateral edge, heel → front
  for (let i = 0; i <= steps; i++) {
    const t = 0.03 + (tFront - 0.03) * (i / steps);
    pts.push(surfacePoint(t, 1).clone());
  }
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
}

export function buildCollarTube(
  radius: number,
  shrink = 1,
): THREE.BufferGeometry {
  const curve = collarCurve();
  const geo = new THREE.TubeGeometry(curve, 90, radius, 10, false);
  if (shrink !== 1) geo.scale(1, 1, shrink);
  geo.computeVertexNormals();
  return geo;
}

export function buildTongue(offset = 0): THREE.BufferGeometry {
  const t0 = 0.27;
  const t1 = 0.79;
  const tSteps = 30;
  const uSteps = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const e0 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let i = 0; i <= tSteps; i++) {
    const ft = i / tSteps;
    const t = t0 + (t1 - t0) * ft;
    const tc = Math.max(t, 0.31);
    surfacePoint(tc, 0, e0);
    surfacePoint(tc, 1, e1);
    // Rear of tongue rises and flares slightly above the collar line
    const rearLift = t < 0.33 ? (0.33 - t) * 1.5 : 0;
    const flare = 1 + Math.max(0, 0.36 - t) * 1.1;
    for (let j = 0; j <= uSteps; j++) {
      const u = j / uSteps;
      p.lerpVectors(e0, e1, u);
      p.z *= flare;
      p.y += 0.02 + 0.045 * Math.sin(u * Math.PI) + rearLift + offset;
      positions.push(p.x, p.y, p.z);
      uvs.push(ft * 2, u);
    }
  }
  const cols = uSteps + 1;
  for (let i = 0; i < tSteps; i++) {
    for (let j = 0; j < uSteps; j++) {
      const a = i * cols + j;
      indices.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildLaces(): THREE.BufferGeometry {
  const stations = [0.38, 0.46, 0.54, 0.62, 0.7];
  const parts: THREE.BufferGeometry[] = [];
  const mid = new THREE.Vector3();
  for (let i = 0; i < stations.length - 1; i++) {
    const ta = stations[i];
    const tb = stations[i + 1];
    for (const flip of [false, true]) {
      const a = surfacePoint(ta, flip ? 1 : 0).clone();
      const b = surfacePoint(tb, flip ? 0 : 1).clone();
      a.y += 0.012;
      b.y += 0.012;
      mid.lerpVectors(a, b, 0.5);
      mid.y += 0.075;
      const curve = new THREE.CatmullRomCurve3([a, mid.clone(), b]);
      parts.push(new THREE.TubeGeometry(curve, 12, 0.0145, 7, false));
    }
  }
  // Top horizontal run at the last eyelets
  const ta = surfacePoint(0.73, 0).clone();
  const tb = surfacePoint(0.73, 1).clone();
  ta.y += 0.012;
  tb.y += 0.012;
  mid.lerpVectors(ta, tb, 0.5);
  mid.y += 0.06;
  parts.push(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([ta, mid.clone(), tb]),
      10,
      0.0145,
      7,
      false,
    ),
  );
  return mergeCompat(parts);
}

/* ------------------------------------------------------------------ */
/* Brand decal patches                                                 */
/* ------------------------------------------------------------------ */

/**
 * A curved decal patch over the side wall, carrying the MOLVRA mark as
 * an alpha texture (white mark on the black upper, as in the reference).
 * `lateral` selects the +Z wall; the medial patch mirrors its texture.
 */
export function buildSideDecalPatch(lateral: boolean): THREE.BufferGeometry {
  const geo = buildShellPatch({
    t0: 0.3,
    t1: 0.62,
    s0: lateral ? 0.68 : 0.12,
    s1: lateral ? 0.88 : 0.32,
    offset: 0.006,
    tSteps: 26,
    sSteps: 18,
    uv01: true,
  });
  if (!lateral) {
    // Flip U so the mark reads heel→toe on the medial wall too.
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    uv.needsUpdate = true;
  }
  return geo;
}

/** Decal patch on the white heel counter for the black MOLVRA lockup. */
export function buildHeelDecalPatch(): THREE.BufferGeometry {
  const geo = buildShellPatch({
    t0: 0.008,
    t1: 0.1,
    s0: 0.3,
    s1: 0.7,
    offset: 0.021,
    tSteps: 12,
    sSteps: 16,
    uv01: true,
  });
  // The patch's U axis runs heel→toe (nearly vertical on the back wall);
  // rotate the mapping so the lockup reads horizontally across the heel.
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    uv.setXY(i, v, u);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Flat decal under the soleplate for the black outsole lockup. */
export function buildSoleDecalPlane(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1.05, 1.05);
  // Face downward; U along shoe length, V across width.
  geo.rotateX(Math.PI / 2);
  geo.rotateY(Math.PI / 2);
  geo.translate(lengthX(0.38), -0.068, 0);
  return geo;
}

/* ------------------------------------------------------------------ */
/* Collar band                                                         */
/* ------------------------------------------------------------------ */

/**
 * Knit collar: a ribbon swept along the throat/ankle opening, rising
 * above the upper's top line with a slight inward lean — reads as a low
 * sock collar rather than piping.
 */
export function buildCollarBand(
  height = 0.085,
  offset = 0,
): THREE.BufferGeometry {
  const curve = collarCurve();
  const pts = curve.getSpacedPoints(120);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rows = 4;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    // Inward lean: pull the top edge toward the ankle center line
    for (let r = 0; r <= rows; r++) {
      const f = r / rows;
      const y = p.y - 0.025 + f * height;
      const lean = 1 - f * 0.16;
      positions.push(p.x, y + offset, p.z * lean);
      uvs.push(i / (pts.length - 1) * 6, f);
    }
  }
  const cols = rows + 1;
  for (let i = 0; i < pts.length - 1; i++) {
    for (let r = 0; r < rows; r++) {
      const a = i * cols + r;
      indices.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Foot forms (concept visualization aids)                             */
/* ------------------------------------------------------------------ */

export function buildHeelFootForm(): THREE.BufferGeometry {
  const heel = new THREE.SphereGeometry(0.3, 24, 18);
  heel.scale(1.05, 1.1, 0.78);
  heel.translate(lengthX(0.11), 0.34, 0);
  const ankle = new THREE.CylinderGeometry(0.14, 0.2, 0.55, 18);
  ankle.translate(lengthX(0.13), 0.75, 0);
  return mergeCompat([heel, ankle]);
}

export function buildInsoleFootForm(): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(footprintShape(0.86, 0.82), {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.09,
    bevelSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.1, 0);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Insole stack                                                        */
/* ------------------------------------------------------------------ */

export function buildInsoleEva(): THREE.BufferGeometry {
  const base = buildExtrudedFootprint(0.03, 0.92, 0.88, 0.006);
  // Heel-cup rim: a swept tube around the rear perimeter
  const pts: THREE.Vector3[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const a = i / steps;
    // Sweep around the heel from lateral t=0.24 to medial t=0.24
    let t: number;
    let side: number;
    if (a < 0.4) {
      t = 0.24 - (0.24 - 0.02) * (a / 0.4);
      side = 1;
    } else if (a < 0.6) {
      const b = (a - 0.4) / 0.2;
      t = 0.02;
      side = Math.cos(b * Math.PI);
    } else {
      t = 0.02 + (0.24 - 0.02) * ((a - 0.6) / 0.4);
      side = -1;
    }
    const w = halfWidth(t) * 0.88 * 0.92;
    pts.push(
      new THREE.Vector3(
        lengthX(t) * 0.92,
        0.028 + Math.min(1, a * 5, (1 - a) * 5) * 0.01,
        side * w * (a < 0.4 || a > 0.6 ? 1 : Math.abs(side)),
      ),
    );
  }
  const rim = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.3),
    40,
    0.032,
    8,
    false,
  );
  return mergeCompat([base, rim]);
}

export function buildInsoleComfort(): THREE.BufferGeometry {
  return buildExtrudedFootprint(0.02, 0.9, 0.85, 0.005);
}

export function buildInsoleTopCover(): THREE.BufferGeometry {
  return buildExtrudedFootprint(0.008, 0.905, 0.86, 0.003);
}

export function buildPressurePad(radius = 0.085): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.12, 0.014, 20);
  geo.computeVertexNormals();
  return geo;
}
