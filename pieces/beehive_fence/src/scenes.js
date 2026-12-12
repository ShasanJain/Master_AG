// =====================================================================
//  pieces/beehive_fence/src/scenes.js
//  Full 15-Shot 2D Explainer Animation — The Elephant Beehive Fence
//  Exact match to reference YouTube Short video framing and camera staging
// =====================================================================

const CAPTIONS = [
  {
    "text": "She hung",
    "t0": 0,
    "t1": 0.64
  },
  {
    "text": "beehives on",
    "t0": 0.64,
    "t1": 1.2
  },
  {
    "text": "a wire",
    "t0": 1.2,
    "t1": 1.54
  },
  {
    "text": "all the",
    "t0": 1.54,
    "t1": 1.92
  },
  {
    "text": "way around",
    "t0": 1.92,
    "t1": 2.3
  },
  {
    "text": "a farm",
    "t0": 2.3,
    "t1": 2.62
  },
  {
    "text": "in Africa.",
    "t0": 2.62,
    "t1": 3.08
  },
  {
    "text": "And what",
    "t0": 3.66,
    "t1": 4.02
  },
  {
    "text": "happened next",
    "t0": 4.02,
    "t1": 4.54
  },
  {
    "text": "changed",
    "t0": 4.54,
    "t1": 4.86
  },
  {
    "text": "elephant",
    "t0": 4.86,
    "t1": 5.1
  },
  {
    "text": "conservation",
    "t0": 5.1,
    "t1": 5.56
  },
  {
    "text": "forever.",
    "t0": 5.56,
    "t1": 6.16
  },
  {
    "text": "Every night,",
    "t0": 6.7,
    "t1": 7.26
  },
  {
    "text": "hungry",
    "t0": 7.44,
    "t1": 7.7
  },
  {
    "text": "elephants",
    "t0": 7.7,
    "t1": 8.02
  },
  {
    "text": "would walk",
    "t0": 8.02,
    "t1": 8.48
  },
  {
    "text": "out of",
    "t0": 8.48,
    "t1": 8.78
  },
  {
    "text": "the park",
    "t0": 8.78,
    "t1": 9.06
  },
  {
    "text": "and raid",
    "t0": 9.06,
    "t1": 9.42
  },
  {
    "text": "the crops.",
    "t0": 9.42,
    "t1": 9.92
  },
  {
    "text": "Local farmers",
    "t0": 11.04,
    "t1": 11.58
  },
  {
    "text": "tried",
    "t0": 11.58,
    "t1": 11.8
  },
  {
    "text": "everything to",
    "t0": 11.8,
    "t1": 12.32
  },
  {
    "text": "stop them:",
    "t0": 12.32,
    "t1": 12.86
  },
  {
    "text": "firecrackers,",
    "t0": 13.08,
    "t1": 13.42
  },
  {
    "text": "bright",
    "t0": 13.9,
    "t1": 13.94
  },
  {
    "text": "lights,",
    "t0": 13.94,
    "t1": 14.28
  },
  {
    "text": "banging",
    "t0": 14.64,
    "t1": 14.72
  },
  {
    "text": "drums.",
    "t0": 14.72,
    "t1": 15.14
  },
  {
    "text": "Nothing",
    "t0": 15.78,
    "t1": 15.98
  },
  {
    "text": "worked.",
    "t0": 15.98,
    "t1": 16.44
  },
  {
    "text": "The elephants",
    "t0": 17.28,
    "t1": 17.66
  },
  {
    "text": "just ignored",
    "t0": 17.66,
    "t1": 18.22
  },
  {
    "text": "them.",
    "t0": 18.22,
    "t1": 18.96
  },
  {
    "text": "Until a",
    "t0": 19.7,
    "t1": 20.24
  },
  {
    "text": "scientist",
    "t0": 20.24,
    "t1": 20.38
  },
  {
    "text": "named Doctor",
    "t0": 20.38,
    "t1": 21.28
  },
  {
    "text": "Lucy King",
    "t0": 21.28,
    "t1": 21.54
  },
  {
    "text": "noticed",
    "t0": 21.54,
    "t1": 21.82
  },
  {
    "text": "something",
    "t0": 21.82,
    "t1": 22.18
  },
  {
    "text": "unusual.",
    "t0": 22.18,
    "t1": 22.62
  },
  {
    "text": "She noticed",
    "t0": 22.88,
    "t1": 23.46
  },
  {
    "text": "that",
    "t0": 23.46,
    "t1": 23.64
  },
  {
    "text": "elephants",
    "t0": 23.64,
    "t1": 23.84
  },
  {
    "text": "would run",
    "t0": 23.84,
    "t1": 24.28
  },
  {
    "text": "away from",
    "t0": 24.28,
    "t1": 24.66
  },
  {
    "text": "the sound",
    "t0": 24.66,
    "t1": 24.98
  },
  {
    "text": "of angry",
    "t0": 24.98,
    "t1": 25.36
  },
  {
    "text": "bees.",
    "t0": 25.36,
    "t1": 25.74
  },
  {
    "text": "So she",
    "t0": 26.3,
    "t1": 26.78
  },
  {
    "text": "built a",
    "t0": 26.78,
    "t1": 27.16
  },
  {
    "text": "simple fence",
    "t0": 27.16,
    "t1": 27.62
  },
  {
    "text": "using wooden",
    "t0": 27.62,
    "t1": 28.24
  },
  {
    "text": "posts and",
    "t0": 28.24,
    "t1": 28.78
  },
  {
    "text": "suspended",
    "t0": 28.78,
    "t1": 29.12
  },
  {
    "text": "beehives",
    "t0": 29.12,
    "t1": 29.52
  },
  {
    "text": "connected by",
    "t0": 29.52,
    "t1": 30.18
  },
  {
    "text": "a single",
    "t0": 30.18,
    "t1": 30.56
  },
  {
    "text": "wire.",
    "t0": 30.56,
    "t1": 31.2
  },
  {
    "text": "When an",
    "t0": 32.3,
    "t1": 32.5
  },
  {
    "text": "elephant",
    "t0": 32.5,
    "t1": 32.66
  },
  {
    "text": "walks into",
    "t0": 32.66,
    "t1": 33.2
  },
  {
    "text": "the wire...",
    "t0": 33.2,
    "t1": 33.82
  },
  {
    "text": "The hives",
    "t0": 34.7,
    "t1": 35.04
  },
  {
    "text": "swing...",
    "t0": 35.04,
    "t1": 35.94
  },
  {
    "text": "Disturbing",
    "t0": 37.06,
    "t1": 37.28
  },
  {
    "text": "thousands of",
    "t0": 37.28,
    "t1": 37.94
  },
  {
    "text": "bees inside.",
    "t0": 37.94,
    "t1": 38.76
  },
  {
    "text": "Elephants",
    "t0": 39.74,
    "t1": 40.02
  },
  {
    "text": "have super",
    "t0": 40.02,
    "t1": 40.52
  },
  {
    "text": "sensitive",
    "t0": 40.52,
    "t1": 40.82
  },
  {
    "text": "skin around",
    "t0": 40.82,
    "t1": 41.4
  },
  {
    "text": "their eyes",
    "t0": 41.4,
    "t1": 41.74
  },
  {
    "text": "and trunks,",
    "t0": 41.74,
    "t1": 42.16
  },
  {
    "text": "and they",
    "t0": 42.16,
    "t1": 42.68
  },
  {
    "text": "hate being",
    "t0": 42.68,
    "t1": 43.16
  },
  {
    "text": "stung.",
    "t0": 43.16,
    "t1": 43.64
  },
  {
    "text": "The result?",
    "t0": 45.44,
    "t1": 45.94
  },
  {
    "text": "Elephants",
    "t0": 47,
    "t1": 47.16
  },
  {
    "text": "turned around",
    "t0": 47.16,
    "t1": 47.74
  },
  {
    "text": "and ran",
    "t0": 47.74,
    "t1": 48.04
  },
  {
    "text": "away eighty",
    "t0": 48.04,
    "t1": 48.6
  },
  {
    "text": "percent of",
    "t0": 48.6,
    "t1": 49.02
  },
  {
    "text": "the time.",
    "t0": 49.02,
    "t1": 49.52
  },
  {
    "text": "The farmers'",
    "t0": 50.66,
    "t1": 51.16
  },
  {
    "text": "crops were",
    "t0": 51.38,
    "t1": 51.62
  },
  {
    "text": "completely",
    "t0": 51.62,
    "t1": 51.94
  },
  {
    "text": "protected.",
    "t0": 51.94,
    "t1": 52.4
  },
  {
    "text": "And the",
    "t0": 53.86,
    "t1": 54.44
  },
  {
    "text": "best part:",
    "t0": 54.44,
    "t1": 54.96
  },
  {
    "text": "the farmers",
    "t0": 55.2,
    "t1": 55.52
  },
  {
    "text": "collected the",
    "t0": 55.52,
    "t1": 56.2
  },
  {
    "text": "honey and",
    "t0": 56.2,
    "t1": 56.5
  },
  {
    "text": "sold it",
    "t0": 56.5,
    "t1": 56.82
  },
  {
    "text": "for extra",
    "t0": 56.82,
    "t1": 57.2
  },
  {
    "text": "income.",
    "t0": 57.2,
    "t1": 57.52
  }
];

