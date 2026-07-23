import * as THREE from "three";
import { MARK_MAIN_PATH, MARK_SWOOSH_PATH } from "@/lib/brand";

/**
 * Small, cached canvas textures used as bump / roughness / detail maps.
 * Everything is generated at 256px and tiled — no texture downloads, no
 * 404s, and a trivial GPU memory footprint for the procedural proxy.
 * A production GLB replaces these with authored 2K maps (see docs).
 */

const cache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(size = 256): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return ctx;
}

function toTexture(
  ctx: CanvasRenderingContext2D,
  repeat: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(ctx.canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic PRNG so every visit renders identical materials. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fine leather-like grain for the upper (used as bump map). */
export function grainTexture(repeat = 6): THREE.CanvasTexture {
  const key = `grain-${repeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ctx = makeCanvas();
  const rnd = mulberry32(7);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const v = 110 + Math.floor(rnd() * 60);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    const r = 0.4 + rnd() * 1.5;
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = toTexture(ctx, repeat);
  cache.set(key, tex);
  return tex;
}

/** Woven textile pattern for linings, strobel, laces. */
export function weaveTexture(repeat = 10): THREE.CanvasTexture {
  const key = `weave-${repeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ctx = makeCanvas();
  ctx.fillStyle = "#7d7d7d";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#8f8f8f";
  ctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }
  ctx.strokeStyle = "#6d6d6d";
  for (let i = 4; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = toTexture(ctx, repeat);
  cache.set(key, tex);
  return tex;
}

/** Open-cell foam texture for comfort layers. */
export function foamTexture(repeat = 8): THREE.CanvasTexture {
  const key = `foam-${repeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ctx = makeCanvas();
  const rnd = mulberry32(23);
  ctx.fillStyle = "#828282";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = 95 + Math.floor(rnd() * 40);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    const r = 1.5 + rnd() * 4;
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = toTexture(ctx, repeat);
  cache.set(key, tex);
  return tex;
}

/** Perforation dots for the insole top cover (color + bump). */
export function perforationTexture(repeat = 5): THREE.CanvasTexture {
  const key = `perf-${repeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ctx = makeCanvas();
  ctx.fillStyle = "#8a8a8a";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#5f5f5f";
  for (let x = 16; x < 256; x += 32) {
    for (let y = 16; y < 256; y += 32) {
      const off = (Math.floor(y / 32) % 2) * 16;
      ctx.beginPath();
      ctx.arc(x + off, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = toTexture(ctx, repeat);
  cache.set(key, tex);
  return tex;
}

/** Very fine micro-texture for the touch film. */
export function microTexture(repeat = 14): THREE.CanvasTexture {
  const key = `micro-${repeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ctx = makeCanvas();
  const rnd = mulberry32(51);
  ctx.fillStyle = "#7f7f7f";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = 118 + Math.floor(rnd() * 24);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rnd() * 256, rnd() * 256, 1.6, 1.6);
  }
  const tex = toTexture(ctx, repeat);
  cache.set(key, tex);
  return tex;
}

/** Fine vertical rib knit for the collar (bump map). */
export function knitTexture(repeat = 12): THREE.CanvasTexture {
  const key = `knit-${repeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ctx = makeCanvas();
  const rnd = mulberry32(91);
  ctx.fillStyle = "#7c7c7c";
  ctx.fillRect(0, 0, 256, 256);
  // Vertical ribs
  for (let x = 0; x < 256; x += 10) {
    const grad = ctx.createLinearGradient(x, 0, x + 10, 0);
    grad.addColorStop(0, "#6a6a6a");
    grad.addColorStop(0.5, "#949494");
    grad.addColorStop(1, "#6a6a6a");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 10, 256);
  }
  // Interlock stitches
  ctx.fillStyle = "#727272";
  for (let x = 5; x < 256; x += 10) {
    for (let y = 0; y < 256; y += 7) {
      ctx.beginPath();
      ctx.ellipse(x, y + (rnd() - 0.5) * 2, 2.6, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = toTexture(ctx, repeat);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Brand decals                                                        */
/* ------------------------------------------------------------------ */

/**
 * Draws the MOLVRA mark (path space 400×200) into a context, scaled to
 * fit a target rect. Used by every decal texture so the 3D branding is
 * pixel-identical to the DOM logo.
 */
function drawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  color: string,
  mirror = false,
): void {
  const s = w / 400;
  ctx.save();
  ctx.translate(x, y);
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-s, s);
  } else {
    ctx.scale(s, s);
  }
  ctx.fillStyle = color;
  ctx.fill(new Path2D(MARK_MAIN_PATH));
  ctx.fill(new Path2D(MARK_SWOOSH_PATH));
  ctx.restore();
}

function decalTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  // The wordmark uses Michroma; redraw once webfonts finish loading.
  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw(ctx);
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/** White MOLVRA mark for the upper's side walls (alpha decal). */
export function sideLogoTexture(mirror = false): THREE.CanvasTexture {
  const key = `side-logo-${mirror}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = decalTexture(key, 512, 256, (ctx) => {
    ctx.clearRect(0, 0, 512, 256);
    drawMark(ctx, 76, 40, 360, "#F2F1EC", mirror);
  });
  cache.set(key, tex);
  return tex;
}

/** Black mark + MOLVRA wordmark for the white heel counter. */
export function heelWordmarkTexture(): THREE.CanvasTexture {
  const key = "heel-wordmark";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = decalTexture(key, 512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    drawMark(ctx, 146, 130, 220, "#0B0B0B");
    ctx.fillStyle = "#0B0B0B";
    ctx.font = "44px Michroma, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const prev = (ctx as CanvasRenderingContext2D & { letterSpacing?: string });
    prev.letterSpacing = "14px";
    ctx.fillText("MOLVRA", 263, 320);
    prev.letterSpacing = "0px";
  });
  cache.set(key, tex);
  return tex;
}

/** Black mark + wordmark for the white outsole. */
export function soleLogoTexture(): THREE.CanvasTexture {
  const key = "sole-logo";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = decalTexture(key, 512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    drawMark(ctx, 136, 150, 240, "#0B0B0B");
    ctx.fillStyle = "#0B0B0B";
    ctx.font = "34px Michroma, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const prev = (ctx as CanvasRenderingContext2D & { letterSpacing?: string });
    prev.letterSpacing = "10px";
    ctx.fillText("MOLVRA", 261, 340);
    prev.letterSpacing = "0px";
  });
  cache.set(key, tex);
  return tex;
}

export function disposeProceduralTextures(): void {
  for (const tex of cache.values()) tex.dispose();
  cache.clear();
}
