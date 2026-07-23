/**
 * Central registry for every material component of the MOLVRA cleat.
 *
 * All label copy, mesh-name mapping, explode behavior and per-component
 * camera focus data lives here. React components must never hardcode
 * component text — they read from this registry.
 *
 * Every `shortDescription` is the product-approved explanation and must
 * stay at EIGHT WORDS OR FEWER (enforced by the Playwright suite).
 *
 * Mesh names match /docs/MODEL_MESH_SCHEMA.md exactly, so a production
 * GLB whose nodes use these names replaces the procedural proxy without
 * touching application code.
 */

export type ComponentCategory = "fit" | "comfort" | "performance" | "traction";

export type MaterialComponent = {
  id: string;
  meshNames: string[];
  title: string;
  categoryLabel: string;
  category: ComponentCategory;
  /** Product explanation — eight words or fewer. */
  shortDescription: string;
  technicalDescription: string;
  material: string;
  location: string;
  function: string;
  moldable: boolean;
  /** Labeled while the exterior is closed. */
  exteriorLabel: boolean;
  /** Labeled in x-ray / exploded construction views. */
  interiorLabel: boolean;
  labelAnchor: [number, number, number];
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
  explodeDirection: [number, number, number];
  explodeDistance: number;
};

export const CATEGORY_TITLES: Record<ComponentCategory, string> = {
  fit: "Fit system",
  comfort: "Comfort",
  performance: "Upper & structure",
  traction: "Platform & traction",
};

