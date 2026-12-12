// =====================================================================
//  SCENES — The Sword of Damocles (Cut Paper Aesthetic)
//  Fully Illustrated, Self-Explanatory Settings:
//    Act 1: The Throne Room of Syracuse (Colonnade, Vista, Red Carpet, Hoplite Guards, Bronze Brazier)
//    Act 2: The Grand Banquet Hall (Arched Windows, Garden Vista, Torches, Harpist, Multi-Course Feast)
//    Act 3: The Soaring Lacunaria (Ceiling Vault, Coffered Beams, Gold Rosettes, Moonlight Shafts, Damascus Blade)
//    Act 4: The Chaos of Terror (Shattered Feast, Spilled Crimson Wine Pool, Guards, Mid-Air Chalice)
// =====================================================================

// --- Background Architecture & Environmental Illustration Helpers ---

// 1. Distant Grecian Landscape & Sky through Colonnade
function drawPalaceExteriorVista() {
  // Aegean coastal sky at golden hour
  cut(rect(-30, 180, W + 60, 720, 0), '#402030', {
    key: 'vista_sky',
    shadow: false,
    tear: 0,
    pat: pat.stripes('rgba(240, 150, 90, 0.22)', 18, 65, 0)
  });
  // Distant Mediterranean Sea
  cut(rect(-30, 640, W + 60, 120, 0), '#1a3048', { key: 'vista_sea', shadow: false, tear: 0 });
  // Distant Sicilian coastline hills & Mount Etna smoke plume
  cut([
    [-40, 680], [140, 610], [320, 640], [540, 540], [720, 600], [900, 560], [1120, 630],
    [1120, 840], [-40, 840]
  ], '#26121e', { key: 'vista_hills', shadow: false, tear: 0.8 });
  // Distant Greek temple on distant acropolis hill
  ctx.save();
  ctx.translate(520, 530);
  cut(rect(-35, -15, 70, 8, 2), '#ede5d4', { key: 'tmp_roof', shadow: false });
  for (let c = -30; c <= 30; c += 12) {
    cut(rect(c, -7, 4, 18, 1), '#ede5d4', { key: 'tmp_c' + c, shadow: false });
  }
  cut(rect(-40, 11, 80, 6, 1), '#ede5d4', { key: 'tmp_base', shadow: false });
  ctx.restore();
  // Cypress grove trees along coastline
  [80, 220, 380, 760, 880, 1020].forEach((cx, i) => {
    cut(ellipsePts(cx, 630, 12, 42, 0, 14), '#120a14', { key: 'cyp_' + i, shadow: false });
  });
}

// 2. Palace Receding Checkered Floor with Royal Crimson Carpet Runner
function drawPalaceFloorWithRunner(y0, h, key) {
  cut(rect(-30, y0, W + 60, h, 0), '#5c1e18', { key: key + '_base', shadow: false, tear: 0 });
  // Perspective checkerboard marble tiles
  const rows = 10;
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * (h / rows);
    const rh = h / rows;
    const tileW = 110 + r * 6;
    for (let c = -tileW; c < W + tileW; c += tileW) {
      if ((r + Math.floor(c / tileW)) % 2 === 0) {
        cut(rect(c + (r % 2) * (tileW / 2), y, tileW - 6, rh - 4, 2), '#ede5d4', {
          key: `${key}_t_${r}_${c}`,
          shadow: false,
          pat: pat.dots('rgba(140,110,80,0.18)', 2, 12)
        });
      }
    }
  }
  // Royal Crimson Runner carpet stretching down the center
  const carpetPts = [
    [410, y0], [670, y0], [740, y0 + h], [340, y0 + h]
  ];
  cut(carpetPts, '#8c1f24', {
    key: key + '_carpet',
    sy: 6,
    pat: pat.dots('rgba(217,164,65,0.25)', 3, 20)
  });
  // Gold embroidered edges on carpet
  ctx.save();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(410, y0); ctx.lineTo(340, y0 + h);
  ctx.moveTo(670, y0); ctx.lineTo(740, y0 + h);
  ctx.stroke();
  ctx.restore();
}

// 3. Grand Classical Colonnade with Arches
function drawPalaceArchways(y, h, key) {
  // Upper stone entablature
  cut(rect(-30, y, W + 60, 70, 4), '#ede5d4', { key: key + '_entab', sy: 8, pat: pat.stripes('rgba(150,130,100,0.2)', 8, 24, 0) });
  // Greek Key Fret Inlay
  cut(rect(-30, y + 20, W + 60, 30, 0), '#d9a441', {
    key: key + '_fret',
    shadow: false,
    tear: 0,
    pat: pat.stripes('rgba(80, 20, 15, 0.45)', 6, 22, Math.PI / 4)
  });
  // Grand Classical Arches spanning between columns
  const archSpans = [[80, 460], [460, 840], [840, 1220]];
  archSpans.forEach(([x1, x2], i) => {
    const cx = (x1 + x2) / 2, r = (x2 - x1) / 2;
    // Arch stone rim
    cut(capsulePts(x1, y + 70, x2, y + 70, 26), '#dfd6c2', { key: `${key}_ar_${i}`, sy: 5 });
  });
}

