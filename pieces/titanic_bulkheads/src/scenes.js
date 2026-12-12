// =====================================================================
// pieces/titanic_bulkheads/src/scenes.js
// 3D Technical CAD & Forensic Engineering Visualization: Titanic Bulkhead Failure
// =====================================================================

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

  // Typography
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
// 1. Procedural 3D Titanic Hull & Environmental Rendering
// ---------------------------------------------------------------------

function draw3DTitanicShip(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const trimAngle = (opts.trim || 0) * (Math.PI / 180); // Bow down pitch
  ctx.rotate(trimAngle);

  const mode = opts.mode || 'pbr'; // 'pbr' vs 'cad_clay'
  const floodLevel = opts.floodLevel || 0; // 0 to 5 compartments flooded

  // Hull dimensions in local space
  const bowX = -320;
  const sternX = 320;
  const keelY = 120;
  const mainDeckY = -30;
  const boatDeckY = -75;

  if (mode === 'pbr') {
    // 1. Lower Hull (Red Anti-fouling paint)
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bowX, 35);
    ctx.quadraticCurveTo(bowX + 60, keelY, 0, keelY);
    ctx.quadraticCurveTo(sternX - 40, keelY, sternX, 55);
    ctx.lineTo(sternX, 35);
    ctx.lineTo(bowX, 35);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 2. Upper Hull (Riveted Black Steel Strakes)
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(bowX, mainDeckY);
    ctx.lineTo(bowX - 15, -45); // Flared stem post
    ctx.lineTo(sternX, mainDeckY);
    ctx.lineTo(sternX, 35);
    ctx.lineTo(bowX, 35);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Gold Sheer Stripe
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bowX - 12, -40);
    ctx.quadraticCurveTo(0, mainDeckY + 5, sternX, mainDeckY + 2);
    ctx.stroke();

    // 3. Superstructure & Boat Deck (Pristine White)
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-160, boatDeckY, 320, 45, 6);
    ctx.fill(); ctx.stroke();

    // Four Buff-Orange Funnels with Black Tops
    [-90, -30, 30, 90].forEach((fx, fIdx) => {
      ctx.save();
      ctx.translate(fx, boatDeckY);
      ctx.rotate(0.08); // Characteristic aft rake

      // Buff yellow lower funnel
      ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2;
      ctx.fillRect(-12, -65, 24, 65); ctx.strokeRect(-12, -65, 24, 65);
      // Black soot band at top
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-12, -65, 24, 20); ctx.strokeRect(-12, -65, 24, 20);
      ctx.restore();
    });

    // Mast & Crow's Nest with rigging wires
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bowX + 90, mainDeckY); ctx.lineTo(bowX + 80, boatDeckY - 80); ctx.stroke();
    // Yellow masthead light
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(bowX + 80, boatDeckY - 80, 4, 0, Math.PI * 2); ctx.fill();

  } else {
    // Technical CAD Clay Cutaway Mode
    // Matte White Ceramic Hull Outer Contour
    ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bowX - 15, -45);
    ctx.lineTo(sternX, mainDeckY);
    ctx.lineTo(sternX, 35);
    ctx.quadraticCurveTo(sternX - 40, keelY, 0, keelY);
    ctx.quadraticCurveTo(bowX + 60, keelY, bowX, 35);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Longitudinal Deck Lines (Boat Deck, D Deck, E Deck, Keel)
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    [-20, 15, 50, 85].forEach((dy) => {
      ctx.beginPath(); ctx.moveTo(bowX + 20, dy); ctx.lineTo(sternX - 20, dy); ctx.stroke();
    });
    ctx.setLineDash([]);

    // 16 Transverse Watertight Bulkheads
    const nComps = 16;
    const compW = (sternX - bowX - 40) / nComps;
    for (let c = 0; c <= nComps; c++) {
      const bx = bowX + 20 + c * compW;
      const isBreached = c < floodLevel;

      // Bulkheads A & B go to D Deck (y = 15). Bulkheads C-J stop lower at E Deck (y = 50)!
      const topDeckY = (c <= 2 || c >= 11) ? 15 : 50;

      // Vertical Steel Bulkhead line
      ctx.strokeStyle = isBreached ? '#ef4444' : '#0284c7';
      ctx.lineWidth = isBreached ? 4 : 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, keelY - 10);
      ctx.lineTo(bx, topDeckY);
      ctx.stroke();

      // Flood Water Fill inside breached compartments
      if (c < floodLevel) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.65)';
        ctx.beginPath();
        ctx.rect(bx, topDeckY, compW, keelY - 10 - topDeckY);
        ctx.fill();
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Highlight the fatal open void above E Deck (between y = 15 and y = 50)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(bowX + 20 + 2 * compW, 15, 8 * compW, 35);
    ctx.setLineDash([]);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------
