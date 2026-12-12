// =====================================================================
// pieces/liberty_bell/src/scenes.js
// 7 Procedural Scenes for Liberty Bell Metallurgical Documentary
// Powered by tech_cad_3d style engine
// =====================================================================

// Screen-space Subtitle Card with Safe-Zone Multiline Wrapping
function drawSubtitleCard(ctx, text) {
  if (!text) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Pure screen pixels
  ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';

  const maxW = 680;
  const words = text.split(' ');
  const lines = [];
  let curLine = '';

  for (let w of words) {
    const testLine = curLine ? curLine + ' ' + w : w;
    if (ctx.measureText(testLine).width > maxW && curLine) {
      lines.push(curLine);
      curLine = w;
    } else {
      curLine = testLine;
    }
  }
  if (curLine) lines.push(curLine);

  let maxLineW = 0;
  for (let l of lines) {
    maxLineW = Math.max(maxLineW, ctx.measureText(l).width);
  }

  const pw = Math.min(760, maxLineW + 48);
  const lineH = 34;
  const ph = lines.length * lineH + 24;
  const cx = CX;
  const cy = 1360; // Strictly within safe zone

  // Dark glass backing
  ctx.fillStyle = 'rgba(10, 15, 25, 0.92)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  // Clean white typography
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = cy - ((lines.length - 1) * lineH) / 2;
  lines.forEach((l, idx) => {
    ctx.fillText(l, cx, startY + idx * lineH);
  });
  ctx.restore();
}

// ---------------------------------------------------------------------
// 7 Scene Functions
// ---------------------------------------------------------------------

// Shot 1: Giant Bell with a Thick Gap [0.00 - 4.50s]
function scene01Museum() {
  const t = TT;
  // Modern Glass Pavilion interior with blurred Philadelphia daylight
  const sky = ctx.createLinearGradient(0, -200, 0, 1000);
  sky.addColorStop(0, '#0f172a'); sky.addColorStop(0.6, '#1e293b'); sky.addColorStop(1, '#334155');
  ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Modern Pavilion glass grid mullions & steel support frame (Layer 1)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.lineWidth = 6;
  for (let x = 120; x < W + 200; x += 280) {
    ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); ctx.stroke();
  }
  for (let y = 180; y < H; y += 360) {
    ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke();
  }

  // Polished granite museum floor with overscan bleed
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-200, 1140, W + 400, H - 1140 + 300);
  // Floor reflection lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-200, 1140); ctx.lineTo(W + 200, 1140); ctx.stroke();

  // Volumetric daylight beams piercing through glass windows
  drawGodRays(ctx, 240, 120, 1.15, 0.55, 1400, 'rgba(255, 255, 255, 0.09)', 6);

  // Centerpiece 3D Bronze Bell (Slow continuous push)
  const bellScale = 2.05 + (t / 4.5) * 0.25;
  draw3DBell(ctx, CX, 1020, bellScale, {
    mode: 'bronze',
    yaw: -6 + Math.sin(t * 1.5) * 2,
    pitch: -3,
    crackWiden: 1.0
  });

  // Specular rim light on bronze curve
  drawRimLight(ctx, CX, 1020, 240, -1.8, 'rgba(254, 240, 138, 0.45)');

  // Cinematic vignette
  drawVignette(ctx, 0.32);

  drawSubtitleCard(ctx, "Here is a giant bell with a thick gap running down its side.");
}

// Shot 2: Symbol of American Independence [4.50 - 7.75s]
function scene02Orbit() {
  const t = TT;
  const shotProgress = (t - 4.50) / 3.25;

  // Dark dramatic gallery background
  ctx.fillStyle = '#090d16'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Soft warm spotlight halo on the bell
  drawPointLight(ctx, CX, CY + 40, 560, '#fef3c7', 0.45);

  // Continuous 3D orbit (yaw sweeping -18 to +16 deg)
  const orbitYaw = -18 + shotProgress * 34;
  draw3DBell(ctx, CX, 1000, 2.35, {
    mode: 'bronze',
    yaw: orbitYaw,
    pitch: -2,
    crackWiden: 1.0
  });

  // Historical Heritage Pill Badge
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - 220, 180, 440, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("AMERICAN INDEPENDENCE · 1776", CX, 206);
  ctx.restore();

  // Cinematic vignette
  drawVignette(ctx, 0.30);

  drawSubtitleCard(ctx, "It's the Liberty Bell, a symbol of American independence...");
}

