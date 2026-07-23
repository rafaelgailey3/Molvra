# Molvra Cleat — Blender Modeling Brief

Brief for the 3D artist producing the production `molvra-cleat.glb`.
Read together with [MODEL_MESH_SCHEMA.md](./MODEL_MESH_SCHEMA.md) (the
binding naming/axis contract) and
[PERFORMANCE_BUDGET.md](./PERFORMANCE_BUDGET.md) (the size budget).

## 1. Design intent

A **premium, low-profile firm-ground football cleat** with a
fashion-meets-football character:

- Low terrace-inspired silhouette: black upper over a white heel counter and white soleplate (see reference photography)
- Elongated, slightly tapered toe
- Refined **T-toe-style** overlay (original shape — not a copy)
- Smooth black upper surfaces with subtle handcrafted stitching
- Slim tongue, sculpted narrow waist, elegant proportions
- MOLVRA green (#39592D) reserved for the thermoformable fit zone

**Legal guardrails (hard requirements):**
no Adidas Three Stripes, no trefoil, no "Samba" text, no identical panel
patterns, no identical sole geometry, no copied decorative stitching. The
result must read as Molvra, not as any existing product.

## 2. What makes this model unusual

The website tells a construction story. The shoe must be modeled the way
it is *built*, not as one shell:

1. Every component in the schema is a **separate, named mesh**.
2. Interior parts (heel insert, pads, lining, strobel, insole stack,
   bond film, torsion spine) must actually exist inside the shoe with
   sensible thicknesses — the site cuts the boot open with a clipping
   plane and explodes it vertically.
3. The **moldable heel insert** is a thin shell (0.8–1.2 mm visual)
   between the rigid counter and the lining. It must not touch the
   Achilles area or the collar edge.
4. The **insole** is a removable three-layer stack plus optional pads,
   thin like a real football insole (toe ≈ 1–1.5 mm total, forefoot
   1.5–2 mm, arch 2–3 mm, heel cup 2.5–3.5 mm). Not a running-shoe
   footbed.
5. The **soleplate and studs never deform** — model them as one rigid
   family (separate meshes, shared design language). FG stud layout:
   controlled chevron + conical mix, six forefoot, four heel, no blades,
   no metal, original arrangement.

## 3. Suggested Blender workflow

1. Block the last (foot form) at real scale: ~29 cm length → 2.9 units,
   axes as per schema (+X toe, +Y up, +Z lateral).
2. Retopo the upper as a clean quad shell; solidify locally for the
   collar and tongue rather than globally.
3. Duplicate + shrinkwrap for bonded layers (toe overlay, touch film,
   support cage, eyestay) with a 1–2 mm offset; keep them slim.
4. Model the heel package from the inside out: lining → pads → moldable
   insert → rigid counter. Check wall clearances in section view
   (Alt+B clipping region) — the website's cutaway will show them.
5. Insole stack on its own collection = `InsoleGroup` (exported as an
   empty), origin at (0, 0.038, 0).
6. Materials: Principled BSDF only (glTF-compatible). One material per
   schema component. Fine grain/weave detail belongs in normal maps,
   not geometry.
7. UV: 2K per component family max; share atlases where sensible.
8. Bake AO subtly; the site adds studio lighting and contact shadows.

## 4. Materials & finish reference

| Component | Finish |
| --- | --- |
| Upper shell | Deep black microfiber, fine leather-like grain, matte-to-satin |
| Toe overlay | Slightly rougher, subtle edge stitching |
| Touch film | Near-invisible transparent-black, fine microtexture |
| Support cage / eyestay | Thin matte TPU film, integrated |
| Heel counter | Rigid satin polymer, slight clearcoat |
| Fit zone (heel insert) | Translucent MOLVRA green (#39592D), brighter when lit |
| Foams / pads | Dark charcoal, open-cell look, tapered edges |
| Linings | Soft woven textile, slightly lighter black |
| Footbed base (EVA) | Charcoal OrthoLite-style foam (not moldable) |
| Soleplate / studs | Warm soft-white (#F0EEE7) satin TPU, visible flex channels + ribs |
| Brand decals | White mark on the side walls; black mark + wordmark on white heel and outsole |

## 5. Export settings (glTF 2.0 / .glb)

- Format: glTF Binary (`.glb`), +Y up
- Apply modifiers, apply transforms (loc/rot/scale)
- Include: selected collections only (no cameras/lights)
- Compression: **Draco** (position quantization 14, normal 10, uv 12)
  — or export uncompressed and run `gltf-transform optimize` with
  Meshopt + KTX2
- Materials: Principled BSDF; no Blender-only nodes
- Name check: run the validation checklist in the schema doc before
  delivery
- Target: ≤ 10–12 MB desktop; provide a ≤ 4–6 MB mobile variant
  (reduced textures) if possible

## 6. Delivery

Place the file at `public/models/molvra-cleat.glb` in the repo (or send
it to the team). Reload the site — it detects the file automatically and
retires the procedural proxy. Any mesh whose name is not in the schema
logs a console warning and receives no interactive behavior.
