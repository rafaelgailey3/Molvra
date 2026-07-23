# MOLVRA MASTER PROMPT

The governing brief for the MOLVRA interactive product website. Every
change to this repository must comply with this document. (Saved into the
repo from the product owner's brief of 2026-07-23; it did not previously
exist as a file.)

## 0A. Realism gate — do not fake asset quality

Before any redesign, evaluate the shoe asset objectively: file path and
format, polygon count, mesh count and names, component separation, UV
quality, texture resolution and maps, interior geometry, logo application,
proportional match to the reference photography.

Classify: **A** production ready · **B** usable with material and geometry
refinement · **C** insufficient for the requested realism.

- A → proceed. B → refine non-destructively. C → do not quietly
  substitute a generic AI shoe; produce an asset gap report and continue
  with the existing asset clearly labeled as a placeholder.
- The same shoe asset must be used in the cinematic sequence, interactive
  explorer, x-ray, exploded view, screenshots and mobile.
- Visual fidelity priority: product identity → geometry → materials and
  lighting → stable interaction → cinematic effects.

## 1. Brand and product accuracy (non-negotiable)

- Brand: **MOLVRA**. Tagline, exact: **Made to fit your game**.
  Never "Made to move with you" or any invented alternative.
- Colors: MOLVRA green **#39592D** (only principal accent), black
  **#050505**, soft white **#F7F7F4**, sparing neutral gray. No bronze,
  no neon green, no blue/purple/cyberpunk.
- Display font **Michroma** (nav, labels, section identifiers, compact
  headings, controls); body font **Inter**. No Michroma paragraphs.
- Logo: the exact MOLVRA mark. Do not redraw, distort, recolor. White on
  black surfaces, black on white surfaces, printed on the cleat as in the
  references. (See /docs/ASSET_GAP_REPORT.md: the original vector file is
  not in the repo; a reconstruction is in place pending the official
  asset.)
- Shoe appearance: black upper, black laces and collar, white heel
  structure, white soleplate, white MOLVRA side mark, black wordmark on
  the white heel, reference silhouette. No brown, no bronze, no invented
  colorway, no unrelated symbols.

## 2. Core experience

Four tightly connected stages: cinematic hero → interactive exterior
explorer → x-ray and exploded construction → technology and short brand
story. Luxury product storytelling: dark cinematic void, controlled
lighting, restrained typography, slow deliberate motion, minimal chrome.
No generic marketing homepage, no Sketchfab-under-a-heading, no icon walls.

## 3. Cinematic hero

Full viewport; exact logo upper-left; minimal nav; tagline confident;
shoe 55–70% of the useful viewport; lighting reveals the shoe gradually
(rim reveals white heel and side logo first, camera travels to a
three-quarter view, product settles into the explorer). Copy: MOLVRA /
Made to fit your game / optional "A performance cleat shaped around the
athlete." Never "not the average", "engineered for excellence",
"revolutionary", etc.

## 4. Interactive 3D explorer

Drag rotate, controlled zoom, reset, labels toggle, EXTERIOR / X-RAY /
EXPLODED modes — labeled controls, not cryptic icons. Sensible camera
constraints, damping, immediate interactivity after the intro.

## 5. Angle-aware material labels

Labels fade with the view angle; max 3–5 at once; leader lines never
overlap; hover (tap on mobile) highlights the component and reveals the
explanation beneath the name; click locks. One centralized material
configuration file. **All material explanations eight words or fewer.**

The sixteen materials and exact explanations:

