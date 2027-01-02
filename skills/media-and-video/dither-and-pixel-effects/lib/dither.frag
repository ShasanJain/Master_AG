// dither.frag — 1-bit ordered dither as a post pass (WebGL1 / GLSL ES 1.0, works in three.js ShaderMaterial too).
// uTex: the scene (or a gradient); uRes: canvas size in DEVICE px; uCell: cell size in device px (integer);
// uInk / uPaper: rgba, paper alpha 0 for transparent; uTime for drift; uContrast ~1.1.
precision highp float;
uniform sampler2D uTex;
uniform vec2  uRes;
uniform float uCell;
uniform vec4  uInk;
uniform vec4  uPaper;
uniform float uContrast;
varying vec2  vUv;

// Bayer without a texture: each level is the 2×2 pattern applied at half the scale, so 8×8 = three levels.
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);                 // which cell this fragment belongs to
  vec2 uv   = (cell + 0.5) * uCell / uRes;                    // sample the source ONCE per cell (centre) → hard square pixels
  vec3 c    = texture2D(uTex, uv).rgb;
  float l   = dot(c, vec3(0.2126, 0.7152, 0.0722));
  l = clamp((l - 0.5) * uContrast + 0.5, 0.0, 1.0);
  float t   = bayer8(cell) + 0.5 / 64.0;                      // threshold in (0,1)
  gl_FragColor = l > t ? uInk : uPaper;
}