function getActiveCaption(t) {
  for (const c of CAPTIONS) {
    if (t >= c.t0 && t < c.t1) {
      const prog = (t - c.t0) / Math.max(0.01, c.t1 - c.t0);
      return { text: c.text, progress: prog };
    }
  }
  return null;
}

function overlayCaption(t) {
  const cap = getActiveCaption(t);
  if (cap) {
    ctx.save();
    screen();
    drawExplainerCaption(ctx, cap.text, cap.progress, 1380);
    ctx.restore();
  }
}

// --- Individual Shot Draw Functions ---

// Shot 1: 0.0s - 3.5s — Medium Close-Up: Dr. Lucy King Introducing Fence (frame_001)
function drawShot1(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 320, 700, 480, 180, 'day');
  drawAfricanMesa(ctx, 880, 720, 420, 160, 'day');
  drawPuffyClouds(ctx, 240, 240, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 180, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 120, 800, 0.9, 'day');
  drawAcaciaTree(ctx, 960, 780, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Background perspective maize field
  drawMaizeField(ctx, 720, 'day');

  // Wooden post on the left behind Lucy's right shoulder (frame_001)
  drawWoodenPost(ctx, 220, 1420, 56, 680, 'day');

  // Horizontal catenary wire
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 920);
  ctx.lineTo(1080, 920);
  ctx.stroke();

  // Suspended Kenyan beehive box on right (frame_001)
  const hiveSwing = Math.sin(t * 3.5) * 0.03;
  drawBeehive(ctx, 780, 990, 1.85, hiveSwing, 'day');

  // Dr. Lucy King in medium close-up, pointing right at beehive
  const lucyBob = Math.sin(t * 8) * 3;
  drawScientist(ctx, 380, 1350, 2.25, { mood: 'talk', armPose: 'point', bob: lucyBob });

  overlayCaption(t);
}

