// =====================================================================
// pieces/abraham_explainer/src/scenes.js
// 4 Scenes: Patriarch Hook, Mesopotamian Journey, Lineage Split, Three Faiths
// =====================================================================

function drawSceneCaption(text, accent = '#e4a850') {
  ctx.save();
  ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const tw = ctx.measureText(text).width;
  const pad = 32;
  const bw = Math.min(780, tw + pad * 2);
  const bh = 64;
  const bx = 540 - bw / 2;
  const by = 1440;

  // Background
  ctx.fillStyle = 'rgba(18, 10, 26, 0.94)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();

  // Border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 540, by + bh / 2);
  ctx.restore();
}

// ---------------------------------------------------------------------
// Shot 1: The Patriarch Hook (0.00s - 6.00s)
// ---------------------------------------------------------------------
function scene01AbrahamHook() {
  const t = TT;
  const u = clamp(t / 6.0, 0, 1);

  // Background with 1200px overscan bleed
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.46,
    spotColor: 'rgba(228, 168, 80, 0.14)',
    overscan: 1200
  });

  // Dynamic expanding energy rings around the Patriarch
  for (let k = 0; k < 3; k++) {
    const ringPhase = ((t * 0.6 + k * 0.33) % 1.0);
    const r = 60 + ringPhase * 360;
    const alpha = (1 - ringPhase) * 0.35;
    ctx.strokeStyle = `rgba(228, 168, 80, ${alpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(540, 920, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Halo glow behind Abraham
  const pulseR = 150 + Math.sin(t * 8) * 16;
  const pGrad = ctx.createRadialGradient(540, 920, 40, 540, 920, pulseR);
  pGrad.addColorStop(0, 'rgba(228, 168, 80, 0.32)');
  pGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = pGrad;
  ctx.beginPath(); ctx.arc(540, 920, pulseR, 0, Math.PI * 2); ctx.fill();

  // Patriarch Abraham figure
  drawHistoricalFigure(ctx, 540, 1060, 2.1, {
    robeColor: '#e4a850',
    robeShade: '#b87c28',
    headdress: true,
    prop: 'staff',
    beard: true
  });

  // Screen-Space HUD (decoupled from camera)
  screenSpace(ctx, () => {
    const eras = [
      { label: '2000 BC', y: 440 },
      { label: '1300 BC', y: 720 },
      { label: '30 AD', y: 1000 },
      { label: '610 AD', y: 1280 }
    ];
    drawTimelineSpine(ctx, 70, 360, 1400, eras, 0);

    drawSafeBadge(ctx, 'THE PATRIARCH', '3 FAITHS · 4 BILLION BELIEVERS', 540, 260, '#e4a850');

    let cap = '"Three global faiths. Four billion believers."';
    if (t >= 3.6) {
      cap = '"All began with one man: Abraham."';
    }
    drawSceneCaption(cap, '#e4a850');
  });
}

// ---------------------------------------------------------------------
// Shot 2: The Mesopotamian Journey (6.00s - 10.50s)
// ---------------------------------------------------------------------
function scene02MesopotamiaJourney() {
  const t = TT;
  const u = clamp((t - 6.0) / 4.5, 0, 1);

  // Background with 1200px overscan bleed
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.48,
    spotColor: 'rgba(56, 189, 248, 0.12)',
    overscan: 1200
  });

  // World Layer: Historical Cartography
  const mx = 160, my = 420, mw = 760, mh = 860;
  drawHistoricalMap(ctx, mx, my, mw, mh, 'fertile_crescent', {
    seaColor: '#0e1e32',
    landColor: '#281a36',
    riverColor: '#17365d'
  });

  // Migration track (contained strictly inside safe bounds)
  const pUr = { x: mx + 550, y: my + 560 };
  const pBabylon = { x: mx + 450, y: my + 440 };
  const pHaran = { x: mx + 360, y: my + 260 };
  const pCanaan = { x: mx + 240, y: my + 480 };

  const pts = [pUr, pBabylon, pHaran, pCanaan];
  const routeU = clamp((t - 6.2) / 3.6, 0, 1);
  drawMigrationRoute(ctx, pts, routeU, { color: '#e4a850', t, width: 4.5 });

  // Pinned location markers with harmonic bounce halo
  const pinBounce = Math.sin(t * 10) * 3;
  drawMapPin(ctx, pUr, 'UR (IRAQ)');
  drawMapPin(ctx, pBabylon, 'BABYLON');
  drawMapPin(ctx, pHaran, 'HARAN');
  drawMapPin(ctx, { x: pCanaan.x, y: pCanaan.y + pinBounce * 0.3 }, 'CANAAN', true);

  // Screen-Space HUD
  screenSpace(ctx, () => {
    const eras = [
      { label: '2000 BC', y: 440 },
      { label: '1300 BC', y: 720 },
      { label: '30 AD', y: 1000 },
      { label: '610 AD', y: 1280 }
    ];
    drawTimelineSpine(ctx, 70, 360, 1400, eras, 0);

    drawSafeBadge(ctx, 'MESOPOTAMIA · 2000 BC', 'THE COVENANT & MIGRATION', 540, 260, '#38bdf8');
    drawSceneCaption('"In 2000 BC, he made a covenant with God."', '#38bdf8');
  });
}

// ---------------------------------------------------------------------
// Shot 3: The Lineage Split (10.50s - 16.00s)
// ---------------------------------------------------------------------
function scene03LineageBranching() {
  const t = TT;
  const u = clamp((t - 10.5) / 5.5, 0, 1);

  // Background with 1200px overscan bleed
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.46,
    spotColor: 'rgba(168, 85, 247, 0.14)',
    overscan: 1200
  });

  // World Layer: Branching Genealogy Tree
  const rootX = 540, rootY = 460;
  const ishmX = 350, ishmY = 690;
  const isaacX = 730, isaacY = 690;

  // Traveling pulse signals
  const pulseL1 = (t * 0.8) % 1.0;
  const pulseR1 = (t * 0.8 + 0.5) % 1.0;
  const pulseL2 = (t * 0.9 + 0.25) % 1.0;
  const pulseR2 = (t * 0.9 + 0.75) % 1.0;

  drawTreeSpline(ctx, rootX, rootY + 50, ishmX, ishmY - 45, '#48c78e', pulseL1, 4.0);
  drawTreeSpline(ctx, rootX, rootY + 50, isaacX, isaacY - 45, '#e4a850', pulseR1, 4.0);

  drawTreeSpline(ctx, ishmX, ishmY + 50, ishmX, ishmY + 270, '#48c78e', pulseL2, 3.5);
  drawTreeSpline(ctx, isaacX, isaacY + 50, 620, isaacY + 270, '#38bdf8', pulseR2, 3.5);
  drawTreeSpline(ctx, isaacX, isaacY + 50, 800, isaacY + 270, '#f43f5e', (pulseR2 + 0.3) % 1.0, 3.5);

  // Nodes with animated glow
  drawTreeNode(ctx, 'ABRAHAM', 'Patriarch', '2000 BC', rootX, rootY, 38, '#e4a850', 'patriarch');
  drawTreeNode(ctx, 'ISHMAEL', 'Elder Son', 'C. 1900 BC', ishmX, ishmY, 32, '#48c78e', 'patriarch');
  drawTreeNode(ctx, 'ISAAC', 'Younger Son', 'C. 1900 BC', isaacX, isaacY, 32, '#e4a850', 'patriarch');

  drawTreeNode(ctx, 'ISLAM', 'Prophet', '610 AD', ishmX, ishmY + 270, 26, '#48c78e', 'crescent');
  drawTreeNode(ctx, 'JUDAISM', 'Torah', '1300 BC', 620, isaacY + 270, 26, '#38bdf8', 'star');
  drawTreeNode(ctx, 'CHRISTIANITY', 'Gospels', '30 AD', 800, isaacY + 270, 26, '#f43f5e', 'cross');

  // Screen-Space HUD
  screenSpace(ctx, () => {
    const eras = [
      { label: '2000 BC', y: 440 },
      { label: '1300 BC', y: 720 },
      { label: '30 AD', y: 1000 },
      { label: '610 AD', y: 1280 }
    ];
    drawTimelineSpine(ctx, 70, 360, 1400, eras, 1);

    drawSafeBadge(ctx, 'TWO SONS · THREE FAITHS', 'THE BRANCHING LINEAGE', 540, 260, '#a855f7');
    drawSceneCaption('"His two sons, Isaac and Ishmael, branched into three faiths."', '#a855f7');
  });
}

// ---------------------------------------------------------------------
// Shot 4: Three Faiths Triad (16.00s - 20.00s)
// ---------------------------------------------------------------------
function scene04ThreeFaithsTriad() {
  const t = TT;
  const u = clamp((t - 16.0) / 4.0, 0, 1);

  // Background with 1200px overscan bleed
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.48,
    spotColor: 'rgba(228, 168, 80, 0.12)',
    overscan: 1200
  });

  // Animated follower bar fraction
  const easeBar = Math.min(1.0, (t - 16.2) * 1.5);
  const barProgress = easeBar < 0.5 ? 2 * easeBar * easeBar : 1 - Math.pow(-2 * easeBar + 2, 2) / 2;

  const cards = [
    {
      name: 'JUDAISM',
      emblem: 'star',
      color: '#38bdf8',
      origin: '1300 BC · Sinai',
      fields: [
        { label: 'Founder', value: 'Moses' },
        { label: 'Text', value: 'Torah' },
        { label: 'Followers', value: '15 Million' }
      ],
      fraction: 0.12 * barProgress
    },
    {
      name: 'CHRISTIANITY',
      emblem: 'cross',
      color: '#f43f5e',
      origin: '30 AD · Judea',
      fields: [
        { label: 'Founder', value: 'Jesus' },
        { label: 'Text', value: 'Gospels' },
        { label: 'Followers', value: '2.4 Billion' }
      ],
      fraction: 1.0 * barProgress
    },
    {
      name: 'ISLAM',
      emblem: 'crescent',
      color: '#48c78e',
      origin: '610 AD · Mecca',
      fields: [
        { label: 'Founder', value: 'Muhammad' },
        { label: 'Text', value: 'Quran' },
        { label: 'Followers', value: '1.9 Billion' }
      ],
      fraction: 0.8 * barProgress
    }
  ];

  // Screen-Space HUD & Comparison Cards (Strictly locked to Screen Space)
  screenSpace(ctx, () => {
    drawComparisonCards(ctx, cards, { x: 140, y: 380, w: 800, h: 940 }, { gap: 20 });
    drawSafeBadge(ctx, 'ONE FAMILY · THREE RELIGIONS', 'SHARED ABRAHAMIC HERITAGE', 540, 260, '#e4a850');
    drawSceneCaption('"One family. Three world religions."', '#e4a850');
  });
}
