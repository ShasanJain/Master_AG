// =====================================================================
//  BRIDGES — Era-to-Era Shape Morphs for Appointment in Samarra
// =====================================================================

const ERA_BG = ['#efe5cf', '#0c0d1c', '#ebdcc2', '#121324'];

const BRIDGES = [
  {
    tc: 14.4444,
    d: 0.5,
    m: 0.18,
    A: () => ({ P: rrectPts(CX + 180 - 75, 880 + 20 - 140, 150, 280, 30), c: '#3a2417' }),
    B: () => ({ P: ellipsePts(CX - 120, 880 + 80, 130, 65, -0.15, 32), c: '#3a2417' })
  },
  {
    tc: 26.6667,
    d: 0.5,
    m: 0.18,
    A: () => ({ P: ellipsePts(CX + 220, 880 - 320, 150, 150, 0, 48), c: '#f0c55a' }),
    B: () => ({ P: rrectPts(CX - 70, 870 - 360, 140, 40, 8), c: '#3a2417' })
  },
  {
    tc: 34.7222,
    d: 0.5,
    m: 0.18,
    A: () => ({ P: rrectPts(CX - 45, 870 - 360, 90, 720, 16), c: '#3a2417' }),
    B: () => ({ P: rrectPts(CX - 180, 870 - 340, 360, 90, 16), c: '#1d1a2f' })
  }
];

function pieceCam(era, t) {
  // Gentle steady stage framing
  return null;
}