function drawGreekColumn(x, y, w, h, key) {
  // Base plinth
  cut(rect(x - 24, y + h - 36, w + 48, 36, 4), '#ded4be', { key: key + '_b1', sy: 5 });
  cut(rect(x - 14, y + h - 64, w + 28, 28, 2), '#eee6d4', { key: key + '_b2', sy: 2 });
  // Shaft with fluted stripes
  cut(rect(x, y + 54, w, h - 118, 2), '#f6f0e2', {
    key: key + '_sh',
    sy: 8,
    pat: pat.stripes('rgba(150, 130, 100, 0.25)', 9, 22, 0)
  });
  // Corinthian / Ionic capital
  cut(rect(x - 16, y + 24, w + 32, 30, 3), '#eee6d4', { key: key + '_c1', sy: 3 });
  cut(rect(x - 30, y - 10, w + 60, 34, 6), '#ded4be', { key: key + '_c2', sy: 6 });
  // Acanthus leaf scrolls
  cut(ellipsePts(x - 18, y + 30, 16, 20, -0.4, 12), '#f6cf55', { key: key + '_lscroll', shadow: false });
  cut(ellipsePts(x + w + 18, y + 30, 16, 20, 0.4, 12), '#f6cf55', { key: key + '_rscroll', shadow: false });
}

// 4. Standing Greek Royal Hoplite Guard
function drawStandingGuard(x, y, s, facing = 1, key = 'grd') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * facing, s);
  // Upright Hoplite Spear (Dory)
  ctx.save();
  ctx.strokeStyle = '#5c3818';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(35, -280); ctx.lineTo(35, 160);
  ctx.stroke();
  // Bronze spearhead
  cut([[-6 + 35, -260], [35, -310], [6 + 35, -260], [35, -255]], '#c4892c', { key: key + '_spear_tip', shadow: false });
  ctx.restore();

  // Guard Legs & greaves
  cut(capsulePts(-20, 50, -20, 150, 20), '#c4892c', { key: key + '_leg_l', sy: 4 });
  cut(capsulePts(20, 50, 20, 150, 20), '#c4892c', { key: key + '_leg_r', sy: 4 });

  // White tunic & leather pteruges kilt
  cut(rect(-35, 20, 70, 55, 4), '#fbf6ea', { key: key + '_kilt', sy: 4, pat: pat.stripes('rgba(140,40,30,0.35)', 4, 12, 0) });

  // Bronze Muscle Cuirass Torso
  cut(rect(-32, -60, 64, 90, 8), '#c4892c', { key: key + '_torso', sy: 6, crayon: '#8c5a1a' });

  // Round Greek Shield (Aspis) strapped to left arm
  cut(ellipsePts(-38, 0, 48, 65, 0, 24), '#c4892c', { key: key + '_shield_rim', sy: 6 });
  cut(ellipsePts(-38, 0, 38, 52, 0, 20), '#702018', { key: key + '_shield_core', shadow: false });
  cut([[-46, 12], [-38, -14], [-30, 12]], '#d9a441', { key: key + '_shield_lambda', shadow: false, tear: 0 });

  // Corinthian Bronze Helmet with high red crest
  cut(ellipsePts(0, -95, 28, 34, 0, 20), '#c4892c', { key: key + '_helm', sy: 5 });
  // Helmet eye slits
  cut(rect(-14, -98, 10, 8, 2), '#180a06', { key: key + '_eye_l', shadow: false });
  cut(rect(4, -98, 10, 8, 2), '#180a06', { key: key + '_eye_r', shadow: false });
  // Red horsehair crest
  cut([[-10, -125], [0, -165], [10, -125], [18, -100], [-18, -100]], '#8c1f24', { key: key + '_crest', sy: 4 });
  ctx.restore();
}

// 5. Tripod Bronze Brazier with Flickering Embers & Fire
function drawTripodBrazier(x, y, s, key) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  cut(capsulePts(-50, 120, -20, 0, 14), '#a06a28', { key: key + '_leg1', sy: 5 });
  cut(capsulePts(50, 120, 20, 0, 14), '#a06a28', { key: key + '_leg2', sy: 5 });
  cut(capsulePts(0, 130, 0, 0, 14), '#7e521e', { key: key + '_leg3', sy: 4 });
  cut(ellipsePts(0, 0, 75, 26, 0, 24), '#c4892c', { key: key + '_basin', sy: 6 });
  cut(ellipsePts(0, -6, 68, 20, 0, 20), '#381608', { key: key + '_coals', shadow: false });
  for (let i = 0; i < 6; i++) {
    const ex = -40 + i * 16, ey = -6 + ((i * 3) % 8);
    cut(ellipsePts(ex, ey, 6, 4, 0, 10), '#ec7a4f', { key: key + '_emb' + i, shadow: false });
  }
  for (let f = 0; f < 3; f++) {
    const fT = (TT * 3.5 + f * 0.33) % 1;
    const fy = -10 - fT * 60;
    const fx = Math.sin(TT * 6 + f * 2) * 12;
    ctx.save();
    ctx.globalAlpha = (1 - fT) * 0.8;
    cut(ellipsePts(fx, fy, 12 * (1 - fT * 0.5), 18 * (1 - fT * 0.5), 0, 12), '#f6cf55', { key: key + '_flm' + f, shadow: false });
    ctx.restore();
  }
  ctx.restore();
}

