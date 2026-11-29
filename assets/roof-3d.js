/* ==========================================================================
   Wexley Roofing — Real-Time 3D Scroll-Assembling Premium Roof (Three.js r170)
   Starts on a bare-rafter craftsman house; scrolling smoothly assembles all 7
   IBHS FORTIFIED / architectural roofing layers with interactive Explode + Orbit.
   ========================================================================== */
(function () {
  'use strict';

  var runway = document.getElementById('roof-assembly');
  var canvas = document.getElementById('roof-canvas');
  if (!runway || !canvas || typeof window.THREE === 'undefined') return;

  var THREE = window.THREE;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LAYERS = [
    {
      num: '00',
      short: 'Bare Frame',
      spec: 'Pre-Install · Exposed Rafters',
      title: 'Every great roof starts with bare framing.',
      body: 'Scroll down to assemble a FORTIFIED-grade residential roof layer by layer, from bare rafters to baffled ridge ventilation.',
      cam: { az: -0.62, el: 0.42, dist: 14.2, y: 1.6 }
    },
    {
      num: '01',
      short: 'Decking',
      spec: '5/8" CDX Plywood · 8d Ring-Shank @ 6" o.c.',
      title: 'Structural Decking & Ring-Shank Nails',
      body: 'Rotted sheets get cut out and replaced. Re-nailing the deck with 8d ring-shank nails doubles wind uplift resistance over smooth nails.',
      cam: { az: -0.45, el: 0.46, dist: 13.6, y: 1.9 }
    },
    {
      num: '02',
      short: 'Ice & Water',
      spec: 'ASTM D1970 · Up to 95% Less Water Intrusion',
      title: 'Sealed Roof Deck (Ice & Water Shield)',
      body: 'Self-adhering polymer-modified bitumen membrane seals eaves, valleys, and panel seams around every nail shank if shingles ever blow off.',
      cam: { az: -0.18, el: 0.50, dist: 13.2, y: 2.1 }
    },
    {
      num: '03',
      short: 'Underlayment',
      spec: 'High-Tear Synthetic · 1" Button-Cap Nails',
      title: 'Breathable Synthetic Underlayment',
      body: 'Woven synthetic deck protection replaces fragile felt. Fastened with 1-inch button-cap nails so Alabama heat and wind never ripple or tear it.',
      cam: { az: 0.14, el: 0.48, dist: 13.4, y: 2.1 }
    },
    {
      num: '04',
      short: 'Metal Flashing',
      spec: '26-Gauge Drip Edge · Chimney & Boot Metal',
      title: 'Drip Edge, Step Flashing & Pipe Boots',
      body: 'Most leaks start at the metal, not the shingle. Heavy 26-gauge drip edge, chimney counter-flashing, and new pipe boots lock down every edge.',
      cam: { az: 0.44, el: 0.42, dist: 12.6, y: 2.2 }
    },
    {
      num: '05',
      short: 'Starter Strip',
      spec: 'Factory Adhesive · Eave & Rake Lock-Down',
      title: 'Adhesive Perimeter Starter Course',
      body: 'High-tack starter strips run along every eave and gable rake so the first row of shingles bonds tight instead of peeling up in straight-line winds.',
      cam: { az: 0.68, el: 0.36, dist: 12.8, y: 2.0 }
    },
    {
      num: '06',
      short: 'Shingles',
      spec: 'UL 2218 Class 4 · 6-Nail High-Wind Pattern',
      title: 'Architectural Laminated Shingles',
      body: 'Dual-layer fiberglass-mat shingles with copper algae-fighting granules, installed in staggered courses with 6 nails per shingle in the reinforced zone.',
      cam: { az: 0.32, el: 0.40, dist: 13.5, y: 2.1 }
    },
    {
      num: '07',
      short: 'Ridge Vent',
      spec: 'TAS 100(A) Baffled Vent · Sculpted Cap',
      title: 'Continuous Ridge Vent & Hip Cap',
      body: 'Baffled ridge ventilation exhausts 140°F attic heat without letting wind-driven rain blow in, finished with thick sculpted ridge-cap shingles.',
      cam: { az: -0.48, el: 0.34, dist: 14.0, y: 1.9 }
    }
  ];

  // --- Renderer & Scene ---
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f14);
  scene.fog = new THREE.FogExp2(0x0b0f14, 0.022);

  var camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);

  // --- Architectural Studio Lighting ---
  var hemi = new THREE.HemisphereLight(0xcfe0f5, 0x1e1814, 0.75);
  scene.add(hemi);

  var keyLight = new THREE.DirectionalLight(0xffe7cf, 2.1);
  keyLight.position.set(10, 14, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 40;
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 10;
  keyLight.shadow.camera.bottom = -10;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  var rimLight = new THREE.DirectionalLight(0x7db3e8, 1.0);
  rimLight.position.set(-10, 8, -9);
  scene.add(rimLight);

  var copperGlow = new THREE.PointLight(0xe27a38, 1.4, 18);
  copperGlow.position.set(0, 1.5, 5.5);
  scene.add(copperGlow);

  // --- Procedural PBR Canvas Textures ---
  function makeTexture(w, h, drawFn, repX, repY) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX || 1, repY || 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  var woodTex = makeTexture(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#c49a6c';
    ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(95,62,32,0.12)' : 'rgba(240,210,170,0.09)';
      ctx.fillRect(0, (i / 90) * h, w, 3 + (i % 5));
    }
    ctx.strokeStyle = 'rgba(65,42,20,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(w / 2 + 2, 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(2, h / 2 + 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(w / 2 + 2, h / 2 + 2, w / 2 - 4, h / 2 - 4);
    // Ring-shank nail heads along seams
    ctx.fillStyle = '#4a4e57';
    for (var x = 16; x < w; x += 48) {
      ctx.beginPath(); ctx.arc(x, 12, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, h / 2 + 12, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }, 3, 2);

  var synthTex = makeTexture(256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#2d445c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(180,210,240,0.12)';
    ctx.lineWidth = 1;
    for (var i = 0; i < w; i += 12) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    // Button-cap nail dots
    ctx.fillStyle = '#d97838';
    for (var y = 32; y < h; y += 64) {
      for (var x = 32; x < w; x += 64) {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, 4, 3);

  var shingleTex = makeTexture(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#222831';
    ctx.fillRect(0, 0, w, h);
    var rows = 8;
    var rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh;
      var offset = (r % 2) * 44;
      for (var x = -64; x < w + 64; x += 88) {
        var shade = 30 + ((r * 17 + x * 7) % 18);
        ctx.fillStyle = 'rgb(' + shade + ',' + (shade + 4) + ',' + (shade + 10) + ')';
        ctx.fillRect(x + offset + 2, y + 2, 84, rh - 4);
        // Architectural shadow line
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.fillRect(x + offset, y + rh - 6, 88, 6);
      }
    }
    // Subtle mineral granule texture
    for (var g = 0; g < 1800; g++) {
      ctx.fillStyle = g % 3 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((g * 73) % w, (g * 137) % h, 2, 2);
    }
  }, 3, 2);

  var brickTex = makeTexture(256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#232830';
    ctx.fillRect(0, 0, w, h);
    var rows = 10, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * 24;
      for (var x = -32; x < w + 32; x += 48) {
        var v = 46 + ((r * 13 + x * 5) % 14);
        ctx.fillStyle = 'rgb(' + (v + 12) + ',' + v + ',' + (v - 4) + ')';
        ctx.fillRect(x + off + 2, r * rh + 2, 44, rh - 3);
      }
    }
  }, 3, 1.5);

  // --- Build Architectural House & 7 Roof Layers ---
  var root = new THREE.Group();
  scene.add(root);

  // Ground architectural plinth
  var plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(8.2, 8.6, 0.35, 64),
    new THREE.MeshStandardMaterial({ color: 0x121821, roughness: 0.85, metalness: 0.1 })
  );
  plinth.position.y = -2.0;
  plinth.receiveShadow = true;
  root.add(plinth);

  // Dimensions of the house
  var W = 6.8;      // gable width (X)
  var L = 7.6;      // ridge length (Z)
  var wallH = 2.6;  // wall height
  var wallY = -1.82 + wallH / 2;
  var eaveY = -1.82 + wallH; // 0.78
  var pitch = 0.56; // ~32 deg slope
  var halfSpan = W / 2 + 0.55; // overhang
  var slopeLen = halfSpan / Math.cos(pitch);
  var peakRise = halfSpan * Math.tan(pitch);
  var peakY = eaveY + peakRise;

  // Base House Walls
  var houseGroup = new THREE.Group();
  root.add(houseGroup);

  var wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88, metalness: 0.05 });
  var walls = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, L), wallMat);
  walls.position.y = wallY;
  walls.castShadow = true;
  walls.receiveShadow = true;
  houseGroup.add(walls);

  // Gable triangle walls (front & back Z)
  var gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0);
  gableShape.lineTo(W / 2, 0);
  gableShape.lineTo(0, (W / 2) * Math.tan(pitch));
  gableShape.closePath();
  var gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  var gableMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.82 });
  var gFront = new THREE.Mesh(gableGeo, gableMat);
  gFront.position.set(0, eaveY, L / 2 - 0.24);
  houseGroup.add(gFront);
  var gBack = new THREE.Mesh(gableGeo, gableMat);
  gBack.position.set(0, eaveY, -L / 2);
  houseGroup.add(gBack);

  // Warm-lit Architectural Windows
  var winMat = new THREE.MeshStandardMaterial({ color: 0xffd29d, emissive: 0xe27a38, emissiveIntensity: 0.65, roughness: 0.2 });
  var frameMat = new THREE.MeshStandardMaterial({ color: 0x0e1218, roughness: 0.6 });
  [[-1.8, L / 2 + 0.02], [1.8, L / 2 + 0.02], [-1.8, -L / 2 - 0.02], [1.8, -L / 2 - 0.02]].forEach(function (pos) {
    var wf = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 0.08), frameMat);
    wf.position.set(pos[0], wallY + 0.1, pos[1]);
    houseGroup.add(wf);
    var wg = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.1), winMat);
    wg.position.set(pos[0], wallY + 0.1, pos[1]);
    houseGroup.add(wg);
  });

  // Brick Chimney rising through right slope
  var chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.6, 0.95), wallMat);
  chimney.position.set(1.55, eaveY + 1.35, -1.3);
  chimney.castShadow = true;
  houseGroup.add(chimney);

  // Bare Timber Rafters + Ridge Beam (visible from Scroll 0%)
  var timberMat = new THREE.MeshStandardMaterial({ color: 0xba8c5a, roughness: 0.78 });
  var ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, L + 0.9), timberMat);
  ridgeBeam.position.set(0, peakY - 0.14, 0);
  ridgeBeam.castShadow = true;
  houseGroup.add(ridgeBeam);

  var rafterCount = 9;
  for (var r = 0; r < rafterCount; r++) {
    var rz = -L / 2 - 0.35 + (r / (rafterCount - 1)) * (L + 0.7);
    [-1, 1].forEach(function (side) {
      var rafter = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, 0.1), timberMat);
      rafter.position.set(side * (halfSpan / 2), eaveY + peakRise / 2 - 0.08, rz);
      rafter.rotation.z = -side * pitch;
      rafter.castShadow = true;
      houseGroup.add(rafter);
    });
  }

  // Helper to build a dual-slope roof plane layer
  function makeSlopeLayer(thickness, material, lenExtra, spanExtra, yOffset) {
    var g = new THREE.Group();
    var len = L + 0.9 + (lenExtra || 0);
    var sp = slopeLen + (spanExtra || 0);
    [-1, 1].forEach(function (side) {
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(sp, thickness, len), material);
      var normalX = side * Math.sin(pitch) * yOffset;
      var normalY = Math.cos(pitch) * yOffset;
      mesh.position.set(side * (halfSpan / 2) + normalX, eaveY + peakRise / 2 + normalY, 0);
      mesh.rotation.z = -side * pitch;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
    });
    return g;
  }

  // --- The 7 Real Premium Roof Layers ---
  var layerGroups = [];

  // Layer 1: 5/8" CDX Plywood Decking
  var L1 = makeSlopeLayer(0.11, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 }), 0, 0, 0.06);
  root.add(L1);
  layerGroups.push({ group: L1, drop: 2.2, explodeY: 0.55 });

  // Layer 2: Ice & Water Shield (Eaves + Valleys + Seam Strips)
  var L2 = new THREE.Group();
  var iceMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.35, metalness: 0.15 });
  var iceTapeMat = new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.28, metalness: 0.2 });
  [-1, 1].forEach(function (side) {
    // Eave 3-foot wide ice & water strip
    var eaveStrip = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.035, L + 0.92), iceMat);
    var frac = 0.82;
    eaveStrip.position.set(side * (halfSpan * frac) + side * Math.sin(pitch) * 0.14, eaveY + peakRise * (1 - frac) + Math.cos(pitch) * 0.14, 0);
    eaveStrip.rotation.z = -side * pitch;
    L2.add(eaveStrip);
    // Taped horizontal panel seam strip mid-roof
    var seamStrip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, L + 0.92), iceTapeMat);
    seamStrip.position.set(side * (halfSpan * 0.42) + side * Math.sin(pitch) * 0.14, eaveY + peakRise * 0.58 + Math.cos(pitch) * 0.14, 0);
    seamStrip.rotation.z = -side * pitch;
    L2.add(seamStrip);
  });
  root.add(L2);
  layerGroups.push({ group: L2, drop: 2.4, explodeY: 1.15 });

  // Layer 3: Synthetic Underlayment
  var L3 = makeSlopeLayer(0.04, new THREE.MeshStandardMaterial({ map: synthTex, roughness: 0.72 }), 0.02, 0.02, 0.19);
  root.add(L3);
  layerGroups.push({ group: L3, drop: 2.6, explodeY: 1.85 });

  // Layer 4: 26-Gauge Copper-Bronze Drip Edge, Chimney Flashing & Pipe Boot
  var L4 = new THREE.Group();
  var copperMat = new THREE.MeshStandardMaterial({ color: 0xd97838, roughness: 0.32, metalness: 0.78 });
  [-1, 1].forEach(function (side) {
    // Eave drip edge
    var drip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, L + 0.98), copperMat);
    drip.position.set(side * (halfSpan + 0.04), eaveY + 0.08, 0);
    L4.add(drip);
    // Front & back rake drip edge
    [-1, 1].forEach(function (zSide) {
      var rake = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.06, 0.06, 0.16), copperMat);
      rake.position.set(side * (halfSpan / 2) + side * Math.sin(pitch) * 0.24, eaveY + peakRise / 2 + Math.cos(pitch) * 0.24, zSide * ((L + 0.92) / 2));
      rake.rotation.z = -side * pitch;
      L4.add(rake);
    });
  });
  // Chimney counter-flashing collar
  var collar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 1.12), copperMat);
  collar.position.set(1.55, eaveY + 1.55, -1.3);
  L4.add(collar);
  // Plumbing vent pipe & boot
  var bootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 20), copperMat);
  bootBase.position.set(-1.35, eaveY + 1.55, 1.4);
  L4.add(bootBase);
  var pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 16), new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.5 }));
  pipe.position.set(-1.35, eaveY + 1.82, 1.4);
  L4.add(pipe);
  root.add(L4);
  layerGroups.push({ group: L4, drop: 2.5, explodeY: 2.55 });

  // Layer 5: Adhesive Starter Strip along Eaves & Rakes
  var L5 = new THREE.Group();
  var starterMat = new THREE.MeshStandardMaterial({ color: 0x191f28, roughness: 0.65 });
  [-1, 1].forEach(function (side) {
    var st = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.045, L + 0.94), starterMat);
    var frac = 0.92;
    st.position.set(side * (halfSpan * frac) + side * Math.sin(pitch) * 0.27, eaveY + peakRise * (1 - frac) + Math.cos(pitch) * 0.27, 0);
    st.rotation.z = -side * pitch;
    L5.add(st);
  });
  root.add(L5);
  layerGroups.push({ group: L5, drop: 2.4, explodeY: 3.15 });

  // Layer 6: Class-4 Architectural Laminated Shingles
  var L6 = makeSlopeLayer(0.12, new THREE.MeshStandardMaterial({ map: shingleTex, roughness: 0.86, metalness: 0.06 }), 0.06, 0.06, 0.34);
  root.add(L6);
  layerGroups.push({ group: L6, drop: 2.9, explodeY: 3.9 });

  // Layer 7: Baffled Continuous Ridge Vent + Sculpted Ridge Cap
  var L7 = new THREE.Group();
  var ventCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, L + 0.4),
    new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.6 })
  );
  ventCore.position.set(0, peakY + 0.34, 0);
  L7.add(ventCore);
  var capMat = new THREE.MeshStandardMaterial({ color: 0x2a313c, roughness: 0.75 });
  [-1, 1].forEach(function (side) {
    var capSide = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, L + 0.96), capMat);
    capSide.position.set(side * 0.17, peakY + 0.42, 0);
    capSide.rotation.z = -side * (pitch * 0.85);
    capSide.castShadow = true;
    L7.add(capSide);
  });
  root.add(L7);
  layerGroups.push({ group: L7, drop: 3.0, explodeY: 4.75 });

  // --- UI References ---
  var uiNum = document.getElementById('ra-num');
  var uiSpec = document.getElementById('ra-spec');
  var uiTitle = document.getElementById('ra-title');
  var uiBody = document.getElementById('ra-body');
  var uiProg = document.getElementById('ra-prog');
  var explodeBtn = document.getElementById('ra-explode');
  var dots = Array.from(document.querySelectorAll('[data-ra-step]'));

  var targetP = 0;
  var currentP = reduceMotion ? 1 : 0;
  var exploded = false;
  var explodeLerp = 0;
  var activeIdx = -1;

  // Interactive mouse drag orbit
  var dragActive = false;
  var dragX = 0, dragY = 0;
  var userAz = 0, userEl = 0;

  canvas.addEventListener('pointerdown', function (e) {
    dragActive = true;
    dragX = e.clientX;
    dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragActive) return;
    userAz -= (e.clientX - dragX) * 0.0065;
    userEl = Math.max(-0.22, Math.min(0.45, userEl + (e.clientY - dragY) * 0.004));
    dragX = e.clientX;
    dragY = e.clientY;
  });
  canvas.addEventListener('pointerup', function () { dragActive = false; });
  canvas.addEventListener('pointercancel', function () { dragActive = false; });

  if (explodeBtn) {
    explodeBtn.addEventListener('click', function () {
      exploded = !exploded;
      explodeBtn.setAttribute('aria-pressed', String(exploded));
      explodeBtn.textContent = exploded ? 'Assemble Roof' : 'Explode All 7 Layers';
    });
  }

  dots.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = Number(btn.dataset.raStep || 0);
      var rect = runway.getBoundingClientRect();
      var startY = window.scrollY + rect.top;
      var travel = Math.max(runway.offsetHeight - window.innerHeight, 1);
      var frac = idx / (LAYERS.length - 1);
      window.scrollTo({ top: startY + frac * travel, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  function updateScrollTarget() {
    var rect = runway.getBoundingClientRect();
    var travel = Math.max(runway.offsetHeight - window.innerHeight, 1);
    targetP = Math.max(0, Math.min(1, -rect.top / travel));
  }
  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  updateScrollTarget();

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    var w = Math.max(300, Math.floor(rect.width));
    var h = Math.max(300, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function updateHUD(idx) {
    if (idx === activeIdx) return;
    activeIdx = idx;
    var info = LAYERS[idx];
    if (uiNum) uiNum.textContent = info.num + ' / 07';
    if (uiSpec) uiSpec.textContent = info.spec;
    if (uiTitle) uiTitle.textContent = info.title;
    if (uiBody) uiBody.textContent = info.body;
    dots.forEach(function (d, i) {
      d.setAttribute('aria-current', i === idx ? 'step' : 'false');
    });
  }

  function animate() {
    requestAnimationFrame(animate);

    if (reduceMotion) {
      currentP = targetP;
    } else {
      currentP += (targetP - currentP) * 0.1;
    }
    explodeLerp += ((exploded ? 1 : 0) - explodeLerp) * 0.1;

    if (uiProg) uiProg.style.transform = 'scaleX(' + currentP.toFixed(4) + ')';

    // Map scroll progress (0..1) across 7 assembly steps
    var totalSteps = 7;
    var scaled = currentP * totalSteps;
    var idx = Math.min(LAYERS.length - 1, Math.round(scaled));
    updateHUD(idx);

    // Animate each of the 7 roof layers smoothly dropping into place
    for (var i = 0; i < layerGroups.length; i++) {
      var lg = layerGroups[i];
      var local = Math.max(0, Math.min(1, scaled - i));
      var e = easeOutCubic(local);
      if (exploded) {
        lg.group.visible = true;
        lg.group.position.y = lg.explodeY * explodeLerp;
      } else {
        lg.group.visible = local > 0.005;
        lg.group.position.y = (1 - e) * lg.drop + lg.explodeY * explodeLerp;
      }
    }

    // Interpolate camera orbit across chapters + user drag
    var seg = Math.min(LAYERS.length - 2, Math.floor(currentP * (LAYERS.length - 1)));
    var segT = currentP * (LAYERS.length - 1) - seg;
    var cA = LAYERS[seg].cam;
    var cB = LAYERS[seg + 1].cam;
    var az = cA.az + (cB.az - cA.az) * segT + userAz;
    var el = cA.el + (cB.el - cA.el) * segT + userEl;
    var dist = (cA.dist + (cB.dist - cA.dist) * segT) + explodeLerp * 3.2;
    var lookY = (cA.y + (cB.y - cA.y) * segT) + explodeLerp * 1.1;

    camera.position.set(
      Math.sin(az) * Math.cos(el) * dist,
      Math.sin(el) * dist + 1.2,
      Math.cos(az) * Math.cos(el) * dist
    );
    camera.lookAt(0, lookY, 0);

    // Warm window glow intensifies as roof finishes
    winMat.emissiveIntensity = 0.4 + currentP * 0.7;

    renderer.render(scene, camera);
  }

  animate();
})();
