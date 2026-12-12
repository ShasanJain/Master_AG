// =====================================================================
// pieces/galveston_lift/src/scenes.js
// 15 Procedural Scenes for Galveston Grade Raising Explainer
// Upgraded with Universal High-Frequency Vector Asset Suite
// =====================================================================

// Common palette tokens
const C_INK = '#141416';
const C_WOOD = '#8a5d3b';
const C_WOOD_DARK = '#5c3a21';
const C_SEAWALL = '#94a3b8';
const C_SEAWALL_DARK = '#64748b';
const C_SAND = '#d4b483';
const C_SAND_DARK = '#bfa06f';
const C_YELLOW_HAT = '#eab308';
const C_BLUE_OVERALL = '#2563eb';

// Helper: Live Subtitle Card at bottom safe zone (drawn in screen space via setTransform)
function drawSubtitleCard(ctx, text, highlight = '') {
  if (!text) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Pure screen coordinates
  ctx.font = 'bold 36px "Segoe UI", system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 48;
  const ph = 56;
  const cx = CX;
  const cy = 1380; // Strictly inside safe zone (top 240 <= cy <= 1420, bottom UI at 1480+)

  // Card background
  ctx.fillStyle = 'rgba(10, 15, 25, 0.90)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  // Text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy);
  ctx.restore();
}

// ---------------------------------------------------------------------
// Character Drawing Engines (Type-Consistent Morphology Architecture)
// Powered by Master drawHumanBase in kit.js
// ---------------------------------------------------------------------

function drawWorkerHero(ctx, x, y, scale = 1.0, opts = {}) {
  const mergedOpts = {
    pantsColor: C_BLUE_OVERALL,
    bootColor: '#451a03',
    shirtColor: '#ea580c',
    sleeveColor: '#ea580c',
    gloveColor: '#b45309',
    bob: opts.bob,
    legL: opts.legL,
    legR: opts.legR,
    armL: opts.armL || 12,
    armR: opts.armR || -20,
    mood: opts.mood || 'confident',
    drawTorsoCostume: (c) => {
      // Blue overalls & bib
      c.fillStyle = C_BLUE_OVERALL;
      c.beginPath();
      c.roundRect(-28, -6, 56, 52, 10);
      c.fill(); c.stroke();
      // Overall shoulder straps
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-20, -22); c.lineTo(-18, 0);
      c.moveTo(20, -22); c.lineTo(18, 0);
      c.stroke();
      // Brass buttons
      c.fillStyle = '#fbbf24';
      c.beginPath(); c.arc(-18, 0, 3.5, 0, TAU); c.fill();
      c.beginPath(); c.arc(18, 0, 3.5, 0, TAU); c.fill();
      // Tool belt
      c.fillStyle = '#78350f';
      c.beginPath();
      c.roundRect(-34, 26, 68, 14, 3);
      c.fill(); c.stroke();
    },
    drawRightProp: (c) => {
      if (opts.tool === 'wrench' || opts.tool === undefined) {
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(0, 44); c.lineTo(18, 85);
        c.stroke();
        c.fillStyle = '#cbd5e1'; c.strokeStyle = C_INK; c.lineWidth = 3;
        c.beginPath(); c.arc(18, 85, 12, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#0f172a';
        c.fillRect(15, 82, 8, 14);
      } else if (opts.tool === 'lantern') {
        c.strokeStyle = '#0f172a'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, 44); c.lineTo(10, 65); c.stroke();
        c.fillStyle = '#fbbf24'; c.strokeStyle = '#78350f'; c.lineWidth = 4;
        c.beginPath(); c.roundRect(0, 65, 24, 34, 4); c.fill(); c.stroke();
        c.fillStyle = 'rgba(251, 191, 36, 0.4)';
        c.beginPath(); c.arc(12, 82, 28, 0, TAU); c.fill();
      }
    },
    drawHat: (c) => {
      // Yellow Safety Hard Hat
      c.fillStyle = C_YELLOW_HAT; c.strokeStyle = C_INK; c.lineWidth = 5;
      c.beginPath();
      c.arc(0, -18, 48, Math.PI * 0.95, Math.PI * 2.05);
      c.fill(); c.stroke();
      c.beginPath();
      c.roundRect(-56, -20, 112, 14, 6);
      c.fill(); c.stroke();
      c.fillStyle = 'rgba(255, 255, 255, 0.6)';
      c.beginPath();
      c.ellipse(-16, -42, 18, 8, -0.4, 0, TAU);
      c.fill();
    }
  };
  drawHumanBase(ctx, x, y, scale, mergedOpts);
}

