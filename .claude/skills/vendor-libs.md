# Vendor Libraries Reference Skill

**Scope:** Deep documentation and source-code reference for key dependencies in the Molvra interactive 3D website project.

**Usage:** Use this skill when building features that involve 3D rendering, animations, scroll-driven effects, glTF asset handling, smooth scrolling, or interactive component testing. Always reference the actual source code in `vendor-libs/` subdirectories for implementation details, API signatures, and best practices.

## Libraries Included

### 1. **drei-master/** — React Three Fiber Utilities
- **Purpose:** High-level component abstractions for common 3D patterns (Camera, Environment, Lightformer, ContactShadows, etc.)
- **Key Files:** `src/core/`, `src/helpers/`
- **Usage in Molvra:** Environment lighting, contact shadows, camera helpers
- **Docs:** See `README.md` and `src/` for component APIs

### 2. **react-three-fiber-master/** — React Renderer for Three.js
- **Purpose:** React bindings for Three.js; enables declarative 3D scene construction
- **Key Files:** `packages/fiber/src/`, `packages/test/`
- **Usage in Molvra:** Core `<Canvas>` wrapper, useFrame hook, mesh registration, event handling
- **Docs:** `README.md` and API reference in source

### 3. **three.js-dev/** — WebGL Graphics Library
- **Purpose:** Low-level 3D graphics, geometry, materials, rendering pipeline
- **Key Files:** `src/`, `examples/`
- **Usage in Molvra:** Geometry builders (loft, extrude), materials, lighting, clipping planes
- **Docs:** Official three.js documentation + source in `src/`

### 4. **GSAP-master/** — Animation Library
- **Purpose:** High-performance timeline-based animations and scroll triggers
- **Key Files:** `src/`, `src/plugins/` (especially `ScrollTrigger`)
- **Usage in Molvra:** Scroll-driven narrative scrubbing, camera travel damping, stage transitions
- **Docs:** `README.md` and GSAP docs

### 5. **gsap-skills-main/** — GSAP-Specific Skills
- **Purpose:** Pre-built GSAP animation patterns and best practices
- **Usage in Molvra:** Reference for scroll timeline architecture, damping patterns
- **Docs:** See skill definition in directory

### 6. **playwright-main/** — Browser Testing Framework
- **Purpose:** E2E test automation for Chromium, Firefox, WebKit
- **Key Files:** `packages/playwright/`, `packages/test-runner/`
- **Usage in Molvra:** QA automation, visual regression, interaction testing
- **Docs:** `README.md` and test specs in `tests/`

### 7. **lenis-main/** — Smooth Scroll Library
- **Purpose:** Physics-based smooth scrolling without hijacking browser scroll
- **Key Files:** `src/`
- **Usage in Molvra:** Could enhance scroll feel (currently using browser scroll + GSAP)
- **Docs:** `README.md`

### 8. **react-postprocessing-master/** — Post-Processing for R3F
- **Purpose:** Color grading, bloom, depth-of-field, and other visual effects via Three.js postprocessing
- **Key Files:** `src/`, `examples/`
- **Usage in Molvra:** Could add visual polish (bloom, color correction, depth effects)
- **Docs:** `README.md` and examples

### 9. **glTF-Transform-main/** — glTF Asset Pipeline (Partial)
- **Purpose:** Validate, optimize, and transform glTF 2.0 models
- **Key Files:** `packages/core/`, `packages/cli/`
- **Usage in Molvra:** Asset optimization, mesh inspection, compression validation
- **Docs:** `README.md` and CLI help

---

## Quick Reference: Common Patterns

### Scroll-Driven Animation (GSAP + R3F)
```typescript
// See: GSAP-master/src/plugins/ScrollTrigger.js
// Reference: Molvra's ScrollDirector.tsx (L20-40)
gsap.to(proxy, {
  p: 1,
  scrollTrigger: {
    trigger: "#story",
    start: "top top",
    end: "bottom bottom",
    scrub: 0.6
  }
});
```

### Geometry Construction with Three.js
```typescript
// See: three.js-dev/src/geometries/
// Reference: Molvra's cleatGeometry.ts (L100+)
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
```

### Material PBR with Drei Environment
```typescript
// See: drei-master/src/core/Environment.tsx
// Reference: Molvra's SceneLighting.tsx (L54+)
<Environment resolution={256} frames={1}>
  <Lightformer ... />
</Environment>
```

### Playwright Interaction Testing
```typescript
// See: playwright-main/examples/
// Reference: Molvra's tests/molvra-experience.spec.ts
await page.locator("canvas").click({ position: { x: 400, y: 400 } });
await page.waitForFunction(() => /* 3D scene ready */);
```

---

## Setup & Navigation

**Extract Location:** `.claude/skills/vendor-libs/`

**To Reference in Future Sessions:**
1. Mention "Use the vendor-libs skill" or reference specific library (e.g., "See drei docs")
2. I'll have access to source code for exact APIs, patterns, and edge cases
3. Cite line numbers or file paths when discussing implementation

**File Structure:**
```
.claude/skills/vendor-libs/
├── drei-master/
├── react-three-fiber-master/
├── three.js-dev/
├── GSAP-master (1)/
├── gsap-skills-main/
├── playwright-main/
├── lenis-main/
├── react-postprocessing-master/
└── [glTF-Transform-main/] (partial)
```

---

## Key Insights for Molvra

- **Scroll Scrubbing:** GSAP ScrollTrigger proxy pattern (GSAP-master/src/plugins/ScrollTrigger.js:L~200) enables smooth 0-1 timeline scrub
- **Material Coordination:** drei's Environment + three.js materials work together; see how Molvra uses `MeshPhysicalMaterial` with Lightformers
- **Geometry Merging:** three.js mergeGeometries (three.js-dev/src/utils/GeometryUtils.js) requires attribute compatibility — see Molvra's mergeCompat() fix
- **Testing Canvas:** Playwright's `--use-gl=angle` flag (playwright-main/chromium.js) enables headless WebGL for CI
- **Performance:** drei's AdaptiveDpr + Lenis smooth scroll = 60 FPS desktop perception even on lower-end GPUs

---

**Last Updated:** 2026-07-22  
**Molvra Project Stage:** Post-QA, awaiting production GLB asset
