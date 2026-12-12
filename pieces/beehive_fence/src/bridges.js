// =====================================================================
//  src/bridges.js — Cinematic Camera Choreography (59.75s)
//  Active dynamic camera on every shot: Push, Pan, Shake, Drift & Bump
// =====================================================================

function pieceCam(era, t) {
  // Shot 1: Opening savannah farm — continuous push-in
  if (era === 0) {
    return camAdd(zoom(t, 0.0, 3.5, 1.0, 1.14, [540, 1000]), drift(t, 3, 1.0));
  }
  // Shot 2: Hook / Conservation change — dramatic push-in
  if (era === 1) {
    return camAdd(zoom(t, 3.5, 6.5, 1.06, 1.18, [540, 1020]), drift(t, 4, 1.1));
  }
  // Shot 3: Night elephant crop raid — lateral tracking pan
  if (era === 2) {
    return pan(t, 6.5, 10.75, [380, 1060], [680, 1060], 1.12);
  }
  // Shot 4: Farmers bang drums — push-in with drum beat bump
  if (era === 3) {
    return camAdd(
      zoom(t, 10.75, 15.5, 1.02, 1.15, [540, 1040]),
      bump(t, 11.5, [540, 1040], 0.035, 0.5)
    );
  }
  // Shot 5: Elephants ignore — macro punch-in on chewing elephant
  if (era === 4) {
    return camAdd(zoom(t, 15.5, 19.5, 1.16, 1.32, [540, 990]), drift(t, 4, 0.8));
  }
  // Shot 6: Dr Lucy King introduction — focus push-in on clipboard
  if (era === 5) {
    return camAdd(zoom(t, 19.5, 22.75, 1.0, 1.16, [540, 980]), drift(t, 3, 1.0));
  }
  // Shot 7: Bee observation — lateral pan across buzzing bees
  if (era === 6) {
    return pan(t, 22.75, 26.25, [480, 1020], [600, 1020], [1.1, 1.18]);
  }
  // Shot 8: Fence architecture reveal — wide pull-back establishing perimeter
  if (era === 7) {
    return zoom(t, 26.25, 32.0, 1.20, 1.02, [540, 1050]);
  }
  // Shot 9: Elephant approaches fence — dramatic anticipation push
  if (era === 8) {
    return zoom(t, 32.0, 34.5, 1.02, 1.18, [540, 1060]);
  }
  // Shot 10: Wire impact — screen shake & macro zoom onto swinging hive
  if (era === 9) {
    return camAdd(
      zoom(t, 34.5, 36.75, 1.20, 1.34, [540, 980]),
      shake(t, 34.65, 0.65, 20, 6)
    );
  }
  // Shot 11: Swarming bees emerge — rapid agitated swarm drift
  if (era === 10) {
    return camAdd(zoom(t, 36.75, 39.5, 1.12, 1.25, [540, 960]), drift(t, 7, 2.4));
  }
  // Shot 12: Stung distress — macro head framing & pain vibration shakes
  if (era === 11) {
    return camAdd(
      zoom(t, 39.5, 45.25, 1.18, 1.30, [540, 940]),
      shake(t, 40.1, 0.8, 14, 5),
      shake(t, 42.4, 0.6, 12, 5)
    );
  }
  // Shot 13: Elephant retreat — tracking pan following elephant running left
  if (era === 12) {
    return pan(t, 45.25, 50.5, [660, 1060], [360, 1060], [1.18, 1.04]);
  }
  // Shot 14: Protected crops — upward drift over healthy tall maize
  if (era === 13) {
    return camAdd(zoom(t, 50.5, 54.0, 1.02, 1.14, [540, 1080]), drift(t, 3, 0.8));
  }
  // Shot 15: Honey harvest finale — celebratory push-in onto smiling farmer
  if (era === 14) {
    return camAdd(zoom(t, 54.0, 59.75, 1.02, 1.22, [540, 1010]), drift(t, 4, 1.0));
  }
  return CAM0;
}

// Clean cuts on every speech boundary
const BRIDGES = [];
