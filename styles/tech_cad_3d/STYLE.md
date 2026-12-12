# Technical CAD & Photoreal 3D (tech_cad_3d)

Industrial dual-mode technical animation style reverse-engineered from viral engineering documentaries (e.g. Liberty Bell metallurgical case study `m3gavKGoGD0`). Fuses physical PBR cast bronze rendering with clean architectural monochrome CAD clay cutaways, 3D lathe profile revolution, wireframe dimensioning, finite element stress vector fields, and acoustic waveform analysis.

---

## 1. Visual Philosophy & Dual Shading Architecture

Complex physical engineering concepts cannot be adequately explained with flat 2D cartoons alone. This style balances physical reality with analytical clarity:

### Mode A: Photoreal PBR Bronze Metal
- **Cast Bell Bronze Metallurgy**: 70% Copper (`#c2410c`), 25% Tin (`#94a3b8`), 5% trace alloys.
- **Lighting Model**: Physically grounded directional key light + sharp metallic specular reflections along the soundbow curvature + crevice ambient occlusion.
- **Patina & Age**: Weathered olive-green copper oxidation (`#2d4d43`) settled into relief inscriptions, cast pitting, and timber headstock contact points.
- **Environment**: Modern glass pavilion framing historical brick architecture, or dust-mote timber belfry.

### Mode B: Technical CAD Monochrome Clay (Analytical Cutaway)
- **Monochrome White Ceramic Surface**: Pristine matte white (`#f8fafc`) with soft geometry shading (`#cbd5e1`).
- **Blueprint Vector Wireframe**: Cyan and cobalt coordinate lines (`#0284c7`, `#38bdf8`) highlighting geometric cross-sections, wall thickness variations ($1.25\text{"}$ to $3.0\text{"}$), and lathe latitude rings.
- **Finite-Element Stress Concentration**: Multi-tier directional vector field radiating from the crack apex:
  - Deep Red (`#ef4444`): Extreme tensile fracture stress at the knife-sharp crack tip.
  - Orange/Amber (`#f97316` / `#facc15`): Dissipated shear stress around the circular stop-drill hole.
- **Acoustic Waveforms**: Real-time sine wave visualizers showing harmonic resonance vs discordant rattling collision spikes.

---

## 2. Palette Tokens

| Token | Hex | Role |
|---|---|---|
| `bronzeBase` | `#5c4328` | Local cast bronze body |
| `bronzeDark` | `#352514` | Shaded interior cavity & under-lip |
| `bronzeLight` | `#8a6844` | Lit cylindrical curve |
| `bronzeSpecular` | `#fef3c7` | Highlight glint arcs |
| `patinaGreen` | `#2d4d43` | Weathered copper oxide crevice shading |
| `cadWhite` | `#f8fafc` | Clean ceramic CAD clay surface |
| `cadShadow` | `#cbd5e1` | Ambient occlusion concavities |
| `cadWireframe` | `#0284c7` | Technical blueprint latitude/longitude |
| `cadStressRed` | `#ef4444` | High tensile fracture stress at tip |
| `cadStressOrange`| `#f97316` | Dissipating stress vectors |
| `clapperIron` | `#1c1917` | Forged wrought iron clapper pendulum |
| `yokeOak` | `#604128` | Hand-hewn American elm/oak headstock |

---

## 3. Kinetic & Camera Language

1. **Slow Continuous Focal Push**:
   - Camera steadily tightens focus on the crack / repair slot ($1.0 \to 1.15\times$).
2. **True 3D Orbiting Rotation**:
   - `yaw` sweeps from $-25^\circ$ to $+25^\circ$ to reveal internal clapper, soundbow thickness, and yoke iron strapping.
3. **Macro Depth-of-Field Dive**:
   - Dives directly into the slot void, triggering the visual dissolve from PBR Bronze to CAD Clay.
4. **Screen-Space CAD HUD**:
   - Measurement calipers (`drawCADDimension`), coordinate grid lines, and status badges rendered in screen coordinates immune to camera world rotation.

---

## 4. Proven Case Studies

1. **Liberty Bell Metallurgical Explainer (`pieces/liberty_bell`)**:
   - Demonstrates: 3D procedural bell lathe, wide repair slot with 40 drill-mark notches, circular stop-drilling hole, climbing 1846 hairline fracture, foundry molten pour, ingot stack, and dual acoustic waveform analysis.
