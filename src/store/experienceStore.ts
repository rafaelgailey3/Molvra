import { create } from "zustand";
import { STAGE_COUNT } from "@/data/scrollStages";

export type QualityTier = "high" | "medium" | "low";

/** The three presentation modes of the interactive explorer. */
export type ViewMode = "exterior" | "xray" | "exploded";

type ExperienceState = {
  /** continuous scroll progress across the whole pinned story, 0–1 */
  storyProgress: number;
  /** integer stage index derived from storyProgress */
  stageIndex: number;
  /** 0–1 progress within the current stage */
  stageProgress: number;

  /** id of the component the user selected (click / explorer) */
  selectedId: string | null;
  /** id of the component currently hovered */
  hoveredId: string | null;

  /** current view mode; "exterior" lets the story drive x-ray/explode */
  mode: ViewMode;
  /** true when the user chose the mode manually (story ramps yield) */
  modeManual: boolean;

  /** material labels visible */
  labelsOn: boolean;

  /** heel-mold before/after slider, 0 = before, 1 = after */
  moldAmount: number;

  /** true while the user is dragging the model */
  userInteracting: boolean;

  explorerOpen: boolean;

  loaded: boolean;
  reducedMotion: boolean;
  quality: QualityTier;
  /** bumped by the Reset control; camera rig watches it to clear offsets */
  resetToken: number;

  setStoryProgress: (p: number) => void;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  setMode: (mode: ViewMode, manual?: boolean) => void;
  toggleLabels: () => void;
  setMoldAmount: (v: number) => void;
  setUserInteracting: (v: boolean) => void;
  setExplorerOpen: (v: boolean) => void;
  setLoaded: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setQuality: (q: QualityTier) => void;
  resetView: () => void;
};

export const useExperienceStore = create<ExperienceState>((set) => ({
  storyProgress: 0,
  stageIndex: 0,
  stageProgress: 0,

  selectedId: null,
  hoveredId: null,

  mode: "exterior",
  modeManual: false,

  labelsOn: true,

  moldAmount: 0,

  userInteracting: false,
  explorerOpen: false,

  loaded: false,
  reducedMotion: false,
  quality: "high",
  resetToken: 0,

  setStoryProgress: (p) => {
    const clamped = Math.min(1, Math.max(0, p));
    const scaled = clamped * STAGE_COUNT;
    const stageIndex = Math.min(STAGE_COUNT - 1, Math.floor(scaled));
    set((s) => ({
      storyProgress: clamped,
      stageIndex,
      stageProgress: scaled - stageIndex,
      // Entering a new stage releases a manually chosen mode back to the
      // story, so scripted behavior resumes as the user keeps scrolling.
      ...(stageIndex !== s.stageIndex
        ? { mode: "exterior" as ViewMode, modeManual: false }
        : null),
    }));
  },

  select: (id) => set({ selectedId: id }),
  hover: (id) => set({ hoveredId: id }),
  setMode: (mode, manual = true) => set({ mode, modeManual: manual }),
  toggleLabels: () => set((s) => ({ labelsOn: !s.labelsOn })),
  setMoldAmount: (v) => set({ moldAmount: v }),
  setUserInteracting: (v) => set({ userInteracting: v }),
  setExplorerOpen: (v) => set({ explorerOpen: v }),
  setLoaded: (v) => set({ loaded: v }),
  setReducedMotion: (v) => set({ reducedMotion: v }),
  setQuality: (q) => set({ quality: q }),

  resetView: () =>
    set((s) => ({
      selectedId: null,
      hoveredId: null,
      mode: "exterior",
      modeManual: false,
      labelsOn: true,
      resetToken: s.resetToken + 1,
    })),
}));