// Shot 2: 3.5s - 6.5s — Lucy King & Skeptical Farmer: "Conservation Changed Forever" (frame_002 -> frame_005)
function drawShot2(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 300, 680, 520, 190, 'day');
  drawAfricanMesa(ctx, 880, 700, 440, 170, 'day');
  drawPuffyClouds(ctx, 540, 200, 1.4, '#ffffff');
  drawAcaciaTree(ctx, 940, 780, 1.05, 'day');
  drawSavannahGround(ctx, W, H, 760, 'day');

  drawMaizeField(ctx, 700, 'day');

  // Fence wire running across behind characters
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 890);
  ctx.lineTo(1080, 890);
  ctx.stroke();

  if (t < 4.8) {
    // Frame 002: Lucy flanked by two hanging beehives
    drawBeehive(ctx, 160, 940, 1.5, Math.sin(t * 2.5) * 0.03, 'day');
    drawBeehive(ctx, 880, 940, 1.5, -Math.sin(t * 2.5) * 0.03, 'day');
    const lucyBob = Math.sin(t * 9) * 4;
    drawScientist(ctx, 540, 1320, 2.2, { mood: 'smile', armPose: 'idle', bob: lucyBob });
  } else {
    // Frame 005: Lucy (left, smiling) and Farmer (right, skeptical side-eye)
    drawBeehive(ctx, 540, 930, 1.4, Math.sin(t * 2.5) * 0.03, 'day');
    const lucyBob = Math.sin(t * 8) * 3;
    drawScientist(ctx, 300, 1340, 2.15, { mood: 'smile', armPose: 'idle', bob: lucyBob });
    const farmerBob = Math.sin(t * 8 + 1) * 3;
    drawFarmer(ctx, 780, 1340, 2.15, { variant: 'red', mood: 'skeptical', bob: farmerBob });
  }

  overlayCaption(t);
}