// 2. Shot 1: The 300-Foot Gash Myth [0.00 - 4.50s]
// ---------------------------------------------------------------------
function scene01GashMyth() {
  const t = TT;
  // Dark North Atlantic starry night
  ctx.fillStyle = '#060a12'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Starlight sparkles in freezing Arctic air
  for (let s = 0; s < 35; s++) {
    const sx = (s * 97 + t * 4) % W;
    const sy = (s * 53) % 700;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath(); ctx.arc(sx, sy, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  // Calm dark freezing ocean waters
  ctx.fillStyle = '#040d1a';
  ctx.fillRect(-200, 1020, W + 400, H - 1020 + 300);

  // Searchlight cone slicing across cold sea
  drawGodRays(ctx, 320, 680, 1.2, 0.45, 1200, 'rgba(254, 240, 138, 0.08)', 5);

  // 3D Titanic Hull steaming forward
  draw3DTitanicShip(ctx, CX, 960, 2.2, { mode: 'pbr', trim: 0 });

  // Mythical continuous red cut line along side (The popular misconception)
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 8]);
  ctx.beginPath();
  ctx.moveTo(CX - 280, 1030);
  ctx.lineTo(CX + 280, 1030);
  ctx.stroke();
  ctx.setLineDash([]);

  // Question Badge: "THE 300-FOOT GASH MYTH"
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  const b1Text = "POPULAR MYTH: 300-FT TEAR";
  const b1W = ctx.measureText(b1Text).width + 56;
  ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - b1W / 2, 180, b1W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b1Text, CX, 206);
  ctx.restore();

  drawVignette(ctx, 0.35);
  drawSubtitleCard(ctx, "Everyone thinks a 300-foot continuous tear sliced open the hull of the Titanic...");
}

// ---------------------------------------------------------------------
// 3. Shot 2: The 12-Square-Foot Reality [4.50 - 8.25s]
// ---------------------------------------------------------------------
function scene02AreaReality() {
  const t = TT;
  ctx.fillStyle = '#0a0f1d'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // CAD Blueprint Grid HUD
  drawCADHUD(ctx, { title: "SONAR FORENSIC SCAN // HULL SEAM OPENING" });

  // Macro Overlapping Steel Hull Plates
  ctx.save();
  ctx.translate(CX, 880);
  ctx.scale(2.2, 2.2);

  // Upper Plate (1-inch thick mild steel)
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
  ctx.fillRect(-180, -90, 360, 80); ctx.strokeRect(-180, -90, 360, 80);

  // Lower Plate overlapping
  ctx.fillStyle = '#334155';
  ctx.fillRect(-180, -10, 360, 80); ctx.strokeRect(-180, -10, 360, 80);

  // Rivet rows along lap joint
  for (let rx = -150; rx <= 150; rx += 45) {
    ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#090807'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(rx, -20, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // 6 Narrow buckled seam slits (the real damage: just 12 sq ft total)
  ctx.fillStyle = '#020617'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -10, 110, 12, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Active traveling sonar scanline sweeping across the hull seam
  const sweepX = -170 + (((t - 4.50) * 110) % 340);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(sweepX, -90); ctx.lineTo(sweepX, 70); ctx.stroke();

  ctx.restore();

  // Precise Dimension Calipers across the damage
  drawCADDimension(ctx, CX - 240, 860, CX + 240, 860, '12 SQ FT TOTAL DAMAGE', { color: '#f59e0b' });
  drawCADDimension(ctx, CX + 200, 720, CX + 200, 1040, 'DOORWAY SIZE', { color: '#38bdf8' });

  // Forensic Reality Badge with dynamic auto-padded container
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  const b2Text = "NIST SCAN: 6 NARROW SEAM TEARS";
  const b2W = ctx.measureText(b2Text).width + 56;
  ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - b2W / 2, 180, b2W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b2Text, CX, 206);
  ctx.restore();

  drawVignette(ctx, 0.30);
  drawSubtitleCard(ctx, "...but forensic sonar scans proved the real opening was just twelve square feet.");
}