// 6. Gilded Royal Throne
function drawThrone(x, y, s, key) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // 3-tier Marble Dais
  cut(rect(-250, 200, 500, 36, 4), '#ded4be', { key: key + '_step0', sy: 5 });
  cut(rect(-280, 236, 560, 42, 4), '#cbbe9f', { key: key + '_step1', sy: 6 });
  cut(rect(-320, 278, 640, 48, 6), '#b8aa8b', { key: key + '_step2', sy: 8 });
  // Royal Standards flanking throne
  [-220, 220].forEach((sx, i) => {
    cut(capsulePts(sx, -220, sx, 200, 10), '#c4892c', { key: `${key}_pole_${i}`, sy: 4 });
    cut(ellipsePts(sx, -225, 14, 14, 0, 12), '#f6cf55', { key: `${key}_spear_${i}` });
    cut(rect(sx - (i === 0 ? 55 : -5), -190, 50, 120, 4), '#5a256a', {
      key: `${key}_ban_${i}`,
      sy: 5,
      pat: pat.dots('rgba(217,164,65,0.3)', 2, 14)
    });
  });
  // Throne backrest with purple velvet insert
  cut(rect(-150, -230, 300, 370, 24), '#d9a441', { key: key + '_th_back', sy: 12, crayon: '#b58428' });
  cut(rect(-112, -190, 224, 310, 16), '#5a256a', { key: key + '_th_cush', sy: 4, pat: pat.dots('rgba(217, 164, 65, 0.28)', 3, 26) });
  cut(ellipsePts(-140, -245, 18, 18, 0, 14), '#f6cf55', { key: key + '_fin_l' });
  cut(ellipsePts(140, -245, 18, 18, 0, 14), '#f6cf55', { key: key + '_fin_r' });
  cut(rect(-165, 20, 40, 160, 6), '#f6cf55', { key: key + '_arm_l', sy: 4 });
  cut(rect(125, 20, 40, 160, 6), '#f6cf55', { key: key + '_arm_r', sy: 4 });
  cut(rect(-155, 130, 310, 42, 4), '#d9a441', { key: key + '_seat', sy: 6 });
  ctx.restore();
}

function drawDionysius(x, y, s, pose = 'idle', key = 'dio') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const breath = Math.sin(TT * 2.2) * 0.02;
  ctx.scale(1, 1 + breath);
  cut(rect(-65, -80, 130, 240, 18), '#5a256a', {
    key: key + '_toga',
    sy: 8,
    pat: pat.stripes('rgba(217,164,65,0.25)', 5, 28, 0.4)
  });
  cut(capsulePts(-60, -70, 70, 60, 44), '#eedec2', { key: key + '_sash', sy: 4 });
  cut(ellipsePts(0, -140, 42, 50, 0, 24), PAL.skin2, { key: key + '_head', sy: 6 });
  cut([[-36, -130], [-44, -90], [0, -60], [44, -90], [36, -130]], '#221510', { key: key + '_beard', sy: 4 });
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.22;
    cut(ellipsePts(Math.sin(a) * 36, -170 - Math.cos(a) * 12, 12, 6, a + 0.4, 10), '#f6cf55', { key: key + '_leaf' + i, shadow: false });
  }
  face(0, -140, 1.1, pose === 'mock' ? 'happy' : 'focus');
  if (pose === 'mock' || pose === 'point') {
    cut(capsulePts(45, -70, 135, -110, 26), PAL.skin2, { key: key + '_arm_r', sy: 5 });
    cut(ellipsePts(150, -120, 16, 16, 0, 14), PAL.skin2, { key: key + '_hand_r' });
  } else {
    cut(capsulePts(40, -60, 75, -20, 24), PAL.skin2, { key: key + '_arm_r', sy: 4 });
    cut(ellipsePts(85, -25, 14, 18, 0, 12), '#f6cf55', { key: key + '_cup' });
  }
  ctx.restore();
}

function drawDamocles(x, y, s, pose = 'bow', key = 'damo') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  if (pose === 'bow') {
    const bowPhase = Math.sin(TT * 3.2);
    const bowAngle = 0.15 + bowPhase * 0.12;
    ctx.rotate(bowAngle);
    cut(rect(-55, -70, 110, 220, 16), '#fbf6ea', { key: key + '_tunic', sy: 6, pat: pat.dots('rgba(63, 159, 154, 0.25)', 3, 24) });
    cut(capsulePts(-40, -60, 50, 40, 36), PAL.teal, { key: key + '_mantle', sy: 4 });
    cut(ellipsePts(20, -130, 38, 44, 0, 20), PAL.skin1, { key: key + '_head', sy: 5 });
    cut(ellipsePts(14, -155, 42, 26, 0, 18), '#4a3020', { key: key + '_hair', sy: 3 });
    face(24, -130, 0.95, 'happy');
    cut(capsulePts(40, -70, 95, -110, 22), PAL.skin1, { key: key + '_arm1', sy: 4 });
    cut(capsulePts(30, -50, 80, -90, 20), PAL.skin1, { key: key + '_arm2', sy: 3 });
  } else if (pose === 'seated_happy') {
    const breath = Math.sin(TT * 2.0) * 0.03;
    ctx.scale(1 + breath, 1 + breath);
    cut(rect(-60, -70, 120, 210, 16), '#5a256a', { key: key + '_robe', sy: 8, pat: pat.stripes('rgba(246, 207, 85, 0.3)', 4, 25, 0.3) });
    cut(ellipsePts(0, -135, 40, 46, 0, 20), PAL.skin1, { key: key + '_head', sy: 5 });
    cut(ellipsePts(0, -160, 44, 24, 0, 18), '#4a3020', { key: key + '_hair' });
    cut(rect(-36, -155, 72, 10, 2), '#f6cf55', { key: key + '_band' });
    face(0, -135, 1.0, 'smile');
    cut(capsulePts(45, -60, 85, -100, 22), PAL.skin1, { key: key + '_arm_up', sy: 4 });
    cut(ellipsePts(95, -120, 20, 26, 0, 16), '#f6cf55', { key: key + '_chalice', sy: 6 });
  } else if (pose === 'terror') {
    const shake = Math.sin(TT * 36) * 3.5;
    ctx.translate(shake, 0);
    cut(rect(-65, -70, 130, 220, 16), '#5a256a', { key: key + '_robe', sy: 8 });
    cut(ellipsePts(0, -145, 42, 46, 0, 22), PAL.skin1, { key: key + '_head_t', sy: 6 });
    cut(ellipsePts(-14, -152, 12, 16, 0, 14), '#ffffff', { key: key + '_eye_l', shadow: false });
    cut(ellipsePts(14, -152, 12, 16, 0, 14), '#ffffff', { key: key + '_eye_r', shadow: false });
    cut(ellipsePts(-14, -157, 5, 5, 0, 10), PAL.ink, { key: key + '_pup_l', shadow: false });
    cut(ellipsePts(14, -157, 5, 5, 0, 10), PAL.ink, { key: key + '_pup_r', shadow: false });
    cut(ellipsePts(0, -124, 15, 18, 0, 14), '#3a1210', { key: key + '_mouth', shadow: false });
    cut(capsulePts(-50, -50, -85 + shake, -115, 22), PAL.skin1, { key: key + '_h_l', sy: 4 });
    cut(capsulePts(50, -50, 85 - shake, -115, 22), PAL.skin1, { key: key + '_h_r', sy: 4 });
  }
  ctx.restore();
}

