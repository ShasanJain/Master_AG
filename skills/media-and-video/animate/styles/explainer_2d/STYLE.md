# 2D Explainer (Vector Puppet / Animated Short)

Industrialized 2D vector puppet animation style reverse-engineered from viral explainer shorts (e.g. YouTube Shorts references `Pt8wlxJJ9uI` and `2quupJBaz_8`). Features bold 5–6px black outlines, 3-tier line hierarchy, 1-step cel shading, rounded pill geometry, multi-joint puppet rigs, expressive facial states, layered environmental parallax, grounded spatial anchoring, and cinematic camera choreography.

---

## 1. Visual Reference Research Protocol (Pre-Construction Grounding)

Never guess how complex machinery, historical uniforms, vehicles, scientific apparatus, or anatomical structures look. Guessing produces generic, unconvincing shapes that ruin viewer immersion.

Before authoring any new asset in code:
1. **Targeted Reference Retrieval**: Conduct web research to retrieve 2–3 authentic reference photographs, technical blueprints, or museum exhibits of the subject.
2. **Geometric Deconstruction**: Measure the subject's primary silhouette on top of the reference:
   - Identify the primary bounding polygon (e.g. Apollo Lunar Module = octagonal descent stage + faceted ascent cabin; Acacia = flat horizontal tiered canopy on divergent branches; Spacesuit = rounded pill helmet + articulated shoulder accordion joints).
   - Measure key proportional ratios (e.g. helmet diameter to torso width, wheel radius to chassis height).
3. **Color & Material Extraction**:
   - Sample base local color hexes directly from the authentic references.
   - Compute the directional cel shade hex (25–35% darker, shifted slightly toward cool blue/navy).
   - Identify specular highlights (reflective gold Kapton foil, polished metal blades, glass visors, jewelry starbursts).
4. **Joint & Articulation Mapping**: Identify rotational pivot points (shoulder, elbow, wrist, hip, knee, ankle, flap hinges, wheels) and constrain rotation limits to physically plausible angles.
5. **Code Calibration & Reference Purge**: Author the deterministic procedural drawing function in `kit.js` or scene code matching the extracted proportions. Once calibrated and visually verified, discard the local image references so the piece remains 100% pure deterministic code.

---

## 2. Procedural Asset Construction Engine (Universal Vector Deconstruction)

Every asset—whether an Apollo lander, a medieval castle, an elephant, an astronaut, or a microscope—is constructed through 4 standardized passes:

### Pass 1: Primitive Silhouette & Hull
- Deconstruct the object into overlapping convex primitives:
  - `ctx.ellipse()` for joints, wheels, helmets, and organic curves.
  - `ctx.roundRect()` for control packs, chests, vehicle chassis, and computer monitors.
  - Multi-point Beziers (`ctx.bezierCurveTo`) for organic contours (canopies, muscles, clothing folds).
- Combine shapes with clean geometric overlap; avoid jagged self-intersecting polygon vertices.

### Pass 2: Strict 3-Tier Line Hierarchy
Never render an asset with uniform line weight across all elements:
- **Tier 1 (Outer Contour)**: `5–6px`, solid black (`#000000`), `lineJoin = 'round'`, `lineCap = 'round'`. Defines the silhouette and ensures legibility at small mobile screen sizes ($360\text{px}$ width).
- **Tier 2 (Structural Inks)**: `3px`, dark ink tone. Defines major internal boundaries (visor rims, chest plates, door panels, shoulder seams, tusk outlines).
- **Tier 3 (Micro-Inks)**: `1.5–2px`, fine mechanical or fabric detail (rivets, wire coils, accordion fabric folds, gauge needles, screw heads, shoe laces).

### Pass 3: 3-Layer Lighting & Material Shading
Every surface must render three distinct visual planes:
- **Base Local Tone**: Flat local color (e.g. Lunar suit `#f0f2f5`, spacesuit gold visor `#f59e0b`, elephant grey `#9ea0a8`).
- **Directional Cel Shadow**: 20–35% darker tone positioned opposite the scene's global light vector $L = (-0.6, -0.8)$. Drawn with clipping paths or offset Bezier curves to show volume.
- **Specular Highlights & Glints**:
  - Curved white sliver (`rgba(255,255,255,0.7)`) along upper-left curvatures (visors, helmets, metal rods, polished shoes).
  - Dual offset white glints ($r_1 = 3\text{px}, r_2 = 1.5\text{px}$) in cartoon eyes.
  - 4-point diamond sparkle (`starPts`) placed on metallic apexes and gems during high-light frames.

