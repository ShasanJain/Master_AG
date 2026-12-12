import json

with open('pieces/beehive_fence/captions.json', 'r', encoding='utf-8') as f:
    captions = json.load(f)

captions_json_str = json.dumps(captions, indent=2)

scenes_code = f"""// =====================================================================
//  pieces/beehive_fence/src/scenes.js
//  Full 15-Shot 2D Explainer Animation — The Elephant Beehive Fence
//  Exact match to 2D reference video frames and cinematic staging
// =====================================================================

const CAPTIONS = {captions_json_str};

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
    ctx.save();
    screen();
    drawExplainerCaption(ctx, cap.text, cap.progress, 1380);
    ctx.restore();
  }}
}}

// --- Individual Shot Draw Functions ---

// Shot 1: 0.0s - 3.5s — Medium Close-Up: Lucy King Introducing Fence (frame_001)
function drawShot1(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 300, 720, 480, 180, 'day');
  drawAfricanMesa(ctx, 840, 750, 420, 160, 'day');
  drawPuffyClouds(ctx, 240, 260, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 200, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 140, 840, 0.85, 'day');
  drawAcaciaTree(ctx, 940, 820, 0.95, 'day');
  drawSavannahGround(ctx, W, H, 800, 'day');

  // Background perspective maize field
  drawMaizeField(ctx, 740, 'day');

  // Foreground fence post & horizontal wire
  drawWoodenPost(ctx, 160, 1380, 52, 620, 'day');
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(160, 920);
  ctx.lineTo(1080, 920);
  ctx.stroke();

  // Suspended wooden beehive box
  const hiveSwing = Math.sin(t * 3) * 0.04;
  drawBeehive(ctx, 840, 960, 1.55, hiveSwing, 'day');

  // Lucy King in foreground, pointing at beehive
  const lucyBob = Math.sin(t * 8) * 4;
  drawScientist(ctx, 420, 1260, 1.85, {{ mood: 'talk', armPose: 'point', bob: lucyBob }});

  overlayCaption(t);
}}

// Shot 2: 3.5s - 6.5s — Medium Close-Up Push: "Conservation Changed Forever" (frame_002)
function drawShot2(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 360, 700, 500, 190, 'day');
  drawAfricanMesa(ctx, 900, 720, 440, 170, 'day');
  drawPuffyClouds(ctx, 540, 220, 1.4, '#ffffff');
  drawAcaciaTree(ctx, 920, 800, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  drawMaizeField(ctx, 720, 'day');

  // Fence with two hives flanking Lucy
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 910);
  ctx.lineTo(1080, 910);
  ctx.stroke();

  drawBeehive(ctx, 160, 950, 1.4, Math.sin(t * 2.5) * 0.03, 'day');
  drawBeehive(ctx, 920, 950, 1.4, -Math.sin(t * 2.5) * 0.03, 'day');

  // Lucy smiling with confidence
  const lucyBob = Math.sin(t * 9) * 4;
  drawScientist(ctx, 540, 1240, 2.1, {{ mood: 'smile', armPose: 'idle', bob: lucyBob }});

  overlayCaption(t);
}}

// Shot 3: 6.5s - 10.75s — Wide Aerial Crane: Entire Rectangular Perimeter (frame_003)
function drawShot3(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 220, 620, 520, 200, 'day');
  drawAfricanMesa(ctx, 860, 640, 560, 220, 'day');
  drawPuffyClouds(ctx, 420, 200, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 180, 760, 0.95, 'day');
  drawAcaciaTree(ctx, 960, 740, 1.05, 'day');

  // African round thatched mud hut in background
  drawMudHut(ctx, 880, 720, 1.25, 'day');

  drawSavannahGround(ctx, W, H, 700, 'day');

  // Wide perspective maize rectangle
  ctx.save();
  ctx.fillStyle = 'rgba(76, 175, 80, 0.18)';
  ctx.beginPath();
  ctx.moveTo(200, 740); ctx.lineTo(880, 740); ctx.lineTo(960, 980); ctx.lineTo(120, 980);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dense field of small maize
  for (let r = 0; r < 4; r++) {{
    const count = 12 + r * 2;
    for (let c = 0; c < count; c++) {{
      const my = 750 + r * 65;
      const mx = 180 - r * 20 + c * (60 + r * 5);
      drawMaizeStalk(ctx, mx, my, 0.35 + r * 0.12, true, 'day');
    }}
  }}

  // Perimeter fence surrounding the farm
  drawWoodenPost(ctx, 120, 1020, 28, 220, 'day');
  drawWoodenPost(ctx, 540, 1030, 32, 230, 'day');
  drawWoodenPost(ctx, 960, 1020, 28, 220, 'day');

  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, 900); ctx.lineTo(540, 910); ctx.lineTo(1000, 900);
  ctx.stroke();

  // Hanging hives
  drawBeehive(ctx, 330, 940, 0.9, Math.sin(t * 3) * 0.05, 'day');
  drawBeehive(ctx, 750, 940, 0.9, -Math.sin(t * 3) * 0.05, 'day');

  // Lucy King standing at fence
  drawScientist(ctx, 540, 1180, 1.35, {{ mood: 'talk', armPose: 'point' }});

  overlayCaption(t);
}}

// Shot 4: 10.75s - 15.5s — Kenyan Farmer & Wooden Directional Sign (frame_006)
function drawShot4(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 320, 680, 480, 190, 'day');
  drawAfricanMesa(ctx, 880, 700, 440, 170, 'day');
  drawPuffyClouds(ctx, 620, 240, 1.2, '#ffffff');
  drawAcaciaTree(ctx, 880, 780, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 750, 'day');

  // Sparse dry maize patch on left
  for (let i = 0; i < 7; i++) {{
    drawMaizeStalk(ctx, 80 + i * 110, 880, 0.65, true, 'day');
  }}

  // Wooden directional sign pointing toward crops
  drawDirectionalSign(ctx, 280, 1040, 1.4, "CROPS");

  // Kenyan farmer in purple beanie & orange tunic holding staff
  const farmerBob = Math.sin(t * 7) * 3;
  drawFarmer(ctx, 580, 1160, 1.6, {{ variant: 'orange', mood: 'laugh', holdStaff: true, bob: farmerBob }});

  overlayCaption(t);
}}

// Shot 5: 15.5s - 19.5s — Night: Elephant Munching Sweetcorn (frame_011)
function drawShot5(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAfricanMesa(ctx, 400, 740, 520, 180, 'night');
  drawAcaciaTree(ctx, 160, 840, 1.0, 'night');
  drawAcaciaTree(ctx, 920, 820, 1.1, 'night');
  drawSavannahGround(ctx, W, H, 820, 'night');

  // Trampled maize stalks on dark ground
  for (let i = 0; i < 9; i++) {{
    const mx = 60 + i * 120;
    if (mx < 500) {{
      ctx.save();
      ctx.translate(mx, 960);
      ctx.rotate(1.2);
      drawMaizeStalk(ctx, 0, 0, 0.65, false, 'night');
      ctx.restore();
    }} else {{
      drawMaizeStalk(ctx, mx, 940, 0.75, true, 'night');
    }}
  }}

  // Giant elephant peacefully munching sweetcorn
  const chew = Math.sin(t * 8) * 4;
  drawElephant(ctx, 520, 1180, 1.45, {{ mode: 'night', t, holdCorn: true, eyeState: 'happy', bob: chew }});

  overlayCaption(t);
}}

// Shot 6: 19.5s - 22.75s — Night: Farmers Try Firecrackers & Drums
function drawShot6(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 880, 820, 1.1, 'night');
  drawSavannahGround(ctx, W, H, 820, 'night');

  // Distant elephant ignoring farmers
  drawElephant(ctx, 820, 980, 0.65, {{ mode: 'night', t, holdCorn: true, eyeState: 'happy' }});

  // Farmer in foreground banging metal drum
  const drumBeat = Math.sin(t * 18) > 0;
  const bob = drumBeat ? -6 : 0;
  drawFarmer(ctx, 360, 1220, 1.6, {{ variant: 'orange', mood: 'despair', bob }});

  // Metal drum
  drawPill(ctx, 450, 1170, 95, 130, 22, '#566573', PAL.black, 4);
  drawPill(ctx, 450, 1170, 95, 28, 14, '#7f8c8d', PAL.black, 3);

  // Firecracker sparkles & flashes
  const sparkPhase = (t * 8) % 1;
  const sparkX = 580 + Math.sin(t * 12) * 80;
  const sparkY = 960 + Math.cos(t * 12) * 60;
  drawCircle(ctx, sparkX, sparkY, 24 * sparkPhase, '#f39c12', null, 0);
  drawCircle(ctx, sparkX, sparkY, 12 * sparkPhase, '#ffffff', null, 0);

  overlayCaption(t);
}}

// Shot 7: 22.75s - 26.25s — Lucy Observes Elephants Fleeing Bees
function drawShot7(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 340, 720, 500, 180, 'day');
  drawAcaciaTree(ctx, 220, 860, 1.1, 'day');
  drawSavannahGround(ctx, W, H, 840, 'day');

  // Wild beehive hanging in acacia tree with buzzing swarm
  drawBeehive(ctx, 320, 680, 1.15, Math.sin(t * 5) * 0.1, 'day');
  drawBeeSwarm(ctx, 320, 710, 25, 75, t);

  // Distant elephant backing away in fear
  drawElephant(ctx, 820, 1060, 0.85, {{ mode: 'day', t: t * 2, eyeState: 'panic', walking: true }});

  // Lucy King with clipboard taking notes
  drawScientist(ctx, 480, 1260, 1.6, {{ mood: 'talk', armPose: 'hold' }});

  overlayCaption(t);
}}

// Shot 8: 26.25s - 32.0s — Fence Construction Sequence (frame_018)
function drawShot8(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 280, 700, 460, 180, 'day');
  drawAfricanMesa(ctx, 860, 720, 480, 190, 'day');
  drawPuffyClouds(ctx, 520, 220, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 920, 800, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  drawMaizeField(ctx, 720, 'day');

  // Construction progression based on time
  const prog = (t - 26.25) / 5.75;

  // Step 1: 3 Wooden posts standing
  drawWoodenPost(ctx, 160, 1340, 48, 560, 'day');
  drawWoodenPost(ctx, 580, 1340, 48, 560, 'day');
  drawWoodenPost(ctx, 980, 1340, 48, 560, 'day');

  // Step 2: Wire strung across (appears after prog > 0.3)
  if (prog > 0.25) {{
    ctx.strokeStyle = PAL.wireColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(160, 940);
    ctx.lineTo(980, 940);
    ctx.stroke();
  }}

  // Step 3: Beehives suspended (appear after prog > 0.5)
  if (prog > 0.5) {{
    const s1 = Math.min(1.0, (prog - 0.5) * 4);
    drawBeehive(ctx, 370, 980, 1.4 * s1, 0, 'day');
    drawBeehive(ctx, 780, 980, 1.4 * s1, 0, 'day');
  }}

  // Lucy King demonstrating
  drawScientist(ctx, 360, 1260, 1.7, {{ mood: 'talk', armPose: 'point' }});

  overlayCaption(t);
}}

// Shot 9: 32.0s - 34.5s — Stung Farmer with Big Red Nose! (frame_031)
function drawShot9(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 420, 200, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 880, 800, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 800, 'day');

  drawMaizeField(ctx, 740, 'day');

  // Fence behind farmer
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 920); ctx.lineTo(1080, 920);
  ctx.stroke();
  drawBeehive(ctx, 540, 960, 1.3, Math.sin(t * 8) * 0.15, 'day');

  // Kenyan farmer in straw hat and red tunic, STUNG with big red nose!
  const panicBob = Math.sin(t * 16) * 8;
  drawFarmer(ctx, 540, 1240, 2.0, {{ variant: 'red', mood: 'stung', bob: panicBob }});

  // Swarm of bees circling around his hat!
  drawBeeSwarm(ctx, 540, 680 + panicBob, 32, 110, t);

  overlayCaption(t);
}}

// Shot 10: 34.5s - 36.75s — Night: Chest Hits Wire, Hives Swing (frame_035 & frame_039)
function drawShot10(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAfricanMesa(ctx, 420, 720, 540, 200, 'night');
  drawAcaciaTree(ctx, 160, 820, 1.0, 'night');
  drawSavannahGround(ctx, W, H, 800, 'night');

  // Angled perspective fence: chest impact deflection
  const pushSag = 75 + Math.sin((t - 34.5) * 14) * 18;
  const hiveSwing = Math.sin((t - 34.5) * 12) * 0.45;
  drawBeehiveFence(ctx, 120, 960, 1020, 960, {{ sag: pushSag, swing: hiveSwing, mode: 'night' }});

  // Massive elephant pressing wire with chest indentation
  drawElephant(ctx, 480, 1220, 1.55, {{ mode: 'night', t, wirePress: true, eyeState: 'suspicious' }});

  overlayCaption(t);
}}

// Shot 11: 36.75s - 39.5s — Swarm Eruption from Swinging Beehive (frame_041)
function drawShot11(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawSavannahGround(ctx, W, H, 820, 'night');

  // Macro focus on large swinging beehive box
  const swing = Math.sin((t - 36.75) * 14) * 0.35;
  drawBeehive(ctx, 540, 900, 2.6, swing, 'night');

  // Black and yellow striped bees erupting outward
  const burstCount = Math.min(65, Math.floor((t - 36.75) * 35));
  drawBeeSwarm(ctx, 540, 900, burstCount, 360, t);

  overlayCaption(t);
}}

// Shot 12: 39.5s - 45.25s — Frontal Stung Elephant in Distress!
function drawShot12(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 140, 800, 1.1, 'night');
  drawAcaciaTree(ctx, 940, 780, 1.0, 'night');
  drawSavannahGround(ctx, W, H, 840, 'night');

  // Frontal head shaking in agony with squeezed eyes and pain stars
  drawElephantFrontal(ctx, 540, 1080, 1.7, {{ mode: 'night', t, shake: true, eyePain: true }});

  // Furious bee swarm attacking
  drawBeeSwarm(ctx, 540, 920, 48, 260, t);

  overlayCaption(t);
}}

// Shot 13: 45.25s - 50.5s — The Retreat: Herd Fleeing Across Savannah (frame_050)
function drawShot13(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 280, 680, 520, 190, 'day');
  drawAfricanMesa(ctx, 860, 700, 480, 180, 'day');
  drawAcaciaTree(ctx, 420, 780, 1.05, 'day');
  drawAcaciaTree(ctx, 840, 760, 1.15, 'day');
  drawSavannahGround(ctx, W, H, 800, 'day');

  // Watering hole on ground
  ctx.fillStyle = '#5dade2';
  ctx.beginPath();
  ctx.ellipse(320, 1020, 120, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2980b9';
  ctx.stroke();

  // Multiple elephants galloping away in panic toward the right
  const fleeProg = (t - 45.25) / 5.25;
  const leadX = 200 + fleeProg * 900;

  // Elephant 1 (lead)
  drawElephant(ctx, leadX, 1180, 1.1, {{ mode: 'day', t: t * 3, walking: true, eyeState: 'panic' }});
  // Elephant 2 (trailing)
  drawElephant(ctx, leadX - 220, 1140, 0.85, {{ mode: 'day', t: t * 3 + 1, walking: true, eyeState: 'panic' }});

  // Dust puff clouds
  ctx.fillStyle = 'rgba(216, 155, 88, 0.4)';
  for (let d = 0; d < 4; d++) {{
    ctx.beginPath();
    ctx.arc(leadX - 180 + d * 60, 1190, 36 + d * 10, 0, Math.PI * 2);
    ctx.fill();
  }}

  overlayCaption(t);
}}

// Shot 14: 50.5s - 54.0s — Triumph Blackboard: 2 Years Later, Only 1 (frame_054)
function drawShot14(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawPuffyClouds(ctx, 320, 220, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 180, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 920, 780, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  drawMaizeField(ctx, 720, 'day');

  // Fence running in background
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();

  // Free-standing chalkboard easel with legs (exact match to frame_054)
  drawChalkboardEasel(ctx, 540, 920, 620, 410);

  // Lucy King celebrating on the left
  const lucyBob = Math.sin(t * 6) * 3;
  drawScientist(ctx, 240, 1260, 1.6, {{ mood: 'smile', armPose: 'idle', bob: lucyBob }});

  // Kenyan Farmer in yellow straw hat & red tunic celebrating on the right
  const farmerBob = Math.sin(t * 6 + 1) * 3;
  drawFarmer(ctx, 840, 1260, 1.6, {{ variant: 'red', mood: 'laugh', bob: farmerBob }});

  overlayCaption(t);
}}

// Shot 15: 54.0s - 59.75s — Daylight Elephant Walking Away from Farm (frame_058)
function drawShot15(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 300, 720, 520, 190, 'day');
  drawAfricanMesa(ctx, 860, 740, 460, 170, 'day');
  drawPuffyClouds(ctx, 260, 220, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 180, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 160, 820, 0.9, 'day');
  drawSavannahGround(ctx, W, H, 800, 'day');

  // Lush protected maize field behind fence
  drawMaizeField(ctx, 740, 'day');

  // Fence with beehives
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 910); ctx.lineTo(1080, 910);
  ctx.stroke();
  drawBeehive(ctx, 880, 960, 1.2, Math.sin(t * 3) * 0.04, 'day');

  // Elephant walking peacefully in daylight away from the crops
  const walkProg = (t - 54.0) / 5.75;
  const elX = 480 + walkProg * 120;
  drawElephant(ctx, elX, 1220, 1.55, {{ mode: 'day', t, walking: true, eyeState: 'suspicious' }});

  // Two little bees flying near its tail
  drawBee(ctx, elX - 160, 1020, 0.9, 0.3, Math.sin(t * 30));
  drawBee(ctx, elX - 145, 1050, 0.8, -0.2, Math.sin(t * 30 + 1));

  overlayCaption(t);
}}

// --- Era List for Morph Renderer ---
const ERA_LIST = [
  [ 0.0,    3.5,   () => drawShot1(TT)],
  [ 3.5,    6.5,   () => drawShot2(TT)],
  [ 6.5,   10.75,  () => drawShot3(TT)],
  [10.75,  15.5,   () => drawShot4(TT)],
  [15.5,   19.5,   () => drawShot5(TT)],
  [19.5,   22.75,  () => drawShot6(TT)],
  [22.75,  26.25,  () => drawShot7(TT)],
  [26.25,  32.0,   () => drawShot8(TT)],
  [32.0,   34.5,   () => drawShot9(TT)],
  [34.5,   36.75,  () => drawShot10(TT)],
  [36.75,  39.5,   () => drawShot11(TT)],
  [39.5,   45.25,  () => drawShot12(TT)],
  [45.25,  50.5,   () => drawShot13(TT)],
  [50.5,   54.0,   () => drawShot14(TT)],
  [54.0,   59.75,  () => drawShot15(TT)]
];

const ERA_BG = [
  '#7ec0ee', // shot 1
  '#7ec0ee', // shot 2
  '#7ec0ee', // shot 3
  '#7ec0ee', // shot 4
  '#0a1128', // shot 5
  '#0a1128', // shot 6
  '#7ec0ee', // shot 7
  '#7ec0ee', // shot 8
  '#7ec0ee', // shot 9
  '#0a1128', // shot 10
  '#0a1128', // shot 11
  '#0a1128', // shot 12
  '#7ec0ee', // shot 13
  '#7ec0ee', // shot 14
  '#7ec0ee'  // shot 15
];
"""

with open('pieces/beehive_fence/src/scenes.js', 'w', encoding='utf-8') as f:
    f.write(scenes_code)

print("Assembled pieces/beehive_fence/src/scenes.js successfully!")
