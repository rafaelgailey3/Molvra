import * as THREE from "three";

/**
 * Procedural pitch texture for the ground plane: a dark premium soccer
 * field — restrained mowing bands, faint white markings (touchline +
 * center-circle arc), heavy vignette so the field melts into darkness.
 * The shoe stays the hero; the pitch only *reads* at the edges of light.
 */

let cached: THREE.CanvasTexture | null = null;

export function pitchTexture(): THREE.CanvasTexture {
  if (cached) return cached;
  const S = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");

  // base: very dark desaturated green
  ctx.fillStyle = "#0f1a10";
  ctx.fillRect(0, 0, S, S);

  // mowing bands (subtle luminance alternation, run along the shoe axis)
  const bands = 14;
  for (let i = 0; i < bands; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.fillRect(0, (i * S) / bands, S, S / bands);
  }

  // faint grass noise
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const v = Math.random();
    ctx.fillStyle = v > 0.5
      ? "rgba(180,220,170,0.028)"
      : "rgba(0,0,0,0.05)";
    ctx.fillRect(x, y, 1.5, 3);
  }

  // markings — one touchline + a center-circle arc, off-center so the
  // composition reads like a corner of a pitch
  ctx.strokeStyle = "rgba(235,240,235,0.15)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(S * 0.16, 0);
  ctx.lineTo(S * 0.16, S);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(S * 0.72, S * 0.30, S * 0.25, 0, Math.PI * 2);
  ctx.stroke();
  // penalty-box corner hint
  ctx.beginPath();
  ctx.moveTo(S * 0.16, S * 0.70);
  ctx.lineTo(S * 0.40, S * 0.70);
  ctx.lineTo(S * 0.40, S);
  ctx.stroke();

  // heavy vignette to black
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.22, S / 2, S / 2, S * 0.56);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.94)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cached = tex;
  return tex;
}