### Pass 4: Living Micro-Details & Surface Texture
Never leave flat sterile planes:
- **Lunar/Desert Regolith**: Base ground gradient + crater ellipses with dark inner crescent shadows + repeating rover tire treads and boot tread stamp patterns.
- **Vegetation/Foliage**: Multi-lobed canopy masses with leaf-edge scalloping + hanging vines + bark grain lines.
- **Technical/Industrial**: Instrument panels with blinking LED indicators (`Math.sin(TT * 6) > 0 ? '#00ff88' : '#004422'`), digital status text, and cautionary hazard stripes.

---

## 3. World Anchoring & Kinematic Interaction Engine

Assets must never float in disconnected coordinate space. When the camera moves or characters traverse the scene, every element must remain anchored to the physical world and interact deterministically.

```mermaid
flowchart TD
    Cam[Camera pieceCam / Pan] --> L0[Layer 0: Celestial Sky p=0.0]
    Cam --> L1[Layer 1: Distant Horizon p=0.2]
    Cam --> L2[Layer 2: Ground Stage p=1.0]
    Cam --> L3[Layer 3: Foreground Framing p=1.4]
    
    L2 --> Gnd[Ground Baseline yGround x]
    Gnd --> Terrain[Anchored Props: Trees / Huts / Rocks / Posts]
    Gnd --> Shadow[Contact AO Shadow]
    Shadow --> Chars[Characters & Creatures]
    Chars --> Joints[Kinematic Joint Hierarchy]
    Joints --> Props[Held Tools & Weapons]
```

### 1. 4-Tier Depth Stack & Parallax Pinning
Every asset belongs to an explicit layer depth in the parallax hierarchy:
- **Layer 0 (Celestial Sky, $p = 0.0$ to $0.05$)**: The infinite background. Stars, Earth globe, sun, clouds. Remains nearly stationary during camera pans to establish vast scale.
- **Layer 1 (Distant Vista, $p = 0.2$ to $0.4$)**: Distant mountains, horizon hills, distant craters, far-off city skyline. Sweeps slowly behind the action plane.
- **Layer 2 (Ground Stage, $p = 1.0$)**: The active theatrical stage where characters, huts, trees, fences, and focal action reside. Defines the true world coordinate system.
- **Layer 3 (Foreground Framing, $p = 1.3$ to $1.5$)**: Overhanging tree branches, fence wire, foreground rocks, or blurred camera bokeh. Sweeps rapidly in front of characters to create 3D depth.

### 2. Ground Anchor Invariant (No Floating Props)
- Every terrain asset (tree, building, boulder, fence post, crater) must declare a base anchor point $(ax, ay_{base})$.
- The vertical coordinate must be clamped strictly to the ground baseline curve:
  $$y = y_{ground}(x)$$
- When the terrain undulates or camera pans, the asset tracks $(x, y_{ground}(x))$ deterministically. An acacia tree or lunar boulder can never hover above or sink into the ground line.

### 3. Contact Dynamics & Ambient Occlusion (AO) Shadows
- **Shadow Invariant**: Every grounded asset (human, animal, vehicle, boulder, post) must cast an ambient occlusion contact shadow directly beneath its anchor point:
  ```js
  drawContactShadow(ctx, x, yGround, radiusX, radiusY, alpha = 0.35);
  ```
- **Foot Planting State Machine**:
  - In walking/running cycles, a character's planted foot must remain locked to the moving ground coordinate while the foot is bearing weight.
  - Only when lifted into the swing phase does the foot translate forward. Characters must never "skate" across the ground.

### 4. Parent-Child Kinematic Attachment
- Equipment, clothing, tools, and accessories must attach directly to parent joint coordinates:
  - Tool / Weapon (golf club, hoe, sword, wrench) $\to$ attached to `handPoint(t)`.
  - Glasses / Hats / Visors $\to$ attached to `headPoint(t)`.
  - Vehicle passenger $\to$ attached to vehicle cabin anchor.
