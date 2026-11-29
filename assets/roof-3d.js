/* ==========================================================================
   Wexley Roofing — Real-Time 3D Tear-Off Explosion -> 7-Layer FORTIFIED Roof
   Starts on an old storm-beat, curled-shingle, sagging-gutter roof. Scrolling
   blasts the old roof apart in 3D debris, exposes clean rafters, then builds
   all 7 IBHS FORTIFIED layers with gutters, airflow arrows, Daylight/Dusk
   lighting toggle, Explode All 7 Layers, and 360 drag orbit.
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
      short: 'Tear-Off',
      spec: 'Before · Storm-Damaged & Leaking',
      title: 'Start by tearing the old roof off.',
      body: 'Curled tabs, moss streaks, rusted flashing, and a sagging gutter. Scroll down to blast the old roof clear down to bare framing and build it right.',
      cam: { az: -0.62, el: 0.39, dist: 14.2, y: 1.55 }
    },
    {
      num: '01',
      short: 'Decking',
      spec: '5/8" CDX Plywood · 8d Ring-Shank @ 6" o.c.',
      title: 'Structural Decking & Ring-Shank Nails',
      body: 'Soft sheets get cut out and replaced. Re-nailing the deck with 8d ring-shank nails doubles wind uplift resistance over smooth nails.',
      cam: { az: -0.45, el: 0.45, dist: 13.8, y: 1.85 }
    },
    {
      num: '02',
      short: 'Ice & Water',
      spec: 'ASTM D1970 · Up to 95% Less Water Intrusion',
      title: 'Sealed Roof Deck (Ice & Water Shield)',
      body: 'Self-adhering polymer-modified bitumen membrane seals eaves, valleys, and panel seams around every nail shank if shingles ever blow off.',
      cam: { az: -0.18, el: 0.49, dist: 13.4, y: 2.0 }
    },
    {
      num: '03',
      short: 'Underlayment',
      spec: 'High-Tear Synthetic · 1" Button-Cap Nails',
      title: 'Breathable Synthetic Underlayment',
      body: 'Woven synthetic deck protection replaces fragile felt. Fastened with 1-inch button-cap nails so Alabama heat and wind never ripple or tear it.',
      cam: { az: 0.14, el: 0.47, dist: 13.5, y: 2.0 }
    },
    {
      num: '04',
      short: 'Metal & Gutters',
      spec: '26-Gauge Drip Edge · Flashing · 6" K-Style Gutters',
      title: 'Drip Edge, Flashing, Boots & Gutters',
      body: 'Most leaks start at the metal, not the shingle. Heavy 26-gauge drip edge, chimney counter-flashing, new pipe boots, and 6-inch seamless gutters lock down every edge.',
      cam: { az: 0.44, el: 0.40, dist: 12.8, y: 2.0 }
    },
    {
      num: '05',
      short: 'Starter Strip',
      spec: 'Factory Adhesive · Eave & Rake Lock-Down',
      title: 'Adhesive Perimeter Starter Course',
      body: 'High-tack starter strips run along every eave and gable rake so the first row of shingles bonds tight instead of peeling up in straight-line winds.',
      cam: { az: 0.68, el: 0.35, dist: 13.0, y: 1.9 }
    },
    {
      num: '06',
      short: 'Shingles',
      spec: 'UL 2218 Class 4 · 6-Nail High-Wind Pattern',
      title: 'Architectural Laminated Shingles',
      body: 'Dual-layer fiberglass-mat shingles with copper algae-fighting granules, installed in staggered courses with 6 nails per shingle in the reinforced zone.',
      cam: { az: 0.32, el: 0.39, dist: 13.6, y: 2.0 }
    },
    {
      num: '07',
      short: 'Ridge Vent',
      spec: 'TAS 100(A) Baffled Vent · Balanced Airflow',
      title: 'Continuous Ridge Vent & Attic Airflow',
      body: 'Cool air enters at the soffit eaves (blue) and pushes trapped 140°F+ attic heat out the baffled ridge vent (amber), extending shingle and deck life.',
      cam: { az: -0.50, el: 0.34, dist: 14.2, y: 1.9 }
    }
  ];

  // --- Renderer & Scene ---
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  var scene = new THREE.Scene();
  var duskBg = new THREE.Color(0x0b0f14);
  var dayBg = new THREE.Color(0x1d2b3b);
  scene.background = duskBg.clone();
  scene.fog = new THREE.FogExp2(0x0b0f14, 0.02);

  var camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);

  // --- Lighting ---
  var hemi = new THREE.HemisphereLight(0xcfe0f5, 0x1e1814, 0.78);
  scene.add(hemi);

  var keyLight = new THREE.DirectionalLight(0xffe7cf, 2.15);
  keyLight.position.set(10, 14, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -11;
  keyLight.shadow.camera.right = 11;
  keyLight.shadow.camera.top = 11;
  keyLight.shadow.camera.bottom = -11;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  var rimLight = new THREE.DirectionalLight(0x7db3e8, 1.0);
  rimLight.position.set(-10, 8, -9);
  scene.add(rimLight);

  var copperGlow = new THREE.PointLight(0xe27a38, 1.35, 18);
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

  // Old busted weathered moss-streaked shingle texture
  var oldRoofTex = makeTexture(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#4a433b';
    ctx.fillRect(0, 0, w, h);
    var rows = 8, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh;
      var off = (r % 2) * 32;
      for (var x = -64; x < w + 64; x += 68) {
        var seed = (r * 31 + x * 13) % 29;
        // Missing blown-off shingle patch
        if (seed === 7 || seed === 19) {
          ctx.fillStyle = '#241e18';
          ctx.fillRect(x + off, y, 64, rh);
          continue;
        }
        var base = 62 + (seed % 26);
        ctx.fillStyle = 'rgb(' + (base + 12) + ',' + (base + 4) + ',' + (base - 6) + ')';
        ctx.fillRect(x + off + 2, y + 2, 62, rh - 4);
        // Dark curled lip & moss grime
        ctx.fillStyle = seed % 3 === 0 ? 'rgba(42, 64, 34, 0.55)' : 'rgba(18, 14, 10, 0.52)';
        ctx.fillRect(x + off, y + rh - 9, 66, 9);
      }
    }
    // Black algae / water streaks running down the roof
    for (var s = 0; s < 14; s++) {
      var sx = (s * 43) % w;
      var grad = ctx.createLinearGradient(sx, 0, sx, h);
      grad.addColorStop(0, 'rgba(18, 22, 16, 0.48)');
      grad.addColorStop(1, 'rgba(18, 22, 16, 0.05)');
      ctx.fillStyle = grad;
      ctx.fillRect(sx, 0, 14 + (s % 18), h);
    }
  }, 2, 2);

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
    var rows = 8, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh;
      var offset = (r % 2) * 44;
      for (var x = -64; x < w + 64; x += 88) {
        var shade = 30 + ((r * 17 + x * 7) % 18);
        ctx.fillStyle = 'rgb(' + shade + ',' + (shade + 4) + ',' + (shade + 10) + ')';
        ctx.fillRect(x + offset + 2, y + 2, 84, rh - 4);
        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.fillRect(x + offset, y + rh - 6, 88, 6);
      }
    }
    for (var g = 0; g < 1800; g++) {
      ctx.fillStyle = g % 3 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((g * 73) % w, (g * 137) % h, 2, 2);
    }
  }, 3, 2);

  var brickTex = makeTexture(256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#242932';
    ctx.fillRect(0, 0, w, h);
    var rows = 10, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * 24;
      for (var x = -32; x < w + 32; x += 48) {
        var v = 46 + ((r * 13 + x * 5) % 14);
        ctx.fillStyle = 'rgb(' + (v + 16) + ',' + (v + 2) + ',' + (v - 4) + ')';
        ctx.fillRect(x + off + 2, r * rh + 2, 44, rh - 3);
      }
    }
  }, 3, 1.5);

  // --- Architectural House Base ---
  var root = new THREE.Group();
  scene.add(root);

  var plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(8.4, 8.8, 0.35, 64),
    new THREE.MeshStandardMaterial({ color: 0x121821, roughness: 0.85, metalness: 0.1 })
  );
  plinth.position.y = -2.0;
  plinth.receiveShadow = true;
  root.add(plinth);

  var W = 6.8;
  var L = 7.6;
  var wallH = 2.6;
  var wallY = -1.82 + wallH / 2;
  var eaveY = -1.82 + wallH;
  var pitch = 0.56;
  var halfSpan = W / 2 + 0.55;
  var slopeLen = halfSpan / Math.cos(pitch);
  var peakRise = halfSpan * Math.tan(pitch);
  var peakY = eaveY + peakRise;

  var houseGroup = new THREE.Group();
  root.add(houseGroup);

  var wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88, metalness: 0.05 });
  var trimMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.7 });
  var walls = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, L), wallMat);
  walls.position.y = wallY;
  walls.castShadow = true;
  walls.receiveShadow = true;
  houseGroup.add(walls);

  var fasciaBand = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 0.14, L + 0.16), trimMat);
  fasciaBand.position.y = eaveY - 0.06;
  houseGroup.add(fasciaBand);

  var gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0);
  gableShape.lineTo(W / 2, 0);
  gableShape.lineTo(0, (W / 2) * Math.tan(pitch));
  gableShape.closePath();
  var gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  var gableMat = new THREE.MeshStandardMaterial({ color: 0x202834, roughness: 0.82 });
  var gFront = new THREE.Mesh(gableGeo, gableMat);
  gFront.position.set(0, eaveY, L / 2 - 0.24);
  houseGroup.add(gFront);
  var gBack = new THREE.Mesh(gableGeo, gableMat);
  gBack.position.set(0, eaveY, -L / 2);
  houseGroup.add(gBack);

  // Warm-lit Windows with mullions
  var winMat = new THREE.MeshStandardMaterial({ color: 0xffd29d, emissive: 0xe27a38, emissiveIntensity: 0.65, roughness: 0.2 });
  var frameMat = new THREE.MeshStandardMaterial({ color: 0x10141b, roughness: 0.6 });
  [[-1.8, L / 2 + 0.02], [1.8, L / 2 + 0.02], [-1.8, -L / 2 - 0.02], [1.8, -L / 2 - 0.02]].forEach(function (pos) {
    var wf = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.38, 0.08), trimMat);
    wf.position.set(pos[0], wallY + 0.1, pos[1]);
    houseGroup.add(wf);
    var wg = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.1), winMat);
    wg.position.set(pos[0], wallY + 0.1, pos[1]);
    houseGroup.add(wg);
    var mV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.18, 0.12), frameMat);
    mV.position.set(pos[0], wallY + 0.1, pos[1]);
    houseGroup.add(mV);
    var mH = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.12), frameMat);
    mH.position.set(pos[0], wallY + 0.1, pos[1]);
    houseGroup.add(mH);
  });

  // Brick Chimney + Crown + Flue
  var chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.6, 0.95), wallMat);
  chimney.position.set(1.55, eaveY + 1.35, -1.3);
  chimney.castShadow = true;
  houseGroup.add(chimney);
  var crown = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 1.1), trimMat);
  crown.position.set(1.55, eaveY + 3.18, -1.3);
  houseGroup.add(crown);
  var flue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.55), frameMat);
  flue.position.set(1.55, eaveY + 3.36, -1.3);
  houseGroup.add(flue);

  // Bare Timber Rafters + Ridge Beam (exposed as old roof blasts off!)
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

  // --- OLD BUSTED ROOF (24 Breakaway Chunks + Sagging Bent Gutter + Rusted Patch) ---
  var oldRoofGroup = new THREE.Group();
  root.add(oldRoofGroup);
  var oldChunks = [];
  var oldMat = new THREE.MeshStandardMaterial({ map: oldRoofTex, roughness: 0.96, metalness: 0.02 });
  var tarpMat = new THREE.MeshStandardMaterial({ color: 0x254e7a, roughness: 0.65 }); // Classic emergency blue storm tarp patch!
  var cols = 3, zRows = 4;
  var chunkSpan = (slopeLen + 0.1) / cols;
  var chunkLen = (L + 0.95) / zRows;

  [-1, 1].forEach(function (side) {
    for (var c = 0; c < cols; c++) {
      for (var zr = 0; zr < zRows; zr++) {
        // Leave one small missing-shingle hole so dark rafters peek through
        if (side === -1 && c === 1 && zr === 1) continue;
        var isTarp = (side === -1 && c === 1 && zr === 2);
        var mesh = new THREE.Mesh(
          new THREE.BoxGeometry(chunkSpan * 0.96, isTarp ? 0.06 : 0.15, chunkLen * 0.96),
          isTarp ? tarpMat : oldMat
        );
        var frac = (c + 0.5) / cols;
        var baseX = side * (halfSpan * frac) + side * Math.sin(pitch) * 0.18;
        var baseY = eaveY + peakRise * (1 - frac) + Math.cos(pitch) * 0.18;
        var baseZ = -((L + 0.95) / 2) + (zr + 0.5) * chunkLen;
        // Slight crooked warps on the busted old roof
        var warpZ = -side * pitch + ((c + zr) % 2 === 0 ? 0.03 : -0.025);
        var warpX = ((c * 3 + zr) % 3 - 1) * 0.02;

        mesh.position.set(baseX, baseY, baseZ);
        mesh.rotation.set(warpX, 0, warpZ);
        mesh.castShadow = true;
        oldRoofGroup.add(mesh);

        oldChunks.push({
          mesh: mesh,
          bx: baseX, by: baseY, bz: baseZ,
          brx: warpX, brz: warpZ,
          vx: side * (2.6 + (c * 1.1) + ((zr * 7) % 3) * 0.6),
          vy: 3.4 + ((c + zr) % 3) * 1.3,
          vz: (zr - 1.5) * 1.6,
          rx: (zr - 1.5) * 1.8,
          ry: side * (1.2 + c * 0.7),
          rz: side * (-2.2 - c * 0.8)
        });
      }
    }
    // Sagging crooked old gutter hanging off the eave
    var oldGutter = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, L + 0.9),
      new THREE.MeshStandardMaterial({ color: 0x5d574f, roughness: 0.9, metalness: 0.25 })
    );
    var gx = side * (halfSpan + 0.22);
    var gy = eaveY - 0.28;
    oldGutter.position.set(gx, gy, 0);
    oldGutter.rotation.set(side * 0.07, 0, side * 0.18);
    oldRoofGroup.add(oldGutter);
    oldChunks.push({
      mesh: oldGutter,
      bx: gx, by: gy, bz: 0,
      brx: side * 0.07, brz: side * 0.18,
      vx: side * 5.2, vy: -1.8, vz: 0.6,
      rx: 0.9, ry: side * 0.7, rz: side * -2.8
    });
  });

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

  // Layer 2: Ice & Water Shield
  var L2 = new THREE.Group();
  var iceMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.35, metalness: 0.15 });
  var iceTapeMat = new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.28, metalness: 0.2 });
  [-1, 1].forEach(function (side) {
    var eaveStrip = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.035, L + 0.92), iceMat);
    var frac = 0.82;
    eaveStrip.position.set(side * (halfSpan * frac) + side * Math.sin(pitch) * 0.14, eaveY + peakRise * (1 - frac) + Math.cos(pitch) * 0.14, 0);
    eaveStrip.rotation.z = -side * pitch;
    L2.add(eaveStrip);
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

  // Layer 4: 26-Gauge Copper-Bronze Drip Edge, Chimney Flashing, Pipe Boot + 6" K-Style Gutters & Downspouts
  var L4 = new THREE.Group();
  var copperMat = new THREE.MeshStandardMaterial({ color: 0xd97838, roughness: 0.32, metalness: 0.78 });
  var gutterMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.42, metalness: 0.65 });
  [-1, 1].forEach(function (side) {
    var drip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, L + 0.98), copperMat);
    drip.position.set(side * (halfSpan + 0.04), eaveY + 0.08, 0);
    L4.add(drip);
    [-1, 1].forEach(function (zSide) {
      var rake = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.06, 0.06, 0.16), copperMat);
      rake.position.set(side * (halfSpan / 2) + side * Math.sin(pitch) * 0.24, eaveY + peakRise / 2 + Math.cos(pitch) * 0.24, zSide * ((L + 0.92) / 2));
      rake.rotation.z = -side * pitch;
      L4.add(rake);
    });
    var gutter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, L + 1.04), gutterMat);
    gutter.position.set(side * (halfSpan + 0.18), eaveY - 0.14, 0);
    gutter.castShadow = true;
    L4.add(gutter);
    var elbow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.14), gutterMat);
    elbow.position.set(side * (W / 2 + 0.25), eaveY - 0.32, L / 2 - 0.15);
    L4.add(elbow);
    var ds = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallH - 0.18, 0.14), gutterMat);
    ds.position.set(side * (W / 2 + 0.08), wallY - 0.14, L / 2 - 0.15);
    L4.add(ds);
  });
  var collar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 1.12), copperMat);
  collar.position.set(1.55, eaveY + 1.55, -1.3);
  L4.add(collar);
  var bootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 20), copperMat);
  bootBase.position.set(-1.35, eaveY + 1.55, 1.4);
  L4.add(bootBase);
  var pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 16), new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.5 }));
  pipe.position.set(-1.35, eaveY + 1.82, 1.4);
  L4.add(pipe);
  root.add(L4);
  layerGroups.push({ group: L4, drop: 2.5, explodeY: 2.55 });

  // Layer 5: Adhesive Starter Strip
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

  // Layer 6: Class-4 Architectural Shingles
  var L6 = makeSlopeLayer(0.12, new THREE.MeshStandardMaterial({ map: shingleTex, roughness: 0.86, metalness: 0.06 }), 0.06, 0.06, 0.34);
  root.add(L6);
  layerGroups.push({ group: L6, drop: 2.9, explodeY: 3.9 });

  // Layer 7: Baffled Continuous Ridge Vent + Sculpted Ridge Cap + Animated Airflow Arrows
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

  var airflowGroup = new THREE.Group();
  var flowParticles = [];
  var coolMat = new THREE.MeshBasicMaterial({ color: 0x52b9ff, transparent: true, opacity: 0.88 });
  var warmMat = new THREE.MeshBasicMaterial({ color: 0xf59e56, transparent: true, opacity: 0.92 });
  var arrowGeo = new THREE.ConeGeometry(0.11, 0.32, 8);
  for (var f = 0; f < 16; f++) {
    var isExhaust = f >= 8;
    var mesh = new THREE.Mesh(arrowGeo, isExhaust ? warmMat : coolMat);
    var side = f % 2 === 0 ? -1 : 1;
    var zPos = -2.6 + ((f % 4) / 3) * 5.2;
    airflowGroup.add(mesh);
    flowParticles.push({ mesh: mesh, isExhaust: isExhaust, side: side, z: zPos, phase: (f * 0.19) % 1 });
  }
  L7.add(airflowGroup);
  root.add(L7);
  layerGroups.push({ group: L7, drop: 3.0, explodeY: 4.75 });

  // --- UI References ---
  var uiNum = document.getElementById('ra-num');
  var uiSpec = document.getElementById('ra-spec');
  var uiTitle = document.getElementById('ra-title');
  var uiBody = document.getElementById('ra-body');
  var uiProg = document.getElementById('ra-prog');
  var explodeBtn = document.getElementById('ra-explode');
  var lightBtn = document.getElementById('ra-light');
  var dots = Array.from(document.querySelectorAll('[data-ra-step]'));

  var targetP = 0;
  var currentP = reduceMotion ? 1 : 0;
  var exploded = false;
  var explodeLerp = 0;
  var dayMode = false;
  var dayLerp = 0;
  var activeIdx = -1;
  var clock = 0;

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

  if (lightBtn) {
    lightBtn.addEventListener('click', function () {
      dayMode = !dayMode;
      lightBtn.setAttribute('aria-pressed', String(dayMode));
      lightBtn.textContent = dayMode ? 'Switch to Dusk' : 'Daylight View';
    });
  }

  dots.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = Number(btn.dataset.raStep || 0);
      var rect = runway.getBoundingClientRect();
      var startY = window.scrollY + rect.top;
      var travel = Math.max(runway.offsetHeight - window.innerHeight, 1);
      var frac = idx === 0 ? 0 : (0.14 + ((idx - 1) / 6) * 0.86);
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
  function easeInQuad(t) { return t * t; }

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
    clock += 0.012;

    if (reduceMotion) {
      currentP = targetP;
    } else {
      currentP += (targetP - currentP) * 0.1;
    }
    explodeLerp += ((exploded ? 1 : 0) - explodeLerp) * 0.1;
    dayLerp += ((dayMode ? 1 : 0) - dayLerp) * 0.08;

    scene.background.copy(duskBg).lerp(dayBg, dayLerp);
    scene.fog.color.copy(scene.background);
    hemi.intensity = 0.78 + dayLerp * 0.85;
    keyLight.intensity = 2.15 + dayLerp * 0.95;
    copperGlow.intensity = 1.35 * (1 - dayLerp * 0.7);
    winMat.emissiveIntensity = (0.35 + currentP * 0.75) * (1 - dayLerp * 0.65);

    if (uiProg) uiProg.style.transform = 'scaleX(' + currentP.toFixed(4) + ')';

    // Phase 1 (0.00 -> 0.15): Old busted roof blasts apart & clears off the rafters!
    var tearT = Math.max(0, Math.min(1, currentP / 0.15));
    var showOld = !exploded && tearT < 0.98;
    oldRoofGroup.visible = showOld;
    if (showOld) {
      var eTear = easeInQuad(tearT);
      var sc = Math.max(0.01, 1 - tearT * 0.95);
      for (var k = 0; k < oldChunks.length; k++) {
        var ch = oldChunks[k];
        ch.mesh.position.set(
          ch.bx + ch.vx * eTear,
          ch.by + ch.vy * eTear,
          ch.bz + ch.vz * eTear
        );
        ch.mesh.rotation.set(
          ch.brx + ch.rx * eTear,
          ch.ry * eTear,
          ch.brz + ch.rz * eTear
        );
        ch.mesh.scale.setScalar(sc);
      }
    }

    // Phase 2 (0.14 -> 1.00): Assemble all 7 FORTIFIED layers smoothly
    var buildP = Math.max(0, Math.min(1, (currentP - 0.14) / 0.86));
    var scaled = buildP * 7;
    var idx = currentP < 0.12 ? 0 : Math.min(LAYERS.length - 1, Math.floor(scaled) + 1);
    updateHUD(idx);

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

    airflowGroup.visible = L7.visible && (scaled > 6.2 || exploded);
    if (airflowGroup.visible) {
      for (var p = 0; p < flowParticles.length; p++) {
        var fp = flowParticles[p];
        var t = (fp.phase + clock * 0.45) % 1;
        if (!fp.isExhaust) {
          fp.mesh.position.set(fp.side * (halfSpan + 0.55 - t * 0.85), eaveY - 0.35 + t * 0.45, fp.z);
          fp.mesh.rotation.z = fp.side * 0.85;
        } else {
          fp.mesh.position.set(fp.side * (0.14 + t * 0.22), peakY + 0.55 + t * 1.15, fp.z);
          fp.mesh.rotation.z = -fp.side * 0.15;
        }
      }
    }

    var seg = Math.min(LAYERS.length - 2, Math.floor(currentP * (LAYERS.length - 1)));
    var segT = currentP * (LAYERS.length - 1) - seg;
    var cA = LAYERS[seg].cam;
    var cB = LAYERS[seg + 1].cam;
    var az = cA.az + (cB.az - cA.az) * segT + userAz;
    var el = cA.el + (cB.el - cA.el) * segT + userEl;
    var dist = (cA.dist + (cB.dist - cA.dist) * segT) + explodeLerp * 3.3;
    var lookY = (cA.y + (cB.y - cA.y) * segT) + explodeLerp * 1.1;

    camera.position.set(
      Math.sin(az) * Math.cos(el) * dist,
      Math.sin(el) * dist + 1.2,
      Math.cos(az) * Math.cos(el) * dist
    );
    camera.lookAt(0, lookY, 0);

    renderer.render(scene, camera);
  }

  animate();
})();
