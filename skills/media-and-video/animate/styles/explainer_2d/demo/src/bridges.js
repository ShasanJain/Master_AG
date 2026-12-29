// =====================================================================
//  src/bridges.js — 2D Explainer Demo Camera
// =====================================================================

function pieceCam(era, t) {
  if (era === 0) {
    return camAdd(zoom(t, 0.0, 3.0, 1.0, 1.12, [540, 1000]), drift(t, 3, 1.0));
  }
  if (era === 1) {
    return camAdd(zoom(t, 3.0, 6.0, 1.12, 1.25, [540, 980]), drift(t, 4, 0.8));
  }
  return CAM0;
}

const BRIDGES = [];
