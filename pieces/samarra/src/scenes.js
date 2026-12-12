// =====================================================================
//  SCENES — Appointment in Samarra (Crosshatch Ink on Warm Paper)
//  World coordinates: 1080 x 1920. Time: TT on 2s.
//  Multi-Frame Kinematic Cycles: 4-Frame Arabian Gallop, Servant Stumble,
//  Pendulum Lanterns, Bouncing Fruit Physics, Fluid Incense, and Torch Cycles.
// =====================================================================

// ---------------------------------------------------------------------
//  PROPS & KINEMATIC ANIMATION HELPERS
// ---------------------------------------------------------------------

// Hanging pierced brass filigree lantern with pendulum harmonic sway
function drawAnimatedLantern(x, y, r, key, phase = 0) {
  // Pendulum oscillation
  const swing = Math.sin(TT * 2.2 + phase) * 0.09;
  ctx.save();
  ctx.translate(x, y - 120);
  ctx.rotate(swing);

  // Chain links
  ink([[0, 0], [0, 80]], { w: 2.2, color: C.ink, key: key + '_ch' });
  for (let cy = 10; cy < 80; cy += 18) {
    paint(ellipsePts(0, cy, 5, 8, 0, 12), { fill: C.paper, line: C.ink, w: 1.8, key: key + '_lnk_' + cy });
  }

  // Cap & dome
  paint(arcPts(0, 95, r * 0.7, Math.PI, 0, 16), { fill: C.woodD, line: C.ink, w: 2.4, key: key + '_cap' });

  // Glowing hexagonal glass body
  const P = [
    [-r * 0.6, 95], [r * 0.6, 95],
    [r * 0.85, 95 + r * 0.7], [r * 0.45, 95 + r * 1.4],
    [-r * 0.45, 95 + r * 1.4], [-r * 0.85, 95 + r * 0.7]
  ];
  paint(P, {
    fill: C.yellowL, line: C.ink, w: 2.8, key: key + '_glass',
    tex: [
      { k: 'hatch', a: 0.8, gap: 5, al: 0.35, c: C.orange },
      { k: 'pencil', c: C.yellow, al: 0.6, per: 40 }
    ]
  });

  // Flickering candle flame
  const flameWobble = Math.sin(TT * 14 + phase) * 2;
  paint(ellipsePts(flameWobble, 95 + r * 0.5, 7, 16, 0, 12), { fill: C.orange, line: C.red, w: 1.5, key: key + '_flm' });

  // Pierced metal filigree ribs
  ink([[-r * 0.7, 95 + r * 0.6], [r * 0.7, 95 + r * 0.6]], { w: 2, color: C.ink, key: key + '_b1' });
  ink([[0, 95], [0, 95 + r * 1.4]], { w: 2, color: C.ink, key: key + '_b2' });
  paint(ellipsePts(0, 95 + r * 1.55, 7, 12, 0, 12), { fill: C.woodD, line: C.ink, w: 2, key: key + '_drop' });

  ctx.restore();
}

// Burlap spice sack with mounded fragrant powder
function drawSpiceSack(x, y, w, h, powderColor, spiceName, key) {
  paint(ellipsePts(x + 10, y + h + 10, w * 0.65, 22, 0, 24), { fill: 'rgba(58,36,23,0.3)', line: false, key: key + '_sh', tex: [{ k: 'hatch', a: 0.8, gap: 4, al: 0.5 }] });
  const sackPts = [
    [x - w * 0.5, y + 30], [x - w * 0.55, y + h * 0.6], [x - w * 0.45, y + h],
    [x + w * 0.45, y + h], [x + w * 0.55, y + h * 0.6], [x + w * 0.5, y + 30]
  ];
  paint(sackPts, {
    fill: C.wood, line: C.ink, w: 3, key: key + '_burlap',
    tex: [
      { k: 'cross', c: C.woodD, al: 0.45, gap: 6 },
      { k: 'pencil', c: C.woodL, al: 0.3, per: 60 }
    ]
  });
  paint(rrectPts(x - w * 0.52, y + 16, w * 1.04, 28, 12), { fill: C.woodL, line: C.ink, w: 2.4, key: key + '_rim' });
  const domePts = arcPts(x, y + 24, w * 0.46, Math.PI, 0, 18, 0.7);
  paint(domePts, {
    fill: powderColor, line: C.ink, w: 2.5, key: key + '_powder',
    tex: [
      { k: 'stipple', c: C.ink, al: 0.5, n: 80, r: 1.5 },
      { k: 'pencil', c: '#ffffff', al: 0.35, per: 30 }
    ]
  });
  paint(rrectPts(x + w * 0.1, y - 20, 16, 50, 4), { fill: C.woodD, line: C.ink, w: 2, key: key + '_scoop' });
  if (spiceName) {
    handText(spiceName, x - handW(spiceName, 22) / 2, y + h * 0.6, 22, C.ink, { key: key + '_lbl' });
  }
}

// Persian / Kilim woven carpet hanging from a market stall
function drawHangingRug(x, y, w, h, baseColor, borderColor, key) {
  paint(rrectPts(x - w * 0.05, y - 10, w * 1.1, 14, 6), { fill: C.woodD, line: C.ink, w: 2.2, key: key + '_rod' });
  paint(box(x, y, w, h), {
    fill: baseColor, line: C.ink, w: 2.8, key: key + '_body',
    tex: [
      { k: 'cross', c: borderColor, al: 0.5, gap: 7 },
      { k: 'hatch', a: 0.4, gap: 5, al: 0.3 }
    ]
  });
  paint(box(x + 16, y + 16, w - 32, h - 32), { fill: 'transparent', line: borderColor, w: 2.2, key: key + '_bdr' });
  for (let my = y + 60; my < y + h - 50; my += 80) {
    const dia = [
      [x + w / 2, my - 28], [x + w / 2 + 32, my],
      [x + w / 2, my + 28], [x + w / 2 - 32, my]
    ];
    paint(dia, { fill: borderColor, line: C.ink, w: 2, key: key + '_dia_' + my });
  }
  ctx.save();
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let fx = x + 4; fx < x + w; fx += 10) {
    ctx.moveTo(fx, y + h);
    ctx.lineTo(fx + RNG('fr', key, fx).n(3), y + h + 24);
  }
  ctx.stroke();
  ctx.restore();
}

// Terracotta amphora vase
function drawAmphora(x, y, r, h, key) {
  paint(ellipsePts(x + 8, y + h + 6, r * 0.8, 16, 0, 18), { fill: 'rgba(58,36,23,0.3)', line: false, key: key + '_sh' });
  paint(ellipsePts(x, y + h * 0.55, r, h * 0.4, 0, 32), {
    fill: C.terra, line: C.ink, w: 2.6, key: key + '_belly',
    tex: [
      { k: 'hatch', a: 0.8, gap: 5, al: 0.4, c: C.orangeD },
      { k: 'pencil', c: C.cream, al: 0.35, per: 50 }
    ]
  });
  paint(rrectPts(x - r * 0.35, y, r * 0.7, h * 0.3, 4), { fill: C.terra, line: C.ink, w: 2.4, key: key + '_neck' });
  paint(ellipsePts(x, y, r * 0.45, 12, 0, 16), { fill: C.orangeD, line: C.ink, w: 2, key: key + '_lip' });
  ink([[x - r * 0.35, y + 25], [x - r * 0.9, y + 50], [x - r * 0.8, y + 100], [x - r * 0.5, y + 120]], { w: 3, color: C.ink, key: key + '_hL' });
  ink([[x + r * 0.35, y + 25], [x + r * 0.9, y + 50], [x + r * 0.8, y + 100], [x + r * 0.5, y + 120]], { w: 3, color: C.ink, key: key + '_hR' });
}

