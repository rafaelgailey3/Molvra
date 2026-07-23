/**
 * The scroll narrative. Each stage maps a scroll segment to a camera
 * pose, the labels it reveals, and the scene behaviors it drives.
 * All stage copy lives here — never inline in components.
 *
 * Story arc: cinematic reveal → interactive explorer → construction
 * (x-ray + exploded) → three technology ideas → outro.
 */

export type StageEffects = {
  /** 0–1 target opacity for the heel counter (ghosted in the mold stage) */
  heelCounterOpacity?: number;
  /** show the translucent foot form used in the molding sequence */
  footForm?: "heel" | null;
  /** heel-mold before/after slider is active */
  moldSlider?: boolean;
  /** the footbed lifts out of the shoe */
  insoleOut?: boolean;
  /** traction force-line overlay */
  forceLines?: boolean;
  /** x-ray ramps in over the first half of the stage */
  xrayRamp?: boolean;
  /** explode ramps in over the second half of the stage */
  explodeRamp?: boolean;
  /** component ids to accent during the stage */
  highlight?: string[];
  /** manual rotation is expected — pause any scripted drift */
  freeCamera?: boolean;
  /** cinematic lighting reveal, 0 = darkness, 1 = full studio */
  lightReveal?: [number, number];
};

export type ScrollStage = {
  id: string;
  poseKey: string;
  kicker: string;
  headline: string;
  copy: string;
  /** MaterialComponent ids offered to the label system this stage */
  labels: string[];
  effects: StageEffects;
  /** small caption shown under concept animations */
  conceptNote?: string;
};

const EXTERIOR_LABELS = [
  "upper",
  "collar",
  "tongue",
  "laces",
  "heel-counter",
  "toe",
  "soleplate",
  "studs",
];

const INTERIOR_LABELS = [
  "lining",
  "collar-foam",
  "fit-zone",
  "footbed",
  "poron-pads",
  "strobel",
  "peba-insert",
  "cement",
  "heel-counter",
  "soleplate",
];

export const SCROLL_STAGES: ScrollStage[] = [
  {
    id: "hero",
    poseKey: "heroDark",
    kicker: "Molvra",
    headline: "Made to fit your game",
    copy: "A performance cleat shaped around the athlete.",
    labels: [],
    effects: { lightReveal: [0.38, 0.62] },
  },
  {
    id: "reveal",
    poseKey: "reveal",
    kicker: "First look",
    headline: "Low profile. Clean contact.",
    copy: "",
    labels: [],
    effects: { lightReveal: [0.62, 1] },
  },
  {
    id: "explorer",
    poseKey: "explorer",
    kicker: "Explore",
    headline: "Turn it. Open it. Read it.",
    copy: "Drag to rotate. Pick a mode. Select any material to learn its role.",
    labels: EXTERIOR_LABELS,
    effects: { freeCamera: true },
  },
  {
    id: "construction",
    poseKey: "construction",
    kicker: "Construction",
    headline: "Sixteen materials. One build.",
    copy: "The shell turns transparent, then the full construction opens layer by layer.",
    labels: INTERIOR_LABELS,
    effects: { xrayRamp: true, explodeRamp: true },
    conceptNote: "Concept visualization",
  },
  {
    id: "tech-mold",
    poseKey: "heel",
    kicker: "Localized moldability",
    headline: "Only targeted fit zones adapt to the athlete.",
    copy: "A thermoformable TPU zone softens during fitting, then forms around heel and quarter.",
    labels: ["fit-zone", "heel-counter", "lining"],
    effects: {
      heelCounterOpacity: 0.2,
      footForm: "heel",
      moldSlider: true,
      highlight: ["fit-zone"],
    },
    conceptNote: "Concept visualization",
  },
  {
    id: "tech-platform",
    poseKey: "sole",
    kicker: "Stable platform",
    headline: "The soleplate and studs preserve structural consistency.",
    copy: "Fit adapts above the Strobel board. The platform below it never changes.",
    labels: ["soleplate", "peba-insert", "studs"],
    effects: { forceLines: true, highlight: ["soleplate", "peba-insert", "studs"] },
    conceptNote: "Concept visualization",
  },
  {
    id: "tech-comfort",
    poseKey: "footbed",
    kicker: "Personal comfort",
    headline: "The removable footbed manages fit and pressure zones.",
    copy: "OrthoLite cushioning, with PORON pads placed only where a player needs them.",
    labels: ["footbed", "poron-pads"],
    effects: { insoleOut: true, highlight: ["footbed", "poron-pads"] },
  },
  {
    id: "outro",
    poseKey: "outro",
    kicker: "Molvra",
    headline: "Made to fit your game",
    copy: "Sixteen materials, three ideas, one boot around your foot.",
    labels: [],
    effects: {},
  },
];

export const STAGE_COUNT = SCROLL_STAGES.length;

/** Words for the lexicon background layer. */
export const LEXICON_WORDS = [
  "FIT",
  "FORM",
  "CONTROL",
  "TOUCH",
  "LOCKDOWN",
  "TRACTION",
  "PRESSURE",
  "STRIKE",
  "FLEX",
  "SPEED",
  "GRIP",
  "BALANCE",
  "AGILITY",
  "MOVEMENT",
  "PRECISION",
  "PERSONAL",
  "ADAPT",
  "PERFORMANCE",
] as const;