// ---------------------------------------------------------------------
// 4. Shot 3: Forensic Rivet Shear & Slag [8.25 - 12.50s]
// ---------------------------------------------------------------------
function scene03RivetShear() {
  const t = TT;
  ctx.fillStyle = '#090d16'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Forensic Laboratory Microscope HUD
  drawCADHUD(ctx, { title: "METALLURGICAL ANALYSIS // WROUGHT IRON RIVET" });

  ctx.save();
  ctx.translate(CX, 860);
  ctx.scale(2.5, 2.5);

  // Two 1-inch Steel Plates clamped
  ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
  ctx.fillRect(-140, -40, 280, 36); ctx.strokeRect(-140, -40, 280, 36);
  ctx.fillRect(-140, 4, 280, 36); ctx.strokeRect(-140, 4, 280, 36);

  // Wrought Iron Rivet Shank
  const isSheared = t >= 10.5;
  const shearShift = isSheared ? 18 : 0;

  // Rivet Head (Pushed off when sheared)
  ctx.save();
  ctx.translate(0, -shearShift);
  ctx.fillStyle = isSheared ? '#ef4444' : '#94a3b8';
  ctx.strokeStyle = '#020617'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -45, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // Rivet Central Shank
  ctx.fillStyle = isSheared ? '#b91c1c' : '#64748b';
  ctx.fillRect(-12, -40, 24, 80);
  ctx.strokeRect(-12, -40, 24, 80);

  // Microscopic Glassy Slag Inclusions (3x allowable limit)
  ctx.fillStyle = '#fef08a';
  for (let sl = -30; sl <= 30; sl += 10) {
    ctx.fillRect(-8 + (sl % 6), sl, 12, 3);
  }

  ctx.restore();

  // Temperature & Slag Badges with dynamic auto-padded container
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  const b3Text = "9.3% SLAG · BRITTLE AT -2°C";
  const b3W = ctx.measureText(b3Text).width + 56;
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - b3W / 2, 180, b3W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b3Text, CX, 206);
  ctx.restore();

  // Shear Failure Stamp with dynamic auto-padded container
  if (t >= 10.5) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const pop = Math.min(1.0, (t - 10.5) * 6);
    ctx.translate(CX, 300); ctx.scale(pop, pop);
    ctx.font = '900 28px "Segoe UI", sans-serif';
    const s3Text = "RIVET HEAD POPPED!";
    const s3W = ctx.measureText(s3Text).width + 64;
    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-s3W / 2, -32, s3W, 64, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(s3Text, 0, 0);
    ctx.restore();
  }

  drawVignette(ctx, 0.32);
  drawSubtitleCard(ctx, "In freezing waters, brittle wrought iron rivets sheared and popped along the seams.");
}

// ---------------------------------------------------------------------
// 5. Shot 4: The 4-Compartment Safety Margin [12.50 - 17.50s]
// ---------------------------------------------------------------------
function scene04FourCompartments() {
  const t = TT;
  ctx.fillStyle = '#090d16'; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Technical CAD Studio HUD
  drawCADHUD(ctx, { title: "HARLAND & WOLFF // 16 WATERTIGHT COMPARTMENTS" });

  // 3D CAD Monochrome Ship Cutaway (4 Compartments Flooded -> Stable!)
  draw3DTitanicShip(ctx, CX, 940, 2.3, {
    mode: 'cad_clay',
    trim: 0,
    floodLevel: 4
  });

  // Safety Margin Green Badge with dynamic auto-padded container
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  const b4Text = "DESIGN LIMIT: 4 COMPARTMENTS (SAFE)";
  const b4W = ctx.measureText(b4Text).width + 56;
  ctx.fillStyle = 'rgba(20, 83, 45, 0.95)'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - b4W / 2, 180, b4W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#86efac';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b4Text, CX, 206);
  ctx.restore();

  // Dimension Callouts
  drawCADDimension(ctx, CX - 330, 780, CX - 180, 780, '4 FLOODED', { color: '#22c55e' });
  drawCADDimension(ctx, CX - 160, 780, CX + 330, 780, '12 DRY COMPARTMENTS', { color: '#38bdf8' });

  drawVignette(ctx, 0.28);
  drawSubtitleCard(ctx, "Even then, the ship was designed to float with four flooded compartments.");
}

