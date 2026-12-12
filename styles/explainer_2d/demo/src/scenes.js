// =====================================================================
//  SCENES — 2D Explainer Demo (6.0s)
// =====================================================================

function drawDemoDay(t) {
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 320, 700, 480, 180, 'day');
  drawAfricanMesa(ctx, 880, 720, 420, 160, 'day');
  drawPuffyClouds(ctx, 240, 240, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 180, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 120, 800, 0.9, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Background perspective maize field
  drawMaizeField(ctx, 720, 'day');

  // Foreground timber post on left
  drawWoodenPost(ctx, 220, 1420, 56, 680, 'day');

  // Wire running across
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 920); ctx.lineTo(1080, 920);
  ctx.stroke();

  // Suspended Kenyan beehive box
  const swing = Math.sin(t * 4) * 0.04;
  drawBeehive(ctx, 780, 990, 1.85, swing, 'day');

  // Lucy King in medium close-up, pointing right
  const bob = Math.sin(t * 8) * 3;
  drawScientist(ctx, 380, 1350, 2.25, { mood: 'talk', armPose: 'point', bob });

  ctx.save();
  screen();
  drawExplainerCaption(ctx, '2D EXPLAINER STYLE', 0.5, 1380);
  ctx.restore();
}

function drawDemoNight(t) {
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 160, 740, 0.95, 'night');
  drawAcaciaTree(ctx, 920, 720, 1.05, 'night');
  drawAfricanMesa(ctx, 540, 680, 580, 200, 'night');
  drawSavannahGround(ctx, W, H, 750, 'night');

  // Night maize field
  drawMaizeField(ctx, 690, 'night');

  // Side-view elephant chewing sweetcorn
  const chewBob = Math.sin(t * 10) * 4;
  drawElephant(ctx, 480, 1300 + chewBob, 2.35, {
    mode: 'night',
    t,
    walking: false,
    eyeState: 'happy',
    holdCorn: true
  });

  ctx.save();
  screen();
  drawExplainerCaption(ctx, 'VECTOR PUPPET RIGS', 0.5, 1380);
  ctx.restore();
}