// Shot 3: Independence National Historical Park [7.75 - 12.00s]
function scene03IndependenceHall() {
  const t = TT;
  // Winter sky & Philadelphia Independence Hall in background (Layer 1 vista)
  drawIndependenceHall(ctx, CX, 640, 1.35);

  // Drifting colonial winter snowfall
  ctx.save();
  for (let sn = 0; sn < 45; sn++) {
    const sSeed = sn * 137.5;
    const sx = (sSeed * 17 + t * 45 + Math.sin(t * 1.5 + sn) * 25) % (W + 200) - 100;
    const sy = (sn * 41 + t * 110) % (H + 100) - 50;
    const sRad = 1.5 + (sn % 3) * 1.2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath(); ctx.arc(sx, sy, sRad, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Atmospheric haze over distant architecture
  drawDepthHaze(ctx, -200, 400, W + 400, 400, 'rgba(147, 197, 253, 0.22)');

  // Snow-covered ground with downward overscan
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(-200, 1020, W + 400, H - 1020 + 300);

  // Modern glass cube pavilion housing the bell in foreground (Layer 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(CX - 280, 720, 560, 420, 12); ctx.fill(); ctx.stroke();

  // Glass reflection glare line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(CX - 240, 740); ctx.lineTo(CX - 120, 1120); ctx.stroke();

  // Bronze Bell inside the glass cube
  draw3DBell(ctx, CX, 980, 1.45, {
    mode: 'bronze',
    yaw: 12,
    pitch: -2,
    crackWiden: 1.0
  });

  // Location Badge: "PHILADELPHIA, PA"
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - 180, 180, 360, 50, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("PHILADELPHIA, PA", CX, 205);
  ctx.restore();

  // Soft daylight vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "...on display at Independence National Historical Park.");
}

// Shot 4: It Is Not a Crack, It Is a Repair [12.00 - 17.25s]
function scene04RepairNotCrack() {
  const t = TT;
  const shotProgress = (t - 12.00) / 5.25;

  // Macro background: transition from dark bronze gallery to clean technical CAD studio
  const isCAD = (t >= 15.2);
  ctx.fillStyle = isCAD ? '#0f172a' : '#141416';
  ctx.fillRect(-200, -200, W + 400, H + 400);

  // Extreme Macro Push precisely centered on the slotted repair
  const macroScale = 3.8 + shotProgress * 0.8;
  const bellX = CX - 14 * macroScale;
  const bellY = 820 - 45 * macroScale;
  draw3DBell(ctx, bellX, bellY, macroScale, {
    mode: isCAD ? 'cad_clay' : 'bronze',
    yaw: 0,
    pitch: 0,
    crackWiden: 1.25
  });

  // Precision Dimension Callout measuring the gap width: "0.5 INCH WIDE"
  const gapHalfW = 14 * macroScale;
  drawCADDimension(ctx, CX - gapHalfW, 820, CX + gapHalfW, 820, '0.5" GAP', { color: '#f59e0b' });

  // Dimension Callout indicating the stop-drill hole
  const holeY = bellY - 45 * macroScale;
  if (isCAD || t >= 13.5) {
    drawCADDimension(ctx, CX - 140, holeY, CX - 24, holeY, 'Ø 0.25" HOLE', { color: '#38bdf8' });
  }

  // High-impact Action Stamp: "REPAIR, NOT CRACK" (Slams down at t = 15.5)
  if (t >= 15.5) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const stampPop = Math.min(1.0, (t - 15.5) * 6);
    ctx.translate(CX, 290);
    ctx.scale(stampPop, stampPop);

    // Expanding shockwave ring
    const shockR = (t - 15.5) * 180;
    if (shockR < 180) {
      ctx.strokeStyle = `rgba(239, 68, 68, ${Math.max(0, 1 - shockR / 180)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 240 + shockR, 45 + shockR * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-210, -32, 420, 64, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 28px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText("IT'S A REPAIR!", 0, 0);
    ctx.restore();
  }

  // Macro focus vignette
  drawVignette(ctx, 0.35);

  drawSubtitleCard(ctx, "The wide gap everyone takes for a crack is actually a repair.");
}

// Shot 5: Why Widen the Gap Even Wider? [17.25 - 22.75s]
function scene05CADCutaway() {
  const t = TT;
  // Technical CAD Studio Background
  ctx.fillStyle = '#090d16'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Technical Blueprint Coordinate HUD
  drawCADHUD(ctx, { title: "CAD CROSS-SECTION · FINITE ELEMENT STRESS MODEL" });

  // 3D Bell in CAD Ceramic White with Front Cutaway & Tensile Stress Field
  const stressPulse = 0.5 + Math.sin(t * 6) * 0.4;
  draw3DBell(ctx, CX, 980, 2.45, {
    mode: 'cad_clay',
    showCutaway: true,
    yaw: 8,
    pitch: -2,
    stress: stressPulse,
    crackWiden: 1.1
  });

  // Dimension Callout: Soundbow Wall Thickness
  drawCADDimension(ctx, CX + 160, 1060, CX + 250, 1060, '3.0" SOUNDBOW', { color: '#38bdf8' });
  drawCADDimension(ctx, CX + 90, 760, CX + 140, 760, '1.25" CROWN', { color: '#38bdf8' });

  // High-tension Question Badge
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - 240, 260, 480, 56, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde047'; ctx.font = 'bold 24px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("WHY CUT THE CRACK WIDER?", CX, 288);
  ctx.restore();

  // Dark analytical vignette
  drawVignette(ctx, 0.30);

  drawSubtitleCard(ctx, "So why, when fixing a cracked bell, would anyone open the gap wider?");
}

// Shot 6: 2,080 Pounds of Difficult Bronze [22.75 - 26.50s]
function scene06ColonialFoundry() {
  const t = TT;
  // Dark foundry workshop brick chamber (overscanned)
  ctx.fillStyle = '#1c1917'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Fiery Reverberatory Furnace & Pouring Ladle with molten bronze stream
  drawFoundryFurnace(ctx, CX, 880, 1.45);

  // Foundry earthen casting floor with overscan
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(-200, 1120, W + 400, H - 1120 + 300);

  // Heavy Weight Metric Badge: "2,080 POUNDS"
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(CX - 180, 180, 360, 56, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 26px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("2,080 POUNDS (943 KG)", CX, 208);
  ctx.restore();

  // Atmospheric furnace fire vignette
  drawVignette(ctx, 0.40);

  drawSubtitleCard(ctx, "It started with a difficult material: 2,080 pounds of bronze...");
}

// Shot 7: 70% Copper, 25% Tin Brittleness [26.50 - 30.50s]
function scene07MetallurgyPhysics() {
  const t = TT;
  // Dark technical laboratory stage
  ctx.fillStyle = '#0a0e17'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Top Section: Ingot Stack with Chemical Ratios (70% Copper, 25% Tin)
  drawIngotStack(ctx, CX, 560, 1.45);

  // Bottom Section: Dual Split Waveform Comparison
  // Left: Pure Harmonic Tone Waveform (Green)
  drawAcousticWaveform(ctx, 330, 1030, 320, 220, t, {
    mode: 'pure',
    label: "CLEAR RING"
  });

  // Right: Cracked Rattling Friction Waveform (Red)
  drawAcousticWaveform(ctx, 690, 1030, 320, 220, t, {
    mode: 'cracked',
    label: "BRITTLE FRACTURE"
  });

  // Material Property Note Card
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(CX - 220, 180, 440, 50, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f87171'; ctx.font = 'bold 22px "Segoe UI", monospace, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("HIGH TIN = HIGH BRITTLENESS", CX, 205);
  ctx.restore();

  // Clean analytical vignette
  drawVignette(ctx, 0.28);

  drawSubtitleCard(ctx, "...and it was 70% copper and 25% tin. It rings loud, but cracks easily.");
}