export const MATERIAL_COMPONENTS: MaterialComponent[] = [
  {
    id: "upper",
    meshNames: [
      "Upper_Shell",
      "Forefoot_Touch_Film",
      "Support_Cage_Medial",
      "Support_Cage_Lateral",
      "Eyestay_Reinforcement",
    ],
    title: "Engineered microfiber upper",
    categoryLabel: "Upper",
    category: "performance",
    shortDescription: "Thin touch with durable, consistent ball control.",
    technicalDescription:
      "A near-black engineered microfiber with a fine grain and bonded TPU films at the eyestay and midfoot walls. Panel tension is tuned zone by zone so the forefoot stays supple for ball contact while the midfoot holds shape under lace tension.",
    material: "Engineered synthetic microfiber with bonded TPU films",
    location: "Forefoot, midfoot and both side walls",
    function: "Contains the foot and defines ball contact",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: false,
    labelAnchor: [0.35, 0.42, 0.44],
    cameraTarget: [0.2, 0.32, 0],
    cameraPosition: [1.4, 0.7, 2.6],
    explodeDirection: [0.1, 1, 0],
    explodeDistance: 0.95,
  },
  {
    id: "collar",
    meshNames: ["Collar_Outer"],
    title: "High-tenacity knit collar",
    categoryLabel: "Collar",
    category: "comfort",
    shortDescription: "Flexible lockdown without restricting natural ankle movement.",
    technicalDescription:
      "A high-tenacity knit band around the ankle opening. The knit stretches enough for easy entry and free ankle motion, then recovers to seat the heel — without the bulk of a padded tube collar.",
    material: "High-tenacity performance knit",
    location: "Around the ankle opening",
    function: "Secure, unrestrictive ankle interface",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: false,
    labelAnchor: [-0.85, 0.72, 0.2],
    cameraTarget: [-0.7, 0.55, 0],
    cameraPosition: [-1.4, 1.3, 2.0],
    explodeDirection: [-0.1, 1, 0.05],
    explodeDistance: 1.2,
  },
  {
    id: "tongue",
    meshNames: ["Tongue_Outer", "Tongue_Spacer_Mesh"],
    title: "Engineered mesh tongue",
    categoryLabel: "Tongue",
    category: "comfort",
    shortDescription: "Distributes lace pressure while preserving breathability.",
    technicalDescription:
      "A slim two-layer tongue: an engineered mesh face over a 3D spacer mesh. The spacer layer spreads lace pressure across the instep and keeps an air path over the foot, at a fraction of the volume of a foam tongue.",
    material: "Engineered mesh over 3D spacer mesh",
    location: "Under the laces, across the instep",
    function: "Pressure distribution and airflow",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: true,
    labelAnchor: [-0.1, 0.66, -0.05],
    cameraTarget: [-0.05, 0.5, 0],
    cameraPosition: [0.9, 1.5, 1.5],
    explodeDirection: [-0.05, 1, 0],
    explodeDistance: 1.4,
  },
  {
    id: "laces",
    meshNames: ["Laces"],
    title: "Polyester performance laces",
    categoryLabel: "Lockdown",
    category: "performance",
    shortDescription: "Lightweight tension for secure, adjustable lockdown.",
    technicalDescription:
      "Flat woven polyester laces in reinforced channels. The flat profile spreads tension across a wider band and resists loosening through repeated sprints; lacing pattern stays fully player-adjustable.",
    material: "Flat woven polyester",
    location: "Across the instep, through reinforced channels",
    function: "Player-controlled closure",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: false,
    labelAnchor: [0.3, 0.62, 0.05],
    cameraTarget: [0.25, 0.5, 0],
    cameraPosition: [1.3, 1.5, 1.6],
    explodeDirection: [0, 1, 0],
    explodeDistance: 1.6,
  },
  {
    id: "lining",
    meshNames: ["Heel_Lining", "Collar_Lining"],
    title: "Hydrophobic microfiber lining",
    categoryLabel: "Lining",
    category: "comfort",
    shortDescription: "Manages moisture while reducing friction against skin.",
    technicalDescription:
      "A hydrophobic, low-friction microfiber covering the interior heel and collar surfaces. It reduces shear against the sock and sheds moisture quickly between sessions.",
    material: "Hydrophobic low-friction microfiber",
    location: "Interior heel and collar surfaces",
    function: "Low-friction, fast-drying interior",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [-0.95, 0.42, -0.2],
    cameraTarget: [-0.9, 0.35, 0],
    cameraPosition: [-2.2, 0.9, -1.6],
    explodeDirection: [-0.3, 1, 0],
    explodeDistance: 0.9,
  },
  {
    id: "collar-foam",
    meshNames: ["Collar_Foam"],
    title: "Open-cell PU collar foam",
    categoryLabel: "Padding",
    category: "comfort",
    shortDescription: "Cushions pressure and resists long-term compression.",
    technicalDescription:
      "A thin open-cell polyurethane foam core inside the collar. Open cells keep cushioning consistent over time instead of packing out after a handful of sessions.",
    material: "Thin open-cell PU foam",
    location: "Inside the collar, around the ankle",
    function: "Durable ankle-opening cushioning",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [-0.8, 0.62, -0.18],
    cameraTarget: [-0.7, 0.5, 0],
    cameraPosition: [-1.6, 1.2, -1.8],
    explodeDirection: [-0.1, 1, 0],
    explodeDistance: 1.0,
  },
  {
    id: "heel-counter",
    meshNames: ["Heel_Counter_Rigid"],
    title: "Firm TPU heel counter",
    categoryLabel: "Structure",
    category: "performance",
    shortDescription: "Stabilizes the heel during cuts and acceleration.",
    technicalDescription:
      "A firm molded TPU shell forming the white structural cup around the outside of the heel. It never molds: it is the fixed reference the thermoformable fit zone works against, keeping rearfoot alignment stable through braking and direction changes.",
    material: "Firm molded TPU",
    location: "Structural shell around the heel exterior",
    function: "Fixed rearfoot stability — never molds",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: true,
    labelAnchor: [-1.3, 0.4, 0.3],
    cameraTarget: [-1.05, 0.35, 0],
    cameraPosition: [-2.9, 0.75, 1.5],
    explodeDirection: [-0.4, 1, 0],
    explodeDistance: 0.8,
  },
  {
    id: "fit-zone",
    meshNames: ["Heel_Insert_Moldable"],
    title: "Thermoformable TPU fit zone",
    categoryLabel: "Fit system",
    category: "fit",
    shortDescription: "Molds locally for personalized heel and quarter fit.",
    technicalDescription:
      "A thin thermoformable TPU layer inside the rigid counter, wrapping the medial wall, lateral wall and lower rear of the heel. During a guided warm-fit session it softens and contours to the player's heel and quarter, reducing dead space without pressing on the Achilles tendon or ankle bones. Concept stage; subject to prototype validation.",
    material: "Low-temperature thermoformable TPU",
    location: "Inside the heel counter and quarter",
    function: "Localized personal fit — heat-moldable",
    moldable: true,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [-1.15, 0.35, -0.26],
    cameraTarget: [-1.0, 0.32, 0],
    cameraPosition: [-2.7, 0.8, -1.6],
    explodeDirection: [-0.5, 1, 0],
    explodeDistance: 0.65,
  },
  {
    id: "toe",
    meshNames: ["Toe_Overlay"],
    title: "TPU toe reinforcement",
    categoryLabel: "Protection",
    category: "performance",
    shortDescription: "Protects high-wear zones without unnecessary bulk.",
    technicalDescription:
      "An abrasion-resistant overlay with a thin TPU backing wrapped over the toe. It adds durability at toe-off and drag contact while keeping the strike surface thin.",
    material: "Abrasion-resistant overlay with TPU backing",
    location: "Front edge of the cleat, over the toe box",
    function: "Durability in the highest-wear zone",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: false,
    labelAnchor: [1.35, 0.22, 0.28],
    cameraTarget: [1.2, 0.2, 0],
    cameraPosition: [2.6, 0.55, 1.7],
    explodeDirection: [0.35, 1, 0],
    explodeDistance: 1.15,
  },
  {
    id: "footbed",
    meshNames: ["Insole_Top_Cover", "Insole_PU_Comfort", "Insole_EVA_Moldable"],
    title: "OrthoLite X40/X55 footbed",
    categoryLabel: "Footbed",
    category: "fit",
    shortDescription: "High-rebound cushioning with reliable shape retention.",
    technicalDescription:
      "A removable three-layer footbed: a moisture-managing top cover, an OrthoLite X40 comfort layer, and a firmer X55 support base shaped through the arch and heel cup. Open-cell structure keeps rebound and shape consistent across a season.",
    material: "OrthoLite X40/X55 open-cell PU",
    location: "Removable, above the Strobel board",
    function: "Underfoot cushioning and support",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [0.1, 0.2, -0.3],
    cameraTarget: [0.1, 0.14, 0],
    cameraPosition: [0.6, 1.6, 1.9],
    explodeDirection: [0, 1, -0.05],
    explodeDistance: 0.45,
  },
  {
    id: "poron-pads",
    meshNames: [
      "Pressure_Pad_First_Metatarsal",
      "Pressure_Pad_Fifth_Metatarsal",
      "Pressure_Pad_Heel",
      "Heel_Pad_Medial",
      "Heel_Pad_Lateral",
      "Achilles_Pad",
    ],
    title: "PORON hotspot pads",
    categoryLabel: "Fit system",
    category: "fit",
    shortDescription: "Absorbs localized impact beneath pressure-prone areas.",
    technicalDescription:
      "Thin PORON pads placed only where a player's pressure map calls for them: under the first or fifth metatarsal, the heel center, or against the heel walls. Added or left out per player during fitting.",
    material: "PORON urethane cushioning",
    location: "Selected hotspots, per player",
    function: "Targeted pressure relief",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [0.55, 0.14, -0.25],
    cameraTarget: [0.4, 0.1, 0],
    cameraPosition: [1.0, 1.4, -1.8],
    explodeDirection: [0, 1, 0.08],
    explodeDistance: 0.6,
  },
  {
    id: "strobel",
    meshNames: ["Strobel_Board"],
    title: "Flexible Strobel board",
    categoryLabel: "Construction",
    category: "performance",
    shortDescription: "Flexible foundation connecting upper and soleplate.",
    technicalDescription:
      "A flexible Strobel board stitched to the lasted upper before plate attachment. It forms the internal floor of the shoe: the footbed rests on it, the soleplate bonds beneath it.",
    material: "Nonwoven Strobel textile",
    location: "Internal floor between upper and plate",
    function: "Connects upper to bottom structure",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [0.15, 0.08, 0.32],
    cameraTarget: [0.1, 0.07, 0],
    cameraPosition: [0.7, 1.1, 2.1],
    explodeDirection: [0, -1, 0.02],
    explodeDistance: 0.3,
  },
  {
    id: "soleplate",
    meshNames: ["Soleplate_TPU"],
    title: "PA12/TPU soleplate",
    categoryLabel: "Chassis",
    category: "traction",
    shortDescription: "Balances flex, torsional stability, and durable traction.",
    technicalDescription:
      "An injection-molded white PA12/TPU plate running under the entire foot. Flex channels free the forefoot for toe-off; ribs through the midfoot and heel keep the platform stable. The plate is completely non-moldable — fit adapts above it, never through it.",
    material: "Injection-molded PA12/TPU blend",
    location: "Beneath the entire foot, carrying the studs",
    function: "Force transfer and stability — never molds",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: true,
    labelAnchor: [0.3, -0.05, 0.38],
    cameraTarget: [0.1, -0.03, 0],
    cameraPosition: [0.6, -2.3, 1.8],
    explodeDirection: [0, -1, 0],
    explodeDistance: 0.78,
  },
  {
    id: "peba-insert",
    meshNames: ["Midfoot_Torsion_Spine"],
    title: "PEBA reinforcement insert",
    categoryLabel: "Chassis",
    category: "traction",
    shortDescription: "Adds lightweight stiffness where performance demands it.",
    technicalDescription:
      "A thin PEBA rib through the narrow midfoot of the plate. It resists torsional twist between forefoot and heel during hard cuts while leaving forefoot flex untouched. Visible in x-ray and exploded views.",
    material: "PEBA performance polymer",
    location: "Through the midfoot of the soleplate",
    function: "Torsional control at minimal weight",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [-0.25, 0.0, 0.2],
    cameraTarget: [-0.2, -0.02, 0],
    cameraPosition: [0.2, -1.9, 1.6],
    explodeDirection: [0, -1, 0.05],
    explodeDistance: 0.6,
  },
  {
    id: "studs",
    meshNames: ["Studs_Forefoot", "Studs_Heel"],
    title: "TPU traction studs",
    categoryLabel: "Traction",
    category: "traction",
    shortDescription: "Durable traction for firm and artificial surfaces.",
    technicalDescription:
      "A conical TPU stud arrangement molded integrally with the plate — rotation-friendly under the forefoot, braking-stable under the heel. Proportions follow firm-ground safety conventions; no metal, no extreme blades.",
    material: "Injection-molded TPU, integral with plate",
    location: "Firm-ground pattern, forefoot and heel",
    function: "Grip for acceleration, braking, direction change",
    moldable: false,
    exteriorLabel: true,
    interiorLabel: true,
    labelAnchor: [0.75, -0.16, -0.25],
    cameraTarget: [0.3, -0.1, 0],
    cameraPosition: [0.9, -2.4, -1.7],
    explodeDirection: [0, -1, 0],
    explodeDistance: 1.0,
  },
  {
    id: "cement",
    meshNames: ["Upper_Plate_Bond"],
    title: "PU cement and hot-melt film",
    categoryLabel: "Construction",
    category: "performance",
    shortDescription: "Secures layers through repeated flex and moisture.",
    technicalDescription:
      "A very thin PU cement and reactive hot-melt film between the lasted upper and the soleplate perimeter. It cures into a flexible, permanent bond built to survive tens of thousands of wet flex cycles. Visible only in the deepest exploded view.",
    material: "PU cement / reactive hot-melt film",
    location: "Between lasted upper and plate perimeter",
    function: "Permanent flexible bond",
    moldable: false,
    exteriorLabel: false,
    interiorLabel: true,
    labelAnchor: [0.15, 0.045, -0.32],
    cameraTarget: [0.1, 0.04, 0],
    cameraPosition: [0.6, 0.9, -2.2],
    explodeDirection: [0, -1, -0.02],
    explodeDistance: 0.45,
  },
];