// Shot 3: 6.5s - 10.75s — Wide Aerial Crane: Rectangular Farm Perimeter (frame_003)
function drawShot3(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 220, 580, 520, 200, 'day');
  drawAfricanMesa(ctx, 860, 600, 560, 220, 'day');
  drawPuffyClouds(ctx, 420, 180, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 140, 720, 0.95, 'day');
  drawAcaciaTree(ctx, 980, 700, 1.05, 'day');

  // African round thatched mud hut on right (frame_003)
  drawMudHut(ctx, 880, 680, 1.25, 'day');

  drawSavannahGround(ctx, W, H, 660, 'day');

  // Wide perspective maize rectangle enclosing the entire farm
  ctx.save();
  ctx.fillStyle = 'rgba(76, 175, 80, 0.22)';
  ctx.beginPath();
  ctx.moveTo(180, 700); ctx.lineTo(900, 700); ctx.lineTo(980, 940); ctx.lineTo(100, 940);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dense field of corn stalks
  for (let r = 0; r < 4; r++) {
    const count = 14 + r * 2;
    for (let c = 0; c < count; c++) {
      const my = 710 + r * 60;
      const mx = 160 - r * 20 + c * (55 + r * 4);
      drawMaizeStalk(ctx, mx, my, 0.38 + r * 0.12, true, 'day');
    }
  }

  // Perimeter fence surrounding the farm (3 posts, 2 suspended hives)
  drawWoodenPost(ctx, 140, 980, 32, 260, 'day');
  drawWoodenPost(ctx, 540, 990, 36, 270, 'day');
  drawWoodenPost(ctx, 940, 980, 32, 260, 'day');

  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, 860); ctx.lineTo(540, 870); ctx.lineTo(1000, 860);
  ctx.stroke();

  drawBeehive(ctx, 330, 900, 1.0, Math.sin(t * 3) * 0.04, 'day');
  drawBeehive(ctx, 750, 900, 1.0, -Math.sin(t * 3) * 0.04, 'day');

  // Lucy King standing in center by fence (frame_003)
  drawScientist(ctx, 540, 1140, 1.45, { mood: 'talk', armPose: 'idle' });

  overlayCaption(t);
}