- When the parent joint bobs, rotates, or shakes, all child props inherit the parent transform matrix automatically.

### 5. Collision & Interaction Handshake
When two assets interact (e.g. golf club hits ball, elephant chest hits fence wire, foot kicks rock):
- **Contact Frame $t_0$**: The exact frame where collision occurs.
- **Deterministic Multi-System Reaction**:
  1. **Impactor**: Slight recoil deceleration on the swinging limb/tool.
  2. **Impact FX**: Impact starburst flash, dust puff burst (`drawDustPuff(x, y, progress)`), or sound twang (`blip`).
  3. **Target Physics**: Target begins its kinetic trajectory at $t_0$ (ballistic parabolic flight $y(t)$, wire catenary stretch, swinging pendulum hive).
  4. **Camera Trauma**: Trigger `shake(t, t0, 0.3, 10)` on high-impact beats.

### 6. Geometric Overscan & Boundary Bleed Invariant (Zero-Gap Grounding)
Surfaces in motion (water waves, undulating ground, moving horizons, panning skies) must NEVER be bounded by raw frame borders ($0$ to $W$, $y$ to $H$). Undulating water waves or camera push-ins/tilts expose background voids or make water appear to float detached above the ground.
- **Water Planes**: Must extend horizontally from $-200$ to $W + 200$, and vertically extend $\ge 150–250\text{px}$ beneath the shoreline or foreground pier/ground boundary ($y_{water\_bottom} > y_{pier\_top} + 150$).
- **Ground Planes**: Must extend downwards to $H + 300\text{px}$ and horizontally from $-200$ to $W + 200$ so camera upward tilts or zoom-outs never expose the bottom canvas edge.
- **Parallax Horizons**: Layers with parallax factor $p < 1.0$ must expand width by $W_{overscan} = W \cdot (1 + 2 \cdot |\Delta \text{camX}|)$ to prevent cut-off edges during pans.

---

## 4. Universal Rigging Blueprints

### A. Type-Consistent Morphology & Skeleton Invariant
Within any single video or short, all characters of the same biological archetype (e.g. human beings) MUST share the exact same underlying skeletal morphology and joint topology:
- **Unified Base Skeleton**: If one human character has legs, boots, and 2-bone arms, ALL human characters in the piece must use the identical limb proportions and joint topology. Never mix limb styles (e.g. stick legs on one human, floating torso on another, or thick cartoon boots on a third).
- **Parametric Character Base**: A piece defines a single master base function:
  `drawHumanBase(ctx, x, y, scale, opts)`
  providing the unified skeleton, proportions (head diameter $\approx 35–45\%$ of total height), face mesh, and contact shadow. Roles and professions (worker, sailor, chef, king, manager) are implemented strictly as swappable costume layers (hat, coat/bib, tool, belt) over that identical base skeleton.

### B. Chibi Humanoid Rig Details (Astronaut, Scientist, Farmer, Boss)
- **Proportions**: Head diameter $\approx 35–45\%$ of total character height. Rounded chibi appeal.
- **Hierarchy**:
  - `Torso`: Root origin $(x, y)$. Subtly dilates $\pm 2\%$ for breathing; bobs on locomotion.
  - `Head`: Pivots $\pm 10^\circ$ at neck anchor. Visor/face tracks gaze vector.
  - `Arms (2-Bone)`: Shoulder $\to$ Upper Arm ($L_1$) $\to$ Elbow $\to$ Forearm ($L_2$) $\to$ Hand holding tool.
  - `Legs (2-Bone)`: Hip $\to$ Thigh $\to$ Knee $\to$ Calf $\to$ Boot planted on $y_{ground}$.
- **Facial Expression Matrix**:
  - `Eyes`: Decoupled states (`neutral`, `shock-wide`, `squint-laugh`, `blink`). Double specular highlight glints.
  - `Eyebrows`: Tilt $\pm 15^\circ$ for anger, rise $+10\text{px}$ for surprise, furrow for concentration.
  - `Mouth`: Phonemes (`idle-line`, `talk-open`, `shock-O`, `triumph-smile`).

