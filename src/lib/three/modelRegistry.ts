import * as THREE from "three";

/**
 * Live registry of the cleat's named meshes, shared between the model
 * (procedural proxy or production GLB) and UI systems such as labels and
 * selection focus. Module-level so per-frame reads never trigger React.
 */

const meshes = new Map<string, THREE.Object3D>();

/**
 * Per-frame scene values shared with DOM-side systems (labels) without
 * touching React state. Written by the cleat controller every frame.
 */
export const cleatRuntime = {
  explode: 0,
  insoleOut: 0,
  xray: 0,
  insoleMatrix: new THREE.Matrix4(),
  /** Set by the camera rig each frame; read by the DOM label overlay. */
  camera: null as THREE.Camera | null,
};

export function registerMesh(name: string, obj: THREE.Object3D): void {
  meshes.set(name, obj);
}

export function unregisterMesh(name: string): void {
  meshes.delete(name);
}

export function getMesh(name: string): THREE.Object3D | undefined {
  return meshes.get(name);
}

export function clearMeshRegistry(): void {
  meshes.clear();
}

/** URL the production model must live at. */
export const GLB_URL = "/models/molvra-cleat.glb";
/** Decimated variant served to small screens. */
export const GLB_URL_MOBILE = "/models/molvra-cleat-mobile.glb";

let glbAvailability: Promise<boolean> | null = null;

/**
 * Checks once whether a real GLB has been dropped into /public/models.
 * The placeholder readme keeps the folder in git; anything smaller than
 * 10 KB at the GLB URL is treated as absent.
 */
export function checkGlbAvailable(): Promise<boolean> {
  if (!glbAvailability) {
    glbAvailability = fetch(GLB_URL, { method: "HEAD" })
      .then((res) => {
        if (!res.ok) return false;
        const type = res.headers.get("content-type") ?? "";
        if (type.includes("text/html")) return false;
        const len = Number(res.headers.get("content-length") ?? 0);
        return len === 0 || len > 10_000;
      })
      .catch(() => false);
  }
  return glbAvailability;
}
