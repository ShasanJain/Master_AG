# Brief: *The Sword of Damocles*

## 1. Specification
- **Title**: *The Sword of Damocles*
- **Format**: 9:16 Vertical Video (1080 × 1920) | 24 FPS | 42.00 Seconds (1,008 Frames) | 96 BPM
- **Style**: **Cut Paper** (`cut-paper`) — Layered torn-edge silhouettes, drop shadows (`feDropShadow`), Greek classical palette (cream, imperial Tyrian purple, burnished gold, terracotta, marble charcoal), tactile paper grain and crayon hatch fills.
- **Narrative Format**: Classical Philosophical Parable across 4 Acts.

## 2. Research & Fact-Check Sources
- **Source**: Marcus Tullius Cicero, *Tusculanae Disputationes* (Tusculan Disputations), Book V, Sections 61–62 (45 BC).
- **Historical Figures**:
  - **Dionysius II of Syracuse** (4th Century BC), Tyrant of Syracuse, known for living in paranoid suspicion amidst luxury.
  - **Damocles**, court flatterer who praised Dionysius's wealth and fortune as supreme human bliss.
- **Key Historical Accoutrements**:
  - Golden royal couch (`lectus aureus`) with embroidered Tyrian purple draperies.
  - Attendants serving roasted meats, incense garlands, perfumes, and heavy golden wine chalices.
  - The sword suspended by a single strand of horsehair (`saeta equina`) pointed directly at Damocles' neck.
  - Cicero's moral conclusion: True happiness cannot exist where mortal terror and impending doom continuously threaten the soul.

## 3. Beat Table

| Act | Time Range | Dramatic Event | Kinematic State Machine | Audio & Sound Design |
|---|:---:|---|---|---|
| **Act 1: The Flatterer's Envy** | 0.0s – 11.2s | Dionysius lounges on the golden throne; Damocles bows and gestures effusively, praising royal happiness. | Damocles bowing cycle ($N=4$), swaying robes, waving arms; Dionysius leisurely tipping golden wine cup. | Low Greek lyre drone in A-minor; gentle ambient court murmur; Christopher baritone opens, followed by Ryan's fawning praise. |
| **Act 2: The Golden Invitation** | 11.2s – 22.2s | Dionysius rises with a mocking smile, abdicates the throne; Damocles reclines in royal purple, served a golden feast. | Servants with platters walking on 4-beat cycle; steam rising from roasted fowl; wine pouring into chalice with falling droplet particles. | Thomas's stern commanding invitation; triumphant brass/horn swell; festive harp plucks. |
| **Act 3: The Single Horsehair** | 22.2s – 30.8s | Camera zooms upward into the palace ceiling shadow; a gleaming broadsword swings by a fragile horsehair directly over Damocles. | Harmonic pendulum sword oscillation ($\theta = \sin(2.4t) \times 0.12\text{ rad}$); metallic glints reflecting candlelight; single strand vibrating. | Sudden drop in musical instrumentation; hollow string drone; cold metallic shimmer; Christopher's hushed suspense narration. |
| **Act 4: The Paralyzing Truth** | 30.8s – 42.0s | Damocles freezes in terror; chalice falls; he cannot taste food or music; he begs to flee the throne. | Trembling micro-shakes on Damocles ($\pm 4\text{px}$); rapid heaving chest breathing ($\Delta s = 0.08$); falling chalice spilling red wine droplets. | Clattering thud of dropped cup; high-tension cello tremolo; Ryan's terrified plea; Thomas delivers the chilling moral verdict. |

## 4. Multi-Role Character Voice Casting
- **Narrator**: `en-US-ChristopherNeural` (`-4%` / `-2Hz`) — Authoritative, measured Roman historical cadence.
- **Damocles**: `en-GB-RyanNeural` (`+3%` / `+1Hz` & `+5%` / `+2Hz`) — Sycophantic flatterer shifting into breathless panic.
- **Dionysius**: `en-GB-ThomasNeural` (`-3%` / `-1Hz` & `-4%` / `-2Hz`) — Iron-fisted tyrant, sardonic and unshakeable.

## 5. Zero-Spoiler Live Subtitle Engine
- Clauses synchronized to punctuation markers (`.`, `,`, `!`, `...`, `—`).
- Role-coded typography:
  - Damocles: Burnished Gold foil banner (`#d9a441`) with ink lettering.
  - Dionysius: Royal Tyrian Purple banner (`#8c7ad8`) with white lettering.
  - Narrator: Parchment Cream card (`#fbf6ea`) with deep charcoal lettering (`#2a1d18`).
