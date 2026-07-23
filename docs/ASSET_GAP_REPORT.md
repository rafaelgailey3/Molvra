# MOLVRA — Asset Gap Report

Status of the assets required for a photorealistic, production-accurate
website, per the Realism Gate in /MOLVRA_MASTER_PROMPT.md.
Date: 2026-07-23.

## 1. 3D shoe model — classification: B

**Current asset:** procedural proxy, generated at runtime from code
(`src/lib/three/cleatResources.ts` + `src/lib/three/cleatGeometry.ts`).
No GLB/GLTF/FBX/OBJ file exists in the repository or on this machine.

| Property | Value |
| --- | --- |
| File | none — runtime-generated geometry |
| Meshes | 34 separately named meshes (31 components + 3 brand decals beyond the lateral mark) |
| Polygons | ≈ 60–120k triangles depending on quality tier |
| Separation | Full: upper, laces, tongue, collar (3 layers), heel counter, fit zone, pads, lining, footbed (3 layers), Strobel, bond film, PEBA insert, soleplate, studs, decals |
| UVs | Parametric per patch; adequate for procedural textures and decals, not authored |
| Textures | Procedural canvas maps (grain, weave, knit, foam, perforation) + brand decal canvases; no authored PBR set |
| Interior geometry | Yes (lining, pads, fit zone, footbed stack, Strobel) |
| Logo | Exact in-app mark geometry as curved decals (lateral, medial, heel wordmark, outsole) |
| Proportions | Cleat-like low-profile silhouette in the reference colorway; **not** dimensionally matched to the photographs |

**Classification: B — usable with material and geometry refinement.**
The proxy communicates the construction convincingly and carries the
correct black/white/green identity, but exact 360° fidelity to the
supplied product photographs is impossible from images alone. It is
labeled a development proxy in code and docs, and is NOT presented as a
photographic reconstruction.

**To close the gap:** commission the segmented GLB described in
`/docs/BLENDER_MODEL_BRIEF.md` following `/docs/MODEL_MESH_SCHEMA.md`,
export with Draco/Meshopt + 2K KTX2, and drop it at
`/public/models/molvra-cleat.glb`. The app hot-swaps it automatically —
no code changes.

## 2. MOLVRA logo — reconstruction in place

The brief requires the exact logo asset and forbids redrawing. **The
original vector file does not exist in this repository or anywhere on
this machine** (searched Downloads, Documents, Desktop, and embedded
images of both Molvra PDFs — the PDFs contain no raster or vector logo).
The only sources were the chat-attached reference images, which cannot be
extracted as files.

Consequence: `src/lib/brand.ts` + `/public/brand/*.svg` contain a
careful **vector reconstruction** traced against the reference imagery
(small left peak, notched V, tall summit, long tail, echoing lower
swoosh, Michroma-set wordmark, green lowercase tagline). Every usage
(header, loader, 3D decals, favicon, static fallback) derives from that
single source.

**To close the gap:** place the official artwork at
`/public/brand/molvra-logo.svg` (+ white variant + mark) and update the
two path constants in `src/lib/brand.ts`. Nothing else changes.

## 3. Reference photography — not in repo

`public/references/` did not exist. The product photographs (lateral
hero, side + outsole, heel + top-down, logo lockup) were supplied as
conversation attachments only. Drop them into `public/references/` so
future work can compare against them directly.

## 4. Fonts — closed

Michroma and Inter load through `next/font/google`; no gap.

## 5. Production textures — open

Authored 2K PBR maps (base color, normal, roughness, AO) for upper
grain, knit, plate and studs will ship inside the production GLB; the
procedural canvas maps stand in until then.