/**
 * Brand decal meshes follow their host component during explode, x-ray
 * and selection dimming, but are not selectable material entries.
 */
export const DECAL_FOLLOW: Record<string, string> = {
  Molvra_Logo_Lateral: "upper",
  Molvra_Logo_Medial: "upper",
  Molvra_Wordmark_Heel: "heel-counter",
  Molvra_Logo_Sole: "soleplate",
  /** knit pull tab rides with the heel assembly */
  Achilles_Tab: "heel-counter",
};

/** Lookup helpers ---------------------------------------------------- */

const byId = new Map(MATERIAL_COMPONENTS.map((c) => [c.id, c]));
const byMesh = new Map<string, MaterialComponent>();
for (const c of MATERIAL_COMPONENTS) {
  for (const m of c.meshNames) byMesh.set(m, c);
}
for (const [mesh, id] of Object.entries(DECAL_FOLLOW)) {
  const comp = byId.get(id);
  if (comp) byMesh.set(mesh, comp);
}

export function getComponent(id: string): MaterialComponent | undefined {
  return byId.get(id);
}

export function getComponentByMesh(
  meshName: string,
): MaterialComponent | undefined {
  return byMesh.get(meshName);
}

export function componentsInCategory(
  category: ComponentCategory,
): MaterialComponent[] {
  return MATERIAL_COMPONENTS.filter((c) => c.category === category);
}

export const ALL_MESH_NAMES = [
  ...MATERIAL_COMPONENTS.flatMap((c) => c.meshNames),
  ...Object.keys(DECAL_FOLLOW),
];
