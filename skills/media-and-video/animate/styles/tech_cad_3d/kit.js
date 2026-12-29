// =====================================================================
// styles/tech_cad_3d/kit.js
// Technical CAD & Photoreal 3D Procedural Engine
// Dual Mode: Photoreal PBR Bronze & White Ceramic CAD Clay with Stress Vectoring
// =====================================================================

const PAL_3D = {
  // PBR Bronze Palette
  bronzeBase: '#5c4328',
  bronzeDark: '#352514',
  bronzeLight: '#8a6844',
  bronzeSpecular: '#fef3c7',
  patinaGreen: '#2d4d43',
  patinaLight: '#4d7c6f',
  clapperIron: '#1c1917',
  yokeOak: '#604128',
  yokeOakDark: '#3e2817',
  ironStrap: '#292524',

  // CAD Clay Palette
  cadWhite: '#f8fafc',
  cadShadow: '#cbd5e1',
  cadWireframe: '#0284c7',
  cadWireframeCyan: '#38bdf8',
  cadStressRed: '#ef4444',
  cadStressOrange: '#f97316',
  cadStressYellow: '#facc15',
  cadGridDark: '#0f172a',

  // Foundry & Architectural
  brickRed: '#991b1b',
  brickMortar: '#e2e8f0',
  furnaceFire: '#ffedd5',
  furnaceGlow: '#ea580c',
  moltenBronze: '#f59e0b',
  moltenCore: '#fffbeb',
  independenceRed: '#881337',
  independenceTrim: '#ffffff'
};

// ---------------------------------------------------------------------
// 1. Procedural 3D Liberty Bell Lathe Engine
// ---------------------------------------------------------------------

// Latitude profile of the Liberty Bell (Height y from crown to lip, radius r)
const BELL_PROFILE = [
  { y: -260, r: 50, th: 28 },  // Crown apex
  { y: -230, r: 85, th: 26 },  // Crown shoulder
  { y: -190, r: 115, th: 24 }, // Shoulder curve
  { y: -140, r: 135, th: 20 }, // Upper waist
  { y: -80,  r: 155, th: 18 }, // Inscription waist band
  { y: -20,  r: 180, th: 22 }, // Lower waist
  { y: 40,   r: 225, th: 32 }, // Soundbow flare
  { y: 90,   r: 275, th: 42 }, // Thickest soundbow impact zone
  { y: 125,  r: 290, th: 34 }, // Lower lip
  { y: 135,  r: 282, th: 24 }  // Rim base
];