function drawBanquetTable(x, y, s, key = 'feast') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  cut(capsulePts(-260, 40, -250, 140, 26), PAL.woodD, { key: key + '_leg1', sy: 6 });
  cut(capsulePts(260, 40, 250, 140, 26), PAL.woodD, { key: key + '_leg2', sy: 6 });
  cut(rect(-300, 10, 600, 38, 4), PAL.wood, { key: key + '_top', sy: 8, pat: pat.grainWood('rgba(80,40,10,0.25)') });
  cut([[-280, 24], [280, 24], [250, 110], [180, 70], [80, 110], [-60, 70], [-190, 110], [-280, 24]], '#f8f5ee', {
    key: key + '_cloth',
    sy: 6,
    pat: pat.dots('rgba(217,164,65,0.18)', 2, 14)
  });
  // Silver platter with roast fowl
  cut(ellipsePts(0, -8, 110, 26, 0, 24), '#dcdcdc', { key: key + '_plat', sy: 4 });
  cut(ellipsePts(0, -20, 75, 34, 0, 20), '#925022', { key: key + '_roast', sy: 4 });
  for (let i = 0; i < 3; i++) {
    const stT = (TT * 1.5 + i * 0.4) % 1;
    const sy = -30 - stT * 90;
    const sx = Math.sin(TT * 3 + i * 2) * 20 + (i - 1) * 35;
    ctx.save();
    ctx.globalAlpha = (1 - stT) * 0.35;
    cut(ellipsePts(sx, sy, 14 * (1 + stT), 22 * (1 + stT), 0, 14), '#ffffff', { key: key + '_stm' + i, shadow: false });
    ctx.restore();
  }
  // Purple grape bowl
  cut(ellipsePts(-150, -10, 38, 18, 0, 16), '#f6cf55', { key: key + '_gbowl' });
  for (let g = 0; g < 7; g++) {
    const gx = -160 + (g % 3) * 12 + Math.floor(g / 3) * 6;
    const gy = -24 + Math.floor(g / 3) * 12;
    cut(ellipsePts(gx, gy, 8, 8, 0, 10), '#4a1a58', { key: key + '_grp' + g, shadow: false });
  }
  // Golden bowl of figs & pomegranates
  cut(ellipsePts(150, -10, 38, 18, 0, 16), '#f6cf55', { key: key + '_fbowl' });
  cut(ellipsePts(145, -24, 12, 14, 0, 12), '#8c2420', { key: key + '_pom1', shadow: false });
  cut(ellipsePts(160, -22, 10, 12, 0, 12), '#5a2d18', { key: key + '_fig1', shadow: false });
  ctx.restore();
}

function drawHangingSword(x, y, s, angle = 0, key = 'swd') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);

  // Single equine horsehair
  ctx.save();
  ctx.strokeStyle = '#181216';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -600);
  ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.restore();

  // Ceiling bronze rosette mount
  cut(ellipsePts(0, -600, 36, 20, 0, 16), '#c4892c', { key: key + '_mount', sy: 4 });
  // Pommel
  cut(ellipsePts(0, 0, 20, 20, 0, 16), '#f6cf55', { key: key + '_pom', sy: 3 });
  cut(ellipsePts(0, 0, 8, 8, 0, 10), '#8c1f24', { key: key + '_jewel', shadow: false });
  // Grip
  cut(rect(-10, 10, 20, 65, 3), '#3a2016', { key: key + '_grip', sy: 4, pat: pat.stripes('rgba(246,207,85,0.4)', 3, 10, 0.4) });
  // Crossguard
  cut(rect(-70, 75, 140, 22, 4), '#d9a441', { key: key + '_guard', sy: 6 });
  // Double-edged steel blade (Greek Xiphos leaf-shaped contour)
  const bladePts = [
    [-22, 95], [-26, 260], [-30, 380], [-20, 520],
    [0, 640],
    [20, 520], [30, 380], [26, 260], [22, 95]
  ];
  cut(bladePts, '#dbe6f0', {
    key: key + '_blade',
    sy: 12,
    grain: 1.2,
    crayon: '#a8c2d8'
  });
  ctx.save();
  ctx.strokeStyle = '#8a9ea8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 95); ctx.lineTo(0, 620); ctx.stroke();
  const glintPos = 140 + ((TT * 180) % 460);
  cut(ellipsePts(0, glintPos, 8, 28, 0, 12), '#ffffff', { key: key + '_glint', shadow: false });
  ctx.restore();
  ctx.restore();
}