function drawSailorChibi(ctx, x, y, scale = 1.0, opts = {}) {
  const mergedOpts = {
    pantsColor: '#1e3a8a',
    bootColor: '#0f172a',
    shirtColor: '#ffffff',
    sleeveColor: '#ffffff',
    gloveColor: '#ffffff',
    bob: opts.bob,
    mood: opts.mood || 'shock',
    armL: 16,
    armR: -16,
    drawTorsoCostume: (c) => {
      // Blue horizontal stripes
      c.fillStyle = '#1e3a8a';
      for (let sY = -8; sY < 40; sY += 12) {
        c.fillRect(-30, sY, 60, 5);
      }
      // Life preserver buoy held at chest
      c.save();
      c.translate(0, 16);
      c.strokeStyle = '#ef4444'; c.lineWidth = 14;
      c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 14;
      c.setLineDash([14, 18]);
      c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke();
      c.setLineDash([]);
      c.strokeStyle = C_INK; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 33, 0, TAU); c.stroke();
      c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.stroke();
      c.restore();
    },
    drawHat: (c) => {
      // Sailor cap
      c.fillStyle = '#ffffff'; c.strokeStyle = C_INK; c.lineWidth = 5;
      c.beginPath(); c.roundRect(-44, -32, 88, 20, 8); c.fill(); c.stroke();
      c.fillStyle = '#1e3a8a';
      c.fillRect(-42, -24, 84, 8);
    }
  };
  drawHumanBase(ctx, x, y, scale, mergedOpts);
}

function drawChefChibi(ctx, x, y, scale = 1.0, opts = {}) {
  const mergedOpts = {
    pantsColor: '#334155',
    bootColor: '#1e293b',
    shirtColor: '#f8fafc',
    sleeveColor: '#f8fafc',
    gloveColor: '#ffffff',
    bob: opts.bob,
    mood: opts.mood || 'smile',
    armL: opts.armL || 12,
    armR: opts.armR || -16,
    drawTorsoCostume: (c) => {
      // Double-breasted chef coat buttons
      c.fillStyle = '#475569';
      [-10, 10].forEach(bx => {
        [0, 16, 32].forEach(by => {
          c.beginPath(); c.arc(bx, by, 3, 0, TAU); c.fill();
        });
      });
    },
    drawHat: (c) => {
      // Tall pleated toque chef hat
      c.fillStyle = '#ffffff'; c.strokeStyle = C_INK; c.lineWidth = 5;
      c.beginPath();
      c.roundRect(-36, -30, 72, 16, 4); c.fill(); c.stroke();
      c.beginPath();
      c.roundRect(-46, -95, 92, 70, 24); c.fill(); c.stroke();
      // Pleats
      c.lineWidth = 2.5; c.strokeStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(-20, -90); c.lineTo(-20, -32);
      c.moveTo(0, -92); c.lineTo(0, -32);
      c.moveTo(20, -90); c.lineTo(20, -32);
      c.stroke();
    }
  };
  drawHumanBase(ctx, x, y, scale, mergedOpts);
}

function drawMansionKing(ctx, x, y, scale = 1.0, opts = {}) {
  const mergedOpts = {
    pantsColor: '#1e1b4b',
    bootColor: '#0f172a',
    shirtColor: '#991b1b', // Red velvet royal robe
    sleeveColor: '#991b1b',
    gloveColor: '#ffffff',
    bob: opts.bob,
    mood: 'scowl',
    armL: 14,
    armR: -14,
    drawTorsoCostume: (c) => {
      // White ermine collar
      c.fillStyle = '#f8fafc'; c.strokeStyle = C_INK; c.lineWidth = 4;
      c.beginPath(); c.roundRect(-38, -26, 76, 20, 8); c.fill(); c.stroke();
      // Black ermine spots
      c.fillStyle = '#0f172a';
      [-24, -8, 8, 24].forEach(sx => {
        c.beginPath(); c.arc(sx, -16, 2.5, 0, TAU); c.fill();
      });
      // Golden royal sash
      c.strokeStyle = '#f59e0b'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(-30, -18); c.lineTo(30, 40); c.stroke();
    },
    drawHat: (c) => {
      // Gold crown with red rubies
      c.fillStyle = '#f59e0b'; c.strokeStyle = C_INK; c.lineWidth = 5;
      c.beginPath();
      c.moveTo(-36, -24);
      c.lineTo(-38, -54); c.lineTo(-20, -36);
      c.lineTo(0, -60);
      c.lineTo(20, -36); c.lineTo(38, -54);
      c.lineTo(36, -24);
      c.closePath();
      c.fill(); c.stroke();
      // Rubies
      c.fillStyle = '#dc2626';
      [-20, 0, 20].forEach(rx => {
        c.beginPath(); c.arc(rx, -34, 4, 0, TAU); c.fill();
      });
    }
  };
  drawHumanBase(ctx, x, y, scale, mergedOpts);
}

// ---------------------------------------------------------------------
// 15 Procedural Scene Functions
// ---------------------------------------------------------------------