function draw3DBell(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const yaw = (opts.yaw || 0) * (Math.PI / 180);
  const pitch = (opts.pitch || 0) * (Math.PI / 180);
  const roll = (opts.roll || 0) * (Math.PI / 180);
  const mode = opts.mode || 'bronze'; // 'bronze' or 'cad_clay'
  const showCrack = opts.showCrack !== false;
  const crackWiden = opts.crackWiden !== undefined ? opts.crackWiden : 1.0; // 0.0=thin, 1.0=wide slotted
  const showCutaway = opts.showCutaway || false;
  const stress = opts.stress || 0.0; // 0.0 to 1.0 stress field intensity

  // Ground shadow
  drawContactShadow(ctx, 0, 160, 240, 48, mode === 'bronze' ? 0.45 : 0.25);

  const nRad = 28; // Radial resolution
  const D = 900;   // Perspective distance

  // Light vector in 3D
  const L = [-0.55, -0.75, 0.35];
  const lLen = Math.hypot(L[0], L[1], L[2]);
  L[0] /= lLen; L[1] /= lLen; L[2] /= lLen;

  // 3D Perspective Projection Function
  function project(bx, by, bz) {
    const x1 = bx * Math.cos(yaw) + bz * Math.sin(yaw);
    const z1 = -bx * Math.sin(yaw) + bz * Math.cos(yaw);
    const y2 = by * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = by * Math.sin(pitch) + z1 * Math.cos(pitch);
    const factor = D / (D + z2);
    return { x: x1 * factor, y: y2 * factor, z: z2 };
  }

  // Pre-calculate 3D ring points
  const rings = [];
  for (let i = 0; i < BELL_PROFILE.length; i++) {
    const prof = BELL_PROFILE[i];
    const ringPts = [];
    for (let j = 0; j < nRad; j++) {
      const theta = (j / nRad) * Math.PI * 2;
      // In cutaway mode, clip front-right 90-degree quadrant
      if (showCutaway && j > 0 && j < nRad / 4) {
        ringPts.push(null);
        continue;
      }
      const bx = Math.sin(theta) * prof.r;
      const by = prof.y;
      const bz = Math.cos(theta) * prof.r;

      const p = project(bx, by, bz);
      ringPts.push({ x: p.x, y: p.y, z: p.z, nx: bx / prof.r, ny: 0.2, nz: bz / prof.r });
    }
    rings.push(ringPts);
  }

  // Draw Quadrilateral Mesh Faces back to front
  const faces = [];
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < nRad; j++) {
      const nextJ = (j + 1) % nRad;
      const p0 = rings[i][j];
      const p1 = rings[i][nextJ];
      const p2 = rings[i + 1][nextJ];
      const p3 = rings[i + 1][j];

      if (!p0 || !p1 || !p2 || !p3) continue;

      const avgZ = (p0.z + p1.z + p2.z + p3.z) / 4;
      const normDot = (p1.x - p0.x) * (p3.y - p0.y) - (p1.y - p0.y) * (p3.x - p0.x);
      faces.push({ p0, p1, p2, p3, avgZ, normDot, i, j });
    }
  }

  // Sort back-to-front (largest Z first)
  faces.sort((a, b) => b.avgZ - a.avgZ);

  // Clapper Hanging pendular mechanism at Z = 0
  function drawClapper() {
    ctx.save();
    const pTop = project(0, -230, 0);
    const pBall = project(0, 125, 0);

    // Clapper upper iron suspension shaft
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pBall.x, pBall.y);
    ctx.stroke();

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pBall.x, pBall.y);
    ctx.stroke();

    // Heavy teardrop cast iron impact ball
    const ballFactor = D / (D + pBall.z);
    const bR = 26 * ballFactor;

    const grad = ctx.createRadialGradient(pBall.x - bR * 0.35, pBall.y - bR * 0.35, bR * 0.1, pBall.x, pBall.y, bR);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(0.3, '#64748b');
    grad.addColorStop(0.8, '#1e293b');
    grad.addColorStop(1, '#020617');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pBall.x, pBall.y, bR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  let clapperDrawn = false;

  // Render Mesh Faces with proper spatial depth
  for (const f of faces) {
    // When we transition from back faces (avgZ > 0) to front faces (avgZ <= 0), draw clapper at z = 0
    if (!clapperDrawn && f.avgZ <= 0) {
      drawClapper();
      clapperDrawn = true;
    }

    const { p0, p1, p2, p3, i, j } = f;

    const nx = (p0.nx + p1.nx + p2.nx + p3.nx) / 4;
    const nz = (p0.nz + p1.nz + p2.nz + p3.nz) / 4;
    const diff = Math.max(0.12, -(nx * L[0] + 0.2 * L[1] + nz * L[2]));
    const spec = Math.pow(Math.max(0, -(nx * -0.4 + nz * 0.9)), 8) * 0.65;

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();

    if (mode === 'bronze') {
      // PBR Metallic Bronze Shading
      const isBack = f.avgZ > 0;
      const shadeFactor = isBack ? 0.45 : 1.0;
      const rVal = Math.min(255, Math.floor((92 * diff + 180 * spec) * shadeFactor));
      const gVal = Math.min(255, Math.floor((67 * diff + 140 * spec) * shadeFactor));
      const bVal = Math.min(255, Math.floor((40 * diff + 90 * spec) * shadeFactor));

      if (i === 4 || i === 5) {
        ctx.fillStyle = `rgb(${Math.floor(rVal * 0.7)}, ${Math.floor(gVal * 1.05)}, ${Math.floor(bVal * 0.95)})`;
      } else {
        ctx.fillStyle = `rgb(${rVal}, ${gVal}, ${bVal})`;
      }
      ctx.fill();

      ctx.strokeStyle = 'rgba(20, 15, 10, 0.25)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    } else {
      // Technical CAD Clay Mode
      const isBack = f.avgZ > 0;
      const baseShade = isBack ? 165 : 215;
      const shade = Math.floor(baseShade + diff * 40);
      ctx.fillStyle = `rgb(${shade}, ${shade + 3}, ${shade + 7})`;
      ctx.fill();

      ctx.strokeStyle = PAL_3D.cadWireframe;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Ensure clapper is drawn if not yet drawn
  if (!clapperDrawn) {
    drawClapper();
  }

  // Cutaway Solid Cross-Section Wall Caps (ANSI31 Hatching & FEA Gradient)
  if (showCutaway) {
    [0, Math.PI * 0.5].forEach((thetaCut) => {
      ctx.save();
      const sinT = Math.sin(thetaCut);
      const cosT = Math.cos(thetaCut);

      for (let i = 0; i < BELL_PROFILE.length - 1; i++) {
        const pA = BELL_PROFILE[i];
        const pB = BELL_PROFILE[i + 1];

        const oA = project(sinT * pA.r, pA.y, cosT * pA.r);
        const oB = project(sinT * pB.r, pB.y, cosT * pB.r);
        const iB = project(sinT * (pB.r - pB.th), pB.y, cosT * (pB.r - pB.th));
        const iA = project(sinT * (pA.r - pA.th), pA.y, cosT * (pA.r - pA.th));

        ctx.beginPath();
        ctx.moveTo(oA.x, oA.y);
        ctx.lineTo(oB.x, oB.y);
        ctx.lineTo(iB.x, iB.y);
        ctx.lineTo(iA.x, iA.y);
        ctx.closePath();

        if (mode === 'cad_clay') {
          // FEA Stress Tensor Palette
          if (i >= 6) {
            ctx.fillStyle = '#ef4444'; // Peak Soundbow Impact Tensile Stress
          } else if (i >= 4) {
            ctx.fillStyle = '#f97316'; // Shear Stress Flange
          } else if (i >= 3) {
            ctx.fillStyle = '#eab308'; // Bending Strain
          } else {
            ctx.fillStyle = '#06b6d4'; // Cyan Low Strain
          }
          ctx.fill();

          // CAD ANSI Section Crosshatch lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(oA.x, oA.y); ctx.lineTo(iB.x, iB.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#b45309';
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    // Dynamic FEA Shockwave Arcs propagating up through bell wall
    if (mode === 'cad_clay' && stress > 0) {
      ctx.save();
      for (let w = 0; w < 4; w++) {
        const wavePhase = (stress * 2.5 + w * 0.25) % 1.0;
        const waveY = lerp(120, -180, wavePhase);
        const waveAlpha = Math.sin(wavePhase * Math.PI) * 0.75;
        ctx.strokeStyle = `rgba(239, 68, 68, ${waveAlpha})`;
        ctx.lineWidth = 3.0;
        ctx.setLineDash([12, 6]);
        const pL = project(-160 * (1 - wavePhase * 0.3), waveY, 0);
        const pR = project(160 * (1 - wavePhase * 0.3), waveY, 0);
        ctx.beginPath();
        ctx.moveTo(pL.x, pL.y);
        ctx.quadraticCurveTo(0, waveY - 40, pR.x, pR.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Inscription waist band with double mouldings and engraved relief
  if (mode === 'bronze') {
    ctx.save();
    // Double raised bronze moulding rings
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -92, 160, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -78, 162, 26, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Decorative classical inscription marks on waist band
    ctx.fillStyle = 'rgba(254, 240, 138, 0.40)';
    for (let hx = -136; hx <= 136; hx += 16) {
      const hy = -85 + Math.sin((hx / 160) * Math.PI * 0.5) * 4;
      ctx.fillRect(hx - 2, hy - 4, 5, 8);
    }
    ctx.restore();
  } else {
    // Technical CAD Dimension Ring
    ctx.save();
    ctx.strokeStyle = PAL_3D.cadWireframeCyan;
    ctx.lineWidth = 2.0;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(0, -80, 160, 32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // -------------------------------------------------------------------
  // The Historic Crack / Slotted Repair System
  // -------------------------------------------------------------------
  if (showCrack) {
    ctx.save();
    const crackRot = yaw * 0.5;
    ctx.rotate(crackRot);

    // Slot path coordinates
    const slotX = 14;
    const yTop = -45;
    const yBottom = 135;
    const slotW = 10 + crackWiden * 14;

    // Outer dark void inside gap
    ctx.fillStyle = '#0c0a09';
    ctx.strokeStyle = mode === 'bronze' ? '#141416' : PAL_3D.cadWireframe;
    ctx.lineWidth = mode === 'bronze' ? 4 : 2;

    ctx.beginPath();
    // Left edge with drill scallops
    ctx.moveTo(slotX - slotW / 2, yTop);
    for (let sy = yTop; sy <= yBottom; sy += 14) {
      const scall = Math.sin(sy * 0.8) * 3;
      ctx.lineTo(slotX - slotW / 2 + scall, sy);
    }
    // Bottom lip notch
    ctx.lineTo(slotX + slotW / 2, yBottom);
    // Right edge with filing marks
    for (let sy = yBottom; sy >= yTop; sy -= 14) {
      const scall = Math.cos(sy * 0.7) * 3;
      ctx.lineTo(slotX + slotW / 2 + scall, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Circular Stop-Drill Hole at top apex
    const holeY = yTop - 4;
    const holeR = 12 + crackWiden * 4;
    ctx.fillStyle = '#090807';
    ctx.beginPath();
    ctx.arc(slotX, holeY, holeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = mode === 'bronze' ? '#d4b483' : PAL_3D.cadWireframe;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Hairline zig-zag crack climbing up through LIBERTY (1846 Washington Birthday crack)
    ctx.strokeStyle = mode === 'bronze' ? '#1c1917' : PAL_3D.cadStressRed;
    ctx.lineWidth = mode === 'bronze' ? 2.5 : 3.0;
    ctx.beginPath();
    ctx.moveTo(slotX, holeY - holeR);
    ctx.lineTo(slotX - 6, holeY - 35);
    ctx.lineTo(slotX + 4, holeY - 70);
    ctx.lineTo(slotX - 8, holeY - 110);
    ctx.lineTo(slotX + 2, holeY - 150);
    ctx.stroke();

    // Finite-Element Stress Vector Lines (CAD Mode)
    if (stress > 0 || mode === 'cad_clay') {
      const sAlpha = Math.max(0.4, stress);
      ctx.save();
      for (let a = 0; a < 8; a++) {
        const ang = -Math.PI * 0.8 + (a / 7) * Math.PI * 0.6;
        const sDist = 35 + Math.sin(a * 2.3) * 15;
        ctx.strokeStyle = `rgba(239, 68, 68, ${sAlpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(slotX, holeY - 150);
        ctx.lineTo(slotX + Math.cos(ang) * sDist, holeY - 150 + Math.sin(ang) * sDist);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Wooden Yoke & Iron Headstock Straps
  ctx.save();
  ctx.translate(0, -260);

  // Oak Yoke timber beam with historic arched silhouette
  ctx.fillStyle = mode === 'bronze' ? PAL_3D.yokeOak : '#e2e8f0';
  ctx.strokeStyle = mode === 'bronze' ? PAL_3D.yokeOakDark : PAL_3D.cadWireframe;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-160, -25);
  ctx.quadraticCurveTo(0, -95, 160, -25);
  ctx.lineTo(160, 25);
  ctx.quadraticCurveTo(0, -15, -160, 25);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Belfry trunnion pivot pins at outer ends
  ctx.fillStyle = mode === 'bronze' ? '#292524' : '#94a3b8';
  ctx.fillRect(-195, -12, 35, 24); ctx.strokeRect(-195, -12, 35, 24);
  ctx.fillRect(160, -12, 35, 24); ctx.strokeRect(160, -12, 35, 24);

  // Wood grain lines
  if (mode === 'bronze') {
    ctx.strokeStyle = 'rgba(40, 25, 15, 0.45)';
    ctx.lineWidth = 2.0;
    [-90, -45, 0, 45, 90].forEach(gx => {
      ctx.beginPath();
      ctx.moveTo(gx - 40, -55); ctx.quadraticCurveTo(gx, -35, gx - 30, 10);
      ctx.stroke();
    });
  }

  // Wrought Iron Strapping & Square Bolts
  ctx.fillStyle = mode === 'bronze' ? PAL_3D.ironStrap : '#94a3b8';
  [-115, -40, 40, 115].forEach(bx => {
    ctx.fillRect(bx - 12, -75, 24, 88);
    ctx.strokeRect(bx - 12, -75, 24, 88);
    // Square bolt heads with metallic highlight
    ctx.fillStyle = mode === 'bronze' ? '#44403c' : '#ffffff';
    ctx.fillRect(bx - 6, -45, 12, 12);
    ctx.strokeRect(bx - 6, -45, 12, 12);
    ctx.fillRect(bx - 6, -15, 12, 12);
    ctx.strokeRect(bx - 6, -15, 12, 12);
    ctx.fillStyle = mode === 'bronze' ? PAL_3D.ironStrap : '#94a3b8';
  });

  ctx.restore(); // end yoke

  ctx.restore(); // end bell
}

// ---------------------------------------------------------------------
// 2. Technical CAD HUD & Dimension Callout Helpers
// ---------------------------------------------------------------------

function drawCADHUD(ctx, opts = {}) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Screen space

  // Blueprint coordinate grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 60; x < W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 60; y < H; y += 120) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Four corner framing reticles
  const pad = 40; const rLen = 30;
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
  [
    [pad, pad, 1, 1],
    [W - pad, pad, -1, 1],
    [pad, H - pad, 1, -1],
    [W - pad, H - pad, -1, -1]
  ].forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * rLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * rLen, cy);
    ctx.stroke();
  });

  // Top CAD status badge with dynamic text auto-padding
  if (opts.title) {
    ctx.font = 'bold 20px "Segoe UI", monospace, sans-serif';
    const titleW = ctx.measureText(opts.title.toUpperCase()).width;
    const bW = titleW + 48;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(CX - bW / 2, 70, bW, 48, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opts.title.toUpperCase(), CX, 94);
  }

  ctx.restore();
}

// Technical Calipers / Dimension Arrow
function drawCADDimension(ctx, x1, y1, x2, y2, label, opts = {}) {
  ctx.save();
  ctx.strokeStyle = opts.color || '#38bdf8';
  ctx.fillStyle = opts.color || '#38bdf8';
  ctx.lineWidth = 2.5;

  // Extension ticks
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.stroke();

  // End ticks
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const perp = ang + Math.PI / 2;
  const tLen = 14;
  [ [x1, y1], [x2, y2] ].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(perp) * tLen, py - Math.sin(perp) * tLen);
    ctx.lineTo(px + Math.cos(perp) * tLen, py + Math.sin(perp) * tLen);
    ctx.stroke();
  });

  // Dimension label badge with dynamic auto-padded container
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  ctx.font = 'bold 18px "Segoe UI", sans-serif';
  const textW = ctx.measureText(label).width;
  const bW = textW + 36;
  const bH = 38;

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = opts.color || '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(midX - bW / 2, midY - bH / 2, bW, bH, 8);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, midX, midY);

  ctx.restore();
}

// ---------------------------------------------------------------------
// 3. Acoustic Waveform Visualizer
// ---------------------------------------------------------------------

function drawAcousticWaveform(ctx, x, y, w, h, t = 0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  const mode = opts.mode || 'pure'; // 'pure' vs 'cracked'

  // Box backing
  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.strokeStyle = mode === 'pure' ? '#22c55e' : '#ef4444';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, h, 14); ctx.fill(); ctx.stroke();

  // Center baseline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-w/2 + 20, 0); ctx.lineTo(w/2 - 20, 0); ctx.stroke();

  // Sine Waveform
  ctx.strokeStyle = mode === 'pure' ? '#4ade80' : '#f87171';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  const nSteps = 120;
  for (let i = 0; i <= nSteps; i++) {
    const u = i / nSteps;
    const px = -w/2 + 20 + u * (w - 40);
    let py = 0;
    if (mode === 'pure') {
      // Clean harmonic resonance
      py = Math.sin(u * 18 - t * 14) * (h * 0.35);
    } else {
      // Inharmonic rattling fracture with collision spikes
      const fundamental = Math.sin(u * 14 - t * 12) * (h * 0.25);
      const rattleSpike = (Math.sin(u * 55 + t * 30) > 0.6 ? 24 : -18);
      py = fundamental + rattleSpike * (Math.sin(u * Math.PI));
    }
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Label with maximum width containment
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  const labelStr = opts.label || (mode === 'pure' ? "CLEAR BRONZE TONE" : "RATTLING CONTACT FRICTION");
  ctx.fillText(labelStr, 0, -h/2 + 28, w - 24);

  ctx.restore();
}

// ---------------------------------------------------------------------
// 4. Colonial Foundry & Molten Ladle Scene Helpers
// ---------------------------------------------------------------------

function drawFoundryFurnace(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const t = typeof TT !== 'undefined' ? TT : 0;

  // Brick furnace arch
  ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -180, 180, Math.PI, 0);
  ctx.lineTo(200, 200); ctx.lineTo(-200, 200);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Inner fiery firebox
  const fireGrad = ctx.createRadialGradient(0, 0, 40, 0, 0, 160);
  fireGrad.addColorStop(0, '#ffffff');
  fireGrad.addColorStop(0.3, '#fde047');
  fireGrad.addColorStop(0.7, '#ea580c');
  fireGrad.addColorStop(1, '#7c2d12');
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.arc(0, -60, 130, Math.PI, 0);
  ctx.lineTo(130, 140); ctx.lineTo(-130, 140);
  ctx.closePath();
  ctx.fill();

  // Volumetric Furnace Glow
  drawPointLight(ctx, 0, 0, 480, '#ea580c', 0.65);

  // Pouring Ladle with molten stream
  ctx.save();
  ctx.translate(140, 60);
  ctx.rotate(0.35 + Math.sin(t * 3) * 0.05);

  // Cast iron crucible ladle
  ctx.fillStyle = '#292524'; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 0, 75, 45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Ladle long handle
  ctx.fillRect(-240, -10, 240, 20); ctx.strokeRect(-240, -10, 240, 20);

  // Molten bronze surface inside ladle
  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.ellipse(0, 0, 60, 32, 0, 0, Math.PI * 2); ctx.fill();

  // Outer molten bronze stream
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(50, 10);
  ctx.quadraticCurveTo(85, 120, 65, 255);
  ctx.lineTo(30, 255);
  ctx.quadraticCurveTo(50, 120, 20, 18);
  ctx.closePath();
  ctx.fill();

  // Inner superheated white-hot core
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(44, 12);
  ctx.quadraticCurveTo(70, 120, 54, 255);
  ctx.lineTo(40, 255);
  ctx.quadraticCurveTo(58, 120, 28, 20);
  ctx.closePath();
  ctx.fill();

  // Ceramic bell mold / ingot trough receiving molten bronze
  ctx.fillStyle = '#1c1917';
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(10, 245, 90, 40, 6);
  ctx.fill();
  ctx.stroke();

  // Glowing pool inside mold
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(55, 255, 36, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flying glowing sparks bouncing from mold
  for (let s = 0; s < 18; s++) {
    const sPhase = (t * 4.5 + s * 0.35) % 1.0;
    const sx = 52 + Math.cos(s * 2.4) * (15 + sPhase * 75);
    const sy = 252 - sPhase * (120 + (s % 5) * 30);
    const sRad = Math.max(0.5, (1 - sPhase) * 3.5);
    ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#f59e0b';
    ctx.beginPath(); ctx.arc(sx, sy, sRad, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore(); // end ladle
  ctx.restore();
}

// Metallurgy Ingot Stack (Copper + Tin Breakdown)
function drawIngotStack(ctx, x, y, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  drawContactShadow(ctx, 0, 15, 220, 32, 0.55);

  // Helper to draw 3D bevelled ingot bar
  function drawIngotBar(ix, iy, w, h, isCopper = true) {
    ctx.save();
    ctx.translate(ix, iy);

    // Front Face
    ctx.fillStyle = isCopper ? '#9a3412' : '#64748b';
    ctx.strokeStyle = '#090807';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, h * 0.5);
    ctx.lineTo(-w * 0.42, -h * 0.2);
    ctx.lineTo(w * 0.42, -h * 0.2);
    ctx.lineTo(w * 0.5, h * 0.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Top Face (Perspective trapezoid)
    ctx.fillStyle = isCopper ? '#ea580c' : '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h * 0.2);
    ctx.lineTo(-w * 0.35, -h * 0.55);
    ctx.lineTo(w * 0.35, -h * 0.55);
    ctx.lineTo(w * 0.42, -h * 0.2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Top Specular Highlight Edge
    ctx.strokeStyle = isCopper ? '#ffedd5' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.2);
    ctx.lineTo(w * 0.38, -h * 0.2);
    ctx.stroke();

    // Embossed Chemical Symbol stamp
    ctx.fillStyle = isCopper ? 'rgba(67, 20, 7, 0.65)' : 'rgba(30, 41, 59, 0.7)';
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(isCopper ? 'Cu' : 'Sn', 0, -h * 0.35);

    ctx.restore();
  }

  // 5 Copper ingots in foundational pyramid
  [ [-90, 0], [0, 0], [90, 0], [-45, -42], [45, -42] ].forEach(([ix, iy]) => {
    drawIngotBar(ix, iy, 95, 42, true);
  });

  // 1 Silver-White Tin Ingot atop pyramid
  drawIngotBar(0, -84, 95, 42, false);

  // Chemical breakdown badges
  ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-170, -30, 115, 42, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("70% Cu", -112, -9);

  ctx.fillStyle = '#475569'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(55, -112, 115, 42, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText("25% Sn", 112, -91);

  ctx.restore();
}

// ---------------------------------------------------------------------
// 5. Philadelphia Independence Hall Background
// ---------------------------------------------------------------------

function drawIndependenceHall(ctx, x, y, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Sky background
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(-500, -600, 1000, 800);

  // Georgian Brick Building Base
  ctx.fillStyle = PAL_3D.independenceRed;
  ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 5;
  ctx.fillRect(-320, -100, 640, 300);
  ctx.strokeRect(-320, -100, 640, 300);

  // White Sash Windows
  ctx.fillStyle = '#ffffff';
  for (let wx = -280; wx <= 240; wx += 80) {
    [-60, 40, 120].forEach(wy => {
      ctx.fillRect(wx, wy, 44, 60);
      ctx.strokeRect(wx, wy, 44, 60);
    });
  }

  // Central Clock Tower Base
  ctx.fillStyle = PAL_3D.independenceRed;
  ctx.fillRect(-100, -260, 200, 160);
  ctx.strokeRect(-100, -260, 200, 160);

  // White Octagonal Wooden Spire & Clock Face
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-80, -420, 160, 160);
  ctx.strokeRect(-80, -420, 160, 160);

  // Clock Dial
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(0, -340, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
  // Clock hands
  ctx.beginPath(); ctx.moveTo(0, -340); ctx.lineTo(0, -365); ctx.moveTo(0, -340); ctx.lineTo(18, -340); ctx.stroke();

  // Spire Cupola & Weather Vane
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-60, -420);
  ctx.lineTo(0, -560);
  ctx.lineTo(60, -420);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Weather vane needle
  ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -560); ctx.lineTo(0, -620); ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------
// Lighting, Contact Shadows & Atmospheric Tools
// ---------------------------------------------------------------------

function drawContactShadow(ctx, x, y, radiusX, radiusY, alpha = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radiusX);
  grad.addColorStop(0, `rgba(10, 15, 25, ${alpha})`);
  grad.addColorStop(0.6, `rgba(10, 15, 25, ${alpha * 0.4})`);
  grad.addColorStop(1, 'rgba(10, 15, 25, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.scale(1, radiusY / radiusX);
  ctx.arc(0, 0, radiusX, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPointLight(ctx, x, y, radius = 200, color = '#fbbf24', alpha = 0.45) {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  const rgb = color.startsWith('#') ? [
    parseInt(color.slice(1, 3), 16),
    parseInt(color.slice(3, 5), 16),
    parseInt(color.slice(5, 7), 16)
  ] : [251, 191, 36];
  grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
  grad.addColorStop(0.5, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.4})`);
  grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGodRays(ctx, originX, originY, baseAngle = 1.2, spread = 0.6, length = 1200, color = 'rgba(255, 255, 255, 0.08)', numRays = 6) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = color;
  const halfSpread = spread / 2;
  for (let i = 0; i < numRays; i++) {
    const ang = baseAngle - halfSpread + (i / (numRays - 1)) * spread + Math.sin(i * 1.7) * 0.06;
    const rayWidth = 0.06 + Math.sin(i * 2.1) * 0.02;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(ang - rayWidth) * length, originY + Math.sin(ang - rayWidth) * length);
    ctx.lineTo(originX + Math.cos(ang + rayWidth) * length, originY + Math.sin(ang + rayWidth) * length);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawVignette(ctx, strength = 0.35, innerR = 700, outerR = 1200) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Always in screen coordinates
  const grad = ctx.createRadialGradient(CX, CY, innerR, CX, CY, outerR);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, `rgba(0, 0, 0, ${strength})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawDepthHaze(ctx, x, y, w, h, hazeColor = 'rgba(255, 255, 255, 0.15)') {
  ctx.save();
  ctx.fillStyle = hazeColor;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawRimLight(ctx, x, y, r, lightAngle = -0.75, rimColor = 'rgba(255, 255, 255, 0.45)', strokeW = 4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = strokeW;
  ctx.beginPath();
  ctx.arc(0, 0, r, lightAngle - 0.7, lightAngle + 0.7);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------
// Global STYLE Hook for tech_cad_3d
// ---------------------------------------------------------------------

const STYLE = {
  name: 'tech_cad_3d',
  paper: '#0f172a',
  backdrop(c, o) {
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, W, H);
  },
  window(P, key, src, o) {
    ctx.save();
    ctx.beginPath();
    trace(P, true);
    ctx.clip();
    ctx.drawImage(src, 0, 0);
    ctx.restore();
    ctx.save();
    trace(P, true);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  },
  blob(P, c, key, u, o) {
    ctx.save();
    ctx.fillStyle = c;
    ctx.beginPath();
    trace(P, true);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  },
  hero(x, y, r, o) {
    draw3DBell(ctx, x, y, r / 120, o);
  },
  heroColor: '#8a6844',
  ones: true,
  pal: PAL_3D,
  draw3DBell,
  drawCADHUD,
  drawCADDimension,
  drawAcousticWaveform,
  drawFoundryFurnace,
  drawIngotStack,
  drawIndependenceHall,
  drawContactShadow,
  drawGodRays,
  drawPointLight,
  drawVignette,
  drawDepthHaze,
  drawRimLight
};
