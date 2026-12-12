// =====================================================================
//  src/scenes.js — How the iPhone Duo is Made (Isometric Line Art)
//  Pure algorithmic canvas 2:1 dimetric CAD illustration on pure white ground.
// =====================================================================

// Helper for drawing technical callout dimension lines in iso space
function isoDimLine(p0, p1, label, o = {}) {
  const q0 = isoP(p0), q1 = isoP(p1);
  hair(o.color ?? PAL.inner, 1.2);
  polyPath([q0, q1], false); ctx.stroke();
  // small tick ends
  const perp = [-(q1[1] - q0[1]), q1[0] - q0[0]];
  const l = Math.hypot(...perp) || 1;
  const tk = 6;
  polyPath([[q0[0] - perp[0] * tk / l, q0[1] - perp[1] * tk / l], [q0[0] + perp[0] * tk / l, q0[1] + perp[1] * tk / l]], false); ctx.stroke();
  polyPath([[q1[0] - perp[0] * tk / l, q1[1] - perp[1] * tk / l], [q1[0] + perp[0] * tk / l, q1[1] + perp[1] * tk / l]], false); ctx.stroke();
  if (label) {
    ctx.save();
    ctx.font = `400 ${o.sz ?? 18}px ${ISOMONO}`;
    ctx.fillStyle = o.color ?? PAL.textD;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, (q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2 - 12);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------
//  SCENE 1: Solid-State Diffusion & 5-Axis CNC Milling (0.0s – 9.0s)
// ---------------------------------------------------------------------
function sceneDiffusionCNC() {
  const t = TT;
  setIso({ ox: 540, oy: 940, u: 0.95 });

  // 1. Factory Vacuum Plinth Fixture
  isoPlates(-320, -280, 0, 640, 560, [
    { h: 32, r: 24 },
    { h: 16, inset: 24, r: 18, dz: 6 },
  ]);

  // Perimeter Fixture Vacuum Grooves & Alignment Pins
  for (let x = -260; x <= 260; x += 130) {
    for (let y = -220; y <= 220; y += 110) {
      const fp = faceOf([x, y, 54], [1, 0, 0], [0, 1, 0]);
      faceEll(fp, 0, 0, 8, 8, { stroke: PAL.inner });
    }
  }

  // 2. Hybrid Billet Drops in at t = 0.2s
  const drop = spring(t, 0.2, { k: 220, damp: 0.75 });
  const bZ = 54 + (1 - drop) * 350;

  // Milling progress: continuous hogging & finishing pass from 3.2s to 12.2s (no dead beats)
  const mill = clamp((t - 3.2) / 9.0);

  // Left Chassis Half
  const leftX = -240, leftY = -180, wHalf = 220, dHalf = 360, hChassis = 22;
  const leftSlab = isoBox(leftX, leftY, bZ, wHalf, dHalf, hChassis, { r: 26 });
  const leftFace = slabFace(leftSlab);

  // Right Chassis Half
  const rightX = 20, rightY = -180;
  const rightSlab = isoBox(rightX, rightY, bZ, wHalf, dHalf, hChassis, { r: 26 });
  const rightFace = slabFace(rightSlab);

  // Antenna Isolation Slots (Nano-injection molded polymer lines on outer titanium rails)
  line3([[leftX, -80, bZ], [leftX, -80, bZ + hChassis]], PAL.edge, 1.8);
  line3([[leftX, 80, bZ], [leftX, 80, bZ + hChassis]], PAL.edge, 1.8);
  line3([[rightX + wHalf, -80, bZ], [rightX + wHalf, -80, bZ + hChassis]], PAL.edge, 1.8);
  line3([[rightX + wHalf, 80, bZ], [rightX + wHalf, 80, bZ + hChassis]], PAL.edge, 1.8);

  // Action Button & Camera Control Milling Cutouts
  // Left outer rail: Action Button slot
  line3([[leftX - 3, -40, bZ + 6], [leftX - 3, -10, bZ + 6]], PAL.accent, 2.0);
  // Right outer rail: Capacitive Camera Control sapphire slot
  line3([[rightX + wHalf + 3, 20, bZ + 4], [rightX + wHalf + 3, 65, bZ + 4]], PAL.accent, 2.0);

  // CNC Internal Pockets carved as mill progresses
  if (mill > 0.05) {
    const pocketDepth = mill;
    // Left Chassis: Logic board cavity + Battery bay
    faceRR(leftFace, 20, 24, wHalf - 40, 140, 12, { stroke: PAL.inner, fill: PAL.face });
    // MagSafe circular array routing channel
    faceEll(leftFace, wHalf / 2, 240, 55, 55, { stroke: PAL.inner });
    faceEll(leftFace, wHalf / 2, 240, 42, 42, { stroke: PAL.inner });
    faceRR(leftFace, 24, 175, wHalf - 48, 155, 14, { stroke: PAL.inner, fill: PAL.face });
    isoText(leftFace, 'TITANIUM Gr.5 // A19 BAY', 28, 55, 12, { color: PAL.textD });

    // Right Chassis: Secondary Battery + Vapor Chamber capillary channels
    faceRR(rightFace, 20, 24, wHalf - 40, 200, 12, { stroke: PAL.inner, fill: PAL.face });
    // Stepped Vapor Chamber capillary wick ribs
    for (let vy = 45; vy < 210; vy += 25) {
      faceLine(rightFace, [[32, vy], [wHalf - 32, vy]], PAL.inner, 0.8);
    }
    faceRR(rightFace, 24, 235, wHalf - 48, 95, 12, { stroke: PAL.inner, fill: PAL.face });
    isoText(rightFace, 'DUAL VAPOR CHAMBER', 28, 55, 12, { color: PAL.textD });

    // Center Hinge Mounting Recesses on inner spine rails
    faceRR(leftFace, wHalf - 16, 90, 12, 180, 4, { stroke: PAL.edge, fill: PAL.face });
    faceRR(rightFace, 4, 90, 12, 180, 4, { stroke: PAL.edge, fill: PAL.face });
  }

  // 3. 5-Axis CNC Spindle Cutter Overhead
  const spIn = spring(t, 1.5, { k: 180, damp: 0.8 });
  if (spIn > 0.01) {
    const spX = lerp(-140, 140, Math.sin(t * 3.5) * 0.5 + 0.5);
    const spY = lerp(-80, 80, Math.cos(t * 2.8) * 0.5 + 0.5);
    const spZ = bZ + hChassis + (1 - spIn) * 200 + 40;

    // Spindle Chuck & Diamond Milling Tool
    isoCyl(spX, spY, spZ + 40, 36, 90);
    isoCyl(spX, spY, spZ + 15, 20, 25);
    isoCyl(spX, spY, spZ, 5, 15, { fill: PAL.accent }); // diamond bit

    // Flying Swarf / Chips & Coolant Spray when actively milling
    if (mill > 0.05 && mill < 0.95) {
      for (let i = 0; i < 6; i++) {
        const swX = spX + (RNG(B, i, 'swx').f() * 2 - 1) * 35;
        const swY = spY + (RNG(B, i, 'swy').f() * 2 - 1) * 35;
        const swZ = spZ + RNG(B, i, 'swz').f() * 25;
        line3([[spX, spY, spZ], [swX, swY, swZ]], PAL.inner, 1.0);
      }
    }

    // Dynamic Toolpath Dimension Callouts
    isoDimLine([spX, spY, spZ + 80], [spX + 120, spY, spZ + 80], 'FEED: 850 mm/s');
  }

  // 4. Specular Chamfer Edge Glint & Optical Scan (continuous through 12.4s)
  if (t > 6.5) {
    const glintU = clamp((t - 6.5) / 5.8);
    const glintY = lerp(-180, 180, glintU);
    // Glint catching light on both titanium outer rails + center metrology sweep
    line3([[leftX, glintY - 20, bZ + hChassis], [leftX, glintY + 20, bZ + hChassis]], PAL.accent, 3.5);
    line3([[rightX + wHalf, -glintY - 20, bZ + hChassis], [rightX + wHalf, -glintY + 20, bZ + hChassis]], PAL.accent, 3.5);
  }

  // 5. Technical Head-Up Labels
  isoTag(1, '01 // SOLID-STATE DIFFUSION & 5-AXIS CNC');
  isoCaption('Grade 5 titanium outer frame diffusion-bonded\nto 7000-series aluminum core.', { at: 0.5 });
}

// ---------------------------------------------------------------------
//  SCENE 2: Micro-Laser Welding & Dual Multi-Link Hinge (9.0s – 18.0s)
// ---------------------------------------------------------------------
function sceneDualHinge() {
  const t = TT;
  setIso({ ox: 540, oy: 940, u: 1.15 });

  // 1. Cleanroom Granite Optical Metrology Bed
  isoPlates(-300, -260, 0, 600, 520, [
    { h: 36, r: 20 },
    { h: 12, inset: 16, r: 14, dz: 4 },
  ]);

  // Twin Chassis Bases Held in Precision Micro-Vices
  const zBase = 52;
  const lChassis = isoBox(-240, -160, zBase, 190, 320, 20, { r: 24 });
  const rChassis = isoBox(50, -160, zBase, 190, 320, 20, { r: 24 });

  // 2. Center Spine: The 4-Gear Synchronized Micro-Hinge Core
  const hgX = -35, hgY = -140, hgW = 70, hgD = 280, hgH = 26;
  const hingeSlab = isoBox(hgX, hgY, zBase, hgW, hgD, hgH, { r: 12, edge: PAL.edge });
  const hgFace = slabFace(hingeSlab);

  // Synchronized Planetary Micro-Gears (Liquid Metal Alloy)
  const gearRot = (t - 12.5) * 4.0;
  for (let i = 0; i < 4; i++) {
    const gy = 35 + i * 65;
    // Gear body
    faceEll(hgFace, 35, gy, 18, 18, { fill: PAL.face, stroke: PAL.edge });
    // Center axle pin
    faceEll(hgFace, 35, gy, 5, 5, { fill: PAL.accent });
    // Gear teeth ticks
    for (let a = 0; a < 6; a++) {
      const ang = gearRot + a * (TAU / 6);
      const gx0 = 35 + Math.cos(ang) * 14, gy0 = gy + Math.sin(ang) * 14;
      const gx1 = 35 + Math.cos(ang) * 20, gy1 = gy + Math.sin(ang) * 20;
      faceLine(hgFace, [[gx0, gy0], [gx1, gy1]], PAL.edge, 1.6);
    }
  }

  // Interlocking Dual-Pivot Link Arms Connecting Hinge to Chassis Halves
  faceLine(hgFace, [[8, 40], [28, 60], [42, 60], [62, 40]], PAL.edge, 2.0);
  faceLine(hgFace, [[8, 170], [28, 190], [42, 190], [62, 170]], PAL.edge, 2.0);

  // 3. Dual Robotic Cleanroom Assembly Arms (Left & Right)
  const armL = spring(t, 13.0, { k: 140, damp: 0.8 });
  if (armL > 0.05) {
    const axL = -210 + (1 - armL) * 80;
    isoBox(axL - 40, -190, zBase + 80, 50, 40, 110, { r: 10 });
    isoCyl(axL - 15, -170, zBase + 28, 14, 52); // gripper
    line3([[axL - 15, -170, zBase + 28], [-120, -100, zBase + 20]], PAL.inner, 1.2);
  }

  // 4. Fiber Laser Micro-Welding Pulse at t = 17.5s
  const laserActive = t >= 17.2 && t <= 21.5;
  if (laserActive) {
    const lzX = 0, lzY = -35 + Math.sin(t * 8) * 80, lzZ = zBase + hgH;
    // Overhead laser nozzle
    isoCyl(lzX, lzY, lzZ + 120, 16, 70, { fill: PAL.face });
    isoCyl(lzX, lzY, lzZ + 70, 8, 50, { fill: PAL.accent });

    // Focused Laser Beam (Sharp hairline down to weld pin)
    line3([[lzX, lzY, lzZ + 70], [lzX, lzY, lzZ]], PAL.accent, 2.8);

    // Specular Starburst Sparks Erupting from Weld Pool (Rule 14)
    for (let p = 0; p < 8; p++) {
      const spkLen = 12 + (RNG(B, p, 'wld').f()) * 24;
      const spkAng = p * (TAU / 8) + RNG(B, p, 'ang').f();
      const ptSpark = [lzX + Math.cos(spkAng) * spkLen, lzY + Math.sin(spkAng) * spkLen, lzZ + RNG(B, p, 'spkz').f() * 18];
      line3([[lzX, lzY, lzZ], ptSpark], PAL.edge, 1.2);
    }
  }

  // Technical Dimension Callouts
  isoDimLine([-35, 150, zBase + hgH + 30], [35, 150, zBase + hgH + 30], 'TOLERANCE: ±0.005mm');

  // Subtitles & Tags
  isoTag(2, '02 // LASER MICRO-WELDING & MULTI-LINK HINGE');
  isoCaption('Synchronized liquid-metal micro-gears\nlaser-welded with zero-play tolerance.', { at: 0.5 });
}

// ---------------------------------------------------------------------
//  SCENE 3: Tandem OLED Optical Lamination & Dual Silicon (18.0s – 27.0s)
// ---------------------------------------------------------------------
function sceneOledLamination() {
  const t = TT;
  setIso({ ox: 540, oy: 940, u: 0.95 });

  // 1. Laminar Flow Cleanroom Fixture Bed
  isoPlates(-340, -280, 0, 680, 560, [
    { h: 34, r: 22 },
    { h: 14, inset: 20, r: 16, dz: 6 },
  ]);

  const zBase = 54;
  // Dual Unibody Bed Laid Flat at 180°
  const phoneSlab = isoBox(-240, -180, zBase, 480, 360, 22, { r: 28 });
  const pFace = slabFace(phoneSlab);

  // 2. Twin A19 Pro Silicon Dies Seated in Cavities
  const chipIn = spring(t, 23.5, { k: 200, damp: 0.75 });
  const cZ = zBase + 22 + (1 - chipIn) * 120;
  // Left Silicon Die (A19 Pro Neural Core)
  const leftDie = isoBox(-150, -80, cZ, 90, 90, 8, { r: 6 });
  const ldFace = slabFace(leftDie);
  faceRR(ldFace, 10, 10, 70, 70, 4, { stroke: PAL.edge, fill: PAL.face });
  accentDot(ldFace, 45, 45, 6);
  isoText(ldFace, 'A19 PRO', 18, 52, 11, { color: PAL.textD });

  // Right Silicon Die (Secondary Processing & Display Engine)
  const rightDie = isoBox(60, -80, cZ, 90, 90, 8, { r: 6 });
  const rdFace = slabFace(rightDie);
  faceRR(rdFace, 10, 10, 70, 70, 4, { stroke: PAL.edge, fill: PAL.face });
  accentDot(rdFace, 45, 45, 6);
  isoText(rdFace, 'DUO ENGINE', 12, 52, 10, { color: PAL.textD });

  // MagSafe Wireless Charging Copper Coils in Right Chassis
  faceEll(pFace, 360, 180, 60, 60, { stroke: PAL.inner });
  faceEll(pFace, 360, 180, 52, 52, { stroke: PAL.inner });
  faceEll(pFace, 360, 180, 44, 44, { stroke: PAL.inner });

  // Center Spine Micro-Hinge Seam
  faceLine(pFace, [[240, 10], [240, 350]], PAL.inner, 1.8);

  // 3. Flexible Tandem OLED Display & Automated Silicone Pressure Roller
  const rollProg = clamp((t - 27.5) / 5.5);
  const rollX = lerp(-230, 230, rollProg);

  // The Laminated Display Surface advancing behind roller
  if (rollProg > 0.02) {
    const dispW = (rollX - (-230));
    faceRR(pFace, 12, 14, dispW, 332, 22, { fill: PAL.face, stroke: PAL.edge });
    // Ultra-thin 1.15mm symmetrical black border bezel
    faceRR(pFace, 14, 16, Math.max(0, dispW - 4), 328, 20, { stroke: PAL.inner });

    // Dynamic Island Pill Cutout on Left Display Panel
    if (dispW > 140) {
      faceRR(pFace, 95, 24, 46, 14, 7, { fill: PAL.accent, stroke: PAL.edge });
      // Front TrueDepth Camera Lens Dot inside Dynamic Island
      faceEll(pFace, 105, 31, 3, 3, { stroke: PAL.face });
    }

    // Subtle technical active pixel grid
    for (let gx = 24; gx < dispW - 12; gx += 32) {
      faceLine(pFace, [[gx, 24], [gx, 320]], PAL.inner, 0.8);
    }
  }

  // Automated Silicone Pressure Roller Gantry
  if (rollProg > 0 && rollProg < 1.0) {
    const rY = 0, rH = 380, rDiam = 36;
    // Roller Bar
    isoCyl(rollX, -170, zBase + 34, 18, 340);
    // Overhead Gantry Cross-Beam
    line3([[rollX, -220, zBase + 120], [rollX, 180, zBase + 120]], PAL.edge, 2.5);
    isoCyl(rollX, -200, zBase + 60, 12, 60);
    isoCyl(rollX, 160, zBase + 60, 12, 60);

    // Green Optical Flatness Laser Scanning Beam (Rule 14)
    line3([[rollX, -160, zBase + 26], [rollX, 160, zBase + 26]], PAL.accent, 2.0);
  }

  // Specular Reflection Sweep Across Glass Face
  if (t > 31.5) {
    const specU = clamp((t - 31.5) / 2.5);
    const sx = lerp(-220, 220, specU);
    line3([[sx - 40, -160, zBase + 24], [sx + 40, 160, zBase + 24]], PAL.accent, 1.8);
  }

  // Dimension & Tech Callouts
  isoDimLine([-110, -110, zBase + 30], [110, -110, zBase + 30], '0.01mm CREASE PROFILE');

  // Subtitles & Tags
  isoTag(3, '03 // DUAL SILICON & VACUUM OPTICAL LAMINATION');
  isoCaption('Twin A19 Pro silicon seating beneath\na seamless zero-crease Tandem OLED display.', { at: 0.5 });
}

// ---------------------------------------------------------------------
//  SCENE 4: Zero-Gap Folding Test & Automated Optical Metrology (27.0s – 36.0s)
// ---------------------------------------------------------------------
function sceneMetrologyFold() {
  const t = TT;
  setIso({ ox: 540, oy: 960, u: 1.05 });

  // 1. High-Precision Metrology Rotary Turntable
  isoPlates(-300, -260, 0, 600, 520, [
    { h: 28, r: 24 },
    { h: 14, inset: 24, r: 18, dz: 4 },
  ]);

  // Turntable Rotating Ring Plinth
  const turnZ = 46;
  isoCyl(0, 0, turnZ, 220, 18);
  // Radial Angle Tick Marks on Turntable Edge
  for (let a = 0; a < 12; a++) {
    const ang = a * (TAU / 12);
    const p0 = [Math.cos(ang) * 190, Math.sin(ang) * 190, turnZ + 18];
    const p1 = [Math.cos(ang) * 215, Math.sin(ang) * 215, turnZ + 18];
    line3([p0, p1], PAL.inner, 1.2);
  }

  // 2. The Completed iPhone Duo Under Articulation
  const zPhone = turnZ + 20;

  // Folding Angle State Machine:
  // t = 34.8 – 38.0s: 180° Flat
  // t = 38.0 – 41.5s: Folds to 90° Dual-Stand mode
  // t = 41.5 – 47.5s: Folds completely to 0° Book Fold
  let foldAngle = 0; // 0 = flat, 90 = right angle, 180 = closed book
  if (t > 38.0 && t <= 41.5) {
    foldAngle = EZ.io(clamp((t - 38.0) / 3.5)) * 90;
  } else if (t > 41.5) {
    foldAngle = 90 + EZ.io(clamp((t - 41.5) / 3.0)) * 90;
  }

  // Left Chassis Half (Stationary on table)
  const lPhone = isoBox(-210, -140, zPhone, 200, 280, 18, { r: 22 });
  const lpFace = slabFace(lPhone);
  faceRR(lpFace, 12, 12, 176, 256, 18, { fill: PAL.face, stroke: PAL.edge });

  // Action Button & Volume Rocker on left outer titanium rail
  line3([[-213, -70, zPhone + 6], [-213, -40, zPhone + 6]], PAL.accent, 2.2);
  line3([[-213, -25, zPhone + 6], [-213, 20, zPhone + 6]], PAL.edge, 2.0);

  // Power on screen glow / UI at t = 35.2s
  if (t > 35.2) {
    // Dynamic Island Pill Cutout at Top of Left Display
    faceRR(lpFace, 72, 20, 52, 16, 8, { fill: PAL.accent });
    faceEll(lpFace, 83, 28, 3, 3, { stroke: PAL.face }); // TrueDepth lens
    accentDot(lpFace, 114, 28, 2); // Status indicator dot

    // iOS Lock Screen Typography
    isoText(lpFace, '9:41', 30, 78, 28, { font: SANS, weight: 600, color: PAL.accent });
    isoText(lpFace, 'TUESDAY, SEPTEMBER 15', 30, 104, 9, { font: SANS, weight: 500, color: PAL.textD });
    isoText(lpFace, 'IPHONE DUO // TANDEM OLED', 30, 130, 9, { color: PAL.textD });
    faceLine(lpFace, [[30, 145], [170, 145]], PAL.inner, 0.8);

    // Bottom Home Indicator Bar
    faceLine(lpFace, [[65, 248], [135, 248]], PAL.inner, 2.5);
  }

  // Right Chassis Half (Articulating on Hinge Axis)
  if (foldAngle < 85) {
    // Open Flat
    const rPhone = isoBox(10, -140, zPhone, 200, 280, 18, { r: 22 });
    const rpFace = slabFace(rPhone);
    faceRR(rpFace, 12, 12, 176, 256, 18, { fill: PAL.face, stroke: PAL.edge });

    // Capacitive Camera Control sapphire button on right outer rail
    line3([[213, 20, zPhone + 5], [213, 65, zPhone + 5]], PAL.accent, 2.2);

    if (t > 35.2) {
      // Secondary Expanded Screen: ProMotion Split View
      faceRR(rpFace, 20, 24, 160, 190, 14, { stroke: PAL.inner });
      isoText(rpFace, 'DUAL PROMOTION 120Hz', 30, 60, 10, { color: PAL.textD });
      isoText(rpFace, 'CONTINUOUS CANVAS // 2480x2200', 30, 85, 8, { color: PAL.textD });
      // App pair grid tiles
      faceRR(rpFace, 30, 105, 60, 60, 8, { stroke: PAL.inner });
      faceRR(rpFace, 100, 105, 60, 60, 8, { stroke: PAL.inner });
      // Bottom Home Indicator Bar
      faceLine(rpFace, [[65, 248], [135, 248]], PAL.inner, 2.5);
    }
  } else if (foldAngle >= 85 && foldAngle < 170) {
    // 90° Standing Mode
    isoPanelX(10, -140, zPhone, 280, 190, 18, { r: 20 });
  } else {
    // 0° Fully Folded Closed Book: Stacked directly on top of left half!
    const closedPhone = isoBox(-210, -140, zPhone + 20, 200, 280, 18, { r: 22, edge: PAL.accent });
    const cpFace = slabFace(closedPhone);

    // Authentic Ceramic Shield Back Glass + Sculpted Camera Island Plateau
    faceRR(cpFace, 16, 18, 86, 86, 20, { fill: PAL.face, stroke: PAL.edge });

    // Triple Sapphire Lens System with Titanium Trim Rings
    // 1. Main 48MP Wide Lens
    faceEll(cpFace, 38, 40, 13, 13, { fill: PAL.accent });
    faceEll(cpFace, 38, 40, 16, 16, { stroke: PAL.edge, w: 1.4 });
    // 2. 48MP Ultra-Wide Lens
    faceEll(cpFace, 38, 76, 13, 13, { fill: PAL.accent });
    faceEll(cpFace, 38, 76, 16, 16, { stroke: PAL.edge, w: 1.4 });
    // 3. 5x Tetraprism Periscope Telephoto Lens
    faceEll(cpFace, 72, 58, 13, 13, { fill: PAL.accent });
    faceEll(cpFace, 72, 58, 16, 16, { stroke: PAL.edge, w: 1.4 });

    // True Tone Dual-LED Flash
    faceEll(cpFace, 72, 34, 6, 6, { stroke: PAL.edge });
    faceEll(cpFace, 72, 34, 3, 3, { fill: PAL.inner });
    // LiDAR Optical Scanner
    faceEll(cpFace, 72, 82, 7, 7, { fill: PAL.edge });
    // Audio Zoom Microphone
    faceEll(cpFace, 55, 34, 2, 2, { fill: PAL.accent });

    // Centered Apple Logo on Ceramic Shield Back Plate
    faceEll(cpFace, 100, 155, 14, 16, { stroke: PAL.inner, fill: PAL.face });
    faceEll(cpFace, 105, 138, 5, 7, { stroke: PAL.inner, fill: PAL.face });
  }

  // 3. Telecentric Optical Measurement Calipers & Laser Crosshairs
  const calX = 0, calY = 0, calZ = zPhone + 110;
  // Laser measurement emitter heads
  isoCyl(-80, -160, calZ, 12, 40);
  isoCyl(80, -160, calZ, 12, 40);
  // Red/Cyan Measurement Crosshairs
  line3([[-80, -160, calZ], [-80, -140, zPhone]], PAL.inner, 1.2);
  line3([[80, -160, calZ], [80, -140, zPhone]], PAL.inner, 1.2);

  // Dimension Readout
  if (t > 42.0) {
    isoDimLine([-210, 160, zPhone + 20], [-10, 160, zPhone + 20], 'CLOSED THICKNESS: 8.8 mm');
    isoDimLine([-5, 0, zPhone + 40], [5, 0, zPhone + 40], 'GAP: 0.02 mm // ZERO-CREASE');
  }

  // Inspection Pass Badge at t = 44.2s (Dynamic Box Autopadding Invariant)
  if (t > 44.2) {
    const badgeA = spring(t, 44.2, { k: 260, damp: 0.7 });
    ctx.save();
    ctx.globalAlpha = clamp(badgeA);
    const str = 'METROLOGY VERIFIED: PASS';
    const fontSz = 18;
    ctx.font = `600 ${fontSz}px ${ISOMONO}`;
    const textW = ctx.measureText(str).width;
    const padX = 30, padY = 15;
    const bW = textW + padX * 2;
    const bH = fontSz + padY * 2;
    const bX = CX - bW / 2, bY = 460;
    polyPath(rrectPts(bX, bY, bW, bH, 12), true);
    ctx.fillStyle = PAL.face; ctx.fill();
    hair(PAL.accent, 2.4); ctx.stroke();
    ctx.fillStyle = PAL.accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, CX, bY + bH / 2);
    ctx.restore();
  }

  // Subtitles & Tags
  isoTag(4, '04 // OPTICAL METROLOGY & ZERO-GAP CLOSURE');
  isoCaption('Automated laser interferometry validates\nsub-millimeter zero-gap articulation.', { at: 0.5 });
}
