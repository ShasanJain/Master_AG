// Bridges and camera definitions for The Sword of Damocles
const ERA_BG = ['#221210', '#1c1024', '#0d121c', '#1e1112'];

function pieceCam(era, t) {
  if (era === 2) {
    // Act 3: slow ominous tilt/push up toward the ceiling sword
    const p3 = clamp((t - 22.1875) / 8.75);
    return camOf({
      z: 1.0 + p3 * 0.10,
      p: [540, 960],
      to: [540, 960 - p3 * 70]
    });
  }
  if (era === 3) {
    // Act 4: tense camera with micro-shakes during panic
    const panicShake = (t >= 31.0 && t <= 35.0) ? Math.sin(t * 40) * 3 : 0;
    return camOf({
      z: 1.03,
      p: [540, 960],
      to: [540 + panicShake, 960]
    });
  }
  return push(t, 0.5, DURATION - 0.5, { z: 1.02, p: [540, 960], to: [540, 950] });
}

const BRIDGES = [
  {
    tc: 11.25,
    A: () => ({ P: ellipsePts(540, 940, 90, 110, 0, 24), c: PAL.yellow || '#f6cf55' }),
    B: () => ({ P: ellipsePts(540, 940, 120, 140, 0, 24), c: PAL.yellow || '#f6cf55' })
  },
  {
    tc: 22.1875,
    A: () => ({ P: ellipsePts(540, 800, 110, 110, 0, 28), c: PAL.yellow || '#f6cf55' }),
    B: () => ({ P: ellipsePts(540, 600, 70, 70, 0, 28), c: PAL.ice || '#a9c8dc' })
  },
  {
    tc: 30.9375,
    A: () => ({ P: ellipsePts(540, 520, 50, 90, 0, 24), c: PAL.ice || '#a9c8dc' }),
    B: () => ({ P: ellipsePts(540, 480, 40, 80, 0, 24), c: PAL.ice || '#a9c8dc' })
  }
];
