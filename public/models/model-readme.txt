MOLVRA — 3D MODEL DROP-IN
=========================

The production model of the Molvra cleat belongs in this folder as:

    molvra-cleat.glb

No production GLB is bundled with this repository. Until one exists, the
website automatically renders a procedural development proxy that is built
at runtime from code (src/components/experience/ProceduralCleat.tsx).
The proxy is respectable for layout and interaction development but it is
NOT a production-accurate footwear model.

HOW THE SWAP WORKS
------------------
On load, the app issues a HEAD request for /models/molvra-cleat.glb.
If the file exists (and is larger than ~10 KB), it is loaded with
useGLTF (Draco decoding enabled) and driven by the same runtime
controller as the proxy. If not, the proxy renders. No code changes and
no rebuild of the experience logic are required — only this file.

REQUIREMENTS FOR THE GLB
------------------------
1. Every component must be a separately named mesh. The complete list of
   34 required mesh names, the coordinate system, units and pivot rules
   are specified in /docs/MODEL_MESH_SCHEMA.md.
2. Modeling intent, silhouette references, material notes and export
   settings for the Blender artist are in /docs/BLENDER_MODEL_BRIEF.md.
3. Compression: export with Draco (or Meshopt) geometry compression and
   2K KTX2 textures where feasible. Budgets: <= 10-12 MB desktop,
   <= 4-6 MB for a mobile variant (see /docs/PERFORMANCE_BUDGET.md).
4. Axes: +X toe, +Y up, +Z lateral side. Sole rests near y = 0.
   Overall length ~2.9 units (heel x = -1.35 to toe x = +1.55).

Meshes with unknown names still render but receive no labels, explode
behavior or educational content — the browser console will list them.
