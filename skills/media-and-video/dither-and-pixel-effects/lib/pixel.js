/* pixel.js — dither & pixel-grid effects for the web. No dependencies, ~ES2019.
 *
 *   PX.field(canvas, opts)      animated 1-bit ordered-dither field (+ reveal / dissolve)
 *   PX.ditherImage(canvas, img, opts)  error-diffusion or ordered dither of a still
 *   PX.flicker(canvas, opts)    flickering dot grid
 *   PX.dotMatrix(canvas, opts)  dot-matrix numerals / short strings, with count-up
 *   PX.particles(canvas, opts)  text or image sampled into dots that spring home and dodge the cursor
 *   PX.bayer(n)                 n×n Bayer threshold matrix (n = 2, 4, 8, 16), values in (0,1)
 *
 * Every effect: draws one pixel per cell into a small offscreen buffer and scales it up ONCE with
 * smoothing off; reads ink from CSS (`color` or --px-ink); paper is transparent; renders a single
 * still frame under prefers-reduced-motion; pauses offscreen and in hidden tabs; returns
 * { play, pause, destroy, set(opts), render(t) }.
 */
(function (root) {
  "use strict";
  const RM = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Bayer ---------- */
  const _bayer = {};
  function bayer(n) {
    if (_bayer[n]) return _bayer[n];
    let m = [[0]];
    while (m.length < n) {
      const s = m.length, o = [];
      for (let y = 0; y < s * 2; y++) { o[y] = []; for (let x = 0; x < s * 2; x++) {
        const b = m[y % s][x % s] * 4, q = (y < s ? 0 : 2) + (x < s ? 0 : 1);
        o[y][x] = b + [0, 2, 3, 1][q];
      } }
      m = o;
    }
    const f = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) f[y * n + x] = (m[y][x] + 0.5) / (n * n);
    return (_bayer[n] = f);
  }

  /* ---------- seeded random + value noise ---------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s ^ (s << 13)) >>> 0, s = (s ^ (s >>> 17)) >>> 0, s = (s ^ (s << 5)) >>> 0) / 4294967296); }
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function noise(x, y, s = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y, s) => noise(x, y, s) * 0.55 + noise(x * 2.03, y * 2.03, s + 7) * 0.3 + noise(x * 4.1, y * 4.1, s + 13) * 0.15;

  /* ---------- colour from the theme ---------- */
  const _cc = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
  function rgba(css) { _cc.fillStyle = "#000"; _cc.fillStyle = css; _cc.fillRect(0, 0, 1, 1); _cc.clearRect; const d = _cc.getImageData(0, 0, 1, 1).data; _cc.clearRect(0, 0, 1, 1); return [d[0], d[1], d[2], d[3]]; }
  function inkOf(el, explicit) {
    if (explicit) return rgba(explicit);
    const cs = getComputedStyle(el), v = cs.getPropertyValue("--px-ink").trim();
    return rgba(v || cs.color);
  }
  const pack = ([r, g, b, a]) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;   // little-endian ABGR for Uint32Array

  /* ---------- shared surface: device-pixel-exact cells, one scale-up ---------- */
  function surface(canvas, cell) {
    const ctx = canvas.getContext("2d"), off = document.createElement("canvas"), octx = off.getContext("2d");
    const S = { canvas, ctx, off, octx, cols: 0, rows: 0, cellDev: 1, img: null, buf: null };
    S.resize = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1), r = canvas.getBoundingClientRect();
      S.cellDev = Math.max(1, Math.round(cell * dpr));                 // integer device px per cell → no seams
      const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      S.cols = Math.ceil(W / S.cellDev); S.rows = Math.ceil(H / S.cellDev);
      off.width = S.cols; off.height = S.rows;
      S.img = octx.createImageData(S.cols, S.rows); S.buf = new Uint32Array(S.img.data.buffer);
      S.cssW = r.width; S.cssH = r.height; S.dpr = dpr;
    };
    S.blit = () => {
      octx.putImageData(S.img, 0, 0);
      ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(off, 0, 0, S.cols * S.cellDev, S.rows * S.cellDev);
    };
    S.resize();
    return S;
  }

  /* ---------- shared loop: fps cap, offscreen + hidden-tab pause, reduced motion, theme ---------- */
  function loop(el, draw, { fps = 30, still = 1.2, onTheme } = {}) {
    let raf = 0, last = -1, t0 = performance.now(), paused = false, visible = true, acc = 0;
    const reduced = RM(), manual = !!(root.PX && root.PX.manual);   // PX.manual = true → nothing auto-plays; call fx.render(t) per frame (video capture)
    const tick = (now) => {
      raf = 0;
      if (paused || !visible || document.hidden) return;
      if (now - last >= 1000 / fps - 1) { last = now; draw((now - t0) / 1000 + acc); }
      raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf && !reduced && !paused) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); });
    io.observe(el);
    const vis = () => { if (!document.hidden) kick(); };
    document.addEventListener("visibilitychange", vis);
    const mo = new MutationObserver(() => onTheme && onTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const mq = matchMedia("(prefers-color-scheme: dark)"); const mqf = () => onTheme && onTheme(); mq.addEventListener("change", mqf);
    if (manual) { paused = true; draw(0); } else if (reduced) draw(still); else kick();
    return {
      reduced,
      play() { if (paused) { paused = false; t0 = performance.now() - acc * 0; kick(); } },
      pause() { paused = true; },
      destroy() { paused = true; io.disconnect(); mo.disconnect(); mq.removeEventListener("change", mqf); document.removeEventListener("visibilitychange", vis); if (raf) cancelAnimationFrame(raf); },
    };
  }

  /* ---------- reveal order: seeded radial-plus-noise rank per cell ---------- */
  function revealOrder(cols, rows, { origin = [0.5, 0.5], jitter = 0.35, seed = 7, mode = "radial" } = {}) {
    const R = rng(seed), o = new Float32Array(cols * rows), ox = origin[0] * cols, oy = origin[1] * rows;
    const maxd = Math.hypot(Math.max(ox, cols - ox), Math.max(oy, rows - oy)) || 1;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let d = mode === "random" ? 0 : mode === "wipe" ? x / cols : Math.hypot(x - ox, y - oy) / maxd;
      o[y * cols + x] = d * (1 - jitter) + R() * jitter;              // 0 = first cell in, 1 = last
    }
    return o;
  }

  /* ---------- 1. animated ordered-dither field ---------- */
  const FIELDS = {
    signal(x, y, t, a) {                                               // two drifting blobs + slow fbm
      const b1 = Math.exp(-(((x - 0.68 - 0.08 * Math.sin(t * 0.35)) ** 2) / 0.05 + ((y - 0.38 - 0.06 * Math.cos(t * 0.3)) ** 2) / 0.06) * 1.2);
      const b2 = Math.exp(-(((x - 0.3 + 0.07 * Math.cos(t * 0.27)) ** 2) / 0.045 + ((y - 0.62 + 0.05 * Math.sin(t * 0.33)) ** 2) / 0.05) * 1.4) * 0.8;
      return Math.min(1, (b1 + b2) * 0.85 + (fbm(x * 3 * a + t * 0.12, y * 3 + t * 0.07, 3) - 0.5) * 0.35);
    },
    waves(x, y, t, a) { return 0.5 + 0.5 * Math.sin(x * 6 * a + Math.sin(y * 3 + t * 0.6) * 2 + t * 0.4) * (0.4 + 0.6 * y); },
    clouds(x, y, t, a) { return Math.max(0, fbm(x * 2.2 * a + t * 0.05, y * 2.2 - t * 0.03, 11) * 1.6 - 0.35); },
    gradient(x, y) { return x * 0.8 + (1 - y) * 0.2; },
  };
  function field(canvas, o = {}) {
    o = Object.assign({ cell: 3, matrix: 8, field: "signal", fps: 30, speed: 1, contrast: 1.15, gamma: 1, reveal: null, ink: null, accent: null, seed: 7 }, o);
    const S = surface(canvas, o.cell);
    let ink = pack(inkOf(canvas, o.ink)), order = null, M = bayer(o.matrix), n = o.matrix, progress = 1;
    const rebuild = () => { S.resize(); order = o.reveal ? revealOrder(S.cols, S.rows, Object.assign({ seed: o.seed }, o.reveal)) : null; };
    rebuild();
    const fn = typeof o.field === "function" ? o.field : FIELDS[o.field];
    const render = (t) => {
      t *= o.speed;
      const { cols, rows, buf } = S, a = cols / rows, rev = o.reveal;
      if (rev) progress = typeof rev.progress === "function" ? rev.progress(t / o.speed) : rev.progress != null ? rev.progress : Math.min(1, Math.max(0, (t / o.speed - (rev.delay || 0)) / (rev.duration || 1.4)));
      if (rev && rev.dissolve) progress = 1 - progress;
      const soft = rev ? rev.edge ?? 0.06 : 0;
      for (let y = 0; y < rows; y++) {
        const fy = y / rows, row = y * cols, my = (y % n) * n;
        for (let x = 0; x < cols; x++) {
          let v = fn(x / cols, fy, t, a);
          v = Math.pow(Math.min(1, Math.max(0, (v - 0.5) * o.contrast + 0.5)), o.gamma);
          if (order) {                                                  // reveal: cells past the front are off; a thin edge band thins out
            const k = (progress * (1 + soft) - order[row + x]) / soft;
            if (k <= 0) v = 0; else if (k < 1) v *= k;
          }
          buf[row + x] = v > M[my + (x % n)] ? ink : 0;
        }
      }
      S.blit();
    };
    const L = loop(canvas, render, { fps: o.fps, still: o.still ?? 4, onTheme: () => { ink = pack(inkOf(canvas, o.ink)); if (L && L.reduced) render(o.still ?? 4); } });
    const ro = new ResizeObserver(() => { rebuild(); if (L.reduced) render(o.still ?? 4); }); ro.observe(canvas);
    return Object.assign({}, L, { render, destroy() { L.destroy(); ro.disconnect(); }, set(p) { Object.assign(o, p); M = bayer(o.matrix); n = o.matrix; if ("reveal" in p) rebuild(); }, get progress() { return progress; } });
  }

  /* ---------- 2. stills: error diffusion or ordered ---------- */
  const KERNELS = {                                                      // [dx, dy, weight], divisor
    "floyd-steinberg": [[[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]], 16],
    atkinson: [[[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]], 8],   // loses 2/8 → bright, contrasty
    "jarvis-judice-ninke": [[[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]], 48],
    stucki: [[[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]], 42],
  };
  function ditherImage(canvas, img, o = {}) {
    o = Object.assign({ cell: 2, method: "atkinson", matrix: 8, contrast: 1.1, brightness: 0, gamma: 1, serpentine: true, invert: false, ink: null, paper: null, palette: null }, o);
    const S = surface(canvas, o.cell), { cols, rows, buf } = S;
    const c = document.createElement("canvas"); c.width = cols; c.height = rows;
    const cx = c.getContext("2d"), ir = img.width / img.height, cr = cols / rows;   // cover-fit
    let sw = img.width, sh = img.height, sx = 0, sy = 0;
    if (ir > cr) { sw = img.height * cr; sx = (img.width - sw) / 2; } else { sh = img.width / cr; sy = (img.height - sh) / 2; }
    cx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
    const px = cx.getImageData(0, 0, cols, rows).data, L = new Float32Array(cols * rows);
    for (let i = 0; i < L.length; i++) {
      let v = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
      v = Math.pow(Math.min(1, Math.max(0, (v - 0.5) * o.contrast + 0.5 + o.brightness)), o.gamma);
      L[i] = o.invert ? 1 - v : v;
    }
    const ink = pack(inkOf(canvas, o.ink)), paper = o.paper ? pack(rgba(o.paper)) : 0;
    if (o.method === "bayer") {
      const M = bayer(o.matrix), n = o.matrix;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) buf[y * cols + x] = L[y * cols + x] > M[(y % n) * n + (x % n)] ? ink : paper;
    } else {
      const [K, div] = KERNELS[o.method];
      for (let y = 0; y < rows; y++) {
        const rtl = o.serpentine && y & 1;
        for (let i = 0; i < cols; i++) {
          const x = rtl ? cols - 1 - i : i, j = y * cols + x, on = L[j] > 0.5, err = L[j] - (on ? 1 : 0);
          buf[j] = on ? ink : paper;
          for (const [dx, dy, w] of K) {
            const xx = x + (rtl ? -dx : dx), yy = y + dy;
            if (xx >= 0 && xx < cols && yy < rows) L[yy * cols + xx] += (err * w) / div;
          }
        }
      }
    }
    S.blit();
    // reveal(p): cells come on in seeded radial-plus-noise order; a cell is either its dithered value or paper, never grey
    const full = buf.slice(); let ord = null;
    S.reveal = (p, ro = {}) => {
      ord = ord || revealOrder(cols, rows, Object.assign({ origin: [0.5, 0.45], jitter: 0.4, seed: 7 }, o.reveal, ro));
      for (let i = 0; i < full.length; i++) buf[i] = ord[i] < p ? full[i] : paper;
      S.blit();
    };
    S.render = (t) => { const r = o.reveal || {}; S.reveal(Math.min(1, Math.max(0, (t - (r.delay || 0)) / (r.duration || 1.2)))); };
    S.destroy = () => {};
    return S;
  }

  /* ---------- 3. flicker grid ---------- */
  function flicker(canvas, o = {}) {
    o = Object.assign({ cell: 4, gap: 2, rate: 0.12, maxOpacity: 0.35, fps: 20, ink: null, mask: null }, o);
    const ctx = canvas.getContext("2d"); let cols, rows, op, ink, step, dpr;
    const R = rng(o.seed || 3);
    const size = () => {
      dpr = Math.max(1, devicePixelRatio || 1); const r = canvas.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      step = Math.round((o.cell + o.gap) * dpr); cols = Math.ceil(canvas.width / step); rows = Math.ceil(canvas.height / step);
      op = new Float32Array(cols * rows).map(() => R() * o.maxOpacity); ink = inkOf(canvas, o.ink);
    };
    size();
    const render = () => {
      const c = Math.round(o.cell * dpr); ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < op.length; i++) {
        if (R() < o.rate) op[i] = R() * o.maxOpacity;                    // only a fraction re-rolls each tick
        const x = i % cols, y = (i / cols) | 0, m = o.mask ? o.mask(x / cols, y / rows) : 1;
        if (m <= 0) continue;
        ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${(op[i] * m).toFixed(3)})`;
        ctx.fillRect(x * step, y * step, c, c);
      }
    };
    const L = loop(canvas, render, { fps: o.fps, onTheme: () => { ink = inkOf(canvas, o.ink); } });
    const ro = new ResizeObserver(() => { size(); render(); }); ro.observe(canvas);
    return Object.assign({}, L, { render, destroy() { L.destroy(); ro.disconnect(); } });
  }

  /* ---------- 4. dot-matrix numerals (5×7) ---------- */
  const FONT = {   // rows top→bottom, 5 bits each
    "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14], "2": [14, 17, 1, 2, 4, 8, 31], "3": [31, 2, 4, 2, 1, 17, 14],
    "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14], "6": [6, 8, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8],
    "8": [14, 17, 17, 14, 17, 17, 14], "9": [14, 17, 17, 15, 1, 2, 12], "%": [24, 25, 2, 4, 8, 19, 3], ":": [0, 12, 12, 0, 12, 12, 0],
    ".": [0, 0, 0, 0, 0, 12, 12], "-": [0, 0, 0, 31, 0, 0, 0], "+": [0, 4, 4, 31, 4, 4, 0], "$": [4, 15, 20, 14, 5, 30, 4],
    "/": [1, 1, 2, 4, 8, 16, 16], " ": [0, 0, 0, 0, 0, 0, 0], "x": [0, 0, 17, 10, 4, 10, 17], "k": [16, 16, 18, 20, 24, 20, 18],
    "M": [17, 27, 21, 21, 17, 17, 17], "K": [17, 18, 20, 24, 20, 18, 17],
  };
  function dotMatrix(canvas, o = {}) {
    o = Object.assign({ text: "100%", dot: 6, gap: 2, shape: "square", off: 0.08, ink: null, accent: null, accentChars: "%", from: null, to: null, duration: 1.6, format: (v) => Math.round(v) + "%", ease: (k) => 1 - Math.pow(1 - k, 3) }, o);
    const ctx = canvas.getContext("2d");
    const draw = (str) => {
      const dpr = Math.max(1, devicePixelRatio || 1), d = Math.round(o.dot * dpr), g = Math.round(o.gap * dpr), p = d + g;
      const chars = [...str], W = chars.length * 6 * p - p, H = 7 * p - g;
      canvas.width = W; canvas.height = H; canvas.style.width = W / dpr + "px"; canvas.style.height = H / dpr + "px";
      const ink = inkOf(canvas, o.ink), acc = o.accent ? rgba(o.accent) : ink;
      chars.forEach((ch, i) => {
        const rows = FONT[ch] || FONT[" "], col = o.accentChars.includes(ch) ? acc : ink;
        for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) {
          const on = (rows[y] >> (4 - x)) & 1, a = on ? 1 : o.off;
          if (!a) continue;
          ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`;
          const X = (i * 6 + x) * p, Y = y * p;
          if (o.shape === "round") { ctx.beginPath(); ctx.arc(X + d / 2, Y + d / 2, d / 2, 0, 6.2832); ctx.fill(); } else ctx.fillRect(X, Y, d, d);
        }
      });
    };
    const at = (t) => { const k = Math.min(1, Math.max(0, (t - (o.delay || 0)) / o.duration)); draw(o.format(o.from + (o.to - o.from) * o.ease(k))); return k; };
    if (o.from == null || RM()) { draw(o.from == null ? o.text : o.format(o.to)); return { set: (s) => draw(s), render: (t) => o.from == null ? draw(o.text) : at(t), destroy() {} }; }
    const L = loop(canvas, (t) => { if (at(t) >= 1 && !PX.manual) L.pause(); }, { fps: 30 });
    return Object.assign({}, L, { set: (s) => draw(s), render: at });
  }

  /* ---------- 5. particles: text or image sampled into dots, spring home, dodge cursor ---------- */
  function particles(canvas, o = {}) {
    o = Object.assign({ text: null, font: "700 180px Inter, system-ui, sans-serif", image: null, step: 6, dot: 2.2, threshold: 0.5, dither: true,
      stiffness: 0.06, damping: 0.82, radius: 90, force: 6, burst: true, ink: null, seed: 5 }, o);
    const ctx = canvas.getContext("2d"); let R = rng(o.seed), P = [], home = [], ink, dpr, mx = -1e4, my = -1e4, simT = 0;
    const spawn = (hx, hy) => {                                        // burst start: scattered on a ring around the centre
      const a = R() * 6.283, rr = (0.3 + R()) * Math.max(canvas.width, canvas.height) * 0.6;
      return o.burst && !RM() ? { x: canvas.width / 2 + Math.cos(a) * rr, y: canvas.height / 2 + Math.sin(a) * rr, vx: 0, vy: 0, hx, hy } : { x: hx, y: hy, vx: 0, vy: 0, hx, hy };
    };
    const reset = () => { R = rng(o.seed); P = home.map(([hx, hy]) => spawn(hx, hy)); simT = 0; };
    const sample = () => {
      dpr = Math.max(1, devicePixelRatio || 1); const r = canvas.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      const c = document.createElement("canvas"); c.width = Math.ceil(r.width); c.height = Math.ceil(r.height); const x = c.getContext("2d");
      if (o.text) { x.fillStyle = "#fff"; x.font = o.font; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.text, c.width / 2, c.height / 2); }
      else if (o.image) { const s = Math.min(c.width / o.image.width, c.height / o.image.height); const w = o.image.width * s, h = o.image.height * s; x.drawImage(o.image, (c.width - w) / 2, (c.height - h) / 2, w, h); }
      const d = x.getImageData(0, 0, c.width, c.height).data, M = bayer(4), pts = [];
      for (let y = 0, j = 0; y < c.height; y += o.step, j++) for (let X = 0, i = 0; X < c.width; X += o.step, i++) {
        const k = (y * c.width + X) * 4, a = d[k + 3] / 255, l = o.text ? a : a * (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255;
        const t = o.dither && !o.text ? M[(j % 4) * 4 + (i % 4)] : o.threshold;   // images: ordered-dither the tone into dot density
        if (l > t) pts.push([X * dpr, y * dpr]);
      }
      const old = P; home = pts; P = pts.map(([hx, hy], i) => {
        const p = old[i]; if (p) { p.hx = hx; p.hy = hy; return p; }
        return spawn(hx, hy);
      });
      ink = inkOf(canvas, o.ink);
    };
    sample();
    const step = () => {                                               // one fixed 1/60 s physics step
      const r2 = (o.radius * dpr) ** 2;
      for (const p of P) {
        const dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
        if (dd < r2) { const f = (1 - dd / r2) * o.force * dpr / Math.sqrt(dd || 1); p.vx += dx * f; p.vy += dy * f; }
        p.vx = (p.vx + (p.hx - p.x) * o.stiffness) * o.damping; p.vy = (p.vy + (p.hy - p.y) * o.stiffness) * o.damping;
        p.x += p.vx; p.y += p.vy;
      }
    };
    const render = (t) => {                                            // t in seconds; physics catches up at 60 Hz, so motion is fps-independent
      if (t != null) {
        if (t < simT) reset();                                         // seeking backwards → re-simulate from the seeded start
        let n = Math.min(240, Math.round((t - simT) * 60)); simT += n / 60; while (n-- > 0) step();
      } else step();
      const d = o.dot * dpr;
      ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = `rgb(${ink[0]},${ink[1]},${ink[2]})`;
      for (const p of P) ctx.fillRect(p.x - d / 2, p.y - d / 2, d, d);
    };
    const move = (e) => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) * dpr; my = (e.clientY - r.top) * dpr; };
    const leave = () => { mx = my = -1e4; };
    canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerleave", leave);
    const L = loop(canvas, render, { fps: 60, onTheme: () => { ink = inkOf(canvas, o.ink); } });
    if (L.reduced) render(0);
    const ro = new ResizeObserver(() => { sample(); render(simT); }); ro.observe(canvas);
    return Object.assign({}, L, { render, destroy() { L.destroy(); ro.disconnect(); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerleave", leave); }, poke(x, y) { mx = x * dpr; my = y * dpr; } });
  }

  root.PX = { bayer, noise, fbm, rng, revealOrder, field, FIELDS, ditherImage, KERNELS, flicker, dotMatrix, FONT, particles, inkOf };
})(typeof window !== "undefined" ? window : globalThis);
