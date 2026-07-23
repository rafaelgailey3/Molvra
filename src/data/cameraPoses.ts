/**
 * Every scripted camera pose in the experience lives here.
 * Nothing else in the codebase is allowed to hardcode camera coordinates.
 *
 * Coordinate system (matches the procedural proxy and the GLB brief):
 *   +X = toe direction, -X = heel
 *   +Y = up (sole rests near y = 0, studs below)
 *   +Z = lateral side, -Z = medial side
 */

export type CameraPose = {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
};

export const CAMERA_FOV = 34;
export const CAMERA_NEAR = 0.1;
export const CAMERA_FAR = 100;

/** Zoom / orbit constraints for manual interaction. */
export const CAMERA_CONSTRAINTS = {
  minDistance: 1.7,
  maxDistance: 7.5,
  /** radians from the pole; keeps the camera out of degenerate poses */
  minPolar: 0.12,
  maxPolar: Math.PI - 0.25,
};

export const STAGE_POSES: Record<string, CameraPose> = {
  /** Cinematic opening: low, on the heel-lateral quarter, in darkness. */
  heroDark: {
    position: [-2.9, 0.72, 2.6],
    target: [-0.35, 0.32, 0],
  },
  /** The reveal travels to the classic three-quarter lateral view. */
  reveal: {
    position: [2.35, 0.68, 2.75],
    target: [0.1, 0.28, 0],
  },
  /** Interactive explorer: straight lateral with a little height. */
  explorer: {
    position: [0.6, 0.78, 3.35],
    target: [0.1, 0.3, 0],
  },
  /** Construction: pulled back and raised for x-ray + exploded stack. */
  construction: {
    position: [3.2, 1.6, 3.6],
    target: [0.1, 0.5, 0],
  },
  /** Moldability: behind the heel, slightly medial. */
  heel: {
    position: [-3.15, 0.8, 1.75],
    target: [-0.95, 0.36, 0],
  },
  /** Platform: under the plate. */
  sole: {
    position: [0.45, -2.7, 2.0],
    target: [0.1, -0.05, 0],
  },
  /** Comfort: high three-quarter as the footbed lifts out. */
  footbed: {
    position: [0.55, 1.35, 3.0],
    target: [0.1, 0.55, 0],
  },
  /** Outro returns to the hero three-quarter. */
  outro: {
    position: [2.35, 0.68, 2.75],
    target: [0.1, 0.28, 0],
  },
};