// Character-anchored cut-paper speech bubbles and zero-spoiler live narration
function drawSpeechBubble(phrase, role, lineId) {
  let bx = CX, by = 1420, tx = null, ty = null, roleTitle = 'NARRATOR';
  let tagBg = '#fbf6ea', tagText = '#2a1d18', bannerBorder = '#70261e';
  let isShaky = false;

  if (role === 'damocles') {
    roleTitle = 'DAMOCLES';
    tagBg = '#fef9ee';
    tagText = '#1f160b';
    bannerBorder = '#d9a441';
    if (lineId === 'b1_damocles') {
      bx = 680; by = 1040; tx = 800; ty = 1140;
    } else if (lineId === 'b4_damocles') {
      bx = 540; by = 760; tx = 540; ty = 880;
      isShaky = true;
      tagBg = '#fff8f0';
      bannerBorder = '#c43020';
    }
  } else if (role === 'dionysius') {
    roleTitle = 'KING DIONYSIUS';
    tagBg = '#481c56';
    tagText = '#ffffff';
    bannerBorder = '#f6cf55';
    if (lineId === 'b2_dionysius') {
      bx = 420; by = 960; tx = 290; ty = 1060;
    } else if (lineId === 'b4_dionysius') {
      bx = 440; by = 980; tx = 340; ty = 1080;
    }
  }

  ctx.save();
  const fontSize = 32;
  ctx.font = `600 ${fontSize}px ${HAND}`;

  // Word wrap for long clauses
  const words = phrase.split(' ');
  const lines = [];
  let curLine = '';
  for (const w of words) {
    const test = curLine ? curLine + ' ' + w : w;
    if (ctx.measureText(test).width > 480) {
      if (curLine) lines.push(curLine);
      curLine = w;
    } else {
      curLine = test;
    }
  }
  if (curLine) lines.push(curLine);

  let maxW = 0;
  for (const l of lines) {
    maxW = Math.max(maxW, ctx.measureText(l).width);
  }
  const boxW = Math.min(W - 140, Math.max(340, maxW + 64));
  const lineH = fontSize + 8;
  const boxH = Math.max(76, lines.length * lineH + 34);
  const x0 = bx - boxW / 2;
  const y0 = by - boxH / 2;

  // Speech bubble pointer tail
  if (tx !== null && ty !== null) {
    const tailBaseX = clamp(tx, x0 + 40, x0 + boxW - 40);
    const tailBaseY = (ty > by) ? y0 + boxH : y0;
    const tailPts = [
      [tailBaseX - 16, tailBaseY],
      [tx, ty],
      [tailBaseX + 16, tailBaseY]
    ];
    cut(tailPts, tagBg, { key: 'sub_tail', shadow: false, tear: 0 });
    ctx.strokeStyle = bannerBorder;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tailBaseX - 16, tailBaseY);
    ctx.lineTo(tx, ty);
    ctx.lineTo(tailBaseX + 16, tailBaseY);
    ctx.stroke();
  }

  // Speech bubble body
  let bubblePts = rect(x0, y0, boxW, boxH, 16);
  if (isShaky) {
    bubblePts = bubblePts.map(([px, py]) => [px + Math.sin(TT * 40 + py) * 3, py + Math.cos(TT * 40 + px) * 2]);
  }
  cut(bubblePts, tagBg, {
    key: 'sub_bubble',
    sy: 6,
    sb: 14,
    pat: pat.dots('rgba(0,0,0,0.05)', 2, 14)
  });

  ctx.strokeStyle = bannerBorder;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x0 + 4, y0 + 4, boxW - 8, boxH - 8);

  // Speaker label pill
  cut(rect(x0 + 16, y0 - 16, 170, 28, 4), bannerBorder, { key: 'sub_pill', shadow: false });
  ctx.fillStyle = (role === 'dionysius') ? '#180820' : '#2a1d18';
  ctx.font = `700 15px sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(roleTitle, x0 + 26, y0 + 3);

  // Text content
  ctx.fillStyle = tagText;
  ctx.font = `600 ${fontSize}px ${HAND}`;
  ctx.textAlign = 'center';
  lines.forEach((l, i) => {
    const textY = y0 + 36 + (i + 0.5) * lineH;
    ctx.fillText(l, bx, textY);
  });

  ctx.restore();
}

// Zero-spoiler live subtitle engine matching punctuation boundaries
function drawLiveNarration() {
  const V = (typeof VOICE !== 'undefined') ? VOICE : (window.VOICE || null);
  if (!V || !V.lines) return;
  const t = TT;
  const line = V.lines.find(l => t >= l.t0 && t <= l.t1);
  if (!line || !line.words || line.words.length === 0) return;

  const clauses = [];
  let curr = [];
  for (const w of line.words) {
    curr.push(w);
    const hasPunct = /[,.?!:;—…'"]$/.test(w.w.trim());
    if (hasPunct || curr.length >= 6) {
      clauses.push([...curr]);
      curr = [];
    }
  }
  if (curr.length > 0) clauses.push(curr);

  const activeClause = clauses.find(c => {
    const c0 = c[0].t0;
    const c1 = c[c.length - 1].t1;
    return t >= (c0 - 0.15) && t <= (c1 + 0.35);
  });
  if (!activeClause) return;

  const phrase = activeClause.map(w => w.w).join(' ').trim();
  if (!phrase) return;

  drawSpeechBubble(phrase, line.role || 'narrator', line.id);
}

// ---------------------------------------------------------------------
// ACT 1: The Throne Room of King Dionysius of Syracuse (0.0s – 11.2s)
// Self-explanatory: Full royal court, colonnade vista, red carpet, standing hoplite guards
// ---------------------------------------------------------------------
function scene1Court() {
  // 1. Illustrated Distant Horizon: Aegean Coastline, Sea, Temple, Cypress groves
  drawPalaceExteriorVista();

  // 2. Palace Upper Architecture: Classical Vault Archways & Greek Key Entablature
  drawPalaceArchways(140, 80, 'act1_arch');

  // 3. Illustrated Palace Floor: Checkerboard Marble Tiles with Royal Crimson Runner
  drawPalaceFloorWithRunner(1360, 580, 'act1_fl');

  // 4. Grand Marble Colonnade receding in perspective
  drawGreekColumn(50, 160, 120, 1280, 'col_l1');
  drawGreekColumn(910, 160, 120, 1280, 'col_r1');

  // 5. Standing Royal Greek Hoplite Guards on Guard Duty
  drawStandingGuard(210, 1260, 0.95, 1, 'guard1_l');
  drawStandingGuard(870, 1260, 0.95, -1, 'guard1_r');

  // 6. Bronze Tripod Brazier with glowing embers
  drawTripodBrazier(120, 1380, 0.9, 'brz1');

  // 7. Gilded Royal Throne elevated on the 3-step dais
  drawThrone(540, 1060, 1.15, 'throne1');

  // 8. Foreground Characters: King Dionysius on throne & Courtier Damocles bowing
  drawDionysius(540, 940, 1.15, TT < 5.8 ? 'idle' : 'mock', 'dio1');
  drawDamocles(800, 1240, 1.05, 'bow', 'damo1');

  // 9. Swinging Hanging Lamps
  const swing1 = Math.sin(TT * 2.2) * 0.08;
  ctx.save();
  ctx.translate(340, 200);
  ctx.rotate(swing1);
  ctx.strokeStyle = '#c4892c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 150); ctx.stroke();
  cut(ellipsePts(0, 170, 24, 38, 0, 18), '#f6cf55', { key: 'lamp1_l', sy: 8 });
  ctx.restore();

  const swing2 = Math.sin(TT * 2.2 + 0.8) * 0.08;
  ctx.save();
  ctx.translate(740, 200);
  ctx.rotate(swing2);
  ctx.strokeStyle = '#c4892c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 150); ctx.stroke();
  cut(ellipsePts(0, 170, 24, 38, 0, 18), '#f6cf55', { key: 'lamp1_r', sy: 8 });
  ctx.restore();

  drawLiveNarration();
}

// ---------------------------------------------------------------------
// ACT 2: The Grand Banquet Feast (11.2s – 22.2s)
// Self-explanatory: Lavish feast hall, grand arched windows, credenza, standing candelabra, multi-dish table
// ---------------------------------------------------------------------
function scene2Feast() {
  // 1. Illustrated Night Palace Windows: Arched stone windows revealing starry sky & torchlit gardens
  cut(rect(-30, -30, W + 60, H + 60, 0), '#220e2e', {
    key: 'act2_wall',
    shadow: false,
    tear: 0,
    pat: pat.stripes('rgba(255, 230, 180, 0.04)', 30, 90, 0.4)
  });

  // Grand Arched Palace Windows
  [180, 540, 900].forEach((wx, i) => {
    cut(capsulePts(wx, 80, wx, 380, 150), '#0e0514', { key: `win_${i}`, shadow: false });
    // Stars and moon in windows
    for (let s = 0; s < 5; s++) {
      cut(ellipsePts(wx - 50 + s * 25, 120 + ((s * 35) % 90), 3, 3, 0, 8), '#f6ecc8', { key: `win_s_${i}_${s}`, shadow: false });
    }
  });

  // 2. Upper Classical Frieze & Stone Architrave
  drawPalaceArchways(380, 70, 'act2_arch');

  // 3. Palace Banquet Floor with Mosaic Rosette Medallion
  drawPalaceFloorWithRunner(1360, 580, 'act2_fl');
  // Circular Medallion in center
  cut(ellipsePts(540, 1540, 220, 90, 0, 32), '#d9a441', { key: 'medallion2', sy: 6 });
  cut(ellipsePts(540, 1540, 180, 70, 0, 28), '#5a256a', { key: 'medallion2_in', shadow: false });

  // 4. Colonnade & Torches in Bronze Wall Sconces
  drawGreekColumn(50, 160, 120, 1280, 'col_l2');
  drawGreekColumn(910, 160, 120, 1280, 'col_r2');

  // Wall Torches with flickering flame particles
  [210, 870].forEach((tx, i) => {
    cut(capsulePts(tx, 540, tx, 620, 14), '#c4892c', { key: `sc_rod_${i}`, sy: 4 });
    cut(ellipsePts(tx, 530, 16, 26, 0, 14), '#f6cf55', { key: `sc_flm_${i}`, shadow: false });
  });

  // 5. Left Set Piece: Gilded Palace Credenza with Wine Amphoras and Vessels
  cut(rect(100, 1220, 200, 140, 6), PAL.wood, { key: 'cred2_body', sy: 8, pat: pat.grainWood('rgba(60,30,10,0.3)') });
  cut(rect(90, 1210, 220, 18, 4), PAL.woodD, { key: 'cred2_top', sy: 4 });
  cut(ellipsePts(160, 1160, 26, 38, 0, 18), '#8c352a', { key: 'amp_c1', sy: 5 });
  cut(ellipsePts(240, 1170, 22, 30, 0, 16), '#f6cf55', { key: 'jug_c1', sy: 4 });

  // 6. Right Set Piece: Three-Candle Bronze Standing Candelabra
  cut(capsulePts(890, 1340, 890, 1120, 14), '#d9a441', { key: 'cand2_stem', sy: 4 });
  cut(rect(850, 1110, 80, 14, 4), '#d9a441', { key: 'cand2_bar' });
  for (let c = 0; c < 3; c++) {
    cut(ellipsePts(860 + c * 30, 1095, 8, 14, 0, 10), '#f6cf55', { key: 'cand2_flm' + c, shadow: false });
  }

  // 7. Gilded Throne now occupied by Damocles
  drawThrone(540, 1060, 1.15, 'throne2');
  drawDamocles(540, 940, 1.15, 'seated_happy', 'damo2');

  // 8. Foreground Banquet Table laden with roast, grapes, figs, linen
  drawBanquetTable(540, 1380, 1.1, 'tbl2');

  // 9. King Dionysius standing to the side with sardonic smirk
  drawDionysius(260, 1160, 1.0, 'point', 'dio2');

  drawLiveNarration();
}

// ---------------------------------------------------------------------
// ACT 3: The Lacunaria Ceiling Vault & The Hanging Sword (22.2s – 30.8s)
// Self-explanatory: Upward looking perspective into soaring coffered ceiling, gold rosettes, moonlight, steel Xiphos
// ---------------------------------------------------------------------
function scene3Sword() {
  // 1. Deep Perspective Palace Ceiling Vault (Lacunaria)
  cut(rect(-30, -30, W + 60, H + 60, 0), '#0b111a', {
    key: 'act3_wall',
    shadow: false,
    tear: 0,
    pat: pat.dots('rgba(180, 210, 240, 0.05)', 3, 60)
  });

  // Coffered Cedar Rafter Beams converging
  for (let y = 60; y < 800; y += 170) {
    cut(rect(-30, y, W + 60, 52, 4), '#22150e', { key: 'beam_' + y, sy: 8, pat: pat.grainWood('rgba(0,0,0,0.4)') });
    // Inlaid Gold Starburst Rosettes along beams
    [120, 330, 540, 750, 960].forEach((rx, i) => {
      cut(ellipsePts(rx, y + 26, 18, 18, 0, 16), '#d9a441', { key: `ros_${y}_${i}`, shadow: false });
    });
  }

  // Vertical Coffering divider beams
  [220, 430, 650, 860].forEach((vx, i) => {
    cut(rect(vx, 0, 36, 800, 2), '#1a100a', { key: 'vbeam_' + i, shadow: false });
  });

  // 2. High Clerestory Arch Windows with Slanted Beams of Moonlight
  ctx.save();
  ctx.fillStyle = 'rgba(190, 220, 255, 0.05)';
  ctx.beginPath();
  ctx.moveTo(60, 0); ctx.lineTo(340, 1300); ctx.lineTo(580, 1300); ctx.lineTo(300, 0);
  ctx.fill();
  ctx.restore();

  // 3. Hanging Bronze Chain Chandelier
  ctx.save();
  ctx.translate(220, 360);
  cut(rect(-65, 0, 130, 16, 4), '#a06a28', { key: 'chand_bar', sy: 4 });
  cut(capsulePts(0, -280, 0, 0, 6), '#a06a28', { key: 'chand_chain', shadow: false });
  for (let l = -1; l <= 1; l++) {
    cut(ellipsePts(l * 50, -12, 9, 15, 0, 10), '#f6cf55', { key: 'chand_flm' + l, shadow: false });
  }
  ctx.restore();

  // 4. The Single Horsehair & Glistening Broadsword
  const swing = Math.sin(TT * 2.4) * 0.09;
  drawHangingSword(540, 480, 1.15, swing, 'sword3');

  // 5. Down Below: Top-down perspective view of the royal banquet couch & Damocles looking up
  ctx.save();
  ctx.translate(540, 1480);
  // Gilded couch frame
  cut(rect(-360, -180, 720, 360, 24), '#d9a441', { key: 'couch_top_frame', sy: 12 });
  cut(rect(-320, -140, 640, 280, 16), '#5a256a', { key: 'couch_top_cush', sy: 6, pat: pat.dots('rgba(217,164,65,0.25)', 3, 24) });
  // Bolster pillows
  cut(capsulePts(-260, -100, -260, 100, 50), '#eedec2', { key: 'bolster_l', sy: 4 });
  cut(capsulePts(260, -100, 260, 100, 50), '#eedec2', { key: 'bolster_r', sy: 4 });
  // Overturned wine flagon on couch edge
  cut(ellipsePts(-160, 100, 22, 32, 0.6, 14), '#f6cf55', { key: 'couch_cup', sy: 4 });

  // Damocles staring up in shock
  cut(ellipsePts(0, 0, 140, 160, 0, 24), '#5a256a', { key: 'damo_top_robe', sy: 10 });
  cut(ellipsePts(0, -50, 90, 90, 0, 20), PAL.skin1, { key: 'damo_top_head', sy: 8 });
  cut(rect(-70, -70, 140, 16, 4), '#f6cf55', { key: 'top_crown' });
  cut(ellipsePts(-30, -60, 16, 22, 0, 14), '#ffffff', { key: 'top_el', shadow: false });
  cut(ellipsePts(30, -60, 16, 22, 0, 14), '#ffffff', { key: 'top_er', shadow: false });
  cut(ellipsePts(-30, -68, 7, 7, 0, 10), PAL.ink, { key: 'top_pl', shadow: false });
  cut(ellipsePts(30, -68, 7, 7, 0, 10), PAL.ink, { key: 'top_pr', shadow: false });
  ctx.restore();

  drawLiveNarration();
}

// ---------------------------------------------------------------------
// ACT 4: The Chaos of Terror (30.8s – 42.0s)
// Self-explanatory: High-tension dramatic throne room, guards, shattered feast, pool of red wine, trembling Damocles
// ---------------------------------------------------------------------
function scene4Terror() {
  // 1. High-contrast dramatic crimson palace walls with deep cast shadows
  cut(rect(-30, -30, W + 60, H + 60, 0), '#180a0e', {
    key: 'act4_wall',
    shadow: false,
    tear: 0,
    pat: pat.dots('rgba(217, 164, 65, 0.05)', 3, 70)
  });

  // Architectural Archways & Columns
  drawPalaceArchways(140, 80, 'act4_arch');
  drawPalaceFloorWithRunner(1360, 580, 'act4_fl');
  drawGreekColumn(50, 160, 120, 1280, 'col_l4');
  drawGreekColumn(910, 160, 120, 1280, 'col_r4');

  // Standing Greek Royal Guards flanking the scene in stoic attention
  drawStandingGuard(190, 1260, 0.95, 1, 'guard4_l');
  drawStandingGuard(880, 1260, 0.95, -1, 'guard4_r');

  // Bronze Brazier with high flickering flame
  drawTripodBrazier(120, 1380, 0.9, 'brz4');

  // The deadly sword tip suspended at top center, shivering with high-tension micro-tremors
  const swordTremor = Math.sin(TT * 45) * 0.015;
  drawHangingSword(540, 220, 1.25, swordTremor, 'sword4');

  // Gilded Royal Throne
  drawThrone(540, 1060, 1.15, 'throne4');

  // Overturned Feast & Spilled Crimson Wine Pool spreading across the steps
  const fallT = clamp((TT - 31.5) / 1.4);
  if (fallT > 0) {
    const poolR = Math.min(190, fallT * 150);
    cut(ellipsePts(660, 1460, poolR, poolR * 0.45, 0, 24), '#601018', { key: 'wine_pool', shadow: false });
    // Overturned ceramic plates, broken amphora, rolling fruit
    cut(ellipsePts(730, 1440, 20, 14, 0.4, 12), '#d9a441', { key: 'shat_chalice', sy: 4 });
    cut(ellipsePts(590, 1480, 16, 16, 0, 12), '#8c2420', { key: 'roll_pom', shadow: false });
    cut(ellipsePts(630, 1490, 12, 12, 0, 10), '#4a1a58', { key: 'roll_grp', shadow: false });
  }

  // Damocles frozen in terror or fleeing
  if (TT < 38.0) {
    drawDamocles(540, 980, 1.15, 'terror', 'damo4');
    // Falling chalice tumbling through air
    if (fallT > 0 && fallT < 1.0) {
      const cy = 1040 + fallT * fallT * 340;
      const cr = fallT * 3.2;
      ctx.save();
      ctx.translate(660, cy);
      ctx.rotate(cr);
      cut(ellipsePts(0, 0, 24, 32, 0, 16), '#f6cf55', { key: 'drop_cup', sy: 6 });
      for (let d = 0; d < 6; d++) {
        const dy = 20 + d * 18 + fallT * 40;
        const dx = Math.sin(d * 1.5) * 22;
        cut(ellipsePts(dx, dy, 6, 8, 0, 10), '#7c1822', { key: 'drop_w' + d, shadow: false });
      }
      ctx.restore();
    }
  } else {
    // Scrambling off the throne in desperate panic
    const fleeProgress = clamp((TT - 38.0) / 3.0);
    const fleeX = 540 + fleeProgress * 650;
    ctx.save();
    ctx.translate(fleeX, 1000);
    cut(rect(-50, -60, 100, 180, 14), '#5a256a', { key: 'flee_robe', sy: 8 });
    cut(ellipsePts(20, -110, 34, 40, 0.2, 18), PAL.skin1, { key: 'flee_head', sy: 4 });
    face(24, -110, 0.9, 'wow');
    ctx.restore();
  }

  // King Dionysius standing calmly beside the left pillar, watching with arms folded
  drawDionysius(320, 1160, 0.95, 'idle', 'dio4');

  drawLiveNarration();
}