// ---------------------------------------------------------------------
//  LIVE SYNCHRONIZED NARRATION (Zero-Spoiler Word-Timed Display)
// ---------------------------------------------------------------------
function drawLiveNarration() {
  if (typeof VOICE === 'undefined' || !VOICE || !VOICE.lines) return;
  for (const line of VOICE.lines) {
    if (TT < line.t0 - 0.1 || TT > line.t1 + 0.3) continue;
    const words = line.words || [];
    if (!words.length) continue;

    // Chunk words strictly on punctuation clause boundaries and audible pauses
    const chunks = [];
    let cur = [];
    let curLen = 0;
    for (let wi = 0; wi < words.length; wi++) {
      const w = words[wi];
      const wText = w.w || '';
      cur.push(w);
      curLen += wText.length + 1;
      const isPunct = /[,.?!:;—…'"]$/.test(wText) || wText.endsWith('...');
      const next = words[wi + 1];
      const isGap = next && (next.t0 - w.t1 > 0.22);
      if (isPunct || isGap || cur.length >= 4 || (cur.length >= 2 && curLen > 18)) {
        chunks.push(cur);
        cur = [];
        curLen = 0;
      }
    }
    if (cur.length) chunks.push(cur);

    // Find the active chunk
    for (const chunk of chunks) {
      const cT0 = chunk[0].t0;
      const cT1 = chunk[chunk.length - 1].t1 + 0.20;
      if (TT >= cT0 && TT <= cT1) {
        const text = chunk.map(w => w.w).join(' ');
        const pop = EZ.back(seg(TT, cT0, cT0 + 0.1));
        const sz = text.length > 28 ? 34 : text.length > 18 ? 40 : 46;
        const role = line.role || 'narrator';
        const roleColor = role === 'death' ? C.red : role === 'servant' ? C.orangeD : role === 'merchant' ? '#1e544f' : C.ink;
        const isClimax = text.includes('Samarra');

        const f = () => {
          inkCard(text, CX, H - SAFE.bottom - 45, sz, {
            s: pop,
            rot: 0.012,
            color: isClimax ? C.red : roleColor
          });
        };
        if (typeof DEFER !== 'undefined' && DEFER) DEFER.push(f); else f();
        return;
      }
    }
  }
}

// ---------------------------------------------------------------------
//  SCENE 1: THE BAGHDAD BAZAAR (0.0s – 15.0s)
// ---------------------------------------------------------------------
function sceneBazaar() {
  paperSheet('bazaar_paper', { fill: C.paper, ruled: false });

  // 1. Grand Moorish Horseshoe Vault Architecture (Top frame)
  for (let row = 0; row < 5; row++) {
    const yStone = 220 + row * 65;
    for (let col = 0; col < 8; col++) {
      const xStone = 50 + col * 130 + (row % 2) * 65;
      if (dist([xStone, yStone], [CX, 540]) > 430) {
        paint(box(xStone - 60, yStone, 120, 60), {
          fill: row % 2 === 0 ? C.cream : '#e4d8c0', line: C.ink, w: 2.2, key: 'b_stone_' + row + '_' + col,
          tex: [{ k: 'hatch', a: 0.3, gap: 6, al: 0.25 }]
        });
      }
    }
  }

  // Horseshoe Arch rim
  const archOuter = arcPts(CX, 540, 480, Math.PI * 0.96, Math.PI * 0.04, 32);
  const archInner = arcPts(CX, 540, 410, Math.PI * 0.04, Math.PI * 0.96, 32);
  paint(archOuter.concat(archInner), {
    fill: C.woodD, line: C.ink, w: 3.5, key: 'b_arch_band',
    tex: [
      { k: 'cross', c: C.ink, al: 0.45, gap: 6 },
      { k: 'hatch', a: 0.8, gap: 4, al: 0.3 }
    ]
  });

  // Alternating voussoir wedge stones inside the arch rim
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * 0.96 - (i / 14) * (Math.PI * 0.92);
    const r0 = 410, r1 = 480;
    const p1 = [CX + Math.cos(a) * r0, 540 - Math.sin(a) * r0];
    const p2 = [CX + Math.cos(a) * r1, 540 - Math.sin(a) * r1];
    ink([p1, p2], { w: 2.4, color: C.ink, key: 'b_voussoir_' + i });
  }

  // 2. Left Market Stall (Spices & Awnings with gentle wind ripple)
  paint(box(70, 520, 28, 860), { fill: C.woodD, line: C.ink, w: 3, key: 'b_post_L1', tex: [{ k: 'pencil', c: C.wood, al: 0.5 }] });
  paint(box(370, 560, 24, 820), { fill: C.woodD, line: C.ink, w: 3, key: 'b_post_L2' });

  // Animated Awning Canvas: edge undulates gently in breeze
  const awningBreeze = Math.sin(TT * 3) * 6;
  const canopyPts = [
    [50, 500], [390, 540], [370, 680 + awningBreeze], [30, 640 + awningBreeze]
  ];
  paint(canopyPts, {
    fill: C.yellow, line: C.ink, w: 3.2, key: 'b_canopy_L',
    tex: [{ k: 'hatch', a: 0.35, gap: 5, al: 0.3 }]
  });
  for (let s = 0; s < 4; s++) {
    const x0 = 60 + s * 80;
    const stripe = [
      [x0, 505 + s * 10], [x0 + 40, 510 + s * 10],
      [x0 + 20, 645 + s * 10 + awningBreeze], [x0 - 20, 640 + s * 10 + awningBreeze]
    ];
    paint(stripe, { fill: C.red, line: false, key: 'b_stripe_L_' + s, tex: [{ k: 'cross', c: C.roseD, al: 0.5, gap: 5 }] });
  }
  for (let f = 30; f < 370; f += 34) {
    paint(arcPts(f + 17, 640 + (f / 370) * 40 + awningBreeze, 17, Math.PI, 0, 10, -0.6), { fill: C.red, line: C.ink, w: 2, key: 'b_fr_L_' + f });
  }

  // Hanging woven Kilim rug on right wall
  drawHangingRug(760, 520, 220, 360, C.teal, C.orange, 'rug_R');

  // Animated Harmonic Swaying Brass Filigree Lanterns
  drawAnimatedLantern(260, 480, 42, 'lan_L', 0);
  drawAnimatedLantern(720, 460, 46, 'lan_R', 1.8);

  // 3. Cobblestone Paving Street (Perspective)
  ctx.save();
  ctx.strokeStyle = 'rgba(58,36,23,0.35)';
  ctx.lineWidth = 1.8;
  for (let row = 0; row < 9; row++) {
    const yCob = 1200 + row * 75;
    ctx.beginPath();
    ctx.moveTo(40, yCob);
    ctx.lineTo(W - 40, yCob);
    ctx.stroke();
    for (let c = 50; c < W - 50; c += 90 + (row % 2) * 45) {
      ctx.beginPath();
      ctx.moveTo(c, yCob);
      ctx.lineTo(c + RNG('cb', row, c).n(8), yCob + 75);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 4. Spice Sacks & Merchandise (Lower midground)
  drawSpiceSack(160, 1220, 140, 180, C.red, 'SUMAC', 'sack_sumac');
  drawSpiceSack(290, 1260, 150, 190, C.yellow, 'SAFFRON', 'sack_saffron');
  drawSpiceSack(430, 1240, 140, 180, C.green, 'CARDAMOM', 'sack_mint');
  drawAmphora(80, 1320, 48, 160, 'amph_L');
  drawAmphora(950, 1280, 56, 190, 'amph_R');

  // 5. Kinematic Animated Dropped Basket & Bouncing Pomegranates
  // Basket tumbling onto cobblestones
  const basketT = clamp((TT - 1.0) / 2.5);
  const basketX = 260 - basketT * 90;
  const basketY = 1260 + Math.sin(basketT * Math.PI) * 40;
  const basketRot = basketT * 1.2;
  ctx.save();
  ctx.translate(basketX, basketY);
  ctx.rotate(basketRot);
  paint(ellipsePts(0, 0, 55, 32, 0.4, 20), {
    fill: C.wood, line: C.ink, w: 2.5, key: 'b_basket',
    tex: [{ k: 'cross', c: C.woodD, al: 0.6, gap: 5 }]
  });
  ctx.restore();

  // 3 Bouncing Pomegranates on parabolic arcs
  for (let pi = 0; pi < 3; pi++) {
    const pT = clamp((TT - 1.2 - pi * 0.25) / 3.0);
    const px0 = 310 + pi * 40, px1 = 120 + pi * 70;
    const pxCur = lerp(px0, px1, pT);
    const bounces = Math.abs(Math.sin(pT * Math.PI * 4)) * (1 - pT) * 60;
    const pyCur = 1280 - bounces;
    paint(ellipsePts(pxCur, pyCur, 16 + pi * 2, 16 + pi * 2, pT * 5, 14), {
      fill: pi === 2 ? C.orange : C.red, line: C.ink, w: 2, key: 'pom_' + pi
    });
  }

  // 6. The Servant: 3-Frame Panic Stagger
  // Backpedaling in horror: legs step back in alternating cycle
  const panicCycle = (TT * 2.6) % 1;
  const stepPhase = Math.floor(panicCycle * 3); // 0, 1, 2
  const servStaggerX = Math.sin(panicCycle * TAU) * 12;
  const servX = 380 - servStaggerX, servY = 1040;

  // Servant Body & Robe (flailing back in horror)
  const servRobe = [
    [servX - 45, servY + 180], [servX - 90, servY + 80],
    [servX - 40, servY], [servX + 20, servY],
    [servX + 45, servY + 90], [servX + 60, servY + 180]
  ];
  paint(servRobe, {
    fill: C.cream, line: C.ink, w: 3, key: 'b_serv_robe',
    tex: [
      { k: 'hatch', a: 0.6, gap: 5, al: 0.35 },
      { k: 'pencil', c: C.woodL, al: 0.4, per: 40 }
    ]
  });
  // Sash belt
  paint(rrectPts(servX - 45, servY + 80, 95, 24, 6), { fill: C.orange, line: C.ink, w: 2.2, key: 'b_serv_sash' });

  // Kinematic Staggering Legs (3-frame step cycle)
  if (stepPhase === 0) {
    // Left foot reaching back, right foot planted
    ink([[servX - 30, servY + 180], [servX - 70, servY + 230]], { w: 4.5, color: C.ink, key: 'b_sleg_1a' });
    ink([[servX + 30, servY + 180], [servX + 20, servY + 225]], { w: 4.5, color: C.ink, key: 'b_sleg_1b' });
  } else if (stepPhase === 1) {
    // Both feet passing, body leaning back
    ink([[servX - 20, servY + 180], [servX - 35, servY + 225]], { w: 4.5, color: C.ink, key: 'b_sleg_2a' });
    ink([[servX + 20, servY + 180], [servX + 40, servY + 220]], { w: 4.5, color: C.ink, key: 'b_sleg_2b' });
  } else {
    // Right foot stepping back, left foot planted
    ink([[servX - 25, servY + 180], [servX - 15, servY + 225]], { w: 4.5, color: C.ink, key: 'b_sleg_3a' });
    ink([[servX + 25, servY + 180], [servX + 75, servY + 230]], { w: 4.5, color: C.ink, key: 'b_sleg_3b' });
  }

  // Turban & Head
  paint(ellipsePts(servX - 10, servY - 40, 36, 38, 0, 24), { fill: C.skin, line: C.ink, w: 2.8, key: 'b_serv_head' });
  paint(ellipsePts(servX - 10, servY - 65, 48, 32, -0.15, 24), {
    fill: C.yellowL, line: C.ink, w: 2.6, key: 'b_serv_turb',
    tex: [{ k: 'cross', c: C.orange, al: 0.4, gap: 5 }]
  });
  // Trailing turban tail undulating backward
  const tailWave = Math.sin(TT * 8) * 14;
  ink([[servX - 45, servY - 60], [servX - 110, servY - 45 + tailWave * 0.5], [servX - 145, servY - 70 + tailWave]], { w: 3.5, color: C.yellowL, key: 'b_serv_tail' });

  // Panicked eye & mouth
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(servX + 12, servY - 42, 6, 0, TAU);
  ctx.fill();
  paint(ellipsePts(servX + 10, servY - 26, 7, 10, 0, 12), { fill: C.ink, line: false, key: 'b_serv_mouth' });

  // Arms throwing up defensively in panic
  const armFlail = Math.sin(TT * 6) * 10;
  ink([[servX - 30, servY + 30], [servX - 85, servY - 10 + armFlail], [servX - 115, servY - 60 + armFlail * 1.5]], { w: 4, color: C.ink, key: 'b_serv_armL' });
  ink([[servX + 20, servY + 30], [servX + 65, servY + 10 - armFlail], [servX + 95, servY - 30 - armFlail * 1.5]], { w: 4, color: C.ink, key: 'b_serv_armR' });

  // 7. Death: Smooth Arm Raise Gesture (0.0s – 5.0s)
  const deathX = 690, deathY = 960;
  paint(ellipsePts(deathX, deathY + 230, 160, 40, 0, 28), { fill: 'rgba(20,10,5,0.7)', line: false, key: 'b_death_sh', tex: [{ k: 'cross', c: '#000000', al: 0.6, gap: 4 }] });

  const deathCloak = [
    [deathX - 90, deathY + 230], [deathX - 110, deathY + 80],
    [deathX - 65, deathY - 100], [deathX, deathY - 140],
    [deathX + 65, deathY - 100], [deathX + 110, deathY + 80],
    [deathX + 90, deathY + 230]
  ];
  paint(deathCloak, {
    fill: '#241710', line: C.ink, w: 4, key: 'b_death_cloak',
    tex: [
      { k: 'cross', c: '#0d0704', al: 0.75, gap: 4 },
      { k: 'hatch', a: 1.1, gap: 4, al: 0.5, c: '#000000' }
    ]
  });
  paint(arcPts(deathX, deathY - 80, 68, Math.PI * 1.05, -Math.PI * 0.05, 24, 1.3), {
    fill: '#120a06', line: C.ink, w: 3.5, key: 'b_death_hood',
    tex: [{ k: 'cross', c: '#000000', al: 0.85, gap: 3 }]
  });

  // Glowing piercing eyes inside cowl
  ctx.fillStyle = C.yellowL;
  ctx.beginPath();
  ctx.arc(deathX - 22, deathY - 85, 4.5, 0, TAU);
  ctx.arc(deathX + 2, deathY - 85, 4.5, 0, TAU);
  ctx.fill();

  // Smooth uncurling pointing hand: raises from resting to outstretched
  const pointProgress = EZ.o3(seg(TT, 2.5, 5.0));
  const handEndX = lerp(deathX - 40, deathX - 180, pointProgress);
  const handEndY = lerp(deathY + 90, deathY - 15, pointProgress);
  const handMidX = lerp(deathX - 35, deathX - 110, pointProgress);
  const handMidY = lerp(deathY + 50, deathY, pointProgress);
  ink([[deathX - 40, deathY + 20], [handMidX, handMidY], [handEndX, handEndY]], { w: 4.5, color: C.ink, key: 'b_death_hand' });

  // 8. Navigation Tags
  inkTag('BAGHDAD BAZAAR');
  drawLiveNarration();
}

// ---------------------------------------------------------------------
//  SCENE 2: THE MIDNIGHT GALLOP (15.0s – 27.2s)
//  4-FRAME KINEMATIC ARABIAN STALLION GALLOP CYCLE
// ---------------------------------------------------------------------
function sceneDesert() {
  darkWorld('desert_dark', { fill: C.navy, dust: 220 });

  // 1. Giant Radiant Crescent Moon & Night Sky
  const moonX = 810, moonY = 490;
  paint(ellipsePts(moonX, moonY, 130, 130, 0, 48), {
    fill: C.yellowL, line: C.white, w: 3, key: 'd_moon',
    tex: [
      { k: 'cross', c: C.yellow, al: 0.5, gap: 6 },
      { k: 'pencil', c: '#ffffff', al: 0.4, per: 50 }
    ]
  });
  paint(ellipsePts(moonX - 45, moonY - 20, 115, 115, 0, 40), { fill: C.navy, line: false, key: 'd_moon_cut' });
  ink(arcPts(moonX - 45, moonY - 20, 115, -Math.PI * 0.35, Math.PI * 0.75, 24), { w: 3, color: C.white, key: 'd_moon_inner_rim' });

  // Twinkling stars
  for (let s = 0; s < 26; s++) {
    const R = RNG('d_star', s);
    const sx = R.r(60, W - 60), sy = R.r(240, 950);
    star4(sx, sy, R.r(5, 11) * (0.75 + 0.25 * ((B + s) % 2)), C.white);
  }

  // 2. Cascading Desert Dunes (3 Layers of Wind-Carved Sand Ridges)
  const duneDistant = [
    [0, 880], [280, 810], [600, 860], [920, 790], [W, 840],
    [W, 1100], [0, 1100]
  ];
  paint(duneDistant, {
    fill: '#1a1f42', line: C.peri, w: 2.2, key: 'd_dune_dist',
    tex: [{ k: 'hatch', a: 0.3, gap: 7, al: 0.35, c: C.navy2 }]
  });

  const duneMid = [
    [0, 1020], [350, 920], [700, 1040], [W, 950],
    [W, 1320], [0, 1320]
  ];
  paint(duneMid, {
    fill: '#7a5130', line: C.wood, w: 3, key: 'd_dune_mid',
    tex: [
      { k: 'hatch', a: 0.4, gap: 6, al: 0.45, c: '#482a15' },
      { k: 'pencil', c: C.woodL, al: 0.35, per: 70 }
    ]
  });

  for (let p of [160, 240, 880]) {
    ink([[p, 910], [p, 810]], { w: 3.5, color: '#13162e', key: 'd_palm_t_' + p });
    for (let f = -1; f <= 1; f += 0.5) {
      ink([[p, 810], [p + f * 45, 780 + Math.abs(f) * 15]], { w: 2.5, color: '#13162e', key: 'd_palm_f_' + p + '_' + f });
    }
  }

  const duneFore = [
    [0, 1220], [420, 1120], [820, 1260], [W, 1180],
    [W, H], [0, H]
  ];
  paint(duneFore, {
    fill: '#b87c46', line: C.ink, w: 3.5, key: 'd_dune_fore',
    tex: [
      { k: 'cross', c: '#5c3315', al: 0.5, gap: 6 },
      { k: 'pencil', c: '#f7dd92', al: 0.4, per: 60 }
    ]
  });

  // Etched wind ripple lines along dune ridges
  ctx.save();
  ctx.strokeStyle = 'rgba(247,221,146,0.35)';
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 6; r++) {
    const yr = 1260 + r * 50;
    ctx.beginPath();
    for (let xr = 60; xr < W - 60; xr += 24) {
      const yrOff = Math.sin(xr * 0.02 + r) * 8;
      if (xr === 60) ctx.moveTo(xr, yr + yrOff); else ctx.lineTo(xr, yr + yrOff);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Milestone Marker
  const obX = 180, obY = 1260;
  paint(rrectPts(obX - 45, obY - 140, 90, 180, 12), {
    fill: C.paper, line: C.ink, w: 2.8, key: 'd_milestone',
    tex: [{ k: 'cross', c: C.woodD, al: 0.45, gap: 5 }]
  });
  handText('SAMARRA', obX - 40, obY - 80, 20, C.ink, { key: 'd_ms_txt1' });
  handText('70 MILES', obX - 38, obY - 50, 18, C.red, { key: 'd_ms_txt2' });
  paint(ellipsePts(obX, obY - 15, 14, 16, 0, 14), { fill: C.ink, line: false, key: 'd_ms_skull' });

  // -------------------------------------------------------------------
  // 3. THE 4-FRAME KINEMATIC ARABIAN STALLION GALLOP ENGINE
  // -------------------------------------------------------------------
  const strideRate = 3.2; // 3.2 strides / second
  const gallopPhase = (TT * strideRate) % 1; // 0.0 to 1.0
  const gallopFrame = Math.floor(gallopPhase * 4); // 0, 1, 2, 3 (The 4 Distinct Animation Frames!)

  // Kinematic vertical body heave & pitch per frame
  // Frame 0: Contact/Impact (lowest, pitched down -4 deg)
  // Frame 1: Drive/Push-off (rising, pitched up +3 deg)
  // Frame 2: Airborne Suspension (highest leap -24px, 0 deg)
  // Frame 3: Landing Reach (diving forward -6 deg)
  const heaveTable = [10, -5, -24, -8];
  const pitchTable = [-0.07, 0.05, 0.0, -0.10];

  const horseHeave = heaveTable[gallopFrame];
  const horsePitch = pitchTable[gallopFrame];

  const hx = 560;
  const hy = 1060 + horseHeave;

  // Dynamic Trailing Hoofbeat Dust Puffs (Continuous Emission Cycle)
  for (let dp = 0; dp < 5; dp++) {
    const puffAge = ((gallopPhase * 2 + dp * 0.2) % 1);
    const puffX = hx - 180 - puffAge * 320;
    const puffY = 1170 + Math.sin(dp) * 20 - puffAge * 30;
    const puffR = 25 + puffAge * 45;
    const puffAlpha = (1 - puffAge) * 0.4;
    paint(ellipsePts(puffX, puffY, puffR, puffR * 0.65, 0, 16), {
      fill: `rgba(235,182,143,${puffAlpha})`, line: false, key: 'd_puff_' + dp,
      tex: [{ k: 'stipple', c: C.woodD, al: puffAlpha * 0.8, n: 30, r: 1.5 }]
    });
  }

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(horsePitch);

  // Horse Torso Barrel
  paint(ellipsePts(-20, 40, 130, 65, -0.15, 32), {
    fill: '#2b190f', line: C.ink, w: 3.5, key: 'd_horse_body',
    tex: [
      { k: 'cross', c: '#0f0703', al: 0.65, gap: 4 },
      { k: 'pencil', c: C.woodL, al: 0.35, per: 40 }
    ]
  });

  // Dynamic Arched Neck (adjusts pitch across frames)
  const neckYOff = gallopFrame === 2 ? -70 : gallopFrame === 0 ? -45 : -58;
  const neckPts = [
    [50, 20], [120, neckYOff],
    [160, neckYOff + 10], [80, 60]
  ];
  paint(neckPts, { fill: '#2b190f', line: C.ink, w: 3.2, key: 'd_horse_neck' });

  // Horse Head & Muzzle
  const headPts = [
    [130, neckYOff - 10], [210, neckYOff + 20],
    [195, neckYOff + 45], [120, neckYOff + 30]
  ];
  paint(headPts, { fill: '#2b190f', line: C.ink, w: 2.8, key: 'd_horse_head' });
  ink([[135, neckYOff - 10], [140, neckYOff - 35], [150, neckYOff - 10]], { w: 2.5, color: C.ink, key: 'd_horse_ear' });

  // Flying Mane
  for (let m = 0; m < 5; m++) {
    const maneWave = Math.sin(TT * 18 + m) * 12;
    ink([[70 + m * 16, 10 - m * 12], [40 + m * 14, -15 - m * 10 + maneWave]], { w: 3.2, color: '#0d0603', key: 'd_mane_' + m });
  }

  // -------------------------------------------------------------------
  // THE 4-FRAME LEGS & TAIL KINEMATICS
  // -------------------------------------------------------------------
  if (gallopFrame === 0) {
    // FRAME 0: CONTACT / IMPACT (Lead foreleg planted, hind tucked forward)
    ink([[60, 70], [130, 150], [160, 215]], { w: 4.8, color: '#2b190f', key: 'd_l_f0_F1' });
    ink([[40, 75], [95, 140], [130, 185]], { w: 4.2, color: '#1a0e08', key: 'd_l_f0_F2' });
    ink([[-100, 65], [-70, 110], [-45, 165]], { w: 4.8, color: '#2b190f', key: 'd_l_f0_H1' });
    ink([[-80, 70], [-55, 115], [-25, 155]], { w: 4.2, color: '#1a0e08', key: 'd_l_f0_H2' });
    // Tail streaming low
    ink([[-140, 25], [-210, 45], [-260, 65]], { w: 3.8, color: '#0d0603', key: 'd_tail_0' });
  } else if (gallopFrame === 1) {
    // FRAME 1: DRIVE / PUSH-OFF (Hind legs pushing sand, forelegs tucking up)
    ink([[60, 70], [90, 110], [80, 80]], { w: 4.8, color: '#2b190f', key: 'd_l_f1_F1' });
    ink([[40, 75], [70, 115], [60, 90]], { w: 4.2, color: '#1a0e08', key: 'd_l_f1_F2' });
    ink([[-100, 65], [-160, 130], [-210, 215]], { w: 4.8, color: '#2b190f', key: 'd_l_f1_H1' });
    ink([[-80, 70], [-130, 140], [-175, 205]], { w: 4.2, color: '#1a0e08', key: 'd_l_f1_H2' });
    // Tail whipping up
    ink([[-140, 25], [-220, 25], [-275, 30]], { w: 3.8, color: '#0d0603', key: 'd_tail_1' });
  } else if (gallopFrame === 2) {
    // FRAME 2: FULL SUSPENSION / FLIGHT (All hooves airborne! Maximum reach)
    ink([[60, 70], [160, 100], [250, 130]], { w: 4.8, color: '#2b190f', key: 'd_l_f2_F1' });
    ink([[40, 75], [130, 110], [210, 150]], { w: 4.2, color: '#1a0e08', key: 'd_l_f2_F2' });
    ink([[-100, 65], [-190, 95], [-275, 120]], { w: 4.8, color: '#2b190f', key: 'd_l_f2_H1' });
    ink([[-80, 70], [-160, 110], [-235, 140]], { w: 4.2, color: '#1a0e08', key: 'd_l_f2_H2' });
    // Tail flying high horizontal
    ink([[-140, 25], [-230, 10], [-290, 15]], { w: 3.8, color: '#0d0603', key: 'd_tail_2' });
  } else {
    // FRAME 3: LANDING REACH (Forelegs reaching down to plant, hind gathering)
    ink([[60, 70], [140, 130], [200, 195]], { w: 4.8, color: '#2b190f', key: 'd_l_f3_F1' });
    ink([[40, 75], [115, 145], [165, 175]], { w: 4.2, color: '#1a0e08', key: 'd_l_f3_F2' });
    ink([[-100, 65], [-140, 115], [-165, 160]], { w: 4.8, color: '#2b190f', key: 'd_l_f3_H1' });
    ink([[-80, 70], [-115, 125], [-135, 150]], { w: 4.2, color: '#1a0e08', key: 'd_l_f3_H2' });
    // Tail undulating down
    ink([[-140, 25], [-215, 35], [-265, 50]], { w: 3.8, color: '#0d0603', key: 'd_tail_3' });
  }

  // Fringed Saddle Blanket & Reins
  paint(rrectPts(-55, -5, 80, 50, 8), {
    fill: C.red, line: C.yellowL, w: 2.4, key: 'd_saddle',
    tex: [{ k: 'cross', c: C.roseD, al: 0.6, gap: 4 }]
  });
  ink([[195, neckYOff + 35], [140, neckYOff + 10], [-10, -35]], { w: 2.2, color: C.yellowL, key: 'd_reins' });

  // -------------------------------------------------------------------
  // THE SERVANT RIDER (Kinematic Gait Absorption & Wave Cloak)
  // -------------------------------------------------------------------
  const riderX = -20;
  const riderY = -40 + Math.sin(gallopPhase * TAU) * 6; // Rider bobs with gait

  paint(ellipsePts(riderX, riderY, 42, 28, -0.35, 20), {
    fill: C.cream, line: C.ink, w: 2.8, key: 'd_rider_body',
    tex: [{ k: 'hatch', a: 0.5, gap: 4, al: 0.4 }]
  });

  // Animated Wave Cloak Physics (multi-point cloth wave)
  const cWave1 = Math.sin(TT * 14) * 18;
  const cWave2 = Math.cos(TT * 14) * 22;
  const cloakFlap = [
    [riderX - 25, riderY - 15],
    [riderX - 90, riderY - 40 + cWave1 * 0.6],
    [riderX - 145, riderY - 20 + cWave2],
    [riderX - 35, riderY + 15]
  ];
  paint(cloakFlap, {
    fill: C.teal, line: C.ink, w: 2.6, key: 'd_rider_cloak',
    tex: [{ k: 'cross', c: C.navy, al: 0.5, gap: 5 }]
  });

  paint(ellipsePts(riderX + 25, riderY - 25, 22, 24, 0, 18), { fill: C.skin, line: C.ink, w: 2.4, key: 'd_rider_head' });
  paint(ellipsePts(riderX + 20, riderY - 35, 30, 20, -0.2, 18), { fill: C.yellowL, line: C.ink, w: 2.2, key: 'd_rider_turb' });
  ink([[riderX + 10, riderY - 10], [30, -15]], { w: 3.5, color: C.ink, key: 'd_rider_arms' });

  ctx.restore(); // End horse transform

  // 4. Tags
  inkTag('THE DESERT GALLOP');
  drawLiveNarration();
}

// ---------------------------------------------------------------------
//  SCENE 3: THE CONFRONTATION (27.2s – 35.5s)
// ---------------------------------------------------------------------
function sceneConfrontation() {
  paperSheet('confront_paper', { fill: '#ebdcc2', ruled: false });

  // 1. Colonnade & Palace Portico Architecture
  ctx.save();
  ctx.strokeStyle = 'rgba(58,36,23,0.35)';
  ctx.lineWidth = 1.8;
  for (let t = 0; t < 8; t++) {
    const yTile = 1180 + t * 75;
    ctx.beginPath();
    ctx.moveTo(50, yTile);
    ctx.lineTo(W - 50, yTile);
    ctx.stroke();
  }
  for (let d = -4; d < 12; d++) {
    const x0 = d * 140;
    ctx.beginPath();
    ctx.moveTo(x0, 1180);
    ctx.lineTo(x0 + 400, H);
    ctx.moveTo(x0 + 400, 1180);
    ctx.lineTo(x0, H);
    ctx.stroke();
  }
  ctx.restore();

  // Grand carved stone architraves & twin columns
  paint(box(120, 280, 90, 920), {
    fill: C.paper, line: C.ink, w: 3.2, key: 'c_col_L',
    tex: [
      { k: 'hatch', a: 1.57, gap: 8, al: 0.35 },
      { k: 'pencil', c: C.woodL, al: 0.4, per: 80 }
    ]
  });
  paint(rrectPts(100, 240, 130, 45, 8), { fill: C.woodD, line: C.ink, w: 2.8, key: 'c_cap_L' });
  paint(rrectPts(100, 1190, 130, 45, 8), { fill: C.woodD, line: C.ink, w: 2.8, key: 'c_base_L' });

  paint(box(870, 280, 90, 920), {
    fill: C.paper, line: C.ink, w: 3.2, key: 'c_col_R',
    tex: [
      { k: 'hatch', a: 1.57, gap: 8, al: 0.35 },
      { k: 'pencil', c: C.woodL, al: 0.4, per: 80 }
    ]
  });
  paint(rrectPts(850, 240, 130, 45, 8), { fill: C.woodD, line: C.ink, w: 2.8, key: 'c_cap_R' });
  paint(rrectPts(850, 1190, 130, 45, 8), { fill: C.woodD, line: C.ink, w: 2.8, key: 'c_base_R' });

  paint(box(80, 200, 920, 48), {
    fill: C.woodD, line: C.ink, w: 3.2, key: 'c_beam',
    tex: [{ k: 'cross', c: C.ink, al: 0.45, gap: 6 }]
  });

  // Mashrabiya (Carved Geometric Lattice Window Screen in background center)
  const mashPts = box(260, 340, 560, 440);
  paint(mashPts, {
    fill: '#dfccab', line: C.ink, w: 2.8, key: 'c_mash_bg',
    tex: [
      { k: 'cross', c: C.woodD, al: 0.55, gap: 8 },
      { k: 'hatch', a: 0.78, gap: 8, al: 0.4, c: C.woodD }
    ]
  });
  for (let mx = 320; mx <= 760; mx += 110) {
    for (let my = 400; my <= 720; my += 110) {
      star4(mx, my, 22, C.woodD);
    }
  }

  // Bronze Incense Brazier with animated fluid turbulent smoke plumes
  const bzX = CX, bzY = 1040;
  paint(ellipsePts(bzX, bzY + 120, 40, 14, 0, 16), { fill: C.woodD, line: C.ink, w: 2, key: 'c_bz_base' });
  ink([[bzX, bzY + 120], [bzX, bzY + 40]], { w: 3.5, color: C.ink, key: 'c_bz_stem' });
  paint(arcPts(bzX, bzY + 40, 48, Math.PI, 0, 18, 0.6), {
    fill: C.yellow, line: C.ink, w: 2.5, key: 'c_bz_bowl',
    tex: [{ k: 'hatch', a: 0.8, gap: 4, al: 0.4 }]
  });

  // Fluid multi-octave turbulent smoke plumes
  ctx.save();
  ctx.strokeStyle = 'rgba(58,36,23,0.32)';
  ctx.lineWidth = 2.2;
  for (let s = 0; s < 4; s++) {
    ctx.beginPath();
    for (let ySm = bzY + 20; ySm > 380; ySm -= 14) {
      const prog = (bzY + 20 - ySm) / 660;
      const xSm = bzX - 25 + s * 16 + Math.sin(ySm * 0.015 - TT * 3 + s) * (30 * prog) + Math.cos(ySm * 0.03 + TT * 4) * 12;
      if (ySm === bzY + 20) ctx.moveTo(xSm, ySm); else ctx.lineTo(xSm, ySm);
    }
    ctx.stroke();
  }
  ctx.restore();

  // 2. The Merchant (Accusing Master with animated gesturing arm)
  const mX = 350, mY = 1060;
  paint(ellipsePts(mX, mY + 220, 120, 32, 0, 24), { fill: 'rgba(58,36,23,0.35)', line: false, key: 'c_merch_sh' });

  const merchRobe = [
    [mX - 60, mY + 210], [mX - 85, mY + 80],
    [mX - 45, mY], [mX + 35, mY],
    [mX + 65, mY + 80], [mX + 50, mY + 210]
  ];
  paint(merchRobe, {
    fill: C.teal, line: C.ink, w: 3.2, key: 'c_merch_robe',
    tex: [
      { k: 'cross', c: '#1e544f', al: 0.55, gap: 5 },
      { k: 'pencil', c: C.tealL, al: 0.4, per: 50 }
    ]
  });
  paint(box(mX - 30, mY + 15, 60, 95), { fill: C.orange, line: C.ink, w: 2, key: 'c_merch_vest', tex: [{ k: 'hatch', a: 0.5, gap: 4, al: 0.4 }] });
  paint(ellipsePts(mX - 5, mY - 35, 34, 38, 0, 20), { fill: C.skin, line: C.ink, w: 2.6, key: 'c_merch_head' });
  paint(arcPts(mX - 5, mY - 20, 28, 0, Math.PI, 16, 1.2), { fill: C.ink, line: C.ink, w: 2.4, key: 'c_merch_beard' });
  paint(ellipsePts(mX - 5, mY - 60, 52, 34, 0.05, 24), {
    fill: C.yellowL, line: C.ink, w: 2.8, key: 'c_merch_turb',
    tex: [{ k: 'cross', c: C.orange, al: 0.45, gap: 5 }]
  });
  paint(ellipsePts(mX - 5, mY - 60, 10, 12, 0, 12), { fill: C.red, line: C.yellow, w: 1.8, key: 'c_merch_jewel' });

  // Emphatic speech gesture pulse
  const speechPulse = Math.sin(TT * 4.5) * 14;
  ink([[mX + 25, mY + 30], [mX + 90, mY + 25 + speechPulse * 0.3], [mX + 175, mY + 10 + speechPulse]], { w: 4.5, color: C.ink, key: 'c_merch_armR' });
  ink([[mX - 45, mY + 35], [mX - 85, mY + 70], [mX - 55, mY + 95]], { w: 4.2, color: C.ink, key: 'c_merch_armL' });

  // 3. Death: Holding Trickling Hourglass
  const dX = 720, dY = 1040;
  paint(ellipsePts(dX, dY + 220, 130, 36, 0, 24), { fill: 'rgba(20,10,5,0.7)', line: false, key: 'c_death_sh' });

  const dRobe = [
    [dX - 75, dY + 210], [dX - 95, dY + 80],
    [dX - 55, dY - 80], [dX, dY - 120],
    [dX + 55, dY - 80], [dX + 95, dY + 80],
    [dX + 75, dY + 210]
  ];
  paint(dRobe, {
    fill: '#1f130d', line: C.ink, w: 3.5, key: 'c_death_robe',
    tex: [
      { k: 'cross', c: '#080402', al: 0.8, gap: 4 },
      { k: 'hatch', a: 1.1, gap: 4, al: 0.55 }
    ]
  });
  paint(arcPts(dX, dY - 70, 60, Math.PI * 1.05, -Math.PI * 0.05, 20, 1.25), {
    fill: '#0f0703', line: C.ink, w: 3.2, key: 'c_death_hood'
  });

  ctx.fillStyle = C.yellowL;
  ctx.beginPath();
  ctx.arc(dX - 18, dY - 75, 4, 0, TAU);
  ctx.arc(dX + 6, dY - 75, 4, 0, TAU);
  ctx.fill();

  // Antique Brass Hourglass with trickling sand particles
  const hgX = dX - 85, hgY = dY + 40;
  paint(rrectPts(hgX - 25, hgY - 45, 50, 10, 3), { fill: C.woodD, line: C.ink, w: 2, key: 'c_hg_top' });
  paint(rrectPts(hgX - 25, hgY + 35, 50, 10, 3), { fill: C.woodD, line: C.ink, w: 2, key: 'c_hg_bot' });

  const glassTop = [
    [hgX - 20, hgY - 35], [hgX + 20, hgY - 35],
    [hgX + 4, hgY], [hgX - 4, hgY]
  ];
  paint(glassTop, { fill: C.yellowL, line: C.ink, w: 2, key: 'c_hg_gTop' });
  const glassBot = [
    [hgX - 4, hgY], [hgX + 4, hgY],
    [hgX + 20, hgY + 35], [hgX - 20, hgY + 35]
  ];
  paint(glassBot, { fill: C.yellowL, line: C.ink, w: 2, key: 'c_hg_gBot' });

  // Animated trickling sand stream
  for (let sd = 0; sd < 4; sd++) {
    const sDropY = hgY - 15 + ((TT * 12 + sd * 8) % 40);
    paint(ellipsePts(hgX, sDropY, 2, 3, 0, 8), { fill: C.orangeD, line: false, key: 'c_sand_' + sd });
  }

  // 4. Tags
  inkTag('THE CONFRONTATION');
  drawLiveNarration();
}

// ---------------------------------------------------------------------
//  SCENE 4: THE GATES OF SAMARRA (35.5s – 49.0s)
// ---------------------------------------------------------------------
function sceneSamarra() {
  paperSheet('samarra_paper', { fill: '#141628', ruled: false });

  // 1. Stormy Twilight Sky & The Iconic Spiral Minaret (Malwiya)
  paint(box(0, 0, W, 900), {
    fill: '#1c1e38', line: false, key: 's_sky',
    tex: [{ k: 'hatch', a: 0.1, gap: 6, al: 0.35, c: '#2d325e' }]
  });

  const mnvX = 260, mnvY = 560;
  const minaretBase = [
    [mnvX - 110, mnvY + 220], [mnvX - 85, mnvY],
    [mnvX - 45, mnvY - 180], [mnvX + 45, mnvY - 180],
    [mnvX + 85, mnvY], [mnvX + 110, mnvY + 220]
  ];
  paint(minaretBase, {
    fill: '#3a2d26', line: C.ink, w: 3, key: 's_minaret_body',
    tex: [
      { k: 'cross', c: '#1f1612', al: 0.6, gap: 5 },
      { k: 'pencil', c: C.woodL, al: 0.35, per: 60 }
    ]
  });

  ctx.save();
  ctx.strokeStyle = C.woodL;
  ctx.lineWidth = 3.5;
  for (let s = 0; s < 5; s++) {
    const yRamp = mnvY + 180 - s * 80;
    const wRamp = 100 - s * 14;
    ctx.beginPath();
    ctx.ellipse(mnvX, yRamp, wRamp, 22, -0.15, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  paint(rrectPts(mnvX - 25, mnvY - 220, 50, 40, 6), { fill: C.woodD, line: C.ink, w: 2.4, key: 's_minaret_top' });

  // 2. The Monumental Fortified City Gates of Samarra
  for (let row = 0; row < 9; row++) {
    const yStone = 480 + row * 85;
    for (let col = 0; col < 9; col++) {
      const xStone = col * 135 + (row % 2) * 65;
      if (dist([xStone, yStone], [CX, 1080]) > 420) {
        paint(box(xStone - 65, yStone, 130, 80), {
          fill: row % 2 === 0 ? '#262235' : '#1e1a2b', line: C.ink, w: 2.2, key: 's_wall_' + row + '_' + col,
          tex: [{ k: 'cross', c: '#110e1a', al: 0.45, gap: 6 }]
        });
      }
    }
  }

  for (let b = 40; b < W - 40; b += 110) {
    paint(box(b, 420, 65, 60), { fill: '#262235', line: C.ink, w: 2.5, key: 's_cren_' + b });
  }

  const gateArchPts = [
    [CX - 280, 1420], [CX - 280, 960],
    [CX, 680],
    [CX + 280, 960], [CX + 280, 1420]
  ];
  paint(gateArchPts, {
    fill: '#080509', line: C.ink, w: 5, key: 's_gate_portal',
    tex: [{ k: 'cross', c: '#000000', al: 0.85, gap: 3 }]
  });

  const doorL = [
    [CX - 260, 1420], [CX - 260, 980], [CX - 50, 850], [CX - 50, 1420]
  ];
  paint(doorL, {
    fill: '#3b2518', line: C.ink, w: 3.5, key: 's_door_L',
    tex: [{ k: 'hatch', a: 1.57, gap: 7, al: 0.5, c: '#1c0f08' }]
  });
  for (let ib = 920; ib < 1400; ib += 120) {
    paint(rrectPts(CX - 260, ib, 210, 20, 4), { fill: '#141416', line: C.ink, w: 2, key: 's_iron_' + ib });
    for (let st = CX - 240; st < CX - 60; st += 45) {
      paint(ellipsePts(st, ib + 10, 5, 5, 0, 8), { fill: '#888899', line: false, key: 's_stud_' + ib + '_' + st });
    }
  }

  // 4-Frame Animated Fire Torch Cycles
  const torchCycle = Math.floor((TT * 9) % 4);
  const flameHeights = [32, 42, 28, 38];
  const flameSides = [-4, 6, -6, 3];
  const fH = flameHeights[torchCycle];
  const fOff = flameSides[torchCycle];

  for (let side of [-1, 1]) {
    const tx = CX + side * 340, ty = 880;
    ink([[tx, ty + 40], [tx - side * 35, ty + 20], [tx - side * 45, ty]], { w: 3.5, color: C.ink, key: 's_brk_' + side });
    paint(arcPts(tx - side * 45, ty, 20, Math.PI, 0, 12, 0.8), { fill: '#141416', line: C.ink, w: 2, key: 's_bsk_' + side });
    paint(ellipsePts(tx - side * 45 + fOff, ty - fH * 0.6, 18, fH, 0, 14), {
      fill: C.yellow, line: C.red, w: 2.2, key: 's_flame_' + side,
      tex: [{ k: 'pencil', c: C.orange, al: 0.6, per: 30 }]
    });
    // Rising sparks
    for (let sp = 0; sp < 3; sp++) {
      const spY = ty - 40 - ((TT * 50 + sp * 30) % 70);
      paint(ellipsePts(tx - side * 45 + Math.sin(spY * 0.1) * 10, spY, 3, 3, 0, 6), { fill: C.yellowL, line: false, key: 's_spark_' + side + '_' + sp });
    }
  }

  // 3. The Climax & Inevitable Meeting
  const dX = CX, dY = 1140;
  // Ominous undulating shroud in the wind
  const cloakSway = Math.sin(TT * 3.5) * 16;
  const deathGrave = [
    [dX - 110 + cloakSway * 0.5, dY + 260], [dX - 140, dY + 80],
    [dX - 75, dY - 140], [dX, dY - 190],
    [dX + 75, dY - 140], [dX + 140, dY + 80],
    [dX + 110 + cloakSway, dY + 260]
  ];
  paint(deathGrave, {
    fill: '#0f0a06', line: C.ink, w: 4, key: 's_death_final',
    tex: [
      { k: 'cross', c: '#000000', al: 0.85, gap: 3 },
      { k: 'hatch', a: 1.1, gap: 4, al: 0.6 }
    ]
  });
  paint(arcPts(dX, dY - 130, 75, Math.PI * 1.05, -Math.PI * 0.05, 20, 1.3), { fill: '#050202', line: C.ink, w: 3.5, key: 's_death_hd' });

  ctx.fillStyle = C.yellowL;
  ctx.beginPath();
  ctx.arc(dX - 22, dY - 135, 5, 0, TAU);
  ctx.arc(dX + 22, dY - 135, 5, 0, TAU);
  ctx.fill();

  // Death holding the Hourglass — sand fully drained
  const hgX = dX, hgY = dY - 10;
  paint(rrectPts(hgX - 25, hgY - 45, 50, 10, 3), { fill: C.woodD, line: C.ink, w: 2, key: 's_hg_t' });
  paint(rrectPts(hgX - 25, hgY + 35, 50, 10, 3), { fill: C.woodD, line: C.ink, w: 2, key: 's_hg_b' });
  paint(box(hgX - 18, hgY - 35, 36, 70), { fill: C.yellowL, line: C.ink, w: 2, key: 's_hg_body' });
  paint(arcPts(hgX, hgY + 35, 16, Math.PI, 0, 12, 0.7), { fill: C.orangeD, line: false, key: 's_hg_pool' });

  // 4. Exhausted Fallen Horse Heaving (Breathing Animation Cycle)
  const servX = CX - 220, servY = 1380;
  const breath = Math.sin(TT * 2.2); // Heavy heaving breathing cycle
  const horseBellyH = 50 + breath * 6;

  paint(ellipsePts(servX - 120, servY + 40, 140, horseBellyH, 0.1, 24), {
    fill: '#24140c', line: C.ink, w: 3, key: 's_horse_down',
    tex: [{ k: 'cross', c: '#0b0503', al: 0.6, gap: 4 }]
  });

  // Collapsed Servant looking up in frozen shock
  const servTremor = Math.sin(TT * 12) * 2.5; // Trembling hands & body
  paint(ellipsePts(servX + servTremor, servY, 40, 50, 0.3, 20), { fill: C.cream, line: C.ink, w: 2.8, key: 's_serv_down' });
  paint(ellipsePts(servX + 15 + servTremor, servY - 45, 28, 28, 0, 18), { fill: C.skin, line: C.ink, w: 2.4, key: 's_serv_hd' });
  paint(ellipsePts(servX + 12 + servTremor, servY - 60, 36, 22, 0.1, 18), { fill: C.yellowL, line: C.ink, w: 2.2, key: 's_serv_tb' });
  ink([[servX - 10, servY], [servX + 50 + servTremor, servY - 20]], { w: 3.5, color: C.ink, key: 's_serv_reach' });

  // 5. Tags
  inkTag('THE GATES OF SAMARRA');
  drawLiveNarration();
}
