// Local zero-CDN scroll-scrubbed film module (WebCodecs VideoDecoder + local mp4box.all.min.js)
// Derived cleanly from cinematic-scroll-websites/assets/scrub.js with zero external network dependency.

export function createFilm(canvas, opts) {
  const {
    clips = [],
    stills = [],
    focus = () => 0.5,
    fit = 'cover',
    mp4boxUrl = new URL('./vendor/mp4box.all.min.js', import.meta.url).href,
  } = opts || {};

  const ctx = canvas.getContext('2d');
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  const stillImgs = stills.map((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    return img;
  });

  const clipFrames = clips.map(() => []);
  const clipCounts = clips.map(() => 0);
  let lastT = 0;
  let dirty = false;

  const WORKER = `importScripts(${JSON.stringify(mp4boxUrl)});
onmessage = async ({ data: { id, url, maxW } }) => {
  try {
    const res = await fetch(url); if (!res.ok) throw Error(res.status + ' ' + url);
    const buf = await res.arrayBuffer(); buf.fileStart = 0;
    const file = MP4Box.createFile(), jobs = []; let n = 0, dec, failed;
    file.onError = e => failed = e;
    file.onReady = info => {
      const tr = info.videoTracks[0], k = Math.min(1, maxW / tr.video.width);
      const w = Math.round(tr.video.width * k), h = Math.round(tr.video.height * k);
      const cv = new OffscreenCanvas(w, h), cx = cv.getContext('2d');
      postMessage({ id, count: tr.nb_samples });
      dec = new VideoDecoder({
        output: f => { cx.drawImage(f, 0, 0, w, h); f.close(); const i = n++;
          jobs.push(cv.convertToBlob({ type: 'image/jpeg', quality: .9 }).then(blob => postMessage({ id, i, blob }))); },
        error: e => failed = e });
      const box = file.getTrackById(tr.id).mdia.minf.stbl.stsd.entries.map(e => e.avcC || e.hvcC || e.vpcC || e.av1C).find(Boolean);
      const ds = new DataStream(undefined, 0, DataStream.BIG_ENDIAN); box.write(ds);
      dec.configure({ codec: tr.codec, codedWidth: tr.video.width, codedHeight: tr.video.height, description: new Uint8Array(ds.buffer, 8) });
      file.setExtractionOptions(tr.id, null, { nbSamples: 100000 }); file.start();
    };
    file.onSamples = (_, __, s) => s.forEach(x => dec.decode(new EncodedVideoChunk({
      type: x.is_sync ? 'key' : 'delta', timestamp: 1e6 * x.cts / x.timescale, duration: 1e6 * x.duration / x.timescale, data: x.data })));
    file.appendBuffer(buf); file.flush();
    if (failed) throw failed;
    await dec.flush(); await Promise.all(jobs);
    if (failed) throw failed;
    postMessage({ id, done: n });
  } catch (e) { postMessage({ id, error: String(e) }); }
};`;

  const canWebCodecs = typeof VideoDecoder === 'function' && typeof OffscreenCanvas === 'function';
  if (canWebCodecs && clips.length > 0) {
    const workerUrl = URL.createObjectURL(new Blob([WORKER], { type: 'application/javascript' }));
    const worker = new Worker(workerUrl);
    worker.onmessage = async ({ data }) => {
      const { id, count, i, blob } = data;
      if (typeof count === 'number') clipCounts[id] = count;
      if (blob) {
        const bmp = await createImageBitmap(blob);
        clipFrames[id][i] = bmp;
        dirty = true;
      }
    };
    const maxW = window.innerWidth <= 760 ? 640 : 960;
    clips.forEach((url, id) => {
      const absUrl = new URL(url, window.location.href).href;
      worker.postMessage({ id, url: absUrl, maxW });
    });
  }

  function paintSource(src, t) {
    if (!ctx || !src) return;
    const sw = src.videoWidth || src.naturalWidth || src.width;
    const sh = src.videoHeight || src.naturalHeight || src.height;
    if (!sw || !sh) return;
    const cw = (canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr())));
    const ch = (canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr())));
    const scale = fit === 'contain' ? Math.min(cw / sw, ch / sh) : Math.max(cw / sw, ch / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const fx = typeof focus === 'function' ? focus(t) : 0.5;
    const dx = (cw - dw) * Math.max(0, Math.min(1, fx));
    const dy = (ch - dh) * 0.5;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(src, dx, dy, dw, dh);
  }

  return {
    get progress() {
      const tot = clipCounts.reduce((a, b) => a + b, 0);
      if (!tot) return 0;
      const got = clipFrames.reduce((a, f) => a + f.filter(Boolean).length, 0);
      return got / tot;
    },
    draw(t) {
      lastT = Math.max(0, Math.min(clips.length || 1, t));
      if (clips.length === 0) {
        paintSource(stillImgs[0], lastT);
        return;
      }
      const clipIdx = Math.min(clips.length - 1, Math.floor(lastT));
      const localT = lastT - clipIdx;
      const frames = clipFrames[clipIdx];
      if (frames && frames.length > 0) {
        const idx = Math.min(frames.length - 1, Math.max(0, Math.round(localT * (frames.length - 1))));
        const bmp = frames[idx] || frames.find(Boolean);
        if (bmp) {
          paintSource(bmp, lastT);
          dirty = false;
          return;
        }
      }
      const stillIdx = Math.min(stillImgs.length - 1, Math.round(lastT));
      const img = stillImgs[stillIdx];
      if (img && img.complete) paintSource(img, lastT);
      if (dirty) dirty = false;
    },
  };
}