// Shot 4: 10.75s - 15.5s — Farmers Try Everything / Elephant Harassed (frame_006 -> frame_014)
function drawShot4(t) {
  if (t < 13.0) {
    // Part A: High-angle wide shot: Wooden arrow sign & farmer in purple beanie (frame_006)
    drawSavannahSky(ctx, W, H, 'day');
    drawAfricanMesa(ctx, 280, 620, 520, 190, 'day');
    drawAfricanMesa(ctx, 880, 640, 480, 180, 'day');
    drawAcaciaTree(ctx, 120, 740, 0.9, 'day');
    drawAcaciaTree(ctx, 960, 720, 1.0, 'day');
    drawSavannahGround(ctx, W, H, 700, 'day');

    // Sparse crop patches
    for (let i = 0; i < 8; i++) {
      drawMaizeStalk(ctx, 420 + i * 45, 820, 0.55, true, 'day');
    }

    // Wooden arrow sign on left
    drawDirectionalSign(ctx, 280, 1040, 1.35);

    // Farmer in purple beanie holding walking staff
    const fBob = Math.sin(t * 6) * 3;
    drawFarmer(ctx, 520, 1060, 1.45, { variant: 'beanie', mood: 'skeptical', holdStaff: true, bob: fBob });
  } else {
    // Part B: Night view of tired elephant poked with spears (frame_014, frame_016)
    drawSavannahSky(ctx, W, H, 'night');
    drawAcaciaTree(ctx, 160, 780, 0.9, 'night');
    drawAcaciaTree(ctx, 920, 760, 1.0, 'night');
    drawSavannahGround(ctx, W, H, 760, 'night');

    // Night corn stalks in background
    drawMaizeField(ctx, 700, 'night');

    // Frontal view of sad elephant
    const elShake = Math.sin(t * 8) * 3;
    drawElephantFrontal(ctx, 540, 1050, 1.75, { mode: 'night', eyeMood: 'sad', t });

    // Poking spears entering from bottom left and right (frame_014, frame_016)
    const poke = Math.sin(t * 12) * 20;
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(40, 1320 + poke); ctx.lineTo(340, 1160 + poke * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#ecf0f1';
    ctx.beginPath();
    ctx.moveTo(340, 1160 + poke * 0.5); ctx.lineTo(380, 1140 + poke * 0.5); ctx.lineTo(330, 1180 + poke * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1040, 1320 - poke); ctx.lineTo(740, 1160 - poke * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(740, 1160 - poke * 0.5); ctx.lineTo(700, 1140 - poke * 0.5); ctx.lineTo(750, 1180 - poke * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  overlayCaption(t);
}

// Shot 5: 15.5s - 19.5s — Night Crop Raid: Elephant Feasting on Sweetcorn (frame_011)
function drawShot5(t) {
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 160, 740, 0.95, 'night');
  drawAcaciaTree(ctx, 920, 720, 1.05, 'night');
  drawAfricanMesa(ctx, 540, 680, 580, 200, 'night');
  drawSavannahGround(ctx, W, H, 750, 'night');

  // Night maize stalks surrounding elephant
  drawMaizeField(ctx, 690, 'night');

  // Massive side-view elephant chewing sweetcorn (scale 2.35, frame_011)
  const chewBob = Math.sin(t * 10) * 4;
  drawElephant(ctx, 480, 1300 + chewBob, 2.35, {
    mode: 'night',
    t,
    walking: false,
    eyeState: 'happy',
    holdCorn: true
  });

  overlayCaption(t);
}

// Shot 6: 19.5s - 22.75s — Dr. Lucy King Studies Elephant Behavior (frame_046)
function drawShot6(t) {
  drawSavannahSky(ctx, W, H, 'sunset');
  drawAfricanMesa(ctx, 360, 680, 520, 190, 'sunset');
  drawAfricanMesa(ctx, 900, 700, 460, 170, 'sunset');
  drawPuffyClouds(ctx, 480, 200, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 940, 760, 1.0, 'sunset');
  drawSavannahGround(ctx, W, H, 750, 'sunset');

  drawMaizeField(ctx, 690, 'sunset');

  // Post & wire behind Lucy
  drawWoodenPost(ctx, 200, 1380, 54, 640, 'sunset');
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();

  // Suspended beehive on right
  drawBeehive(ctx, 840, 960, 1.6, Math.sin(t * 2.5) * 0.03, 'sunset');

  // Lucy King in medium close-up, observant expression (frame_046)
  const lucyBob = Math.sin(t * 7) * 3;
  drawScientist(ctx, 450, 1350, 2.3, { mood: 'talk', armPose: 'idle', bob: lucyBob });

  overlayCaption(t);
}

// Shot 7: 22.75s - 26.25s — Elephants Flee the Buzz of Angry Bees
function drawShot7(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 280, 700, 520, 190, 'day');
  drawAfricanMesa(ctx, 860, 720, 460, 170, 'day');
  drawPuffyClouds(ctx, 340, 220, 1.2, '#ffffff');
  drawAcaciaTree(ctx, 160, 800, 0.9, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Distant elephant running away to the right
  const elX = 640 + ((t - 22.75) / 3.5) * 220;
  drawElephant(ctx, elX, 1080, 1.2, { mode: 'day', t, running: true, eyeState: 'panic' });

  // Close-up angry bee buzzing in foreground
  const beeX = 360 + Math.sin(t * 14) * 50;
  const beeY = 960 + Math.cos(t * 12) * 35;
  drawBee(ctx, beeX, beeY, 3.2, 0.2, Math.sin(t * 40));

  overlayCaption(t);
}

// Shot 8: 26.25s - 32.0s — Building Posts, Wire & Suspended Beehives (frame_018 -> frame_024 -> frame_028)
function drawShot8(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 320, 680, 520, 190, 'day');
  drawAfricanMesa(ctx, 880, 700, 460, 170, 'day');
  drawPuffyClouds(ctx, 420, 200, 1.3, '#ffffff');
  drawSavannahGround(ctx, W, H, 760, 'day');

  drawMaizeField(ctx, 700, 'day');

  if (t < 28.2) {
    // Phase 1: 3 wooden posts planted in a row, Lucy pointing (frame_018)
    drawWoodenPost(ctx, 100, 1340, 50, 600, 'day');
    drawWoodenPost(ctx, 540, 1340, 50, 600, 'day');
    drawWoodenPost(ctx, 980, 1340, 50, 600, 'day');
    const lucyBob = Math.sin(t * 8) * 3;
    drawScientist(ctx, 300, 1320, 2.1, { mood: 'talk', armPose: 'point', bob: lucyBob });
  } else if (t < 30.2) {
    // Phase 2: Farmer in purple beanie & orange tunic smiling proudly (frame_024)
    drawWoodenPost(ctx, 240, 1360, 52, 620, 'day');
    ctx.strokeStyle = PAL.wireColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
    ctx.stroke();
    drawBeehive(ctx, 820, 960, 1.6, Math.sin(t * 3) * 0.03, 'day');
    const farmerBob = Math.sin(t * 8) * 3;
    drawFarmer(ctx, 500, 1320, 2.1, { variant: 'orange', mood: 'laugh', bob: farmerBob });
  } else {
    // Phase 3: Farmer in straw hat with hoe over shoulder (frame_028)
    drawWoodenPost(ctx, 780, 1360, 52, 620, 'day');
    ctx.strokeStyle = PAL.wireColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
    ctx.stroke();
    drawBeehive(ctx, 220, 960, 1.6, Math.sin(t * 3) * 0.03, 'day');
    const farmerBob = Math.sin(t * 8) * 3;
    drawFarmer(ctx, 480, 1320, 2.1, { variant: 'red', mood: 'skeptical', holdHoe: true, bob: farmerBob });
  }

  overlayCaption(t);
}

// Shot 9: 32.0s - 34.5s — Stung Farmer Gag: Massive Red Swollen Nose (frame_031)
function drawShot9(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAcaciaTree(ctx, 140, 780, 0.9, 'day');
  drawAcaciaTree(ctx, 940, 760, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 760, 'day');

  drawMaizeField(ctx, 700, 'day');

  // Wire & beehive behind farmer
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();
  drawBeehive(ctx, 540, 940, 1.5, Math.sin(t * 4) * 0.04, 'day');

  // Farmer in straw hat with giant red nose & flailing arms (frame_031)
  const panicShake = Math.sin(t * 26) * 5;
  drawFarmer(ctx, 540 + panicShake, 1340, 2.35, { variant: 'red', mood: 'stung' });

  // Ring of bees buzzing in circle around his straw hat
  for (let b = 0; b < 10; b++) {
    const bAng = t * 10 + b * (Math.PI * 2 / 10);
    const bx = 540 + Math.cos(bAng) * 110;
    const by = 860 + Math.sin(bAng) * 35;
    drawBee(ctx, bx, by, 1.0, bAng, Math.sin(t * 30 + b));
  }

  overlayCaption(t);
}

// Shot 10: 34.5s - 36.75s — Night Wire Impact & Swinging Hives (frame_037, frame_039)
function drawShot10(t) {
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 200, 740, 0.95, 'night');
  drawMudHut(ctx, 840, 720, 1.15, 'night');
  drawSavannahGround(ctx, W, H, 740, 'night');

  // Night cornfield in background
  drawMaizeField(ctx, 680, 'night');

  // Angled perspective fence receding into distance with swinging hives
  drawAngledFence(ctx, t, 'night');

  overlayCaption(t);
}

// Shot 11: 36.75s - 39.5s — Swarm of Thousands of Bees Bursts Out (frame_040, frame_041)
function drawShot11(t) {
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 920, 720, 1.0, 'night');
  drawSavannahGround(ctx, W, H, 760, 'night');

  drawMaizeField(ctx, 700, 'night');

  // Fence wire running across
  ctx.strokeStyle = '#44567a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 900); ctx.lineTo(1080, 900);
  ctx.stroke();

  // Close-up swinging hive on wire
  const swing = Math.sin(t * 12) * 0.12;
  drawBeehive(ctx, 540, 960, 2.1, swing, 'night');

  // Erupting cloud of 30+ glowing bees bursting from the slit
  const swarmProg = (t - 36.75) / 2.75;
  for (let i = 0; i < 32; i++) {
    const spread = (i * 137.5) * Math.PI / 180;
    const dist = 30 + (i * 12) * Math.min(1.0, swarmProg * 1.8);
    const bx = 540 + Math.cos(spread) * dist * 1.3;
    const by = 980 - Math.abs(Math.sin(spread)) * dist * 1.8 + Math.sin(t * 20 + i) * 15;
    drawBee(ctx, bx, by, 1.1 + (i % 3) * 0.2, spread, Math.sin(t * 35 + i));
  }

  overlayCaption(t);
}

