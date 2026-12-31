---
name: cinematic-scroll-websites
description: Build a cinematic scroll website (a "scroll story"), where scrolling plays a film or an animation that tells the story of a product, place or business. Starts from ten finished MotionSites designs and their full build prompts. Use whenever the user wants a scroll-driven, scrollytelling, cinematic or animated landing page.
---

# Cinematic Scroll Websites

A cinematic scroll website is a landing page where scrolling is the play button: a film or a drawn scene moves as the visitor scrolls, and the words arrive at the right moments. This skill holds ten finished ones, with the exact prompt that builds each. Pick the closest one and make it the user's own.

## 1. Read the brief
Settle what the business is, its name, and the one thing a visitor should do at the end. Ask only for what you can't invent. If you can't ask, choose and list your choices at the end.

## 2. Pick one design
Match the kind of business and what it sells.

| Design | What the scroll does | Pick it for | Prompt |
|---|---|---|---|
| Emberbun | A stacked product floats apart into labelled layers, closes, then joins the full range | Food, products made of parts, anything with ingredients or components | `references/prompts/burger-stack.md` |
| Ambrel | Strands of light change shape, scene after scene, and end in a dashboard. All code, no film | Software, energy, finance, data | `references/prompts/energy-fibres.md` |
| Coffee Spiral | The camera dives into the product and comes out at the range | Drinks, beauty, liquids, anything with a rich texture | `references/prompts/coffee-spiral-scroll.md` |
| Stone Mill Matcha | The steps of making it, one per scene, then the shop | Crafts, kitchens, makers, processes | `references/prompts/stone-mill-matcha.md` |
| Knitwear | One object travels through a world that turns out to be the product | Fashion, home, toys, travel, brands with a playful side | `references/prompts/knitwear.md` |
| Stride | One 3D product turns, travels down the page and lands in the shop | Packaged goods with several versions | `references/prompts/protein-bars.md` |
| Haulpoint | A job gets done from start to finish, then the services slide past | Trades, logistics, repair, services | `references/prompts/freight-services-hero.md` |
| Novu | The camera circles one character or object and pulls back | Fashion, characters, one hero product | `references/prompts/fox-couture.md` |
| Mossline | Flies into a landscape and lands where the information is | Nature, travel, property, science | `references/prompts/moss-island.md` |
| Renaissance Film | One long pull back: each frame turns out to be inside a bigger one | Culture, studios, events, brands with a history | `references/prompts/renaissance-film.md` |

Say which one you picked and why, in one line.

## 3. Read its prompt in full
It is the spec: sizes, colours, timing, behaviour. Read all of it before writing code.

## 4. Swap in the user's business
Keep the design's structure, scroll mechanics, layout logic and timing. Change the brand, the subject, the pictures, the words, the palette and the fonts to fit the user. Write the new scenes in one line each before you build.

Make new pictures and film for the user's business: `references/media.md`. Never leave the reference's own pictures or its brand on the page.

## 5. Build and check
One `index.html` with inline CSS and JavaScript, media in `assets/`. Read `references/craft.md` first: it covers the scroll engine, text, phones and the final check. Where the prompt and that page disagree on a number, the prompt wins.

## 6. Hand over
How to run it, which design it started from, and the list of everything you invented.
## Tandem Skill Pipeline & Automation

Pair **cinematic-scroll-websites** with existing Master_AG skills for end-to-end builds:

| Stage | Skill | Role in Tandem |
|---|---|---|
| 1. Brief & Concept | `cinematic-scroll-websites` + `awwwards` | Match 1 of 10 scroll archetypes (`references/prompts/*.md`), lock editorial art direction & copy |
| 2. Media / Motion Engine | `cinematic-scroll-websites` + `animate` + `3d-websites` | Decode clips via `assets/scrub.js` (WebCodecs + `focus(t)`), synthesize canvas/MP4 clips if needed, or add Three.js/GSAP micro-interactions |
| 3. CSS Floor & Tokens | `hallmark` | Enforce `:root` token discipline, `overflow-x: clip`, `:focus-visible`, zero filler badges, `prefers-reduced-motion` |
| 4. Discoverability | `seo-aeo-geo` | Wire JSON-LD, semantic headings, OpenGraph metadata, and `llms.txt` in below-the-fold sections |
| 5. Automated QA | `awwwards` + `hallmark` + `cinematic_scroll_pipeline.py` | Serve over HTTP, test `1280x800` & `390x844` forward/reverse scroll plateaus, run `sloplint.mjs` |

### Execution SOP

- **Step 1: Select Archetype**: Run `python execution/cinematic_scroll_pipeline.py --select-archetype "<brief>"` (or `--list-archetypes`) to map the business domain to the closest blueprint and stack.
- **Step 2: Scaffold Baseline**: Run `python execution/cinematic_scroll_pipeline.py --scaffold --out <dir> --brand "<Name>" --tagline "<Copy>" --archetype <id|auto>` to copy `assets/scrub.js`, wire plateau scroll timing, `:root` tokens, and `llms.txt`.
- **Step 3: Media Prep (Optional Film Mode)**: Run `python execution/cinematic_scroll_pipeline.py --prepare-media clip1.mp4 ... --out <dir>/assets` to encode `<= 15 MB` web/mobile MP4s and extract joint stills via `ffmpeg`.
- **Step 4: Read Chosen Prompt**: Read the matched `references/prompts/*.md` spec plus `references/craft.md` in full and replace hero/scene/details copy cleanly.
- **Step 5: Verify Live**: Run `python execution/cinematic_scroll_pipeline.py --qa --dir <dir>` to verify forward & reverse scroll transitions, desktop/phone overflow (`0`), console errors (`0`), and `sloplint.mjs` compliance.
- **Spatial / Physical Venue Routing**: If the brief is walking into a physical venue, building, showroom, gallery, or multi-room space, pair with `skills/design-and-ui/walk-in/SKILL.md`.
