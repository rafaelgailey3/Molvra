# Molvra — Performance Budget

Targets: **60 FPS** on a modern desktop, **≥ 30 FPS stable** on typical
mobile hardware, no scroll jank, no layout shifts.

## Asset budgets

| Asset | Budget |
| --- | --- |
| Desktop GLB | ≤ 10–12 MB (Draco/Meshopt compressed) |
| Mobile GLB variant | ≤ 4–6 MB |
| Textures | 2K standard, one 4K hero map maximum, KTX2 preferred |
| Procedural proxy (current) | ~0 network bytes — generated at runtime, ~180k triangles, 256px canvas detail maps |
| Fonts | 2 Google families (Michroma, Inter), subset by next/font |
| JS (3D chunk) | three + R3F + drei, loaded only client-side via dynamic import |

## Runtime measures implemented

- **Dynamic import, SSR disabled** — the WebGL bundle never blocks first
  HTML; the landing document is static.
- **Suspense + choreographed loader** — no spinner, no flash.
- **GLB preload** — `useGLTF.preload` fires as soon as availability is
  confirmed (HEAD request).
- **Adaptive quality** — `PerformanceMonitor` steps quality
  high → medium → low; DPR follows ([1,1.75] → [1,1.25] → 1), shadow maps
  halve (1024 → 512), environment resolution halves.
- **AdaptiveDpr** — regresses resolution during heavy interaction.
- **Frameloop governor** — rendering pauses (`frameloop: never`) when the
  story is scrolled out of the viewport; hidden-tab throttling is left to
  the browser's own rAF suspension.
- **Zero per-frame allocation** — controller and camera rig reuse
  module-scope vectors; no `new` in `useFrame` paths.
- **No per-frame React** — scroll writes to zustand; scene systems read
  via `getState()` in `useFrame`; labels update DOM transforms
  imperatively.
- **Shared geometry/materials** — one material per component, procedural
  canvas textures cached and reused; everything disposed on unmount.
- **Contact shadows over real-time shadow spam** — one shadow-casting
  light only.
- **No post-processing chain** — no bloom; ACES tone mapping only.

## Checks before shipping a real GLB

1. `npx gltf-transform inspect molvra-cleat.glb` — verify triangle count
   (< 350k) and texture sizes.
2. Lighthouse mobile run: CLS = 0, LCP < 2.5 s on 4G.
3. Chrome DevTools performance trace while scrubbing the full story:
   no long tasks > 50 ms after load.
4. Memory: heap stable after 3 full story scrubs (no leaked geometries —
   `renderer.info.memory`).