1. Engineered microfiber upper — "Thin touch with durable, consistent ball control."
2. High-tenacity knit collar — "Flexible lockdown without restricting natural ankle movement."
3. Engineered mesh tongue — "Distributes lace pressure while preserving breathability."
4. Polyester performance laces — "Lightweight tension for secure, adjustable lockdown."
5. Hydrophobic microfiber lining — "Manages moisture while reducing friction against skin."
6. Open-cell PU collar foam — "Cushions pressure and resists long-term compression."
7. Firm TPU heel counter — "Stabilizes the heel during cuts and acceleration."
8. Thermoformable TPU fit zone — "Molds locally for personalized heel and quarter fit."
9. TPU toe reinforcement — "Protects high-wear zones without unnecessary bulk."
10. OrthoLite X40/X55 footbed — "High-rebound cushioning with reliable shape retention."
11. PORON hotspot pads — "Absorbs localized impact beneath pressure-prone areas."
12. Flexible Strobel board — "Flexible foundation connecting upper and soleplate."
13. PA12/TPU soleplate — "Balances flex, torsional stability, and durable traction."
14. PEBA reinforcement insert — "Adds lightweight stiffness where performance demands it."
15. TPU traction studs — "Durable traction for firm and artificial surfaces."
16. PU cement and hot-melt film — "Secures layers through repeated flex and moisture."

No carbon fiber. The MVP uses **localized** moldability — never label the
entire upper heat-moldable.

## 6. X-ray and exploded modes

EXTERIOR (labeled, realistic PBR) · X-RAY (outer shell partially
transparent, internals visible, no wireframe or medical-scan cliché) ·
EXPLODED (deliberate engineered teardown along construction directions,
reversible, rotatable, labels update). Returning to EXTERIOR restores
all materials, positions, opacity, camera; no cumulative errors.

## 7. Realistic materials and lighting

Near-black grained upper (no wet plastic), warm soft-white molded heel
and sole (no blown highlights), knit collar distinct from the upper,
plate with molded character, exact logo scale/orientation. Physically
correct lighting, environment light, key + soft rim, contact shadow,
antialiasing. No bloom excess, fog over product, chromatic aberration,
lens flare, neon outlines, holograms.

## 8. Technology section

Three ideas, each tied to camera movement, component highlight, material
label, short human copy: **Localized moldability** (only targeted fit
zones adapt) · **Stable performance platform** (soleplate and studs
preserve structural consistency) · **Personalized comfort system**
(removable footbed manages fit and pressure). No injury-prevention or
medically-cured claims; use "designed to", "helps".

## 9. Story and values

"Everyone knows the distraction of a shoe that pinches, slips, or never
feels truly theirs. MOLVRA was created to make personalized athletic
comfort more accessible, using targeted moldable zones that adapt around
the athlete while preserving the stability the game demands."
Values: Comfort first · Accessible performance · Purposeful innovation.

## 10. Copy rules

No vague superlatives, "revolutionary", "game-changing", "cutting-edge",
"seamlessly", walls of text, generic three-card language, excessive
uppercase/letter-spacing. Interface copy under 12 words; material
explanations ≤ 8 words.

## 11. Responsive behavior

Desktop full cinematic; tablet preserved interaction with reduced labels;
mobile large centered product, touch rotation, tap labels, reduced DPR
and effects, no hover-only info, no overflow. prefers-reduced-motion:
skip cinematic scrubbing, stable product view, manual interaction kept.
Static fallback only when WebGL is unavailable.

## 12. Disappearing-shoe robustness

Keep the Canvas mounted; preload; error boundary; visible loading state;
retry on failure; handle webglcontextlost/restored; no accidental shared
asset disposal; capped DPR; stable references; deterministic transform
resets; static fallback; test repeated mode switches, resizes, tab
backgrounding.

## 13–17. Performance, stack, accessibility, tests, visual QA

~60 FPS desktop / 30+ mobile; compression where compatible; capped DPR;
on-demand rendering while idle. Existing stack (Next.js + R3F + drei +
GSAP ScrollTrigger + Playwright) preserved. Accessible names, keyboard
reachability, focus states, contrast, text equivalents, reduced motion.
Playwright coverage of the 18 interaction points at 1920×1080, 1440×900,
1366×768, 1024×768, 768×1024, 390×844. Visual QA against the reference
photography; reject brown shoes, wrong logos, template feel.

## 18. Definition of done

Exact tagline everywhere; exact logo asset; black/white reference
colorway; #39592D as the only principal accent; Michroma appropriately;
cinematic intro → interactive 3D; angle-aware labels with ≤8-word
explanations on hover; x-ray and exploded working and reversible;
technology section connected to the model; short human story; desktop /
tablet / mobile; reduced motion; disappearing-shoe fixed; no console
errors; production build succeeds; automated tests pass.
