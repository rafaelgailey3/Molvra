# MOLVRA — Made to fit your game

An interactive, scroll-driven 3D product experience for the **MOLVRA**
concept cleat: a performance soccer boot with **localized heat-moldable
fit zones** (thermoformable TPU at heel and quarter), a **stable
performance platform** (white PA12/TPU soleplate, PEBA insert, conical
studs) and a **personalized comfort system** (removable OrthoLite footbed
with per-player PORON pads).

Built with Next.js (App Router) · React 19 · TypeScript (strict) ·
Tailwind CSS 4 · three.js · @react-three/fiber · @react-three/drei ·
GSAP ScrollTrigger · Zustand · Framer Motion · Playwright.

The governing brief lives in [MOLVRA_MASTER_PROMPT.md](MOLVRA_MASTER_PROMPT.md).

## Quick start

Requires **Node.js ≥ 20**.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

Checks:

```bash
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run test:e2e   # Playwright (starts/reuses the dev server)
```

## Experience map

| Scroll stage | Content |
| --- | --- |
| 1 Hero | Cinematic reveal from darkness — rim light finds the white heel and side mark first |
| 2 First look | Camera travels to the three-quarter view as the studio builds |
| 3 Explorer | Free rotation, EXTERIOR / X-RAY / EXPLODED modes, angle-aware material labels |
| 4 Construction | X-ray ramps in, then the full build opens layer by layer |
| 5 Localized moldability | Ghosted counter, green thermoformable fit zone, before/after mold slider |
| 6 Stable platform | Under-sole view — plate, PEBA insert, studs (never mold) |
| 7 Personal comfort | The footbed lifts out; OrthoLite + PORON pads |
| 8 Outro | Reassembly, tagline, CTAs |

Below the story: Technology, Story & values, Investor summary.

- **Labels**: max five at a time, chosen by view angle; hover (tap on
  mobile) reveals the ≤ 8-word explanation; click locks and focuses.
- **"Inside Molvra" explorer**: all 16 materials by category with
  technical descriptions.
- **Accessibility**: keyboard rotation/zoom (arrows, +/−, R, Escape),
  reduced-motion mode with discrete stages, screen-reader narrative,
  WebGL-free static fallback.

## Brand

- Tagline (exact): **Made to fit your game**
- Colors: black `#050505` · soft white `#F7F7F4` · MOLVRA green
  `#39592D` (the only principal accent) · neutral gray sparingly
- Type: **Michroma** (display) + **Inter** (body)
- Logo: single source of truth in `src/lib/brand.ts`, mirrored in
  `/public/brand/*.svg` and the 3D decals. The mark is currently a
  reconstruction — see `docs/ASSET_GAP_REPORT.md` for how to swap in the
  official file.

## The 3D model

The site renders a **procedural development proxy** (34 named meshes,
built at runtime — classification B under the Realism Gate). A production
GLB dropped at `public/models/molvra-cleat.glb` replaces it automatically
with **zero code changes**, provided its nodes follow
[docs/MODEL_MESH_SCHEMA.md](docs/MODEL_MESH_SCHEMA.md). Modeling intent
and export settings: [docs/BLENDER_MODEL_BRIEF.md](docs/BLENDER_MODEL_BRIEF.md).
Asset status: [docs/ASSET_GAP_REPORT.md](docs/ASSET_GAP_REPORT.md).

## Project structure

```
src/
  app/                    layout, page, globals.css
  components/experience/  canvas, model, camera, lighting, controller,
                          labels, controls, overlays, explorer, loader,
                          fallback
  data/                   materials (16 components), scrollStages, cameraPoses
  lib/brand.ts            logo geometry + brand constants
  lib/three/              geometry builders, materials, textures,
                          resources singleton, model registry, camera bus
  store/                  Zustand experience store
tests/                    Playwright suite (18 interaction points, 6 viewports)
docs/                     mesh schema, Blender brief, performance budget,
                          asset gap report
```

## Concept disclaimer

Materials, construction, and performance specifications shown are part of
the MOLVRA development concept and remain subject to prototype
validation. Performance sequences are labeled "Concept visualization".