// Shot 12: 39.5s - 45.25s — Frontal Elephant in Pain: Stung Eyes & Trunk (frame_042)
function drawShot12(t) {
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 160, 760, 0.95, 'night');
  drawMudHut(ctx, 880, 740, 1.1, 'night');
  drawSavannahGround(ctx, W, H, 760, 'night');

  drawMaizeField(ctx, 700, 'night');

  // Wire passing horizontally in front of elephant's chest
  ctx.strokeStyle = '#44567a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 1160); ctx.lineTo(1080, 1160);
  ctx.stroke();

  // Frontal elephant head & flapping ears in pain distress (frame_042)
  drawElephantFrontal(ctx, 540, 980, 2.1, { mode: 'night', eyeMood: 'stung', shake: true, t });

  // Swarm of bees attacking the forehead and trunk
  for (let i = 0; i < 16; i++) {
    const bAng = t * 12 + i * (Math.PI * 2 / 16);
    const bx = 540 + Math.cos(bAng) * (70 + (i % 4) * 20);
    const by = 820 + Math.sin(bAng) * (50 + (i % 3) * 25);
    drawBee(ctx, bx, by, 1.2, bAng, Math.sin(t * 30 + i));
  }

  // Yellow starburst sting flashes
  if (Math.sin(t * 18) > 0.3) {
    ctx.fillStyle = '#f1c40f';
    for (let s = 0; s < 3; s++) {
      const sx = 480 + (s % 2) * 120;
      const sy = 940 + s * 30;
      ctx.beginPath();
      ctx.arc(sx, sy, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  overlayCaption(t);
}

// Shot 13: 45.25s - 50.5s — Elephants Fleeing: Stampede Across Savannah (frame_050)
function drawShot13(t) {
  drawSavannahSky(ctx, W, H, 'sunset');
  drawAfricanMesa(ctx, 260, 680, 520, 190, 'sunset');
  drawAfricanMesa(ctx, 860, 700, 480, 180, 'sunset');
  drawAcaciaTree(ctx, 160, 780, 0.9, 'sunset');
  drawAcaciaTree(ctx, 920, 760, 1.0, 'sunset');
  drawSavannahGround(ctx, W, H, 760, 'sunset');

  // Small blue watering hole in background
  ctx.fillStyle = '#5dade2';
  ctx.beginPath();
  ctx.ellipse(420, 960, 120, 32, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Two elephants galloping in full retreat towards the right (frame_050)
  const runProg = (t - 45.25) / 5.25;
  const leadX = 260 + runProg * 750;

  // Elephant 1 (Leader, foreground right)
  drawElephant(ctx, leadX, 1220, 1.85, { mode: 'day', t, running: true, eyeState: 'panic', facing: 'right' });

  // Elephant 2 (Follower, slightly back)
  drawElephant(ctx, leadX - 220, 1180, 1.55, { mode: 'day', t: t + 0.3, running: true, eyeState: 'panic', facing: 'right' });

  // Dust puff clouds behind their feet
  ctx.fillStyle = 'rgba(216, 155, 88, 0.45)';
  for (let d = 0; d < 5; d++) {
    ctx.beginPath();
    ctx.arc(leadX - 280 + d * 55, 1220, 34 + d * 8, 0, Math.PI * 2);
    ctx.fill();
  }

  overlayCaption(t);
}

// Shot 14: 50.5s - 54.0s — Chalkboard Triumph: 2 Years Later, Only 1 (frame_054)
function drawShot14(t) {
  drawSavannahSky(ctx, W, H, 'sunset');
  drawPuffyClouds(ctx, 320, 200, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 160, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 940, 760, 1.0, 'sunset');
  drawSavannahGround(ctx, W, H, 760, 'sunset');

  drawMaizeField(ctx, 700, 'sunset');

  // Background fence
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();

  // Free-standing chalkboard easel with legs (exact match to frame_054)
  drawChalkboardEasel(ctx, 540, 940, 640, 420);

  // Lucy King smiling proudly on left (scale 2.05, frame_054)
  const lucyBob = Math.sin(t * 6) * 3;
  drawScientist(ctx, 220, 1340, 2.05, { mood: 'smile', armPose: 'idle', bob: lucyBob });

  // Kenyan Farmer laughing with joyous open smile on right (scale 2.05, frame_054)
  const farmerBob = Math.sin(t * 6 + 1) * 3;
  drawFarmer(ctx, 860, 1340, 2.05, { variant: 'red', mood: 'laugh', bob: farmerBob });

  overlayCaption(t);
}

// Shot 15: 54.0s - 59.75s — Elephant Walking Peacefully in Daylight / Honey Harvest (frame_058)
function drawShot15(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 300, 700, 520, 190, 'day');
  drawAfricanMesa(ctx, 860, 720, 460, 170, 'day');
  drawPuffyClouds(ctx, 260, 200, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 160, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 140, 800, 0.9, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Lush protected maize field behind fence
  drawMaizeField(ctx, 720, 'day');

  // Fence with beehives
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();
  drawBeehive(ctx, 880, 950, 1.4, Math.sin(t * 3) * 0.04, 'day');

  // Elephant walking away to the left in daylight (frame_058)
  const walkProg = (t - 54.0) / 5.75;
  const elX = 720 - walkProg * 320;
  drawElephant(ctx, elX, 1260, 2.1, { mode: 'day', t, walking: true, eyeState: 'suspicious', facing: 'left' });

  // Two little bees buzzing near its rear/fence (frame_058)
  drawBee(ctx, elX + 180, 1060, 1.1, 0.3, Math.sin(t * 30));
  drawBee(ctx, elX + 210, 1090, 1.0, -0.2, Math.sin(t * 30 + 1));

  // Honey jar with golden honey in foreground right
  drawHoneyJar(ctx, 160, 1340, 1.35);

  overlayCaption(t);
}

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
  '#897999', // shot 6 (sunset)
  '#7ec0ee', // shot 7
  '#7ec0ee', // shot 8
  '#7ec0ee', // shot 9
  '#0a1128', // shot 10
  '#0a1128', // shot 11
  '#0a1128', // shot 12
  '#897999', // shot 13 (sunset)
  '#897999', // shot 14 (sunset)
  '#7ec0ee'  // shot 15
];
