// =====================================================================
//  src/bridges.js — shape morph bridges and camera choreography (47.5s)
// =====================================================================

function pieceCam(era, t) {
  // Era 0: Solid-State Diffusion & CNC Milling (0.0s - 12.5s continuous pan/zoom clears dead beat)
  if (era === 0) {
    const base = pan(t, 0.0, 12.3, [490, 965], [565, 935], 1.10);
    return camAdd(base, drift(t, 3.0, 1.0));
  }
  // Era 1: Micro-Hinge Core Assembly (12.5s – 23.0s)
  if (era === 1) {
    const base = zoom(t, 12.5, 17.5, 1.0, 1.30, [540, 920]);
    return camAdd(base, drift(t, 2.5, 1.1));
  }
  // Era 2: Tandem OLED Optical Lamination (23.0s – 34.75s)
  if (era === 2) {
    const base = pan(t, 23.0, 31.0, [480, 950], [580, 950], 1.12);
    return camAdd(base, drift(t, 3.0, 0.9));
  }
  // Era 3: Final Automated Metrology & 0°–180° Fold Test (34.75s – 47.5s)
  if (era === 3) {
    const zBase = zoom(t, 34.75, 41.0, 1.0, 1.16, [540, 920]);
    const bmp = bump(t, 44.5, [540, 920], 0.12, 1.0);
    return camAdd(zBase, bmp, drift(t, 3.5, 1.2));
  }
  return CAM0;
}

const BRIDGES = [
  // Bridge 1: Milled hinge pocket -> Micro-hinge macro fixture at 12.5s
  {
    tc: 12.5,
    d: 0.6,
    m: 0.2,
    A: () => ({
      P: rrectPts(460, 880, 160, 160, 24),
      c: PAL.edge,
    }),
    B: () => ({
      P: rrectPts(440, 860, 200, 200, 32),
      c: PAL.edge,
    }),
  },
  // Bridge 2: Micro-hinge core -> Open dual-display lamination bed at 23.0s
  {
    tc: 23.0,
    d: 0.6,
    m: 0.2,
    A: () => ({
      P: rrectPts(360, 780, 360, 360, 28),
      c: PAL.edge,
    }),
    B: () => ({
      P: rrectPts(300, 740, 480, 440, 36),
      c: PAL.edge,
    }),
  },
  // Bridge 3: Lamination cell -> Metrology turntable plinth at 34.75s
  {
    tc: 34.75,
    d: 0.6,
    m: 0.2,
    A: () => ({
      P: rrectPts(320, 760, 440, 400, 32),
      c: PAL.edge,
    }),
    B: () => ({
      P: ellipsePts(540, 960, 280, 140),
      c: PAL.edge,
    }),
  },
];
