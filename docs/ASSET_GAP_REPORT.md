# MOLVRA — Asset Gap Report

Status of the assets required for a photorealistic, production-accurate
website, per the Realism Gate in /MOLVRA_MASTER_PROMPT.md.
Date: 2026-07-23 (updated after the Blender production build).

## 1. 3D shoe model — classification: A− (in-house production GLB)

**Current asset:** `public/models/molvra-cleat.glb` (4.6 MB, Draco) +
`molvra-cleat-mobile.glb` (4.5 MB, decimated), **built in Blender 5.1
from the supplied reference boards** (36-view orthographic, 24-view
perspective, outsole, macro-texture, tongue, lace, x-ray and exploded
sheets). Master file: `blender/molvra-cleat.blend`.

| Property | Value |
| --- | --- |
| File | GLB, Draco-compressed; master .blend in /blender |
| Meshes | 35 named meshes per /docs/MODEL_MESH_SCHEMA.md (+ Achilles_Tab) |
| Separation | Full: upper, laces, tongue (2 layers), knit collar, pull tab, white heel shell, fit zone, pads, linings, footbed (3 layers), Strobel, bond film, PEBA spine web, soleplate, studs, 4 brand decals |
| UVs | Cube-projected per part, tuned to the emboss texture scale |
| Textures | Generated wave-emboss + hex-crackle normal/roughness (1024), knit rib (512), weave (256) — derived from the macro reference board |
| Colorway | Black upper/laces/tongue/collar/tab; white heel shell, plate, translucent studs; black spine web + heel/outsole branding; green fit zone |
| Interior geometry | Yes — full construction stack for x-ray/exploded |
| Logo | Exact traced mark as mesh decals (lateral, medial, heel + wordmark, outsole) |
| Silhouette | Right-foot low-profile last matched to the orthographic board (not scan-accurate) |

**Remaining gap to “A”:** the model is reference-matched, not
scan-derived. For pixel-exact fidelity, replace with a photogrammetry
scan or a professional sculpt using the same mesh names — the site
hot-swaps any conforming GLB at the same path with no code changes.

## 2. MOLVRA logo — closed

The mark was traced as vector curves directly from the supplied logo
image (lambda peak with doubled swept wings + Michroma wordmark) and is
the single source of truth in `src/lib/brand.ts`, feeding the header,
loader, favicon, /public/brand SVGs, static fallback and the four 3D
decals (whose curves are built from the same control points in Blender).

If the founder's original .ai/.svg master ever surfaces, drop it in
`/public/brand/` and update the two path constants in `src/lib/brand.ts`
— but the current trace matches the supplied reference closely.

## 3. Reference photography — supplied as boards

The reference boards (orthographic, perspective, outsole, macro, tongue,
lace, x-ray, exploded) were supplied as conversation attachments and
drove the Blender build. They are not stored in the repo; drop copies
into `public/references/` if future sessions need to re-compare.

## 4. Fonts — closed

Michroma and Inter load through `next/font/google`; the Blender build
uses the same Michroma TTF (OFL) for the heel/outsole wordmark meshes
(`blender/Michroma.ttf`).

## 5. Production textures — closed for current scope

The signature wave-emboss + hex-crackle surface ships as generated
normal/roughness maps inside the GLB, matched to the macro board. A
future 2K KTX2 authored set can replace them inside the .blend and
re-export without touching the site.
