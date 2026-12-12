const fs = require('fs');
let prim = fs.readFileSync('execution/build_stink_primitives.js', 'utf8');
prim = prim.replace(/module\.exports\s*=\s*\{[\s\S]*?\};?/, '');

const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { margin: 0; background: #0b0f19; display: flex; justify-content: center; align-items: center; }
  canvas { width: 1080px; height: 1920px; }
</style>
</head>
<body>
<canvas id="c" width="1080" height="1920"></canvas>
<script>
${prim}

const ctx = document.getElementById('c').getContext('2d');
const W = 1080, H = 1920;

// Test render of all 5 new primitives
ctx.fillStyle = '#b3be6d'; // Sickly 1858 London sulfur sky
ctx.fillRect(0, 0, W, H);

// 1. Subterranean cutaway
drawSubterraneanCutaway(ctx, W, H, { t: 1.5, surfaceY: 520, sewerCenterY: 1050 });

// 2. Thermometer sun at top
drawThermometerSun(ctx, 540, 240, 85, 0.85, { t: 2.0 });

// 3. Noxious gas plumes rising from river
drawNoxiousGasPlumes(ctx, 240, 500, { t: 2.0, count: 6, scale: 1.2 });
drawNoxiousGasPlumes(ctx, 840, 500, { t: 2.0, count: 6, scale: 1.2 });

// 4. Victorian figures
// Gentleman with flower on surface
drawVictorianFigure(ctx, 'gentleman', 320, 500, 1.0, { t: 2.0, expression: 'happy' });
// Engineer Bazalgette with blueprint on surface
drawVictorianFigure(ctx, 'engineer', 760, 500, 1.0, { t: 2.0 });
// Navvy bricklayer inside sewer tunnel
drawVictorianFigure(ctx, 'navvy', 540, 1080, 0.9, { t: 2.0 });

// 5. Animated rubber stamp
drawAnimatedRubberStamp(ctx, 'PASSED IN 18 DAYS', 540, 1500, 1.0, { angle: -0.12, color: '#dc2626' });

console.log('All primitives rendered onto canvas.');
</script>
</body>
</html>
`;

fs.writeFileSync('.tmp/test_primitives.html', html);
console.log('Wrote .tmp/test_primitives.html');