// ---------------------------------------------------------------------
// 6. Shot 5: 5 Compartments Breached & Bow Down [17.50 - 22.00s]
// ---------------------------------------------------------------------
function scene05FiveBreached() {
  const t = TT;
  ctx.fillStyle = '#090d16'; ctx.fillRect(-200, -200, W + 400, H + 400);

  drawCADHUD(ctx, { title: "HYDROSTATIC EQUILIBRIUM // 5TH COMPARTMENT BREACHED" });

  // Downward trim angle as bow sinks
  const shotU = (t - 17.50) / 4.50;
  const trimAngle = -4 - shotU * 8; // Tilts to -12 deg

  draw3DTitanicShip(ctx, CX, 960, 2.3, {
    mode: 'cad_clay',
    trim: trimAngle,
    floodLevel: 5
  });

  // Critical Failure Badge with dynamic auto-padded container
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = '900 22px "Segoe UI", sans-serif';
  const b5Text = "CRITICAL: 5 COMPARTMENTS BREACHED";
  const b5W = ctx.measureText(b5Text).width + 56;
  ctx.fillStyle = 'rgba(127, 29, 29, 0.95)'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(CX - b5W / 2, 180, b5W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fca5a5';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b5Text, CX, 206);
  ctx.restore();

  drawVignette(ctx, 0.30);
  drawSubtitleCard(ctx, "The fatal flaw? Five compartments flooded, dragging the heavy bow downward...");
}

// ---------------------------------------------------------------------
// 7. Shot 6: The Uncapped Bulkheads at E Deck [22.00 - 26.50s]
// ---------------------------------------------------------------------
function scene06EDeckBulkheads() {
  const t = TT;
  ctx.fillStyle = '#090d16'; ctx.fillRect(-200, -200, W + 400, H + 400);

  drawCADHUD(ctx, { title: "BULKHEAD HEIGHT PROFILE // E DECK CEILING VOID" });

  // Close Inspection of Bulkhead E (Between Boiler Room 6 and Boiler Room 5)
  ctx.save();
  ctx.translate(CX, 880);
  ctx.scale(2.4, 2.4);

  // Deck lines
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
  // D Deck (y = -70)
  ctx.beginPath(); ctx.moveTo(-160, -70); ctx.lineTo(160, -70); ctx.stroke();
  // E Deck (y = -10)
  ctx.beginPath(); ctx.moveTo(-160, -10); ctx.lineTo(160, -10); ctx.stroke();
  // Keel (y = 110)
  ctx.beginPath(); ctx.moveTo(-160, 110); ctx.lineTo(160, 110); ctx.stroke();

  // Bulkhead E (Stops at E Deck!)
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 110); ctx.lineTo(0, -10); ctx.stroke();

  // Water filled up to top of Bulkhead E on left (Boiler Room 6)
  ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
  ctx.fillRect(-150, -10, 150, 120);

  // Dry Boiler Room 5 on right
  ctx.fillStyle = 'rgba(30, 41, 59, 0.5)';
  ctx.fillRect(0, 10, 150, 100);

  // OPEN VOID ABOVE BULKHEAD (Between E Deck and D Deck)
  ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(-50, -70, 100, 60);
  ctx.setLineDash([]);

  ctx.restore();

  // Dimension Caliper: "E DECK LIMIT (10 FT)"
  drawCADDimension(ctx, CX + 40, 740, CX + 40, 856, 'STOPPED AT E DECK', { color: '#f59e0b' });
  drawCADDimension(ctx, CX - 120, 715, CX + 120, 715, 'UNSEALED OPEN TOP', { color: '#38bdf8' });

  // Flaw Headline Badge with dynamic auto-padded container
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  const b6Text = "FLAW: BULKHEADS DID NOT REACH TOP";
  const b6W = ctx.measureText(b6Text).width + 56;
  ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - b6W / 2, 180, b6W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b6Text, CX, 206);
  ctx.restore();

  drawVignette(ctx, 0.30);
  drawSubtitleCard(ctx, "...and the watertight bulkheads stopped short at E Deck with open tops.");
}

// ---------------------------------------------------------------------
// 8. Shot 7: The Ice Cube Tray Cascading Failure [26.50 - 30.00s]
// ---------------------------------------------------------------------
function scene07IceCubeTray() {
  const t = TT;
  ctx.fillStyle = '#060911'; ctx.fillRect(-200, -200, W + 400, H + 400);

  drawCADHUD(ctx, { title: "CASCADING FAILURE // ICE CUBE TRAY SPILLOVER" });

  ctx.save();
  ctx.translate(CX, 880);
  ctx.scale(2.2, 2.2);

  // 3 Adjacent Compartments (BR6, BR5, BR4)
  [-110, 0, 110].forEach((bx, idx) => {
    ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.5;
    ctx.strokeRect(bx - 55, -20, 110, 120);

    // Bulkhead dividers stopping at y = -20
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx - 55, 100); ctx.lineTo(bx - 55, -20); ctx.stroke();
  });

  // Left compartment (BR6) fully overflowing
  ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
  ctx.fillRect(-165, -20, 110, 120);

  // Cascading Waterfall spilling over Bulkhead into BR5
  const spillPhase = ((t - 26.50) * 4) % 1.0;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-60, -25);
  ctx.quadraticCurveTo(-45, -35, -35, 100);
  ctx.lineTo(-50, 100);
  ctx.quadraticCurveTo(-55, 0, -65, -20);
  ctx.closePath();
  ctx.fill();

  // Water filling up in middle compartment
  ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  const midH = Math.min(100, (t - 26.50) * 35);
  ctx.fillRect(-55, 100 - midH, 110, midH);

  ctx.restore();

  // Analogy Badge with dynamic auto-padded container
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  const b7Text = "THE 'ICE CUBE TRAY' EFFECT";
  const b7W = ctx.measureText(b7Text).width + 56;
  ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(CX - b7W / 2, 180, b7W, 52, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b7Text, CX, 206);
  ctx.restore();

  drawVignette(ctx, 0.32);
  drawSubtitleCard(ctx, "Like an ice cube tray, water spilled over the ceiling into every dry room.");
}