### B. Quadruped / Creature Rig (Elephants, Horses, Dogs)
- **Hierarchy**:
  - `Body / Pelvis`: Large rounded horizontal mass. Bobs harmonically with footfalls.
  - `Head & Neck`: Extends from chest anchor. Ears flap as secondary pendulums. Trunk/jaw articulates through Bezier control nodes.
  - `4 Articulated Legs`: Dual 2-bone kinematic pairs with phase offsets ($0.0, 0.5, 0.25, 0.75$) for realistic four-beat walking gaits. 3 distinct toenails on ground contact pads.

### C. Mechanical / Vehicle Rig (Apollo LEM, Rover, Ships)
- Rigid faceted hulls with high-density greeble detail (panel rivets, docking ports, solar panels, antenna dishes).
- Rotating joints and suspension shock struts that compress when touching terrain.
- Thruster plumes: Layered conical gradient burns (inner core white `#ffffff`, mid cyan `#00e5ff`, outer orange `#ff6d00` with alpha dissipation).

---

## 5. Universal Infographics & Storytelling VFX

### 1. Parabolic Ballistic Trajectories
For golf shots, arrows, artillery, or spacecraft orbits:
- Parabolic equation:
  $$x(u) = x_0 + v_x \cdot u$$
  $$y(u) = y_0 - (v_y \cdot u - \frac{1}{2} g \cdot u^2)$$
- Rendered as bold dashed red/yellow vector stroke with traveling animated dash offset `ctx.lineDashOffset = -TT * 40`.
- Floating distance pill card anchored to the apex or landing point (`≈ 2.6 MILES`, `40 YARDS`).

### 2. Tactical & Satellite Radar Rulers
- Top-down perspective map overlays:
  - Concentric circular range reticles with cardinal crosshairs.
  - Dashed yellow yardage measurement lines with distance labels.
  - Pulsing radar ping waves expanding outward.

### 3. Archival 35mm Film Strip & Camera HUD
- Vertical black border film rails with rectangular sprocket cutouts along left and right edges.
- Vintage timestamp and frame indexing code (`1971 FOOTAGE · FRAME 04151`).
- Monochrome or sepia tint pass with authentic grain texture.

### 4. Comic Storytelling Stamps & Action Pops
- High-impact diagonal rubber stamp cards (`NO WAY`, `CLASSIFIED`, `SOLVED`) slamming down with `popS(t)` back-easing and trailing dust bursts.
- Emotion indicator pops: Question mark `?` or exclamation mark `!` floating above the character's head with spring overshoot.

---

## 6. Cinematic Camera Movement Archetypes (Panning, Zooming & Spatial Choreography)

Following viral short-form explainer grammar (e.g. YouTube Shorts references `VzSRUWRGFlk`, `Pt8wlxJJ9uI`, `2quupJBaz_8`), static cameras read as dead presentation slides. Every shot employs active camera choreography executed through a camera matrix:

```mermaid
flowchart LR
    World[World Layer: Characters / Maps / Trees] --> CamMatrix["ctx.translate(CX, CY) -> scale(Z) -> translate(-camX, -camY)"]
    Screen[Screen-Space HUD: Badges / Timeline / Subtitles] --> ResetMatrix["ctx.setTransform(1, 0, 0, 1, 0, 0)"]
```

### 1. Vertical Lineage Descent Pan (`camDescend`)
- **Usage**: Traversing down generational trees, hierarchical organigrams, or multi-era historical lineages (e.g. Abraham -> Isaac/Ishmael -> Moses/Jesus/Muhammad).
- **Kinematics**: Camera locks horizontal axis and smoothly tracks down the vertical connector curve:
  $$y_{cam}(t) = y_0 + (y_1 - y_0) \cdot \text{easeInOutCubic}(u)$$
  $$u = \text{clamp}\left(\frac{t - t_0}{t_1 - t_0}, 0, 1\right)$$
- **Velocity**: Accelerates smoothly from $0\text{px/s}$ to a cruising velocity of $40–60\text{px/s}$, settling with gentle deceleration onto the newly activated child node.

### 2. Horizontal Migration & Territorial Track (`camTrack`)
- **Usage**: Sweeping across historical geography, military campaigns, or journey routes (e.g. Mesopotamia -> Haran -> Canaan, or Mecca -> Jerusalem).
- **Kinematics**: Camera coordinates $(x_{cam}, y_{cam})$ follow the tangent of the journey Bezier:
  $$x_{cam}(t) = x_0 + (x_1 - x_0) \cdot \text{easeInOutQuad}(u)$$