// Shot 1: Hurricane Drowned 6,000 [0.0 - 2.50s]
function scene01Hurricane() {
  const t = TT;
  // Night sky + glowing full moon (overscanned)
  const skyGrad = ctx.createLinearGradient(0, -200, 0, 900);
  skyGrad.addColorStop(0, '#020617');
  skyGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-200, -200, W + 400, H + 400);

  // Standardized Full Moon with procedural crater topology
  drawMoon(ctx, 820, 280, 68, { phase: 'full', color: '#f8fafc' });

  // Drifting stormy clouds
  drawCloud(ctx, 280, 220, 1.3, { color: '#334155', shadeColor: '#1e293b' });
  drawCloud(ctx, 760, 250, 1.05, { color: '#475569', shadeColor: '#1e293b' });

  // Flying storm seabird battling hurricane wind
  drawBird(ctx, 240, 380, 0.9, { state: 'flying', color: '#e2e8f0' });

  // Volumetric moonlight god rays cutting across stormy clouds
  drawGodRays(ctx, 820, 280, 2.3, 0.55, 1400, 'rgba(255, 255, 255, 0.08)', 6);

  // Stormy sea water plane - deep overscan extending under pier
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-200, 840, W + 400, 450); // extends to 1290 (pier is at 1080)
  for (let i = 0; i < 6; i++) {
    const waveY = 860 + i * 40 + Math.sin(t * 4 + i) * 14;
    ctx.beginPath();
    ctx.ellipse(CX + (i % 2 === 0 ? 80 : -80), waveY, 750, 50, 0, 0, TAU);
    ctx.fill();
  }

  // Wooden pier / boardwalk stage (y = 1080) with downward overscan to H + 300
  ctx.fillStyle = C_WOOD;
  ctx.fillRect(-200, 1080, W + 400, H - 1080 + 300);
  // Planks
  ctx.strokeStyle = C_WOOD_DARK; ctx.lineWidth = 4;
  for (let py = 1120; py < H + 200; py += 70) {
    ctx.beginPath(); ctx.moveTo(-200, py); ctx.lineTo(W + 200, py); ctx.stroke();
  }

  // Sailor holding life ring, looking shocked
  drawSailorChibi(ctx, 360, 1040, 1.9, { mood: 'shock' });
  // Cool rim light on sailor
  drawRimLight(ctx, 360, 1040, 75, -2.1, 'rgba(56, 189, 248, 0.45)');

  // Floating debris / wreckage
  ctx.fillStyle = '#451a03';
  ctx.beginPath(); ctx.roundRect(720, 1020, 180, 28, 4); ctx.fill();

  // Dark atmospheric storm vignette
  drawVignette(ctx, 0.38);

  drawSubtitleCard(ctx, "After a hurricane drowned 6,000 people...");
}

// Shot 2: Galveston Survivors [2.50 - 4.00s]
function scene02Survivors() {
  const t = TT;
  // Dawn horizon gradient (overscanned)
  const bg = ctx.createLinearGradient(0, -200, 0, 1100);
  bg.addColorStop(0, '#7c2d12');
  bg.addColorStop(0.5, '#ea580c');
  bg.addColorStop(1, '#fde047');
  ctx.fillStyle = bg;
  ctx.fillRect(-200, -200, W + 400, 1300);

  // Standardized Rising Sun on Horizon
  drawSun(ctx, CX, 1080, 85, { coreColor: '#fbbf24', rayColor: '#f59e0b', numRays: 8 });

  // Dawn clouds
  drawCloud(ctx, 240, 320, 0.95, { color: '#fed7aa', shadeColor: '#f97316' });
  drawCloud(ctx, 840, 280, 0.85, { color: '#fed7aa', shadeColor: '#f97316' });

  // Volumetric sunrise rays radiating from horizon
  drawGodRays(ctx, CX, 1080, -1.57, 1.3, 1100, 'rgba(254, 240, 138, 0.12)', 7);

  // Hot air balloon in distant sky (Layer 1 vista)
  const balloonY = 420 + Math.sin(t * 2) * 15;
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.ellipse(780, balloonY, 32, 42, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = C_INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(774, balloonY + 44, 12, 10);

  // Ground highway (Layer 2) with overscan bleed
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-200, 1100, W + 400, H - 1100 + 300);

  // Roadside Oak Tree
  drawTree(ctx, 140, 1100, 0.95, { variant: 'oak' });

  // Vintage Car / Wagon on distant road
  drawCar(ctx, 880, 1090, 0.85, { color: '#b91c1c' });

  // Chef & Worker survivors walking forward
  drawChefChibi(ctx, 380, 1060, 1.8, { bob: Math.sin(t * 6) * 4 });
  drawWorkerHero(ctx, 580, 1090, 1.4, { mood: 'confident', tool: 'wrench', bob: Math.cos(t * 6) * 4 });

  // Warm rim light on survivors
  drawRimLight(ctx, 380, 1060, 75, -1.57, 'rgba(254, 240, 138, 0.45)');
  drawRimLight(ctx, 580, 1090, 60, -1.57, 'rgba(254, 240, 138, 0.45)');

  // Warm atmospheric vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "Galveston survivors tried something...");
}

// Shot 3: Nobody Ever Tried [4.00 - 6.00s]
function scene03NobodyTried() {
  const t = TT;
  // Dramatic close-up on Chef / Citizen determined expression
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(-200, -200, W + 400, H + 400);

  // Focused warm radial spotlight halo
  drawPointLight(ctx, CX, CY + 80, 520, '#fef3c7', 0.6);

  // Hero Medium Close-up
  drawChefChibi(ctx, CX, CY + 140, 3.2, { bob: Math.sin(t * 3) * 3 });

  // Soft cinematic vignette
  drawVignette(ctx, 0.25);

  drawSubtitleCard(ctx, "...nobody had ever tried.");
}

