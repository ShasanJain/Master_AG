# Updates styles/explainer_2d/STYLE.md and skills/animate/styles/explainer_2d/STYLE.md

doc_addition = '''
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
  - **Features**: Bureaucratic document rubber stamp with scale-down impact physics ($2.2\\times \\to 0.95\\times \\to 1.0\\times$), double-line distressed frame, heavy bold typography, screen shake at contact, and ink splatter micro-droplets.
- `drawVictorianFigure(ctx, role, x, y, scale, opts)`
  - **Parameters**: `role` (`'gentleman'` | `'engineer'` | `'lawmaker'` | `'navvy'`), `expression` (`'happy'` | `'neutral'`), `scale`.
  - **Features**: Distinctive Victorian archetypes avoiding clone-armies: gentleman with silk top hat, frock coat, and pink flower; engineer Bazalgette with bowler hat and blueprint scroll; lawmaker with tailcoat and lime mask; navvy excavator with flat cap and clay smudges; built with natural breathing cycles (`scaleY` dilation) and blinking eyes.
- `drawCalendarCountdown(ctx, dayNum, x, y, opts)`
  - **Parameters**: `dayNum` (current day integer), `x, y`.
  - **Features**: Wall calendar with red header tab, bold numeral display, shadow backing, and page-curl styling.

5. **Case Study 5: The Great Stink & Urban Crisis-to-Fix Explainer** (Victorian London reference `p5mzK_3r68s`)
   - **Empirical Deconstruction**: 54.7s video, 16 scene cuts (mean 3.4s/scene), pacing tied to crisis escalation (heatwave + 3M waste $\\to$ smell invades Parliament $\\to$ 18-day bill $\\to$ Bazalgette's 1,100-mile sewer system $\\to$ clean Thames).
   - **Identified Reference Defects (Eliminated in our Engine)**: Reference suffered severe safe-zone clipping (`3,000,000 PEOPLE` cut off by camera notch, `1,100 MILES` cut off on left edge as `LOO MILES`), raw unedited ASR subtitles overlapping character chests, and copy-pasted rigid character clones.
   - **Our Upgrades**: Flawless text containment via `textcheck.mjs` ($x \\in [140, 940]$, $y \\in [240, 1500]$), authentic Victorian egg-shaped brick arch cutaway with animated effluent physics and brass point lanterns, distinctive character roles with breathing/blinking kinematics, dramatic atmospheric palette shift (sickly sulfur green to sky blue), and camera choreography with subterranean descents.
'''

targets = [
    'styles/explainer_2d/STYLE.md',
    'skills/media-and-video/animate/styles/explainer_2d/STYLE.md'
]

for target in targets:
    with open(target, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'drawSubterraneanCutaway' not in content:
        content = content.strip() + '\n' + doc_addition
        with open(target, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Successfully updated {target}')
    else:
        print(f'Already documented in {target}')