- **Velocity**: Fast transitional sweeps reach $200–500\text{px/s}$, accompanied by a subtle zoom drift ($1.05\times \to 1.00\times$), decelerating to rest as the destination city pin drops.

### 3. Punch-In Zoom & Focal Deepening (`camPunch`)
- **Usage**: Spotlighting a key historical figure, sacred artifact, or decisive technical component upon introduction.
- **Kinematics**: Camera scales up rapidly ($1.00\times \to 1.25–1.40\times$) centered on the subject coordinate $(f_x, f_y)$:
  $$z(t) = z_0 + (z_1 - z_0) \cdot \text{popBack}(u)$$
- Conveys immediate psychological weight and draws viewer gaze away from background clutter.

### 4. Continuous Living Micro-Drift (Zero-Dead-Beat Invariant)
- **Invariant**: A held shot must NEVER sit stationary at $(0, 0, 1.0)$.
- **Implementation**:
  - Continuous subtle forward zoom: $1.00\times \to 1.08\times$ over shot duration ($0.015–0.025\times$ per second).
  - Harmonic breathing float:
    $$x_{drift} = \sin(t \cdot 0.8) \cdot 4.0\text{px}, \quad y_{drift} = \cos(t \cdot 0.6) \cdot 3.0\text{px}$$

### 5. Decaying Impact Trauma Shake
- High-impact events (explosions, temple collapses, hammer blows, seismic cracks) trigger decaying screen trauma:
  `shake(t, hitT, 0.35, 18, 7)` applied via `camAdd(cam, shake(...))`.

### 6. Screen-Space Decoupling Invariant (MANDATORY)
- **Rule**: All subtitle cards, timeline milestone spines, header badges, and demographic HUD metrics MUST be drawn with `ctx.setTransform(1, 0, 0, 1, 0, 0)` via `screenSpace(ctx, fn)`.
- Never allow UI labels or timeline rails to pan off-screen or scale with camera zoom.

---

## 7. Background Engineering & Atmospheric Architecture

In high-engagement 2D explainers, backgrounds are not flat white or solid gray canvas. They use a structured 3-layer atmospheric system designed to focus viewer attention on center stage:

### 1. Base Jewel & Earth Tone Gradients
Never use pure sterile gray (`#222222`) or stark black (`#000000`). Use rich, saturated undertones:
- **Antiquity & Sacred History**: Obsidian Plum (`#160d20` top -> `#241432` center -> `#0d0714` bottom).
- **Mediterranean & Classical**: Byzantine Lapis (`#0a1626` top -> `#12253e` center -> `#060c15` bottom).
- **Modern / Geopolitical**: Slate Navy (`#0b0f19` top -> `#1e293b` center -> `#020617` bottom).
- **Desert / Antiquity Terrain**: Sandstone Umber (`#241914` top -> `#38261e` center -> `#18100d` bottom).

### 2. Localized Ambient Spotlight & Vignette Invariant
- **Spotlight**: Render a large radial gradient centered on the active focal asset or screen center:
  ```js
  const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, rSpot);
  spotGrad.addColorStop(0, 'rgba(228, 168, 80, 0.08)');
  spotGrad.addColorStop(0.6, 'rgba(168, 85, 247, 0.04)');
  spotGrad.addColorStop(1, 'transparent');
  ```
- **Vignette Invariant**: Frame perimeters must darken significantly toward corners ($R_1 = W \cdot 0.35, R_2 = W \cdot 0.85$, alpha $0.45–0.65$). Empirical luminance drop from center to corners must satisfy $\Delta \text{Lum} \ge 50–120$, ensuring center vector linework pops with extreme legibility.

### 3. Precision Cartographic Grid & Deckle Parchment Textures
- **Micro-Grid**: Fine orthogonal coordinate grid lines (`rgba(255, 255, 255, 0.035)`) at $60\text{px}$ pitch convey vector precision without distracting from focal art.
- **Parchment Surface**: Map containers and manuscript inserts feature warm parchment cream fill (`#f4eedb`), burnt deckle borders (`#c49a68`), and inset boundary framing (`drawParchmentSurface`).
- **Drifting Atmospheric Dust**: Deterministic floating dust motes (`count = 40`) drifting slowly upward with harmonic alpha pulsing simulate cinematic depth and air volume.