// Shot 4: Seawall 17 Feet High [6.00 - 8.25s]
function scene04Seawall17Ft() {
  const t = TT;
  // Daytime coastal sky
  const sky = ctx.createLinearGradient(0, -200, 0, 900);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Standardized Coastal Sun
  drawSun(ctx, 160, 160, 55, { coreColor: '#f59e0b', rayColor: '#fbbf24', numRays: 8 });

  // Puffy coastal clouds
  drawCloud(ctx, 520, 220, 1.1, { color: '#ffffff', shadeColor: '#e0f2fe' });
  drawCloud(ctx, 920, 260, 0.95, { color: '#ffffff', shadeColor: '#e0f2fe' });

  // Flying coastal seabird
  drawBird(ctx, 760, 320, 0.85, { state: 'flying', color: '#ffffff' });

  // Coastal sunlight god rays filtering down
  drawGodRays(ctx, 160, 160, 0.85, 0.65, 1400, 'rgba(255, 255, 255, 0.10)', 6);

  // Ocean splash in background - overscanned deep beneath boardwalk
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(-200, 800, W + 400, 500);

  // Towering 17ft Concrete Seawall
  ctx.fillStyle = C_SEAWALL;
  ctx.strokeStyle = C_INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(180, 480);
  ctx.quadraticCurveTo(340, 720, 420, 1100);
  ctx.lineTo(-200, 1100); ctx.lineTo(-200, 480);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Seawall granite texture lines
  ctx.strokeStyle = C_SEAWALL_DARK; ctx.lineWidth = 3;
  for (let sy = 560; sy < 1100; sy += 70) {
    ctx.beginPath(); ctx.moveTo(-100, sy); ctx.lineTo(380, sy); ctx.stroke();
  }

  // Perched seabird resting on the seawall coping
  drawBird(ctx, 195, 480, 0.85, { state: 'perched', color: '#e2e8f0' });

  // Boardwalk ground with downward overscan
  ctx.fillStyle = C_WOOD;
  ctx.fillRect(-200, 1100, W + 400, H - 1100 + 300);

  // Green Elevation Badge: "17 FT"
  ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(460, 680, 150, 56, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 32px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("17 FT", 535, 708);

  // Worker standing proudly on boardwalk with wrench
  drawWorkerHero(ctx, 620, 1060, 2.0, { mood: 'confident', tool: 'wrench' });

  // Cinematic vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "First came a seawall 17 feet high.");
}

// Shot 5: Wall Was Not The Plan [8.25 - 10.25s]
function scene05NotThePlan() {
  const t = TT;
  // Interior City Hall office
  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Window showing green trees & office wall
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(180, 320, 340, 240);

  // Parametric Trees visible through the window pane
  ctx.save();
  ctx.beginPath(); ctx.rect(180, 320, 340, 240); ctx.clip();
  ctx.fillStyle = '#86efac'; ctx.fillRect(180, 480, 340, 80);
  drawTree(ctx, 270, 550, 0.85, { variant: 'oak' });
  drawTree(ctx, 430, 550, 0.75, { variant: 'pine' });
  ctx.restore();

  ctx.strokeStyle = C_INK; ctx.lineWidth = 6; ctx.strokeRect(180, 320, 340, 240);

  // Angled window light beam cutting across office
  drawGodRays(ctx, 350, 440, 1.1, 0.4, 900, 'rgba(255, 255, 255, 0.09)', 4);

  // Wall Chart with rising graph
  ctx.fillStyle = '#ffffff'; ctx.strokeRect(620, 320, 280, 220);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(660, 460, 40, 60);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(720, 420, 40, 100);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(780, 360, 40, 160);

  // Office desk
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = C_INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(220, 920, 640, 280, 12); ctx.fill(); ctx.stroke();

  // City Manager behind desk with glasses
  drawWorkerHero(ctx, CX, 880, 1.8, { mood: 'shock', tool: 'none' });

  // Big Red Action Stamp: "NOT ENOUGH"
  drawActionStamp(ctx, CX, 640, "NOT ENOUGH", { color: '#ef4444', rot: -10 });

  // Soft office vignette
  drawVignette(ctx, 0.25);

  drawSubtitleCard(ctx, "But the wall wasn't the plan.");
}

// Shot 6: Crews Crawled Under [10.25 - 12.00s]
function scene06CrewsCrawled() {
  const t = TT;
  // Night gas-lit cobblestone street
  const nightSky = ctx.createLinearGradient(0, -200, 0, 700);
  nightSky.addColorStop(0, '#030712');
  nightSky.addColorStop(1, '#111827');
  ctx.fillStyle = nightSky; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Standardized Crescent Moon
  drawMoon(ctx, CX, 180, 44, { phase: 'crescent', color: '#f8fafc' });

  // Standardized Houses (Victorian Architecture with lit windows)
  drawHouse(ctx, 180, 1080, 1.15, { wallColor: '#334155', roofColor: '#1e293b', width: 220, height: 260 });
  drawHouse(ctx, 900, 1080, 1.15, { wallColor: '#475569', roofColor: '#1e293b', width: 220, height: 260 });

  // Cobblestone ground with overscan
  ctx.fillStyle = '#374151';
  ctx.fillRect(-200, 1080, W + 400, H - 1080 + 300);

  // Street cat watching the workers from the sidewalk
  drawCat(ctx, 230, 1080, 0.85, { furColor: '#1e293b' });

  // Dynamic warm radial point lights around lanterns
  drawPointLight(ctx, 420 + 10, 1040 + 65, 260, '#fbbf24', 0.55);
  drawPointLight(ctx, 660 - 20, 1040 + 44, 260, '#fbbf24', 0.55);

  // Worker + Police Officer with lanterns
  drawWorkerHero(ctx, 420, 1040, 1.8, { mood: 'confident', tool: 'lantern', bob: Math.sin(t * 4) * 3 });
  drawWorkerHero(ctx, 660, 1040, 1.8, { mood: 'confident', tool: 'wrench', bob: Math.cos(t * 4) * 3 });

  // Dark crawl vignette
  drawVignette(ctx, 0.42);

  drawSubtitleCard(ctx, "Crews crawled under houses and churches.");
}

// Shot 7: Screw Jacks Installed [12.00 - 14.25s]
function scene07ScrewJacks() {
  const t = TT;
  // Crawlspace under building cross-section
  ctx.fillStyle = '#1c1917'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Timber house sill beams above (y = 520) overscanned
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = C_INK; ctx.lineWidth = 6;
  ctx.fillRect(-200, 520, W + 400, 80); ctx.strokeRect(-200, 520, W + 400, 80);

  // Subterranean warm lantern point light illuminating steel screw jacks
  drawPointLight(ctx, 420, 980, 340, '#f59e0b', 0.45);

  // Timber cribbing cross-stacks
  ctx.fillStyle = '#a16207';
  [160, 480, 800].forEach(cx => {
    for (let cy = 600; cy < 1100; cy += 60) {
      ctx.fillRect(cx - 70, cy, 140, 44);
      ctx.strokeRect(cx - 70, cy, 140, 44);
    }
  });

  // Heavy steel screw jacks under beams
  [220, 540, 860].forEach(jx => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(jx - 14, 600, 28, 180);
    // Thread grooves
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    for (let ty = 610; ty < 770; ty += 12) {
      ctx.beginPath(); ctx.moveTo(jx - 14, ty); ctx.lineTo(jx + 14, ty + 6); ctx.stroke();
    }
  });

  // Crawlspace floor with overscan
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(-200, 1100, W + 400, H - 1100 + 300);

  // Red Stamp: "JACK"
  ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(460, 540, 140, 50, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("JACK", 530, 565);

  // Worker turning the screw jack lever
  const jackAngle = Math.sin(t * 5) * 30;
  drawWorkerHero(ctx, 420, 1060, 2.0, { armR: jackAngle, tool: 'wrench' });

  // Subterranean crawlspace vignette
  drawVignette(ctx, 0.45);

  drawSubtitleCard(ctx, "They set screw jacks beneath them...");
}

// Shot 8: A Quarter Inch at a Time [14.25 - 16.00s]
function scene08QuarterInch() {
  const t = TT;
  // Close-up on screw jack thread turning + kitchen floor above (overscanned)
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Kitchen floor tiles above
  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(-200, 240, W + 400, 240);
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
  for (let x = -200; x < W + 200; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 240); ctx.lineTo(x, 480); ctx.stroke();
  }

  // Massive steel screw jack cylinder in center
  ctx.fillStyle = '#334155'; ctx.strokeStyle = C_INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(380, 480, 320, 600, 20); ctx.fill(); ctx.stroke();

  // Spiral helical threads animated with TT
  const threadShift = (t * 40) % 36;
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 10;
  for (let y = 520; y < 1040; y += 36) {
    const curY = y + threadShift;
    if (curY > 500 && curY < 1040) {
      ctx.beginPath();
      ctx.moveTo(390, curY); ctx.lineTo(690, curY + 20);
      ctx.stroke();
    }
  }

  // Specular sheen highlight along cylinder rim
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.fillRect(410, 490, 16, 580);

  // Measurement Ruler Badge: "+1/4 INCH"
  ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = C_INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(240, 720, 220, 64, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0f172a'; ctx.font = '900 32px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("+1/4 INCH", 350, 752);

  // Chef watching in awe from right
  drawChefChibi(ctx, 840, 880, 2.0, { bob: Math.sin(t * 3) * 3 });

  // Macro focus vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "...and turned a quarter inch at a time.");
}

// Shot 9: School on Catwalks [16.00 - 18.50s]
function scene09Catwalks() {
  const t = TT;
  // Overhead bird's-eye perspective of city blocks (overscanned)
  ctx.fillStyle = '#64748b'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // High-angle sunlight god rays filtering between buildings
  drawGodRays(ctx, 200, 100, 1.1, 0.7, 1300, 'rgba(255, 255, 255, 0.09)', 6);

  // Muddy street trenches below (Layer 2)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-200, 600, W + 400, 420);
  ctx.fillRect(480, -200, 240, H + 400);

  // Courtyard Oak Tree below
  drawTree(ctx, 430, 600, 0.65, { variant: 'oak' });

  // Victorian rooftops (Layer 1 vista)
  const roofCols = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b'];
  [ [80, 180], [740, 180], [80, 1100], [740, 1100] ].forEach(([rx, ry], idx) => {
    ctx.fillStyle = roofCols[idx % 4];
    ctx.strokeStyle = C_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(rx, ry, 260, 340, 14); ctx.fill(); ctx.stroke();
  });

  // Elevated wooden catwalk bridges crossing the streets (Layer 3) overscanned
  ctx.fillStyle = '#d97706'; ctx.strokeStyle = C_INK; ctx.lineWidth = 5;
  // Horizontal catwalk
  ctx.fillRect(-200, 760, W + 400, 90); ctx.strokeRect(-200, 760, W + 400, 90);
  // Railings
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-200, 770); ctx.lineTo(W + 200, 770); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-200, 840); ctx.lineTo(W + 200, 840); ctx.stroke();

  // Perched bluebird on catwalk railing
  drawBird(ctx, 140, 760, 0.7, { state: 'perched', color: '#3b82f6' });

  // Kids walking across catwalk with schoolbags + faithful family dog
  const walkX = 280 + ((t * 80) % 480);
  drawWorkerHero(ctx, walkX, 790, 0.9, { mood: 'smile', tool: 'none' });
  drawChefChibi(ctx, walkX - 85, 790, 0.85);
  drawDog(ctx, walkX + 75, 790, 0.65, { furColor: '#d97706', collarColor: '#ef4444' });

  // Aerial view vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "Kids reached school on catwalks...");
}

