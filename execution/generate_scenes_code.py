import json

def generate_scenes():
    with open("pieces/beehive_fence/captions.json", "r", encoding="utf-8") as f:
        captions = json.load(f)
        
    captions_js = json.dumps(captions, indent=2)
    
    code = f"""// =====================================================================
//  pieces/beehive_fence/src/scenes.js
//  Full 15-Shot 2D Explainer Animation — The Elephant Beehive Fence
//  59.75s (1434 frames @ 24fps)
// =====================================================================

const CAPTIONS = {captions_js};

function getActiveCaption(t) {{
  for (const c of CAPTIONS) {{
    if (t >= c.t0 && t < c.t1) {{
      const prog = (t - c.t0) / Math.max(0.01, c.t1 - c.t0);
      return {{ text: c.text, progress: prog }};
    }}
  }}
  return null;
}}

function overlayCaption(t) {{
  const cap = getActiveCaption(t);
  if (cap) {{
    drawExplainerCaption(ctx, cap.text, cap.progress, 1450);
  }}
}}

// --- Individual Shot Draw Functions ---

// Shot 1: 0.0s - 3.5s — Establishing Day: Lucy & Farmer at Fence
function drawShot1(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 220, 320, 1.2, '#ffffff');
  drawPuffyClouds(ctx, 780, 240, 1.0, '#ffffff');
  drawAcaciaTree(ctx, 160, 1150, 0.85);
  drawAcaciaTree(ctx, 920, 1120, 0.95);
  drawSavannahGround(ctx, W, H, 1100, 'day');

  for (let i = 0; i < 9; i++) {{
    drawMaizeStalk(ctx, 120 + i * 110, 1140, 0.75 + (i % 3) * 0.05);
  }}

  drawBeehiveFence(ctx, 140, 1180, 940, 1180, {{ sag: 30, swing: Math.sin(t * 3) * 0.05 }});

  const lucyBob = Math.sin(t * 8) * 4;
  const farmerBob = Math.sin(t * 8 + 1) * 3;
  drawScientist(ctx, 380, 1280, 1.35, {{ mood: 'talk', armPose: 'point', bob: lucyBob }});
  drawFarmer(ctx, 700, 1280, 1.35, {{ mood: 'skeptical', holdPitchfork: true, bob: farmerBob }});
  overlayCaption(t);
}}

// Shot 2: 3.5s - 6.5s — Medium Two-Shot: "Now the elephants will stay out"
function drawShot2(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 540, 280, 1.4, '#ffffff');
  drawSavannahGround(ctx, W, H, 1050, 'day');

  for (let i = 0; i < 7; i++) {{
    drawMaizeStalk(ctx, 100 + i * 150, 1080, 0.9);
  }}

  const lucyBob = Math.sin(t * 10) * 5;
  drawScientist(ctx, 350, 1240, 1.6, {{ mood: 'smile', armPose: 'point', bob: lucyBob }});
  drawFarmer(ctx, 740, 1240, 1.5, {{ mood: 'skeptical', holdPitchfork: true, bob: Math.sin(t * 4) * 3 }});
  overlayCaption(t);
}}

// Shot 3: 6.5s - 10.5s — Night: Elephant Flattening Maize
function drawShot3(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 180, 1120, 0.9, true);
  drawAcaciaTree(ctx, 880, 1080, 1.1, true);
  drawSavannahGround(ctx, W, H, 1080, 'night');

  for (let i = 0; i < 8; i++) {{
    const x = 80 + i * 130;
    if (x < 520) {{
      ctx.save();
      ctx.translate(x, 1120);
      ctx.rotate(1.2);
      drawMaizeStalk(ctx, 0, 0, 0.7, false);
      ctx.restore();
    }} else {{
      drawMaizeStalk(ctx, x, 1100, 0.8, true);
    }}
  }}

  const elX = -200 + ((t - 6.5) / 4.0) * 1100;
  drawElephant(ctx, elX, 1260, 1.1, {{ mode: 'night', t, walking: true }});
  overlayCaption(t);
}}

// Shot 4: 10.5s - 15.5s — Night: Farmer Despair & Threat of Conflict
function drawShot4(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 820, 1050, 1.2, true);
  drawSavannahGround(ctx, W, H, 1080, 'night');

  for (let i = 0; i < 9; i++) {{
    ctx.save();
    ctx.translate(60 + i * 115, 1120);
    ctx.rotate(0.9 + (i % 3) * 0.3);
    drawMaizeStalk(ctx, 0, 0, 0.65, false);
    ctx.restore();
  }}

  drawFarmer(ctx, 340, 1280, 1.4, {{ mood: 'despair', holdPitchfork: true, bob: Math.sin(t * 3) * 4 }});
  drawElephant(ctx, 840, 1080, 0.45, {{ mode: 'night', t, walking: false }});
  overlayCaption(t);
}}

// Shot 5: 15.5s - 20.5s — Day: The Solution — Post, Wire & Beehive
function drawShot5(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 350, 300, 1.3, '#ffffff');
  drawSavannahGround(ctx, W, H, 1150, 'day');

  drawBeehiveFence(ctx, 120, 1100, 960, 1100, {{ sag: 35, swing: Math.sin(t * 2) * 0.04 }});
  drawBeeSwarm(ctx, 540, 1120, 12, 50, t);
  drawScientist(ctx, 220, 1320, 1.3, {{ mood: 'talk', armPose: 'point', bob: Math.sin(t * 8) * 4 }});
  overlayCaption(t);
}}

// Shot 6: 20.5s - 23.0s — Comedic Chorus: Farmers Laughing
function drawShot6(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 540, 260, 1.5, '#ffffff');
  drawSavannahGround(ctx, W, H, 1150, 'day');
  drawLaughingFarmers(ctx, 540, 1260, 1.25, t);
  overlayCaption(t);
}}

// Shot 7: 23.0s - 26.3s — Comic Thought Bubble: "Eat them for pudding!"
function drawShot7(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawSavannahGround(ctx, W, H, 1150, 'day');
  drawFarmer(ctx, 240, 1340, 1.25, {{ mood: 'laugh', holdPitchfork: false, bob: Math.sin(t * 8) * 6 }});

  drawComicBubble(ctx, 640, 680, 560, 480, (c) => {{
    drawSavannahSky(c, 560, 480, 'dusk');
    drawSavannahGround(c, 560, 480, 360, 'dusk');
    drawElephant(c, 240, 410, 0.65, {{ mode: 'day', t, trunkCurl: 45 }});
    drawBeehive(c, 370, 260, 0.9, 0.2);
    drawCircle(c, 360, 310, 6, '#f1c40f', null, 0);
    drawCircle(c, 375, 335, 5, '#f1c40f', null, 0);
  }});
  overlayCaption(t);
}}

// Shot 8: 26.3s - 31.0s — Sunset: "Only thing stung was the farmer"
function drawShot8(t) {{
  drawSavannahSky(ctx, W, H, 'dusk');
  drawAcaciaTree(ctx, 880, 1120, 1.0);
  drawSavannahGround(ctx, W, H, 1120, 'dusk');
  drawBeehiveFence(ctx, 160, 1120, 920, 1120, {{ sag: 20 }});
  drawScientist(ctx, 720, 1180, 0.95, {{ mood: 'neutral', armPose: 'hold' }});

  const bob = Math.sin(t * 4) * 4;
  drawFarmer(ctx, 380, 1300, 1.45, {{ mood: 'stung', holdPitchfork: true, bob }});
  drawBeeSwarm(ctx, 380, 1100, 3, 30, t);
  overlayCaption(t);
}}

// Shot 9: 31.0s - 35.0s — Midnight: The Elephant Creeps Out
function drawShot9(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 220, 1100, 1.1, true);
  drawAcaciaTree(ctx, 840, 1080, 1.0, true);
  drawSavannahGround(ctx, W, H, 1100, 'night');
  drawBeehiveFence(ctx, 180, 1160, 900, 1160, {{ sag: 25 }});

  const creepX = 100 + ((t - 31.0) / 4.0) * 350;
  drawElephant(ctx, creepX, 1260, 1.25, {{ mode: 'night', t, walking: true }});
  overlayCaption(t);
}}

// Shot 10: 35.0s - 38.5s — Impact: Leaning on the Wire & Swinging Hives
function drawShot10(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawSavannahGround(ctx, W, H, 1080, 'night');

  const pushSag = 75 + Math.sin((t - 35.0) * 12) * 15;
  const hiveSwing = Math.sin((t - 35.0) * 10) * 0.35;
  drawBeehiveFence(ctx, 100, 1060, 980, 1060, {{ sag: pushSag, swing: hiveSwing }});
  drawElephant(ctx, 420, 1240, 1.4, {{ mode: 'night', t, walking: false, trunkCurl: -25 }});
  overlayCaption(t);
}}

// Shot 11: 38.5s - 41.0s — Eruption: The Swarm Wakes Up!
function drawShot11(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawSavannahGround(ctx, W, H, 1100, 'night');

  const swing = Math.sin((t - 38.5) * 14) * 0.25;
  drawBeehive(ctx, 540, 980, 2.2, swing);

  const burstCount = Math.min(60, Math.floor((t - 38.5) * 40));
  drawBeeSwarm(ctx, 540, 980, burstCount, 320, t);
  overlayCaption(t);
}}

// Shot 12: 41.0s - 45.3s — The Retreat: Head Shake, Rumble & Stampede
function drawShot12(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 160, 1100, 1.1, true);
  drawAcaciaTree(ctx, 920, 1060, 0.9, true);
  drawSavannahGround(ctx, W, H, 1120, 'night');

  if (t < 43.0) {{
    drawElephantFrontal(ctx, 540, 1100, 1.5, {{ mode: 'night', t, shake: true, eyePain: true }});
    drawBeeSwarm(ctx, 540, 980, 45, 200, t);
  }} else {{
    const runProgress = (t - 43.0) / 2.3;
    const herdX = 600 - runProgress * 900;
    drawElephant(ctx, herdX, 1220, 1.1, {{ mode: 'night', t: t * 2, walking: true }});
    drawElephant(ctx, herdX + 220, 1160, 0.85, {{ mode: 'night', t: t * 2 + 1, walking: true }});
    drawElephant(ctx, herdX + 420, 1120, 0.7, {{ mode: 'night', t: t * 2 + 2, walking: true }});

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    for (let d = 0; d < 4; d++) {{
      ctx.beginPath();
      ctx.arc(herdX + 100 + d * 80, 1220, 40 + d * 15, 0, Math.PI * 2);
      ctx.fill();
    }}
  }}
  overlayCaption(t);
}}

// Shot 13: 45.3s - 50.0s — Revelation: "That rumble means bees!"
function drawShot13(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 320, 240, 1.2, '#ffffff');
  drawSavannahGround(ctx, W, H, 1100, 'day');

  drawChalkboard(ctx, 540, 680, 620, 360, "RUMBLE = BEES", "DANGER SOUND COPIED BY HERD");
  drawScientist(ctx, 260, 1260, 1.35, {{ mood: 'talk', armPose: 'point', bob: Math.sin(t * 8) * 4 }});

  const fleeX = 900 - (t - 45.3) * 60;
  drawElephant(ctx, fleeX, 1060, 0.45, {{ mode: 'day', t, walking: true }});
  overlayCaption(t);
}}

// Shot 14: 50.0s - 54.0s — Triumph: 2 Years Later, Only 1 Got Through
function drawShot14(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 740, 280, 1.4, '#ffffff');
  drawSavannahGround(ctx, W, H, 1100, 'day');

  drawChalkboard(ctx, 540, 650, 680, 380, "2 YEARS LATER", "GOT THROUGH: ONLY 1");

  drawCircle(ctx, 540, 750, 55, '#f1c40f', PAL.black, 5);
  ctx.font = '900 48px sans-serif';
  ctx.fillStyle = PAL.black;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("1", 540, 752);

  drawScientist(ctx, 320, 1260, 1.35, {{ mood: 'smile', armPose: 'idle', bob: Math.sin(t * 6) * 3 }});
  drawFarmer(ctx, 760, 1260, 1.35, {{ mood: 'laugh', holdPitchfork: true, bob: Math.sin(t * 6 + 1) * 3 }});
  overlayCaption(t);
}}

// Shot 15: 54.0s - 59.75s — Closing Insight: "It just woke the bees"
function drawShot15(t) {{
  if (t < 57.0) {{
    drawSavannahSky(ctx, W, H, 'day');
    drawSavannahGround(ctx, W, H, 1150, 'day');
    drawElephantFrontal(ctx, 540, 1150, 1.7, {{ mode: 'day', t, shake: false, eyePain: true }});
    drawBeeSwarm(ctx, 540, 980, 30, 150, t);
  }} else {{
    drawSavannahSky(ctx, W, H, 'day');
    drawPuffyClouds(ctx, 280, 320, 1.3, '#ffffff');
    drawPuffyClouds(ctx, 820, 260, 1.1, '#ffffff');
    drawAcaciaTree(ctx, 160, 1120, 0.85);
    drawAcaciaTree(ctx, 920, 1100, 0.95);
    drawSavannahGround(ctx, W, H, 1100, 'day');

    for (let i = 0; i < 9; i++) {{
      drawMaizeStalk(ctx, 120 + i * 110, 1130, 0.85);
    }}

    const gentleSwing = Math.sin(t * 2.5) * 0.05;
    drawBeehiveFence(ctx, 120, 1180, 960, 1180, {{ sag: 30, swing: gentleSwing }});
    drawBeeSwarm(ctx, 540, 1120, 4, 40, t);
  }}
  overlayCaption(t);
}}

// --- Era List for Morph Renderer ---
const ERA_LIST = [
  [ 0.0,  3.5, () => drawShot1(TT)],
  [ 3.5,  6.5, () => drawShot2(TT)],
  [ 6.5, 10.5, () => drawShot3(TT)],
  [10.5, 15.5, () => drawShot4(TT)],
  [15.5, 20.5, () => drawShot5(TT)],
  [20.5, 23.0, () => drawShot6(TT)],
  [23.0, 26.3, () => drawShot7(TT)],
  [26.3, 31.0, () => drawShot8(TT)],
  [31.0, 35.0, () => drawShot9(TT)],
  [35.0, 38.5, () => drawShot10(TT)],
  [38.5, 41.0, () => drawShot11(TT)],
  [41.0, 45.3, () => drawShot12(TT)],
  [45.3, 50.0, () => drawShot13(TT)],
  [50.0, 54.0, () => drawShot14(TT)],
  [54.0, 59.75, () => drawShot15(TT)]
];

const ERA_BG = [
  '#fbe29a', // shot 1
  '#fbe29a', // shot 2
  '#080c24', // shot 3
  '#080c24', // shot 4
  '#fbe29a', // shot 5
  '#fbe29a', // shot 6
  '#fbe29a', // shot 7
  '#c45c71', // shot 8
  '#080c24', // shot 9
  '#080c24', // shot 10
  '#080c24', // shot 11
  '#080c24', // shot 12
  '#fbe29a', // shot 13
  '#fbe29a', // shot 14
  '#fbe29a'  // shot 15
];
"""
    with open("pieces/beehive_fence/src/scenes.js", "w", encoding="utf-8") as f:
        f.write(code)
    print("Updated pieces/beehive_fence/src/scenes.js with complete ERA_LIST.")

if __name__ == "__main__":
    generate_scenes()
