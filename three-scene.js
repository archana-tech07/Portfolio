/* ==========================================================================
   A. ARCHANA — CINEMATIC 3D ALPINE HERO WORLD (Three.js + Scroll Journey)
   Upgrades:
   - Slope-aware snow & midnight-granite alpine mountains (smooth shading)
   - Distant jagged horizon mountain silhouette ring for epic 3-plane depth
   - Soft PCF shadows on desktop (disabled on small/mobile for max FPS)
   - High-altitude drifting clouds + low-lying rolling valley mist layers
   - Articulated walking 3D explorer (swinging legs, arms, fluttering scarf,
     expedition pack & glowing visor) casting real contact shadow on snow
   - Glowing colourful curved pathway with subtle waypoint markers
   - Fast cinematic camera arrival + seamless scroll ascent into About section
   - Tab-hidden pause, adaptive DPR, and graceful WebGL fallback
   ========================================================================== */

(async function initAlpine3D() {
  'use strict';

  const container = document.getElementById('webgl-scene');
  if (!container) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = window.innerWidth < 768;
  const isLowEndDevice =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);

  function activateFallback(reason) {
    document.documentElement.classList.add('scene-fallback');
    if (reason) console.info('[3D Hero] Using lightweight fallback:', reason);
  }

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      return false;
    }
  }

  if (!hasWebGL() || isLowEndDevice) {
    activateFallback(!hasWebGL() ? 'WebGL unavailable' : 'low-end device profile');
    return;
  }

  let THREE;
  try {
    THREE = await import('three');
  } catch {
    activateFallback('Three.js failed to load');
    return;
  }

  document.documentElement.classList.add('scene-webgl-ready');

  // --- Scene, Camera & Renderer ---
  const scene = new THREE.Scene();
  const baseFogColor = new THREE.Color(0x071734);
  const summitFogColor = new THREE.Color(0x0b1f44);
  scene.fog = new THREE.FogExp2(baseFogColor, 0.0132);

  const camera = new THREE.PerspectiveCamera(
    isSmallScreen ? 56 : 46,
    window.innerWidth / window.innerHeight,
    0.1,
    280
  );

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSmallScreen,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    activateFallback('WebGLRenderer init failed');
    document.documentElement.classList.remove('scene-webgl-ready');
    return;
  }

  const maxDpr = isSmallScreen ? 1.15 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x040b1d, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  if (!isSmallScreen) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  container.appendChild(renderer.domElement);

  // Smooth CSS fade-in on WebGL canvas
  renderer.domElement.style.opacity = '0';
  renderer.domElement.style.transition = 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
  requestAnimationFrame(() => {
    renderer.domElement.style.opacity = '1';
  });

  // --- Helper Textures ---
  function createGlowTexture(inner, mid) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function createCloudTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d');
    [
      [148, 108, 118, 52],
      [256, 82, 140, 62],
      [365, 112, 112, 48],
      [216, 118, 104, 44]
    ].forEach(([x, y, rx, ry]) => {
      const g = ctx.createRadialGradient(x, y, 6, x, y, rx);
      g.addColorStop(0, 'rgba(225, 240, 255, 0.36)');
      g.addColorStop(0.55, 'rgba(180, 218, 255, 0.14)');
      g.addColorStop(1, 'rgba(180, 218, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  // --- 1. Cinematic Sky Dome ---
  function createSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#020612');
    grad.addColorStop(0.3, '#05122e');
    grad.addColorStop(0.54, '#0c2c66');
    grad.addColorStop(0.72, '#1c539e');
    grad.addColorStop(0.84, '#5698de');
    grad.addColorStop(0.92, '#bfd9f5');
    grad.addColorStop(1.0, '#08152e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle cirrus streaks
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * 512;
      const y = 240 + Math.random() * 145;
      const rx = 55 + Math.random() * 120;
      const ry = 7 + Math.random() * 18;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
      g.addColorStop(0, 'rgba(220, 238, 255, 0.16)');
      g.addColorStop(1, 'rgba(220, 238, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(200, 32, 24),
      new THREE.MeshBasicMaterial({ map: createSkyTexture(), side: THREE.BackSide, fog: false })
    )
  );

  // Dramatic Sunrise Rim & Subtle Violet Atmosphere
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255, 244, 214, 0.95)', 'rgba(251, 191, 36, 0.36)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    })
  );
  sunHalo.position.set(16, 22, -74);
  sunHalo.scale.set(76, 76, 1);
  scene.add(sunHalo);

  const cyanHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(186, 230, 253, 0.62)', 'rgba(56, 189, 248, 0.22)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    })
  );
  cyanHalo.position.set(-12, 16, -62);
  cyanHalo.scale.set(56, 56, 1);
  scene.add(cyanHalo);

  const violetRim = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(196, 181, 253, 0.42)', 'rgba(139, 92, 246, 0.14)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    })
  );
  violetRim.position.set(28, 12, -52);
  violetRim.scale.set(44, 44, 1);
  scene.add(violetRim);

  // Distant Zenith Starfield
  const starCount = isSmallScreen ? 180 : 380;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 152;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 14;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 24;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf4f9ff,
    size: 0.78,
    transparent: true,
    opacity: 0.65,
    fog: false,
    depthWrite: false
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // --- 2. Cinematic Lighting Rig ---
  scene.add(new THREE.AmbientLight(0x8bb6f2, 0.68));
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x08152e, 0.95));

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.0);
  keyLight.position.set(24, 34, -22);
  if (!isSmallScreen) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 110;
    const d = 32;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const arcticRim = new THREE.DirectionalLight(0x38bdf8, 1.15);
  arcticRim.position.set(-28, 18, 20);
  scene.add(arcticRim);

  const violetFill = new THREE.PointLight(0x8b5cf6, 26, 75, 1.5);
  violetFill.position.set(-12, 14, -34);
  scene.add(violetFill);

  const summitLight = new THREE.PointLight(0x7dd3fc, 40, 88, 1.35);
  summitLight.position.set(9, 22, -48);
  scene.add(summitLight);

  // --- 3. Multi-Octave Alpine Terrain (Slope-Aware Snow & Granite Shading) ---
  function hash2D(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2D(ix, iy);
    const b = hash2D(ix + 1, iy);
    const c = hash2D(ix, iy + 1);
    const d = hash2D(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm(x, y, octaves = 5) {
    let v = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      v += amp * valueNoise(x * freq, y * freq);
      freq *= 2.04;
      amp *= 0.48;
    }
    return v;
  }

  function ridgeNoise(x, y) {
    return 1 - Math.abs(fbm(x, y, 4) * 2 - 1);
  }

  function getTerrainHeight(x, z) {
    const valleyCenterX = Math.sin(z * 0.055) * 4.2 + (z < -20 ? (z + 20) * -0.19 : 0);
    const distFromValley = Math.abs(x - valleyCenterX);
    const valleyMask = THREE.MathUtils.smoothstep(distFromValley, 3.0, 22);

    const ridge = Math.pow(fbm(x * 0.052 + 3.1, z * 0.052 + 1.7, 5), 1.38) * 24;
    const knifeRidge = Math.pow(ridgeNoise(x * 0.075, z * 0.075), 2.1) * 11;

    // Towering focal summit right-of-center
    const dxPeak = x - 8.8;
    const dzPeak = z + 48;
    const mainPeak = Math.exp(-(dxPeak * dxPeak) / 420 - (dzPeak * dzPeak) / 360) * 34;

    // Dramatic left flanking alpine peak
    const dxLeft = x + 21;
    const dzLeft = z + 42;
    const leftPeak = Math.exp(-(dxLeft * dxLeft) / 360 - (dzLeft * dzLeft) / 320) * 25;

    // Foreground right ridge framing the explorer
    const dxFg = x - 16;
    const dzFg = z - 4;
    const fgRidge = Math.exp(-(dxFg * dxFg) / 140 - (dzFg * dzFg) / 160) * 7.5;

    const trailSlope = THREE.MathUtils.clamp((-z + 18) * 0.085, 0, 8.8);
    const fineDetail = (fbm(x * 0.25, z * 0.25, 2) - 0.5) * 0.65;

    return valleyMask * (ridge + knifeRidge) + mainPeak + leftPeak + fgRidge + trailSlope + fineDetail - 2.6;
  }

  const terrainSegs = isSmallScreen ? 60 : 108;
  const terrainGeo = new THREE.PlaneGeometry(165, 138, terrainSegs, terrainSegs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i) - 24;
    posAttr.setXYZ(i, x, getTerrainHeight(x, z), z);
  }
  terrainGeo.computeVertexNormals();

  // Slope + elevation realistic snow vs midnight granite rock colouring
  const normAttr = terrainGeo.attributes.normal;
  const colors = new Float32Array(posAttr.count * 3);
  const cGranite = new THREE.Color(0x0b1d3d);
  const cSlate = new THREE.Color(0x284e87);
  const cIce = new THREE.Color(0x9ecbf5);
  const cSnow = new THREE.Color(0xf4f9ff);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const ny = normAttr.getY(i); // 1 = flat, 0 = vertical cliff
    const snowFactor = THREE.MathUtils.clamp(
      (ny - 0.56) * 2.5 + THREE.MathUtils.clamp((y - 2) / 28, 0, 0.55),
      0,
      1
    );
    const elevT = THREE.MathUtils.clamp((y + 2) / 26, 0, 1);
    const rockColor = tmpColor.clone().lerpColors(cGranite, cSlate, elevT);
    const snowColor = new THREE.Color().lerpColors(cIce, cSnow, elevT);
    const finalColor = rockColor.lerp(snowColor, snowFactor);
    colors[i * 3] = finalColor.r;
    colors[i * 3 + 1] = finalColor.g;
    colors[i * 3 + 2] = finalColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      metalness: 0.1
    })
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Ultra-subtle futuristic contour wireframe only on ridges
  scene.add(
    new THREE.Mesh(
      terrainGeo,
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.032 })
    )
  );

  // Distant Background Jagged Mountain Range (Plane 3 Depth!)
  const farRangeSegs = 64;
  const farGeo = new THREE.PlaneGeometry(240, 48, farRangeSegs, 8);
  farGeo.rotateX(-Math.PI / 2);
  const fPos = farGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    const z = fPos.getZ(i) - 96;
    const band = Math.max(0, 1 - Math.abs(fPos.getZ(i)) / 24);
    const h = band * (16 + Math.pow(ridgeNoise(x * 0.035 + 8.2, z * 0.05), 1.6) * 34);
    fPos.setXYZ(i, x, h - 2, z);
  }
  farGeo.computeVertexNormals();
  scene.add(
    new THREE.Mesh(
      farGeo,
      new THREE.MeshStandardMaterial({
        color: 0x1d437a,
        roughness: 0.9,
        metalness: 0.05,
        fog: true
      })
    )
  );

  // --- 4. Drifting Clouds & Valley Mist Layers ---
  const cloudTex = createCloudTexture();
  const clouds = [];
  const cloudConfigs = [
    { pos: [-30, 24, -56], scale: [52, 18], speed: 0.1, op: 0.52 },
    { pos: [28, 27, -64], scale: [60, 20], speed: 0.08, op: 0.5 },
    { pos: [-8, 17, -46], scale: [44, 15], speed: 0.12, op: 0.44 },
    { pos: [18, 15, -36], scale: [38, 13], speed: 0.095, op: 0.36 },
    // Low valley mist drifting silently above snow
    { pos: [-4, 6.2, -16], scale: [48, 10], speed: 0.06, op: 0.28 },
    { pos: [12, 7.5, -28], scale: [46, 11], speed: 0.07, op: 0.26 }
  ];
  cloudConfigs.forEach((cfg, idx) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cloudTex,
        transparent: true,
        opacity: cfg.op,
        depthWrite: false,
        fog: true
      })
    );
    sprite.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    sprite.scale.set(cfg.scale[0], cfg.scale[1], 1);
    scene.add(sprite);
    clouds.push({ sprite, baseX: cfg.pos[0], speed: cfg.speed, phase: idx * 1.5 });
  });

  // --- 5. Colourful Glowing Journey Pathway + Waypoint Arches ---
  const pathPoints = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const z = 15 - t * 58;
    const x = Math.sin(z * 0.055) * 4.2 + (z < -20 ? (z + 20) * -0.19 : 0);
    const y = getTerrainHeight(x, z) + 0.18;
    pathPoints.push(new THREE.Vector3(x, y, z));
  }
  const journeyCurve = new THREE.CatmullRomCurve3(pathPoints);

  const tubeGeo = new THREE.TubeGeometry(journeyCurve, 130, 0.28, 10, false);
  const tubePos = tubeGeo.attributes.position;
  const tubeColors = new Float32Array(tubePos.count * 3);
  const pCyan = new THREE.Color(0x38bdf8);
  const pIndigo = new THREE.Color(0x60a5fa);
  const pViolet = new THREE.Color(0x38bdf8);
  const pPink = new THREE.Color(0x93c5fd);
  const pGold = new THREE.Color(0xe0f2fe);

  for (let i = 0; i < tubePos.count; i++) {
    const frac = THREE.MathUtils.clamp((15 - tubePos.getZ(i)) / 58, 0, 1);
    if (frac < 0.25) tmpColor.lerpColors(pCyan, pIndigo, frac / 0.25);
    else if (frac < 0.52) tmpColor.lerpColors(pIndigo, pViolet, (frac - 0.25) / 0.27);
    else if (frac < 0.78) tmpColor.lerpColors(pViolet, pPink, (frac - 0.52) / 0.26);
    else tmpColor.lerpColors(pPink, pGold, (frac - 0.78) / 0.22);
    tubeColors[i * 3] = tmpColor.r;
    tubeColors[i * 3 + 1] = tmpColor.g;
    tubeColors[i * 3 + 2] = tmpColor.b;
  }
  tubeGeo.setAttribute('color', new THREE.BufferAttribute(tubeColors, 3));
  scene.add(new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.96 })));

  // Soft outer luminous ribbon halo
  scene.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(journeyCurve, 100, 0.92, 8, false),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    )
  );

  // Subtle Waypoint Pylon Markers framing the winding climb
  [0.24, 0.44, 0.64, 0.82].forEach((t, idx) => {
    const pt = journeyCurve.getPointAt(t);
    const pylon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x7dd3fc : 0xc4b5fd,
        transparent: true,
        opacity: 0.82
      })
    );
    pylon.position.set(pt.x + (idx % 2 === 0 ? -1.4 : 1.4), pt.y + 1.15, pt.z);
    scene.add(pylon);
  });

  // Traveling glowing trail pulses
  const pulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.26, 12, 12);
  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(
      pulseGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xe0f2fe : 0xfde68a,
        transparent: true,
        opacity: 0.92
      })
    );
    scene.add(mesh);
    pulses.push({ mesh, offset: i / 8 });
  }

  // --- 6. Articulated Walking 3D Explorer Character ---
  const explorer = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x0b1f44, roughness: 0.52, metalness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e407a, roughness: 0.42, metalness: 0.3 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.6, side: THREE.DoubleSide });

  // Articulated legs (pivots at hip height y = 0.72)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.72, 0);
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.48, 5, 10), coatMat);
  leftLeg.position.y = -0.34;
  leftLeg.castShadow = !isSmallScreen;
  leftLegPivot.add(leftLeg);
  explorer.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.72, 0);
  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.48, 5, 10), coatMat);
  rightLeg.position.y = -0.34;
  rightLeg.castShadow = !isSmallScreen;
  rightLegPivot.add(rightLeg);
  explorer.add(rightLegPivot);

  // Coat Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.58, 6, 12), coatMat);
  torso.position.y = 1.06;
  torso.castShadow = !isSmallScreen;
  explorer.add(torso);

  // Articulated arms (pivots at shoulder height y = 1.32)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.36, 1.32, 0);
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 4, 8), trimMat);
  leftArm.position.y = -0.26;
  leftArm.castShadow = !isSmallScreen;
  leftArmPivot.add(leftArm);
  explorer.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.36, 1.32, 0);
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 4, 8), trimMat);
  rightArm.position.y = -0.26;
  rightArm.castShadow = !isSmallScreen;
  rightArmPivot.add(rightArm);
  explorer.add(rightArmPivot);

  // Hooded Head + Glowing Arctic Visor
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), coatMat);
  head.position.y = 1.66;
  head.castShadow = !isSmallScreen;
  explorer.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), beaconMat);
  visor.position.set(0, 1.66, -0.18);
  explorer.add(visor);

  // Wind-fluttering Scarf trailing behind explorer (+Z)
  const scarfGeo = new THREE.PlaneGeometry(0.18, 0.68, 2, 6);
  scarfGeo.translate(0, -0.34, 0);
  const scarf = new THREE.Mesh(scarfGeo, scarfMat);
  scarf.position.set(0.08, 1.44, 0.2);
  scarf.rotation.x = 0.72;
  explorer.add(scarf);

  // Expedition Backpack with cyan glow bar
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.26), trimMat);
  backpack.position.set(0, 1.12, 0.28);
  backpack.castShadow = !isSmallScreen;
  explorer.add(backpack);

  const packLight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.04), beaconMat);
  packLight.position.set(0, 1.24, 0.42);
  explorer.add(packLight);

  // Subtle Ground Beacon Ring
  const footRing = new THREE.Mesh(
    new THREE.RingGeometry(0.44, 0.58, 28),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55
    })
  );
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.05;
  explorer.add(footRing);

  scene.add(explorer);

  function positionExplorer(t) {
    const p = journeyCurve.getPointAt(THREE.MathUtils.clamp(t, 0, 1));
    const ahead = journeyCurve.getPointAt(THREE.MathUtils.clamp(t + 0.025, 0, 1));
    explorer.position.copy(p);
    explorer.lookAt(ahead.x, p.y, ahead.z);
  }
  positionExplorer(0.14);

  // --- 7. Luminous Holographic Glass Tech Icons (Archana's Real Stack) ---
  function createHoloIconTexture(label) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Translucent cyan holographic glass fill
    const bg = ctx.createLinearGradient(0, 0, 256, 256);
    bg.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
    bg.addColorStop(1, 'rgba(14, 116, 144, 0.14)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 228, 34);
    ctx.fill();

    // Crisp luminous cyan rounded bezel rim
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.92)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 228, 34);
    ctx.stroke();

    // Diagonal glass specular sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(22, 22);
    ctx.lineTo(185, 22);
    ctx.lineTo(22, 165);
    ctx.closePath();
    ctx.fill();

    // Symbol
    ctx.fillStyle = '#E0F2FE';
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 18;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = label.length > 3 ? 64 : label.length > 2 ? 78 : 112;
    ctx.font = `700 ${fontSize}px "Syne", "Segoe UI", sans-serif`;
    ctx.fillText(label, 128, 132);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const floatingObjects = [];
  [
    { label: '</>', pos: [-2.8, 17.5, -30], size: 4.8, rot: [0.06, 0.28, -0.14] },
    { label: 'C', pos: [20.5, 19.2, -34], size: 4.4, rot: [0.04, -0.28, 0.12] },
    { label: 'Java', pos: [22.2, 11.4, -29], size: 3.9, rot: [-0.04, -0.32, 0.08] }
  ].forEach((spec, idx) => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.size, spec.size),
      new THREE.MeshBasicMaterial({
        map: createHoloIconTexture(spec.label),
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    plane.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    plane.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    scene.add(plane);
    floatingObjects.push({ mesh: plane, baseY: spec.pos[1], phase: idx * 1.6, rotSpeed: 0.0 });
  });

  // Dramatic Summit Starlight Flare Beacon & Twin Slanted Orbital Rings crowning Peak
  const latticeGroup = new THREE.Group();
  latticeGroup.position.set(8.8, 29.2, -48);

  // Brilliant Vertical Starlight Flare
  const flareMat = new THREE.SpriteMaterial({
    map: createGlowTexture('rgba(255, 255, 255, 1)', 'rgba(56, 189, 248, 0.55)'),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  const starCore = new THREE.Sprite(flareMat);
  starCore.scale.set(16, 16, 1);
  latticeGroup.add(starCore);

  const vertBeam = new THREE.Sprite(flareMat.clone());
  vertBeam.scale.set(2.2, 26, 1);
  latticeGroup.add(vertBeam);

  const horizBeam = new THREE.Sprite(flareMat.clone());
  horizBeam.scale.set(22, 1.8, 1);
  latticeGroup.add(horizBeam);

  // Twin Slanted Luminous Orbital Rings circling the peak
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(8.8, 0.075, 10, 96),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.62 })
  );
  ring1.rotation.x = Math.PI * 0.44;
  ring1.position.y = -2.2;
  latticeGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(6.4, 0.055, 10, 96),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48 })
  );
  ring2.rotation.x = Math.PI * 0.36;
  ring2.rotation.y = -0.22;
  ring2.position.y = -0.8;
  latticeGroup.add(ring2);

  const icoWire = new THREE.Object3D(); // dummy ref for clean rotation loop
  scene.add(latticeGroup);

  // --- 8. Drifting Arctic Snow & Data Motes ---
  const snowCount = isSmallScreen ? 240 : 540;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 94;
    snowPositions[i * 3 + 1] = Math.random() * 44 - 2;
    snowPositions[i * 3 + 2] = Math.random() * 92 - 66;
    snowSpeeds[i] = 0.014 + Math.random() * 0.038;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  scene.add(
    new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        color: 0xf0f7ff,
        size: isSmallScreen ? 0.2 : 0.25,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    )
  );

  // --- 9. Fast Cinematic Arrival + Scroll Camera Storyboard ---
  const camStart = new THREE.Vector3(-4.2, 6.2, 21.8);
  const camEnd = new THREE.Vector3(3.0, 23.0, -14.0);
  const lookStart = new THREE.Vector3(5.2, 8.6, -34);
  const lookEnd = new THREE.Vector3(8.8, 20.6, -48);

  let targetScrollProgress = 0;
  let currentScrollProgress = 0;
  let introOffset = prefersReducedMotion ? 0 : 1; // 1 -> 0 over ~1.4s
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function computeScrollProgress() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetScrollProgress = THREE.MathUtils.clamp((window.pageYOffset || document.documentElement.scrollTop) / maxScroll, 0, 1);
  }
  window.addEventListener('scroll', computeScrollProgress, { passive: true });
  computeScrollProgress();

  if (!isSmallScreen && !prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  window.updateAlpineScrollProgress = (val) => {
    targetScrollProgress = THREE.MathUtils.clamp(val, 0, 1);
  };

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = w < 768 ? 56 : 46;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.15 : 1.5));
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize, { passive: true });

  const clock = new THREE.Clock();
  const currentLook = new THREE.Vector3();
  let rafId = null;

  function renderFrame() {
    const elapsed = clock.getElapsedTime();

    // Smooth intro glide settling within ~1.4s
    if (introOffset > 0.001) {
      introOffset *= 0.94;
    } else {
      introOffset = 0;
    }

    currentScrollProgress += (targetScrollProgress - currentScrollProgress) * 0.065;
    const p = currentScrollProgress;

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const camX = THREE.MathUtils.lerp(camStart.x, camEnd.x, p) + Math.sin(p * Math.PI) * 5.0 + pointer.x * 1.4;
    const camY = THREE.MathUtils.lerp(camStart.y, camEnd.y, p) + Math.sin(p * Math.PI) * 2.2 - pointer.y * 0.65 + introOffset * 2.2;
    const camZ = THREE.MathUtils.lerp(camStart.z, camEnd.z, p) + introOffset * 5.6;
    camera.position.set(camX, camY, camZ);

    currentLook.lerpVectors(lookStart, lookEnd, p);
    currentLook.x += pointer.x * 1.15;
    currentLook.y -= pointer.y * 0.5;
    camera.lookAt(currentLook);

    // Articulated explorer natural walk cycle
    positionExplorer(0.14 + p * 0.36);
    if (!prefersReducedMotion) {
      const stride = elapsed * (3.2 + p * 2.0);
      leftLegPivot.rotation.x = Math.sin(stride) * 0.42;
      rightLegPivot.rotation.x = -Math.sin(stride) * 0.42;
      leftArmPivot.rotation.x = -Math.sin(stride) * 0.32;
      rightArmPivot.rotation.x = Math.sin(stride) * 0.32;
      explorer.position.y += Math.abs(Math.sin(stride)) * 0.05;
      scarf.rotation.x = 0.72 + Math.sin(elapsed * 4.2) * 0.14;
      scarf.rotation.z = Math.cos(elapsed * 3.1) * 0.1;
    }

    // Pathway pulses
    pulses.forEach((pulse) => {
      const t = (pulse.offset + elapsed * 0.068) % 1;
      pulse.mesh.position.copy(journeyCurve.getPointAt(t));
      pulse.mesh.position.y += 0.25;
      pulse.mesh.scale.setScalar(0.72 + Math.sin(elapsed * 4 + pulse.offset * 10) * 0.24);
    });

    // Floating holographic tech icons (gentle buoyancy, crisp facing)
    floatingObjects.forEach((obj) => {
      obj.mesh.position.y = obj.baseY + Math.sin(elapsed * 0.9 + obj.phase) * 0.48;
      if (!prefersReducedMotion && obj.rotSpeed > 0) obj.mesh.rotation.y += 0.0028 * obj.rotSpeed * 3.6;
    });

    if (!prefersReducedMotion) {
      icoWire.rotation.y = elapsed * 0.13;
      ring1.rotation.z = elapsed * 0.09;
      ring2.rotation.z = -elapsed * 0.07;
      const flarePulse = 1 + Math.sin(elapsed * 2.2) * 0.08;
      starCore.scale.set(16 * flarePulse, 16 * flarePulse, 1);

      clouds.forEach((cl) => {
        cl.sprite.position.x = cl.baseX + Math.sin(elapsed * cl.speed + cl.phase) * 4.8;
      });
      starMat.opacity = 0.55 + Math.sin(elapsed * 0.55) * 0.1;

      const sp = snowGeo.attributes.position.array;
      for (let i = 0; i < snowCount; i++) {
        sp[i * 3 + 1] -= snowSpeeds[i];
        sp[i * 3] += Math.sin(elapsed * 0.35 + i) * 0.006;
        if (sp[i * 3 + 1] < -2) sp[i * 3 + 1] = 42;
      }
      snowGeo.attributes.position.needsUpdate = true;
    }

    scene.fog.color.lerpColors(baseFogColor, summitFogColor, p);
    renderer.render(scene, camera);
  }

  function animate() {
    renderFrame();
    rafId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (rafId === null && !prefersReducedMotion) {
      clock.start();
      rafId = requestAnimationFrame(animate);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  if (prefersReducedMotion) {
    renderFrame();
    window.addEventListener('scroll', renderFrame, { passive: true });
  } else {
    startLoop();
  }
})();