// Shot 10: Laundry 15 Feet in Air [18.50 - 20.50s]
function scene10Laundry15Ft() {
  const t = TT;
  // Street view looking up between elevated houses (overscanned)
  const sky = ctx.createLinearGradient(0, -200, 0, 800);
  sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, 1100);

  // Standardized Sunny Sky & Clouds
  drawSun(ctx, CX, 140, 55, { coreColor: '#f59e0b', rayColor: '#fde047', numRays: 8 });
  drawCloud(ctx, 240, 220, 0.95, { color: '#ffffff', shadeColor: '#e0f2fe' });
  drawCloud(ctx, 840, 220, 0.95, { color: '#ffffff', shadeColor: '#e0f2fe' });

  // Sunlight god rays breaking between the elevated stilted houses
  drawGodRays(ctx, CX, 180, 1.57, 0.55, 1400, 'rgba(255, 255, 255, 0.12)', 6);

  // Standardized Houses sitting elevated on 15ft stilts
  drawHouse(ctx, 80, 880, 0.85, { wallColor: '#fef08a', roofColor: '#dc2626', width: 200, height: 220 });
  drawHouse(ctx, 1000, 880, 0.85, { wallColor: '#fbcfe8', roofColor: '#3b82f6', width: 200, height: 220 });

  // Tall timber pilings / stilts bleeding down to H + 300
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 12;
  [60, 180, 900, 1020].forEach(px => {
    ctx.beginPath(); ctx.moveTo(px, 880); ctx.lineTo(px, H + 300); ctx.stroke();
  });

  // Catwalk crossbeam at 1020
  ctx.fillStyle = C_WOOD; ctx.strokeStyle = C_INK; ctx.lineWidth = 5;
  ctx.fillRect(-200, 1020, W + 400, 60); ctx.strokeRect(-200, 1020, W + 400, 60);

  // House cat sitting safely on catwalk
  drawCat(ctx, 420, 1020, 0.8, { furColor: '#0f172a' });

  // Laundry clothesline strung between houses (Layer 3)
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(180, 520);
  ctx.quadraticCurveTo(CX, 620, 900, 520);
  ctx.stroke();

  // Colorful shirts & socks hanging on line, swaying
  const sway = Math.sin(t * 5) * 8;
  const shirts = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];
  shirts.forEach((sc, i) => {
    const lx = 320 + i * 110;
    const ly = 550 + Math.sin(i * 1.5) * 20;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(sway * 0.05);
    ctx.fillStyle = sc; ctx.strokeStyle = C_INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-22, 0, 44, 52, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  // Green Elevation Badge: "15 FT"
  ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(620, 600, 140, 52, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("15 FT", 690, 626);

  // Chef hanging clothes from catwalk
  drawChefChibi(ctx, 280, 1020, 1.8, { bob: Math.sin(t * 3) * 3 });

  // Atmospheric sun vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "...mothers hung laundry 15 feet in the air.");
}

// Shot 11: Then Sand Rail Bed [20.50 - 22.25s]
function scene11ThenSand() {
  const t = TT;
  // Industrial railway corridor (overscanned)
  const sky = ctx.createLinearGradient(0, -200, 0, 900);
  sky.addColorStop(0, '#64748b'); sky.addColorStop(1, '#94a3b8');
  ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, 1200);

  // Industrial hazy sun & clouds
  drawSun(ctx, 880, 220, 48, { coreColor: '#cbd5e1', rayColor: '#94a3b8', numRays: 8 });
  drawCloud(ctx, 420, 230, 1.1, { color: '#94a3b8', shadeColor: '#64748b' });

  // Industrial atmospheric haze over distant tracks
  drawDepthHaze(ctx, -200, 960, W + 400, 120, 'rgba(148, 163, 184, 0.18)');

  // Railroad gravel ballast with overscan bleed
  ctx.fillStyle = '#475569';
  ctx.fillRect(-200, 980, W + 400, H - 980 + 300);

  // Railroad tracks in perspective
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 14;
  for (let ry = 1040; ry < H + 200; ry += 64) {
    ctx.beginPath(); ctx.moveTo(-200, ry); ctx.lineTo(W + 200, ry); ctx.stroke();
  }
  // Steel rails
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(220, 980); ctx.lineTo(120, H + 200); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(860, 980); ctx.lineTo(960, H + 200); ctx.stroke();

  // Work service automobile / utility truck parked along rail siding
  drawCar(ctx, 180, 980, 0.85, { color: '#475569' });

  // Wheelbarrow loaded with golden sand
  ctx.fillStyle = C_SAND;
  ctx.beginPath(); ctx.arc(420, 1020, 70, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = C_INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(340, 1020, 160, 36, 6); ctx.fill(); ctx.stroke();

  // Green Label: "SAND"
  ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(430, 970, 120, 44, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 24px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("SAND", 490, 992);

  // Construction worker hero with wrench
  drawWorkerHero(ctx, 680, 1040, 2.0, { mood: 'confident', tool: 'wrench' });

  // Industrial vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "Then sand.");
}

// Shot 12: Dredges Pump Slurry [22.25 - 24.25s]
function scene12DredgePumps() {
  const t = TT;
  // Twilight sunset sky over canal (overscanned)
  const sky = ctx.createLinearGradient(0, -200, 0, 900);
  sky.addColorStop(0, '#581c87'); sky.addColorStop(0.6, '#db2777'); sky.addColorStop(1, '#fbbf24');
  ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Standardized Sunset Sun & Clouds
  drawSun(ctx, 800, 300, 65, { coreColor: '#f97316', rayColor: '#fbbf24', numRays: 8 });
  drawCloud(ctx, 300, 260, 1.05, { color: '#fbcfe8', shadeColor: '#db2777' });

  // Sunset atmospheric rays
  drawGodRays(ctx, 800, 300, 2.4, 0.8, 1200, 'rgba(251, 191, 36, 0.10)', 6);

  // Ground basin for slurry with downward overscan
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-200, 1140, W + 400, H - 1140 + 300);

  // Dredge ship steam pipe in foreground
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = C_INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(-50, 780, 530, 90, 12); ctx.fill(); ctx.stroke();

  // Dynamic warm point light from slurry discharge
  drawPointLight(ctx, 740, 1140, 300, '#f59e0b', 0.45);

  // Liquid sand slurry gushing out of pipe
  ctx.fillStyle = C_SAND;
  ctx.beginPath();
  ctx.moveTo(480, 790);
  ctx.quadraticCurveTo(680, 840, 820, 1160);
  ctx.lineTo(720, 1220);
  ctx.quadraticCurveTo(600, 920, 480, 860);
  ctx.closePath();
  ctx.fill();

  // Slurry bubbles / splash particles
  for (let i = 0; i < 8; i++) {
    const px = 740 + Math.cos(t * 8 + i) * 60;
    const py = 1140 + Math.sin(t * 8 + i) * 30;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(px, py, 12, 0, TAU); ctx.fill();
  }

  // Elevated stilted house in background receiving the sand fill
  drawHouse(ctx, 840, 880, 0.95, { wallColor: '#94a3b8', roofColor: '#475569', width: 240, height: 180 });
  ctx.strokeStyle = '#451a03'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(740, 880); ctx.lineTo(740, H + 200); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(940, 880); ctx.lineTo(940, H + 200); ctx.stroke();

  // Atmospheric sunset vignette
  drawVignette(ctx, 0.35);

  drawSubtitleCard(ctx, "Dredges pumped millions of cubic yards...");
}

// Shot 13: Refused to Lift Mansions [24.25 - 26.25s]
function scene13RefuseMansion() {
  const t = TT;
  // Grand aristocratic Victorian mansion hall (overscanned)
  ctx.fillStyle = '#0f172a'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Royal cathedral window god rays beaming down on king
  drawGodRays(ctx, CX, 100, 1.57, 0.6, 1200, 'rgba(255, 255, 255, 0.12)', 5);

  // Grand stone archway & heraldic banners
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = C_INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(CX, 540, 260, Math.PI, 0);
  ctx.lineTo(800, 1100); ctx.lineTo(280, 1100);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Hall stone floor with overscan
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-200, 1080, W + 400, H - 1080 + 300);

  // Green carpet runner bleeding past screen bottom
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(420, 1100); ctx.lineTo(320, H + 300);
  ctx.lineTo(760, H + 300); ctx.lineTo(660, 1100);
  ctx.closePath();
  ctx.fill();

  // Stubborn Mansion King/Aristocrat scowling
  drawMansionKing(ctx, CX, 1040, 2.3, { bob: Math.sin(t * 3) * 2 });

  // Dramatic dark royal vignette
  drawVignette(ctx, 0.45);

  drawSubtitleCard(ctx, "Some owners refused to lift their mansions.");
}

// Shot 14: Sand Filled First Floors [26.25 - 28.50s]
function scene14SandBuried() {
  const t = TT;
  // Night street scene: mansion with sand buried up to 2nd floor! (overscanned)
  const nightSky = ctx.createLinearGradient(0, -200, 0, 700);
  nightSky.addColorStop(0, '#020617'); nightSky.addColorStop(1, '#0f172a');
  ctx.fillStyle = nightSky; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Standardized Full Moon & Drifting Night Clouds
  drawMoon(ctx, 880, 240, 52, { phase: 'full', color: '#f8fafc' });
  drawCloud(ctx, 360, 230, 1.1, { color: '#334155', shadeColor: '#1e293b' });

  // Moonlight rays across sand slope
  drawGodRays(ctx, 880, 240, 2.4, 0.6, 1400, 'rgba(255, 255, 255, 0.08)', 6);

  // Grand Victorian Mansion (sitting at ground level y = 1080 before sand)
  drawHouse(ctx, CX, 1080, 1.6, { wallColor: '#475569', roofColor: '#1e293b', width: 360, height: 260 });

  // Perched nocturnal owl/bird on mansion roof
  drawBird(ctx, CX + 120, 1080 - 260 * 1.6 - 35, 0.8, { state: 'perched', color: '#334155' });

  // Massive Golden Sand Slurry Level covering 1st floor with overscan bleed (fills up to y = 780!)
  ctx.fillStyle = C_SAND;
  ctx.fillRect(-200, 780, W + 400, H - 780 + 300);
  // Sand slope curve
  ctx.beginPath();
  ctx.moveTo(-200, 780);
  ctx.quadraticCurveTo(CX, 810, W + 200, 770);
  ctx.lineTo(W + 200, H + 300); ctx.lineTo(-200, H + 300);
  ctx.fill();

  // Half-buried front door (door handle right at sand level!)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(500, 740, 80, 40);
  ctx.strokeStyle = C_INK; ctx.lineWidth = 4; ctx.strokeRect(500, 740, 80, 40);

  // Lot marker badge: "LOT 8"
  ctx.fillStyle = '#2563eb'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(160, 740, 120, 44, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 24px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("LOT 8", 220, 762);

  // Night vignette
  drawVignette(ctx, 0.40);

  drawSubtitleCard(ctx, "The sand just filled their first floors.");
}

// Shot 15: 500 Blocks Lifted Out of Reach [28.50 - 31.42s]
function scene15LiftedOutReach() {
  const t = TT;
  // Victorian planetary apothecary / curiosity shop (overscanned)
  ctx.fillStyle = '#1e1b4b'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Shelves displaying glowing planetary celestial models
  ctx.fillStyle = '#312e81'; ctx.strokeStyle = C_INK; ctx.lineWidth = 5;
  for (let sy = 280; sy < 860; sy += 180) {
    ctx.fillRect(80, sy, 920, 24); ctx.strokeRect(80, sy, 920, 24);
  }

  // Glowing planetary models with price tags
  const planets = [
    { x: 240, y: 220, r: 42, col: '#38bdf8', ring: false, tag: '$20' },
    { x: 540, y: 210, r: 52, col: '#f59e0b', ring: true, tag: '$480' },
    { x: 820, y: 220, r: 46, col: '#ef4444', ring: false, tag: '$310' },
    { x: 260, y: 400, r: 48, col: '#22c55e', ring: false, tag: '$75' },
    { x: 540, y: 390, r: 56, col: '#ec4899', ring: true, tag: '$1200' },
    { x: 820, y: 400, r: 40, col: '#a855f7', ring: false, tag: '$99c' }
  ];

  planets.forEach(p => {
    // Soft radial glow aura
    drawPointLight(ctx, p.x, p.y, p.r * 1.8, p.col, 0.35);
    // Planet body
    ctx.fillStyle = p.col; ctx.strokeStyle = C_INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.stroke();
    // Saturn ring
    if (p.ring) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.6, p.r * 0.4, -0.2, 0, TAU); ctx.stroke();
    }
    // Price tag badge
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = C_INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(p.x - 36, p.y + p.r + 8, 72, 28, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.tag, p.x, p.y + p.r + 22);
  });

  // Shop counter in foreground (y = 1040) with downward overscan
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = C_INK; ctx.lineWidth = 6;
  ctx.fillRect(-200, 1040, W + 400, H - 1040 + 300); ctx.strokeRect(-200, 1040, W + 400, H - 1040 + 300);

  // Counter warm lamp light
  drawPointLight(ctx, 760, 940, 220, '#eab308', 0.35);

  // Smiling Worker Hero with hard hat behind counter
  drawWorkerHero(ctx, CX, 980, 2.2, { mood: 'smile', tool: 'none', bob: Math.sin(t * 4) * 3 });

  // Cash register / brass scale on counter
  ctx.fillStyle = '#eab308'; ctx.strokeStyle = C_INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(760, 940, 140, 110, 8); ctx.fill(); ctx.stroke();

  // Grand triumph vignette
  drawVignette(ctx, 0.30);

  drawSubtitleCard(ctx, "They lifted Galveston out of reach.");
}
