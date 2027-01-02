import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createFilm } from './assets/scrub-local.js';

(() => {
  document.documentElement.classList.add('js');

  const track = document.getElementById('story-track');
  const canvas = document.getElementById('story-canvas');
  const scenes = [...document.querySelectorAll('.scene')];
  const indicator = document.getElementById('scene-indicator');
  const progressFill = document.getElementById('progress-fill');
  const latInput = document.getElementById('ctrl-latitude');
  const latReadout = document.getElementById('latitude-readout');
  const phaseButtons = [...document.querySelectorAll('[data-phase]')];
  const orbitBtn = document.getElementById('ctrl-orbit');
  const resetBtn = document.getElementById('ctrl-reset');
  const visitForm = document.getElementById('visit-form');
  const formStatus = document.getElementById('form-status');
  const instrumentsSection = document.getElementById('instruments');
  const resonanceCanvas = document.getElementById('resonance-film');
  const resonanceFilm = resonanceCanvas
    ? createFilm(resonanceCanvas, {
        clips: ['./assets/chamber-scrub.mp4'],
        stills: ['./assets/chamber-still-1.webp', './assets/chamber-still-2.webp'],
        fit: 'cover',
      })
    : null;

  if (!canvas || !track) return;

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reduceQuery.matches;
  reduceQuery.addEventListener('change', (ev) => {
    reduceMotion = ev.matches;
    syncReducedMotionAccessibility();
  });

  // 4-chapter plateau timing curve: flat plateaus while visitor reads each scene, steep transitions between camera angles
  const TIMING_TABLE = [
    [0.0, 0.0],
    [0.14, 0.1],
    [0.24, 0.25],
    [0.36, 0.42],
    [0.5, 0.52],
    [0.64, 0.72],
    [0.77, 0.8],
    [0.9, 0.96],
    [1.0, 1.0],
  ];

  function mapScrollToFilmTime(s) {
    if (s <= TIMING_TABLE[0][0]) return TIMING_TABLE[0][1];
    for (let i = 1; i < TIMING_TABLE.length; i += 1) {
      const [s0, t0] = TIMING_TABLE[i - 1];
      const [s1, t1] = TIMING_TABLE[i];
      if (s <= s1) {
        const u = (s - s0) / Math.max(0.0001, s1 - s0);
        const smooth = u * u * (3 - 2 * u);
        return t0 + (t1 - t0) * smooth;
      }
    }
    return 1.0;
  }

  function lerp(a, b, f) {
    return a + (b - a) * f;
  }

  function sampleChapterCamera(t, mobile) {
    // 4 architectural camera keys framed opposite to each scene's copy column
    const keys = [
      { pos: [-1.15, mobile ? 1.05 : 1.72, mobile ? 7.2 : 6.1], look: [mobile ? 0.0 : -0.82, mobile ? 0.65 : 1.12, 0.0] },
      { pos: [1.55, mobile ? 1.95 : 2.38, mobile ? 5.8 : 4.55], look: [mobile ? 0.0 : 0.68, mobile ? 0.92 : 1.32, 0.0] },
      { pos: [-2.25, mobile ? 0.62 : 0.92, mobile ? 6.2 : 5.1], look: [mobile ? 0.0 : -0.55, mobile ? 0.48 : 0.82, 0.0] },
      { pos: [0.0, mobile ? 1.35 : 1.88, mobile ? 7.6 : 6.45], look: [0.0, mobile ? 0.72 : 1.12, 0.0] },
    ];
    const scaled = Math.max(0, Math.min(0.9999, t)) * (keys.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const smooth = frac * frac * (3 - 2 * frac);
    const a = keys[idx];
    const b = keys[Math.min(keys.length - 1, idx + 1)];
    return {
      pos: [
        lerp(a.pos[0], b.pos[0], smooth),
        lerp(a.pos[1], b.pos[1], smooth),
        lerp(a.pos[2], b.pos[2], smooth),
      ],
      look: [
        lerp(a.look[0], b.look[0], smooth),
        lerp(a.look[1], b.look[1], smooth),
        lerp(a.look[2], b.look[2], smooth),
      ],
    };
  }

  const state = {
    goalS: 0,
    currentS: 0,
    latitude: 60.4,
    phase: 'slack',
    phaseFreq: 0.72,
    phasePulseTarget: 0.72,
    autoOrbit: true,
    dragYaw: 0,
    dragPitch: 0,
    goalYaw: 0,
    goalPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  function syncReducedMotionAccessibility() {
    for (const el of scenes) {
      if (reduceMotion) {
        el.dataset.active = 'true';
        el.inert = false;
      }
    }
  }

  // Controls binding
  if (latInput) {
    latInput.addEventListener('input', () => {
      state.latitude = parseFloat(latInput.value) || 60.4;
      if (latReadout) latReadout.textContent = `${state.latitude.toFixed(1)} N`;
    });
  }

  for (const btn of phaseButtons) {
    btn.addEventListener('click', () => {
      state.phase = btn.dataset.phase || 'slack';
      state.phasePulseTarget = state.phase === 'flood' ? 1.35 : state.phase === 'ebb' ? 0.35 : 0.72;
      for (const item of phaseButtons) {
        item.setAttribute('aria-pressed', item === btn ? 'true' : 'false');
      }
    });
  }

  if (orbitBtn) {
    orbitBtn.addEventListener('click', () => {
      state.autoOrbit = !state.autoOrbit;
      orbitBtn.setAttribute('aria-pressed', state.autoOrbit ? 'true' : 'false');
      orbitBtn.textContent = state.autoOrbit ? 'Orbit: Calm' : 'Orbit: Held';
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.goalYaw = 0;
      state.goalPitch = 0;
      state.latitude = 60.4;
      if (latInput) latInput.value = '60.4';
      if (latReadout) latReadout.textContent = '60.4 N';
    });
  }

  canvas.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.goalYaw += dx * 0.0052;
    state.goalPitch = Math.max(-0.42, Math.min(0.45, state.goalPitch + dy * 0.0038));
  });

  window.addEventListener('pointerup', () => {
    state.dragging = false;
  });

  if (visitForm && formStatus) {
    visitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('visitor-name');
      const harborInput = document.getElementById('harbor-port');
      const name = (nameInput?.value || 'Visitor').trim();
      const harbor = (harborInput?.value || `${state.latitude.toFixed(1)} N`).trim();
      formStatus.textContent = `Preview prepared for ${name} (${harbor}, phase: ${state.phase}). Static demo does not transmit form data.`;
    });
  }

  // Procedural material textures: anisotropic brushed brass + honed Norwegian basalt grain
  function makeBrushedMetalNormalMap(size = 256) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8080ff';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 1) {
      const shade = 122 + Math.sin(y * 1.9) * 10 + (Math.random() - 0.5) * 16;
      ctx.fillStyle = `rgb(${Math.round(shade)}, 128, 255)`;
      ctx.fillRect(0, y, size, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
    return tex;
  }

  function makeStoneRoughnessMap(size = 256) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#525252';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2400; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1 + Math.random() * 3.5;
      const v = 55 + Math.floor(Math.random() * 70);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, r, r);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  function initThreeEngine() {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0e12);
    scene.fog = new THREE.FogExp2(0x0b0e12, 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 80);

    // Architectural studio + coastal chiaroscuro lighting
    const hemi = new THREE.HemisphereLight(0xd9e1ec, 0x16120b, 0.45);
    scene.add(hemi);

    const keyLight = new THREE.SpotLight(0xf6cf88, 68, 28, Math.PI / 4.2, 0.55, 1.4);
    keyLight.position.set(4.8, 6.4, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ca3cf, 1.4);
    rimLight.position.set(-5.2, 3.8, -4.4);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xe4a84e, 3.4, 6.5, 1.8);
    coreLight.position.set(0, 1.35, 0);
    scene.add(coreLight);

    // Textures & PBR Materials
    const brushedNormal = makeBrushedMetalNormalMap();
    const stoneRough = makeStoneRoughnessMap();

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0a254,
      metalness: 0.94,
      roughness: 0.23,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      normalMap: brushedNormal,
      normalScale: new THREE.Vector2(0.16, 0.16),
      envMapIntensity: 1.35,
    });

    const agedBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x7e6238,
      metalness: 0.88,
      roughness: 0.34,
      normalMap: brushedNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
    });

    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x161c23,
      metalness: 0.08,
      roughness: 0.58,
      roughnessMap: stoneRough,
    });

    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x11151b,
      metalness: 0.04,
      roughness: 0.86,
      roughnessMap: stoneRough,
    });

    const glassCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4cd88,
      metalness: 0.05,
      roughness: 0.12,
      transmission: 0.72,
      thickness: 0.75,
      ior: 1.48,
      emissive: 0xb97a26,
      emissiveIntensity: 0.42,
    });

    const floorBase = new THREE.Mesh(
      new THREE.CircleGeometry(6.8, 64),
      new THREE.MeshStandardMaterial({ color: 0x0e1319, roughness: 0.28, metalness: 0.25 })
    );
    floorBase.rotation.x = -Math.PI / 2;
    floorBase.position.y = -0.582;
    scene.add(floorBase);

    // Planar reflective water/slate mirror floor around basalt plinth (disabled on mobile for 60 FPS)
    const floorReflector = new Reflector(new THREE.CircleGeometry(6.8, 64), {
      clipBias: 0.003,
      textureWidth: 256,
      textureHeight: 256,
      color: 0x262d36,
    });
    floorReflector.rotation.x = -Math.PI / 2;
    floorReflector.position.y = -0.58;
    scene.add(floorReflector);

    const floorRim = new THREE.Mesh(
      new THREE.RingGeometry(6.65, 16, 64),
      new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.88, metalness: 0.05 })
    );
    floorRim.rotation.x = -Math.PI / 2;
    floorRim.position.y = -0.575;
    floorRim.receiveShadow = true;
    scene.add(floorRim);

    // Architectural concrete pier columns framing the chamber depth
    const chamberGroup = new THREE.Group();
    const colGeo = new THREE.BoxGeometry(0.46, 8.0, 0.72);
    const colPositions = [
      [-5.6, 3.2, -4.4, 0.25],
      [5.8, 3.2, -4.6, -0.22],
      [-6.4, 3.2, 1.4, 0.4],
      [6.4, 3.2, 1.2, -0.4],
    ];
    for (const [x, y, z, ry] of colPositions) {
      const col = new THREE.Mesh(colGeo, concreteMat);
      col.position.set(x, y, z);
      col.rotation.y = ry;
      col.castShadow = true;
      col.receiveShadow = true;
      chamberGroup.add(col);
    }
    scene.add(chamberGroup);

    // Honed Basalt Plinth + Acoustic Well Collar
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.46, 0.72, 64), basaltMat);
    plinth.position.y = -0.22;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    scene.add(plinth);

    const brassCollar = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.032, 20, 96), brassMat);
    brassCollar.rotation.x = Math.PI / 2;
    brassCollar.position.y = 0.14;
    scene.add(brassCollar);

    // 12 Tuned Bronze Acoustic Resonator Rods arranged circumferentially
    const rods = [];
    const rodGeo = new THREE.CylinderGeometry(0.024, 0.032, 1.0, 20);
    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2;
      const dist = 2.05 + (i % 2) * 0.26;
      const rodH = 0.85 + Math.sin(i * 1.3) * 0.28;
      const rod = new THREE.Mesh(rodGeo, agedBronzeMat);
      rod.position.set(Math.cos(ang) * dist, -0.58 + rodH * 0.5, Math.sin(ang) * dist);
      rod.scale.y = rodH;
      rod.castShadow = true;
      scene.add(rod);
      rods.push({ mesh: rod, baseH: rodH, idx: i });
    }

    // Astrolabe Gimbal Assembly
    const astrolabeRoot = new THREE.Group();
    astrolabeRoot.position.y = 1.36;
    scene.add(astrolabeRoot);

    const axisRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.05, 16), agedBronzeMat);
    axisRod.rotation.z = 0.34;
    astrolabeRoot.add(axisRod);

    const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.056, 28, 128), brassMat);
    meridianRing.castShadow = true;
    astrolabeRoot.add(meridianRing);

    // Instanced engraved degree notches around meridian ring (72 radial marks)
    const tickGeo = new THREE.BoxGeometry(0.016, 0.095, 0.07);
    const ticks = new THREE.InstancedMesh(tickGeo, brassMat, 72);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.scale.set(1, i % 6 === 0 ? 1.45 : 0.75, 1);
      dummy.updateMatrix();
      ticks.setMatrixAt(i, dummy.matrix);
    }
    meridianRing.add(ticks);

    const eclipticGroup = new THREE.Group();
    const eclipticRing = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.044, 24, 112), brassMat);
    eclipticGroup.add(eclipticRing);
    astrolabeRoot.add(eclipticGroup);

    const lunarGroup = new THREE.Group();
    const lunarRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.036, 22, 96), brassMat);
    lunarGroup.add(lunarRing);
    astrolabeRoot.add(lunarGroup);

    const harmonicGroup = new THREE.Group();
    const harmonicRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.028, 20, 84), agedBronzeMat);
    harmonicGroup.add(harmonicRing);
    astrolabeRoot.add(harmonicGroup);

    // Refractive Tidal Core Orb + Inner Filament Core
    const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 48, 32), glassCoreMat);
    astrolabeRoot.add(coreOrb);

    const innerSpark = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.095, 1),
      new THREE.MeshBasicMaterial({ color: 0xffd58f })
    );
    astrolabeRoot.add(innerSpark);

    // Soft circular coastal mist bokeh texture
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 32;
    spriteCanvas.height = 32;
    const sctx = spriteCanvas.getContext('2d');
    const sgrad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    sgrad.addColorStop(0, 'rgba(255, 240, 210, 0.95)');
    sgrad.addColorStop(0.5, 'rgba(217, 195, 154, 0.35)');
    sgrad.addColorStop(1, 'rgba(217, 195, 154, 0.0)');
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 32, 32);
    const moteSprite = new THREE.CanvasTexture(spriteCanvas);

    // Subtle North Sea mist motes (soft bokeh circles, zero hard square pixels)
    const moteCount = 96;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = (Math.random() - 0.5) * 10;
      motePositions[i * 3 + 1] = -0.2 + Math.random() * 4.2;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xe6d2ac,
      map: moteSprite,
      size: 0.065,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Post-processing: RenderPass -> restrained UnrealBloomPass -> ACES OutputPass
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.55, 0.84);
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    function resize() {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const isNarrow = window.innerWidth <= 760;
      renderer.setPixelRatio(isNarrow ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      floorReflector.visible = !isNarrow;
      keyLight.castShadow = !isNarrow;
      renderer.shadowMap.enabled = !isNarrow;
      glassCoreMat.transmission = isNarrow ? 0 : 0.72;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
      camera.aspect = w / h;
      camera.fov = w < h ? 54 : 44;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    let lastTime = performance.now();
    let elapsed = 0;
    let lastResonanceProg = -1;

    function tick(now) {
      const dt = Math.min(160, Math.max(4, now - lastTime));
      lastTime = now;
      const dtSec = dt / 1000;

      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      state.goalS = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      const snapJump = reduceMotion || Math.abs(state.goalS - state.currentS) > 0.35;
      const k = snapJump ? 1 : 1 - Math.exp(-dt / 85);
      state.currentS += (state.goalS - state.currentS) * k;
      state.dragYaw += (state.goalYaw - state.dragYaw) * k;
      state.dragPitch += (state.goalPitch - state.dragPitch) * k;
      state.phaseFreq += (state.phasePulseTarget - state.phaseFreq) * Math.min(1, dtSec * 3.2);

      if (!reduceMotion) {
        elapsed += dtSec * state.phaseFreq;
      }

      const t = mapScrollToFilmTime(state.currentS);
      const mobile = window.innerWidth <= 760;
      const camFrame = sampleChapterCamera(t, mobile);

      const orbitAngle = (state.autoOrbit && !reduceMotion ? elapsed * 0.14 : 0) + state.dragYaw + t * 0.9;
      const cx = camFrame.pos[0] * Math.cos(orbitAngle * 0.35) - camFrame.pos[2] * Math.sin(orbitAngle * 0.35);
      const cz = camFrame.pos[0] * Math.sin(orbitAngle * 0.35) + camFrame.pos[2] * Math.cos(orbitAngle * 0.35);
      camera.position.set(cx, camFrame.pos[1] + state.dragPitch * 1.6, cz);
      camera.lookAt(camFrame.look[0], camFrame.look[1], camFrame.look[2]);

      const latRad = ((state.latitude - 45) / 27) * 0.65;
      meridianRing.rotation.y = orbitAngle * 0.45;
      eclipticGroup.rotation.x = 0.42 + latRad + t * 0.85;
      eclipticGroup.rotation.y = -elapsed * 0.18;
      lunarGroup.rotation.z = elapsed * 0.24 - t * 1.1;
      lunarGroup.rotation.x = Math.PI / 3.4 + latRad * 0.5;
      harmonicGroup.rotation.y = elapsed * 0.32 + t * 1.4;
      harmonicGroup.rotation.x = Math.cos(elapsed * 0.28) * 0.3;

      const pulse = 1 + Math.sin(elapsed * 2.1) * 0.05;
      innerSpark.scale.setScalar(pulse);
      innerSpark.rotation.y = elapsed * 0.6;
      coreLight.intensity = 2.9 + Math.sin(elapsed * 2.1) * 0.55;

      for (const r of rods) {
        const wave = Math.sin(elapsed * 1.6 + r.idx * 0.52) * 0.06;
        const scaleY = Math.max(0.45, r.baseH + wave);
        r.mesh.scale.y = scaleY;
        r.mesh.position.y = -0.58 + scaleY * 0.5;
      }

      motes.rotation.y = elapsed * 0.025;

      let activeIndex = 0;
      scenes.forEach((el, idx) => {
        const inAt = parseFloat(el.dataset.in || '0');
        const outAt = parseFloat(el.dataset.out || '1');
        const active = reduceMotion || (state.currentS >= inAt && state.currentS <= outAt);
        if (!reduceMotion && state.currentS >= inAt && state.currentS <= outAt) {
          activeIndex = idx;
        }
        el.dataset.active = active ? 'true' : 'false';
        el.inert = !active;
      });

      if (indicator) indicator.textContent = `Scene ${activeIndex + 1} / ${scenes.length}`;
      if (progressFill) progressFill.style.transform = `scaleX(${Math.max(0.02, state.currentS).toFixed(4)})`;

      window.__CINEMATIC_STATE__ = {
        s: Number(state.currentS.toFixed(4)),
        t: Number(t.toFixed(4)),
        scene: activeIndex + 1,
        latitude: Number(state.latitude.toFixed(1)),
        phase: state.phase,
        renderer: 'threejs-pbr-bloom',
      };

      if (mobile) {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }
      if (resonanceFilm && instrumentsSection) {
        const rect = instrumentsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120 && rect.bottom > -120) {
          const span = window.innerHeight + rect.height;
          const secProg = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / Math.max(1, span)));
          if (Math.abs(secProg - lastResonanceProg) > 0.002 || resonanceFilm.progress < 1) {
            lastResonanceProg = secProg;
            resonanceFilm.draw(reduceMotion ? 0 : secProg);
          }
        }
      }
      requestAnimationFrame(tick);
    }

    syncReducedMotionAccessibility();
    requestAnimationFrame(tick);
    return true;
  }

  // Graceful Canvas2D architectural fallback if WebGL fails
  function initCanvas2DFallback() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    function tick() {
      const w = (canvas.width = Math.max(1, canvas.clientWidth));
      const h = (canvas.height = Math.max(1, canvas.clientHeight));
      ctx.fillStyle = '#0c0f12';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c89d54';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.56, h * 0.45, Math.min(w, h) * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      window.__CINEMATIC_STATE__ = {
        s: 0,
        t: 0,
        scene: 1,
        latitude: state.latitude,
        phase: state.phase,
        renderer: 'canvas2d-fallback',
      };
      requestAnimationFrame(tick);
    }
    syncReducedMotionAccessibility();
    requestAnimationFrame(tick);
  }

  try {
    initThreeEngine();
  } catch (err) {
    console.warn('Three.js init fell back to 2D:', err);
    initCanvas2DFallback();
  }
})();
