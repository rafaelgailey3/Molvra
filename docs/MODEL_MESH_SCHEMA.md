# Molvra Cleat — Model Mesh Schema

This is the binding contract between the 3D asset and the website. The
application maps mesh names to educational content, materials, explode
behavior and camera focus via `src/data/materials.ts`. A GLB whose nodes
follow this schema replaces the procedural proxy with **zero code changes**.

## Coordinate system & units

| Property | Value |
| --- | --- |
| Forward (toe) | **+X** |
| Up | **+Y** |
| Lateral side | **+Z** (medial = −Z) |
| Ground | Sole top ≈ y = 0.02; stud tips ≈ y = −0.18 |
| Length | Heel x = −1.35 → toe x = +1.55 (≈ 2.9 units ≙ ~29 cm) |
| Scale | 1 unit ≙ 10 cm |
| Pivots | All meshes share the world origin as pivot (transforms applied) |

## Colorway (reference photography is the source of truth)

Black upper, laces, tongue and knit collar; **white** heel counter,
soleplate and studs; black PEBA spine visible against the white outsole;
white MOLVRA mark on both side walls; black mark + wordmark on the white
heel and outsole; MOLVRA green #39592D reserved for the thermoformable
fit zone. No brown, no bronze, no invented colorway.

The insole meshes must be children of an empty/group named `InsoleGroup`
positioned at `(0, 0.038, 0)` so the insole can lift out of the shoe as
one unit.

## Required mesh names (34)

### Upper system

| Mesh name | Component | Moldable |
| --- | --- | --- |
| `Upper_Shell` | Lightweight synthetic upper | No |
| `Toe_Overlay` | Reinforced toe overlay (T-toe profile) | No |
| `Forefoot_Touch_Film` | Textured touch film | No |
| `Support_Cage_Medial` | TPU support cage, medial wall | No |
| `Support_Cage_Lateral` | TPU support cage, lateral wall | No |
| `Eyestay_Reinforcement` | TPU eyestay strips | No |
| `Laces` | Flat performance laces | No |
| `Tongue_Outer` | Tongue outer layer | No |
| `Tongue_Spacer_Mesh` | Tongue 3D spacer mesh | No |
| `Collar_Outer` | Collar outer | No |
| `Collar_Foam` | Collar PU foam core | No |
| `Collar_Lining` | Collar hydrophobic lining | No |

### Heel system

| Mesh name | Component | Moldable |
| --- | --- | --- |
| `Heel_Counter_Rigid` | Firm TPU heel counter (white) | **Never** |
| `Heel_Insert_Moldable` | Thermoformable TPU fit zone | **Yes** |
| `Heel_Pad_Medial` | Medial heel comfort pad | No |
| `Heel_Pad_Lateral` | Lateral heel comfort pad | No |
| `Achilles_Pad` | Achilles-zone pad | No |
| `Heel_Lining` | Low-friction heel lining | No |

### Insole stack (children of `InsoleGroup`)

| Mesh name | Component | Moldable |
| --- | --- | --- |
| `Insole_Top_Cover` | OrthoLite footbed — top cover | No |
| `Insole_PU_Comfort` | OrthoLite X40 comfort layer | No |
| `Insole_EVA_Moldable` | OrthoLite X55 support base | No |
| `Pressure_Pad_First_Metatarsal` | PORON hotspot pad (optional) | No |
| `Pressure_Pad_Fifth_Metatarsal` | PORON hotspot pad (optional) | No |
| `Pressure_Pad_Heel` | PORON hotspot pad (optional) | No |

### Construction & chassis

| Mesh name | Component | Moldable |
| --- | --- | --- |
| `Strobel_Board` | Low-stretch strobel base | No |
| `Upper_Plate_Bond` | Bonding film (very thin) | No |
| `Midfoot_Torsion_Spine` | Midfoot torsion spine | **Never** |
| `Soleplate_TPU` | TPU soleplate | **Never** |
| `Studs_Forefoot` | Forefoot stud group (merged, white) | **Never** |
| `Studs_Heel` | Heel stud group (merged, white) | **Never** |

### Brand decals

The MOLVRA identity is applied as thin alpha-textured decals that follow
their host component during explode/x-ray (see `DECAL_FOLLOW` in
`src/data/materials.ts`).

| Mesh name | Purpose |
| --- | --- |
| `Molvra_Logo_Lateral` | White mark on the lateral wall |
| `Molvra_Logo_Medial` | White mark on the medial wall (mirrored) |
| `Molvra_Wordmark_Heel` | Black mark + MOLVRA wordmark on the white heel counter |
| `Molvra_Logo_Sole` | Black mark + wordmark on the white outsole |

### Optional visualization aids

| Mesh name | Purpose |
| --- | --- |
| `FootForm_Heel` | Translucent heel form for the molding sequence |

If absent, the app generates a procedural stand-in for it.

## Behavior contract

- **Selection / labels** — every mesh above is clickable and labeled; the
  copy lives in `src/data/materials.ts`, not in the asset.
- **Explode** — meshes are translated along per-component vectors defined
  in the registry; keep transforms applied (no baked animation needed).
- **X-ray** — shell meshes fade; structural meshes stay visible. Materials
  must tolerate runtime `transparent/opacity` changes (no alpha-blend
  tricks baked into textures).
- **Molding** — `Heel_Insert_Moldable` is scaled slightly at runtime
  around the heel pivot during the fitting sequence; keep it separate,
  thin (0.8–1.2 mm visual) and manifold.
- **Never molds** — `Heel_Counter_Rigid`, `Soleplate_TPU`, `Studs_*` and
  `Midfoot_Torsion_Spine` are never deformed by the app.

## Validation checklist

1. All 34 names present, spelled exactly as above (case-sensitive).
2. `InsoleGroup` exists and contains exactly the six insole meshes
   (plus optional `FootForm_Insole`).
3. No stray meshes without schema names (the console warns otherwise).
4. Draco or Meshopt compressed; ≤ 10–12 MB desktop budget.
5. Textures ≤ 2K (one 4K hero map max), KTX2 preferred.
6. No Adidas stripes, trefoil, "Samba" text, or copied sole geometry.
