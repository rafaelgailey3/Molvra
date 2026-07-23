/**
 * Frame-rate channel between DOM input handlers and the camera rig.
 * Plain module state — no React re-renders on pointer movement.
 */
export const cameraBus = {
  /** accumulated manual orbit offsets, radians */
  theta: 0,
  phi: 0,
  /** manual zoom multiplier (1 = scripted distance) */
  zoom: 1,
  dragging: false,
  /** true once the user has manually rotated during the current stage */
  userTouched: false,
  /** movement of the last completed drag, px — used to suppress ghost clicks */
  lastDragDistance: 0,
};

export function nudgeOrbit(dTheta: number, dPhi: number): void {
  cameraBus.theta += dTheta;
  cameraBus.phi = Math.min(1.1, Math.max(-1.1, cameraBus.phi + dPhi));
  cameraBus.userTouched = true;
}

export function nudgeZoom(factor: number): void {
  cameraBus.zoom = Math.min(2.4, Math.max(0.45, cameraBus.zoom * factor));
  cameraBus.userTouched = true;
}

export function releaseManualOrbit(): void {
  cameraBus.userTouched = false;
}

export function resetCameraBus(): void {
  cameraBus.theta = 0;
  cameraBus.phi = 0;
  cameraBus.zoom = 1;
  cameraBus.dragging = false;
  cameraBus.userTouched = false;
}