### 4. Atmospheric Volumetrics & Silhouette Rim Lighting
- **Volumetric God Rays (`drawGodRays`)**: Angled translucent shafts (`globalCompositeOperation = 'lighter'`, alpha $0.06–0.12$).
- **Silhouette Rim Lighting (`drawRimLight`)**: Thin specular edge arc (`rgba(255, 255, 255, 0.45)`) on backlit characters.
- **Dynamic Radial Point Lights (`drawPointLight`)**: Soft torches and lamps ($R = 150–250\text{px}$) with quadratic falloff.

---

## 8. Universal High-Frequency Asset Suite

A modular catalog of ready-to-use vector procedural assets with built-in ground anchoring, contact shadows, secondary animation, and standard parametric inputs. Pre-calibrated to eliminate repetitive scratch coding across explainer pieces:

### 1. Celestial & Sky (`drawSun`, `drawMoon`, `drawCloud`)
- `drawSun(ctx, x, y, r = 60, opts)`
  - **Parameters**: `coreColor`, `rayColor`, `rays` (boolean/number), `spin`, `numRays`.
  - **Features**: Dual radial atmospheric glow gradient, spinning corona rays, specular curvature sheen.
- `drawMoon(ctx, x, y, r = 50, opts)`
  - **Parameters**: `phase` (`'full'` | `'crescent'`), `color`.
  - **Features**: Outer halo gradient, procedural crater topology for full moon, curved crescent sweep.
- `drawCloud(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `color`, `shadeColor`.
  - **Features**: Multi-lobe volumetric arcs, Tier 1 outline, horizontal underside cel-shading.

### 2. Creatures & Domestic Animals (`drawDog`, `drawCat`, `drawBird`)
- `drawDog(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `furColor`, `earColor`, `collarColor`.
  - **Features**: Harmonic wagging tail (`sin(t * 8)`), contact AO shadow, 4-leg stance, rounded snout, floppy ears, colored collar with gold tag.
- `drawCat(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `furColor`, `eyeColor`.
  - **Features**: Harmonic curled tail pendulum, contact AO shadow, triangular ears with pink inner pads, almond slit eyes, fine whisker vectors.
- `drawBird(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `color`, `state` (`'perched'` | `'flying'`).
  - **Features**: Perched mode includes ground contact claws and shadow; Flying mode includes flapping parametric wing Bezier (`sin(t * 12)`), pointed beak, and eye highlight glint.

### 3. Architecture & Environment (`drawHouse`, `drawTree`)
- `drawHouse(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `wallColor`, `roofColor`, `doorColor`, `width`, `height`.
  - **Features**: Ground contact shadow, brick chimney with rising animated smoke puffs, pitched gable roof, warm yellow lit windows with crossbars, wood paneled door with brass knob.
- `drawTree(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `variant` (`'oak'` | `'pine'`).
  - **Features**: Ground contact shadow, textured wood trunk, multi-lobe green canopy with specular highlight, wind sway harmonic (`sin(t * 2)`), or tiered triangular evergreen pines.

### 4. Vehicles & Transportation (`drawCar`)
- `drawCar(ctx, x, y, scale = 1.0, opts)`
  - **Parameters**: `color`.
  - **Features**: Ground contact shadow, dual rubber tires with silver alloy rims and hubcaps, rounded chassis, cyan tinted windows with white diagonal glare streak, yellow headlight with translucent forward light cone beam.

---


### 5. Genealogical & Cartographic Systems
- `drawAtmosphericBackdrop(ctx, w, h, opts)`
  - **Parameters**: `theme` (`'antiquity'` | `'mediterranean'` | `'modern'` | `'savannah'`), `spotX`, `spotY`, `spotR`, `grid`, `particles`, `vignetteAlpha`.
  - **Features**: Deep jewel-tone gradient, radial ambient spotlight, fine coordinate micro-grid, drifting atmospheric dust, and perimeter vignette satisfying $\Delta \text{Lum} \ge 50–120$.
- `drawParchmentSurface(ctx, x, y, w, h, opts)`
  - **Parameters**: `bg`, `border`, `r`.
  - **Features**: Parchment cream wash, burnt deckle edges, and inset border framing.
- `drawTreeSpline(ctx, x0, y0, x1, y1, color, pulse, strokeW)`
  - **Parameters**: `color`, `pulse` ($0.0–1.0$), `strokeW`.
  - **Features**: Smooth cubic Bezier branch connector with traveling halo light particle.
- `drawTreeNode(ctx, label, role, date, x, y, r, color, iconType, opts)`
  - **Parameters**: `iconType` (`'patriarch'` | `'crown'` | `'tablets'` | `'star'` | `'cross'` | `'crescent'`), `date`, `color`.
  - **Features**: Radial halo glow, circular metallic bezel medallion, dynamic label pill with dynamic padding via `ctx.measureText`.
- `drawHistoricalMap(ctx, x, y, w, h, region, opts)`
  - **Parameters**: `region` (`'fertile_crescent'`), `seaColor`, `landColor`, `riverColor`.
  - **Features**: Stylized ancient landmasses, Tigris/Euphrates/Nile channels, coastline ripples, and clipping boundary frame.
- `drawMigrationRoute(ctx, points, progress, opts)`
  - **Parameters**: `points`, `progress` ($0.0–1.0$), `color`, `t`.
  - **Features**: Animated dashed travel track (`lineDashOffset = -t * 30`) with traveling glowing caravan marker.
- `drawMapPin(ctx, pt, name, isHub, color)`
  - **Parameters**: `isHub`, `color`.
  - **Features**: Coordinate dot marker with drop-in bounce and dynamic text badge.
- `drawHistoricalFigure(ctx, x, y, scale, opts)`
  - **Parameters**: `robeColor`, `headdress` (`true` | `'crown'`), `beard` (boolean), `prop` (`'tablets'` | `'staff'`).
  - **Features**: Ground AO shadow, draped 2-tone cel-shaded robes, draped keffiyeh wrap with agal cord or royal gold crown, stylized patriarchal beard, and handheld sacred artifacts.
- `drawTimelineSpine(ctx, x, y0, y1, eras, activeIdx, opts)`
  - **Parameters**: `eras`, `activeIdx`, `railColor`, `activeColor`.
  - **Features**: Vertical timeline rail with glowing milestone pips and timestamp tags.
- `drawComparisonCards(ctx, cards, bounds, opts)`
  - **Parameters**: `cards` (array of entities), `bounds` (clamped to safe zone $x \in [140, 940]$).
  - **Features**: 2-column or 3-column cards with sacred emblems, origin dates, doctrine fields, and animated demographic follower bars.
- `drawSafeBadge(ctx, str, sub, x, y, accent)`
  - **Parameters**: `str`, `sub`, `accent`.
  - **Features**: Screen-space pill badge with dynamic auto-padding and drop shadow.

---

## 9. Proven Case Studies

1. **Case Study 1: Wildlife Conflict Explainer** (`pieces/beehive_fence`)
   - Demonstrates: Savannah daylight to midnight lighting, African elephant 4-leg gallop rig, Kenyan top-bar swinging beehives, catenary wire tension, and sweetcorn field parallax.
2. **Case Study 2: Space Trivia Documentary** (Apollo 14 Moon Golf reference `2quupJBaz_8`)
   - Demonstrates: Chibi Apollo astronaut rig with gold visor glint, NASA mission control room, Apollo LEM and rover, cratered lunar regolith with boot stamps, parabolic six-iron ballistic trajectory, and 35mm archival footage film strip.
3. **Case Study 3: Urban Mega-Engineering Explainer** (`pieces/galveston_lift`, reference `SPqCIbdNeis`)
   - Demonstrates: Hurricane storm with zero-gap water grounding, type-consistent humanoid rig (`drawHumanBase`) spanning sailor, worker, chef, manager, and king, screw jacks, 15ft laundry stilts, sand slurry pipeline, and full-screen volumetric lighting and camera choreography.
4. **Case Study 4: Historical & Genealogical Explainer** (Abrahamic Religions reference `VzSRUWRGFlk`)
   - Demonstrates: 3-layer jewel-tone atmospheric background (`#160d20` -> `#241432` with $\Delta \text{Lum} \ge 50–120$ vignette), vertical descent camera tracking ($40–60\text{px/s}$ down generational branches), horizontal migration camera sweep ($200–500\text{px/s}$ across ancient geography), focal punch-in zoom ($1.25\times$), genealogical tree spline engine with traveling light pulses, 3-column comparative religion synthesis cards, and strict mobile text safe zone compliance.

### Subterranean Engineering, Comic Metaphors & Victorian Characters

- `drawThermometerSun(ctx, x, y, radius, tempFrac, opts)`
  - **Parameters**: `radius` (default 90), `tempFrac` (0.0 to 1.0 mercury level), `opts.showThermometer` (default true).
  - **Features**: Anthropomorphic sun with distressed melting eyes, sweating animated droplets, radiating heat spikes, and glass capillary mercury thermometer.
- `drawNoxiousGasPlumes(ctx, x, y, opts)`
  - **Parameters**: `count` (default 5), `scale` (default 1.0), `t`.
  - **Features**: Multi-harmonic swirling toxic vapor clouds with translucent sulfur yellow-green radial gradients (`rgba(163, 190, 80, a)`), expanding and curling upward.
- `drawSubterraneanCutaway(ctx, W, H, opts)`
  - **Parameters**: `surfaceY` (street level), `sewerCenterY` (arch center), `flowFrac` (effluent volume), `t`.
  - **Features**: Multi-stratum cross-section showing surface cobblestone street, curb baseline, stratified sub-soil sediment layers, authentic Victorian egg-shaped brick masonry sewer arch with radial mortar courses, suspended brass lanterns casting radial point light falloff, wooden inspector catwalk, and animated flowing wastewater.
- `drawAnimatedRubberStamp(ctx, text, x, y, u, opts)`
  - **Parameters**: `text` (e.g. `'PASSED IN 18 DAYS'`), `u` (slam-down progress 0.0 to 1.0), `opts.angle` (default -0.15 rad), `opts.color` (default `#dc2626`).
  - **Features**: Bureaucratic document rubber stamp with scale-down impact physics ($2.2\times \to 0.95\times \to 1.0\times$), double-line distressed frame, heavy bold typography, screen shake at contact, and ink splatter micro-droplets.
- `drawVictorianFigure(ctx, role, x, y, scale, opts)`
  - **Parameters**: `role` (`'gentleman'` | `'engineer'` | `'lawmaker'` | `'navvy'`), `expression` (`'happy'` | `'neutral'`), `scale`.
  - **Features**: Distinctive Victorian archetypes avoiding clone-armies: gentleman with silk top hat, frock coat, and pink flower; engineer Bazalgette with bowler hat and blueprint scroll; lawmaker with tailcoat and lime mask; navvy excavator with flat cap and clay smudges; built with natural breathing cycles (`scaleY` dilation) and blinking eyes.
- `drawCalendarCountdown(ctx, dayNum, x, y, opts)`
  - **Parameters**: `dayNum` (current day integer), `x, y`.
  - **Features**: Wall calendar with red header tab, bold numeral display, shadow backing, and page-curl styling.

5. **Case Study 5: The Great Stink & Urban Crisis-to-Fix Explainer** (Victorian London reference `p5mzK_3r68s`)
   - **Empirical Deconstruction**: 54.7s video, 16 scene cuts (mean 3.4s/scene), pacing tied to crisis escalation (heatwave + 3M waste $\to$ smell invades Parliament $\to$ 18-day bill $\to$ Bazalgette's 1,100-mile sewer system $\to$ clean Thames).
   - **Identified Reference Defects (Eliminated in our Engine)**: Reference suffered severe safe-zone clipping (`3,000,000 PEOPLE` cut off by camera notch, `1,100 MILES` cut off on left edge as `LOO MILES`), raw unedited ASR subtitles overlapping character chests, and copy-pasted rigid character clones.
   - **Our Upgrades**: Flawless text containment via `textcheck.mjs` ($x \in [140, 940]$, $y \in [240, 1500]$), authentic Victorian egg-shaped brick arch cutaway with animated effluent physics and brass point lanterns, distinctive character roles with breathing/blinking kinematics, dramatic atmospheric palette shift (sickly sulfur green to sky blue), and camera choreography with subterranean descents.
