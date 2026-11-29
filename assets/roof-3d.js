/* ==========================================================================
   Wexley Roofing — Photorealistic Studio 3D Tear-Off -> 7-Layer FORTIFIED Roof
   PMREM Studio HDRI reflections, procedural PBR bump maps, Craftsman porch +
   tapered columns + recessed window sills, contact AO shadow, 24-piece
   tear-off blast, 6" gutters, airflow arrows & Daylight/Dusk lighting toggle.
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
      cam: { az: -0.58, el: 0.36, dist: 14.6, y: 1.45 }
    },
    {
      num: '01',
      short: 'Decking',
      spec: '5/8" CDX Plywood · 8d Ring-Shank @ 6" o.c.',
      title: 'Structural Decking & Ring-Shank Nails',
      body: 'Soft sheets get cut out and replaced. Re-nailing the deck with 8d ring-shank nails doubles wind uplift resistance over smooth nails.',
      cam: { az: -0.42, el: 0.44, dist: 14.0, y: 1.75 }
    },
    {
      num: '02',
      short: 'Ice & Water',
      spec: 'ASTM D1970 · Up to 95% Less Water Intrusion',
      title: 'Sealed Roof Deck (Ice & Water Shield)',
      body: 'Self-adhering polymer-modified bitumen membrane seals eaves, valleys, and panel seams around every nail shank if shingles ever blow off.',
      cam: { az: -0.16, el: 0.48, dist: 13.6, y: 1.95 }
    },
    {
      num: '03',
      short: 'Underlayment',
      spec: 'High-Tear Synthetic · 1" Button-Cap Nails',
      title: 'Breathable Synthetic Underlayment',
      body: 'Woven synthetic deck protection replaces fragile felt. Fastened with 1-inch button-cap nails so Alabama heat and wind never ripple or tear it.',
      cam: { az: 0.16, el: 0.46, dist: 13.7, y: 1.95 }
    },
    {
      num: '04',
      short: 'Metal & Gutters',
      spec: '26-Gauge Drip Edge · Flashing · 6" K-Style Gutters',
      title: 'Drip Edge, Flashing, Boots & Gutters',
      body: 'Most leaks start at the metal, not the shingle. Heavy 26-gauge drip edge, chimney counter-flashing, new pipe boots, and 6-inch seamless gutters lock down every edge.',
      cam: { az: 0.46, el: 0.38, dist: 13.0, y: 1.95 }
    },
    {
      num: '05',
      short: 'Starter Strip',
      spec: 'Factory Adhesive · Eave & Rake Lock-Down',
      title: 'Adhesive Perimeter Starter Course',
      body: 'High-tack starter strips run along every eave and gable rake so the first row of shingles bonds tight instead of peeling up in straight-line winds.',
      cam: { az: 0.66, el: 0.34, dist: 13.2, y: 1.85 }
    },
    {
      num: '06',
      short: 'Shingles',
      spec: 'UL 2218 Class 4 · 6-Nail High-Wind Pattern',
      title: 'Architectural Laminated Shingles',
      body: 'Dual-layer fiberglass-mat shingles with copper algae-fighting granules, installed in staggered courses with 6 nails per shingle in the reinforced zone.',
      cam: { az: 0.30, el: 0.38, dist: 13.8, y: 1.95 }
    },
    {
      num: '07',
      short: 'Ridge Vent',
      spec: 'TAS 100(A) Baffled Vent · Balanced Airflow',
      title: 'Continuous Ridge Vent & Attic Airflow',
      body: 'Cool air enters at the soffit eaves (blue) and pushes trapped 140°F+ attic heat out the baffled ridge vent (amber), extending shingle and deck life.',
      cam: { az: -0.46, el: 0.32, dist: 14.4, y: 1.85 }
    }
  ];

  // --- Renderer ---
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  var scene = new THREE.Scene();
  var duskBg = new THREE.Color(0x0b0e13);
  var dayBg = new THREE.Color(0x223041);
  scene.background = duskBg.clone();
  scene.fog = new THREE.FogExp2(0x0b0e13, 0.018);

  var camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);

  // --- Procedural Studio HDRI Environment Map (PMREMGenerator) ---
  function buildStudioEnv() {
    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x161d26);
    var topBox = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff1e0, side: THREE.DoubleSide })
    );
    topBox.position.set(0, 12, 0);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);
    var warmStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 8),
      new THREE.MeshBasicMaterial({ color: 0xffc794, side: THREE.DoubleSide })
    );
    warmStrip.position.set(14, 5, 8);
    warmStrip.lookAt(0, 0, 0);
    envScene.add(warmStrip);
    var coolStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshBasicMaterial({ color: 0x8fbce8, side: THREE.DoubleSide })
    );
    coolStrip.position.set(-14, 6, -8);
    coolStrip.lookAt(0, 0, 0);
    envScene.add(coolStrip);
    var rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }
  scene.environment = buildStudioEnv();

  // --- Lighting ---
  var hemi = new THREE.HemisphereLight(0xd8e8fa, 0x261d17, 0.65);
  scene.add(hemi);

  var keyLight = new THREE.DirectionalLight(0xffe6cc, 2.35);
  keyLight.position.set(11, 16, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 45;
  keyLight.shadow.camera.left = -12;
  keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.radius = 2.5;
  scene.add(keyLight);

  var rimLight = new THREE.DirectionalLight(0x88bce8, 0.95);
  rimLight.position.set(-11, 9, -9);
  scene.add(rimLight);

  var porchLight = new THREE.PointLight(0xffa95c, 2.2, 12);
  porchLight.position.set(0, 0.1, 4.8);
  scene.add(porchLight);

  // --- Procedural PBR Texture Pair Builder (Color + Bump) ---
  function makePBRPair(w, h, drawColor, drawBump, repX, repY) {
    var c1 = document.createElement('canvas'); c1.width = w; c1.height = h;
    drawColor(c1.getContext('2d'), w, h);
    var map = new THREE.CanvasTexture(c1);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repX || 1, repY || 1);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;

    var c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
    drawBump(c2.getContext('2d'), w, h);
    var bump = new THREE.CanvasTexture(c2);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    bump.repeat.set(repX || 1, repY || 1);
    bump.anisotropy = 8;
    return { map: map, bump: bump };
  }

  var brickPBR = makePBRPair(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#332f2b';
    ctx.fillRect(0, 0, w, h);
    var rows = 16, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * 32;
      for (var x = -64; x < w + 64; x += 64) {
        var s = (r * 19 + x * 7) % 24;
        ctx.fillStyle = 'rgb(' + (84 + s) + ',' + (52 + Math.floor(s * 0.6)) + ',' + (44 + Math.floor(s * 0.4)) + ')';
        ctx.fillRect(x + off + 3, r * rh + 3, 58, rh - 5);
      }
    }
  }, function (ctx, w, h) {
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, w, h);
    var rows = 16, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * 32;
      for (var x = -64; x < w + 64; x += 64) {
        ctx.fillStyle = '#d8d8d8';
        ctx.fillRect(x + off + 3, r * rh + 3, 58, rh - 5);
      }
    }
  }, 3.5, 1.8);

  var shinglePBR = makePBRPair(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(0, 0, w, h);
    var rows = 10, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh, off = (r % 2) * 44;
      for (var x = -88; x < w + 88; x += 88) {
        var shade = 34 + ((r * 23 + x * 11) % 22);
        ctx.fillStyle = 'rgb(' + shade + ',' + (shade + 4) + ',' + (shade + 9) + ')';
        ctx.fillRect(x + off + 2, y + 2, 84, rh - 4);
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.fillRect(x + off, y + rh - 7, 88, 7);
      }
    }
    for (var g = 0; g < 3600; g++) {
      ctx.fillStyle = g % 3 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.11)';
      ctx.fillRect((g * 73) % w, (g * 137) % h, 2, 2);
    }
  }, function (ctx, w, h) {
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 0, w, h);
    var rows = 10, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh, off = (r % 2) * 44;
      for (var x = -88; x < w + 88; x += 88) {
        var grad = ctx.createLinearGradient(0, y, 0, y + rh);
        grad.addColorStop(0, '#707070');
        grad.addColorStop(0.82, '#e8e8e8');
        grad.addColorStop(1, '#181818');
        ctx.fillStyle = grad;
        ctx.fillRect(x + off + 2, y + 1, 84, rh - 2);
      }
    }
  }, 3.2, 2.2);

  var oldPBR = makePBRPair(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#4a433b';
    ctx.fillRect(0, 0, w, h);
    var rows = 8, rh = h / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh, off = (r % 2) * 32;
      for (var x = -64; x < w + 64; x += 68) {
        var seed = (r * 31 + x * 13) % 29;
        if (seed === 7 || seed === 19) {
          ctx.fillStyle = '#221c16';
          ctx.fillRect(x + off, y, 64, rh);
          continue;
        }
        var b = 64 + (seed % 26);
        ctx.fillStyle = 'rgb(' + (b + 12) + ',' + (b + 4) + ',' + (b - 6) + ')';
        ctx.fillRect(x + off + 2, y + 2, 62, rh - 4);
        ctx.fillStyle = seed % 3 === 0 ? 'rgba(42, 66, 34, 0.62)' : 'rgba(18, 14, 10, 0.56)';
        ctx.fillRect(x + off, y + rh - 9, 66, 9);
      }
    }
    for (var s = 0; s < 14; s++) {
      var sx = (s * 43) % w;
      var grad = ctx.createLinearGradient(sx, 0, sx, h);
      grad.addColorStop(0, 'rgba(18, 22, 16, 0.52)');
      grad.addColorStop(1, 'rgba(18, 22, 16, 0.04)');
      ctx.fillStyle = grad;
      ctx.fillRect(sx, 0, 14 + (s % 18), h);
    }
  }, function (ctx, w, h) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 600; i++) {
      ctx.fillStyle = i % 2 ? '#e0e0e0' : '#252525';
      ctx.fillRect((i * 59) % w, (i * 97) % h, 18, 10);
    }
  }, 2, 2);

  var woodPBR = makePBRPair(512, 512, function (ctx, w, h) {
    ctx.fillStyle = '#c89e70';
    ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(95,62,32,0.14)' : 'rgba(245,218,180,0.10)';
      ctx.fillRect(0, (i / 120) * h, w, 2 + (i % 4));
    }
    ctx.strokeStyle = 'rgba(60,38,18,0.52)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(w / 2 + 2, 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(2, h / 2 + 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(w / 2 + 2, h / 2 + 2, w / 2 - 4, h / 2 - 4);
    ctx.fillStyle = '#4a4e57';
    for (var x = 16; x < w; x += 48) {
      ctx.beginPath(); ctx.arc(x, 12, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, h / 2 + 12, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }, function (ctx, w, h) {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 ? '#a8a8a8' : '#787878';
      ctx.fillRect(0, (i / 120) * h, w, 3);
    }
  }, 3, 2);

  var synthPBR = makePBRPair(256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#2c4660';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(180,210,240,0.14)';
    ctx.lineWidth = 1;
    for (var i = 0; i < w; i += 10) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    ctx.fillStyle = '#e27a38';
    for (var y = 32; y < h; y += 64) {
      for (var x = 32; x < w; x += 64) {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, function (ctx, w, h) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    for (var y = 32; y < h; y += 64) {
      for (var x = 32; x < w; x += 64) {
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, 4, 3);

  var aoCanvas = document.createElement('canvas');
  aoCanvas.width = 512; aoCanvas.height = 512;
  var aoCtx = aoCanvas.getContext('2d');
  var aoGrad = aoCtx.createRadialGradient(256, 256, 40, 256, 256, 250);
  aoGrad.addColorStop(0, 'rgba(0,0,0,0.72)');
  aoGrad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  aoGrad.addColorStop(1, 'rgba(0,0,0,0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 512, 512);
  var aoTex = new THREE.CanvasTexture(aoCanvas);

  // --- Studio Stage ---
  var root = new THREE.Group();
  scene.add(root);

  var groundFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x10151d, roughness: 0.92, metalness: 0.05 })
  );
  groundFloor.rotation.x = -Math.PI / 2;
  groundFloor.position.y = -1.84;
  groundFloor.receiveShadow = true;
  root.add(groundFloor);

  var contactAO = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 16),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })
  );
  contactAO.rotation.x = -Math.PI / 2;
  contactAO.position.y = -1.825;
  root.add(contactAO);

  // --- Architectural Craftsman House ---
  var W = 6.8, L = 7.6, wallH = 2.65;
  var wallY = -1.82 + wallH / 2;
  var eaveY = -1.82 + wallH;
  var pitch = 0.56;
  var halfSpan = W / 2 + 0.58;
  var slopeLen = halfSpan / Math.cos(pitch);
  var peakRise = halfSpan * Math.tan(pitch);
  var peakY = eaveY + peakRise;

  var houseGroup = new THREE.Group();
  root.add(houseGroup);

  var wallMat = new THREE.MeshStandardMaterial({
    map: brickPBR.map, bumpMap: brickPBR.bump, bumpScale: 0.045,
    roughness: 0.86, metalness: 0.04
  });
  var trimMat = new THREE.MeshStandardMaterial({ color: 0xe4dfd5, roughness: 0.62, metalness: 0.04 });
  var stoneMat = new THREE.MeshStandardMaterial({ color: 0x383e46, roughness: 0.9, metalness: 0.05 });

  var foundation = new THREE.Mesh(new THREE.BoxGeometry(W + 0.22, 0.36, L + 0.22), stoneMat);
  foundation.position.y = -1.64;
  foundation.receiveShadow = true;
  houseGroup.add(foundation);

  var walls = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, L), wallMat);
  walls.position.y = wallY;
  walls.castShadow = true;
  walls.receiveShadow = true;
  houseGroup.add(walls);

  var fasciaBand = new THREE.Mesh(new THREE.BoxGeometry(W + 0.18, 0.15, L + 0.18), trimMat);
  fasciaBand.position.y = eaveY - 0.06;
  houseGroup.add(fasciaBand);

  // Craftsman Front Porch Deck, Steps & Tapered Columns
  var porchDeck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.26, 1.45), stoneMat);
  porchDeck.position.set(0, -1.69, L / 2 + 0.72);
  porchDeck.receiveShadow = true;
  houseGroup.add(porchDeck);
  var porchStep = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.45), stoneMat);
  porchStep.position.set(0, -1.75, L / 2 + 1.62);
  houseGroup.add(porchStep);
  [-1.95, 1.95].forEach(function (cx) {
    var pier = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.42), wallMat);
    pier.position.set(cx, -1.12, L / 2 + 1.2);
    pier.castShadow = true;
    houseGroup.add(pier);
    var col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.5, 12), trimMat);
    col.position.set(cx, 0.1, L / 2 + 1.2);
    col.castShadow = true;
    houseGroup.add(col);
  });
  var porchBeam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 0.28), trimMat);
  porchBeam.position.set(0, eaveY - 0.08, L / 2 + 1.2);
  houseGroup.add(porchBeam);

  var doorMat = new THREE.MeshStandardMaterial({ color: 0x3b261a, roughness: 0.55 });
  var door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.05, 0.12), doorMat);
  door.position.set(0, -0.58, L / 2 + 0.02);
  houseGroup.add(door);
  var doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.2, 0.08), trimMat);
  doorFrame.position.set(0, -0.55, L / 2 + 0.01);
  houseGroup.add(doorFrame);

  var gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0);
  gableShape.lineTo(W / 2, 0);
  gableShape.lineTo(0, (W / 2) * Math.tan(pitch));
  gableShape.closePath();
  var gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  var gableMat = new THREE.MeshStandardMaterial({ color: 0x262f3b, roughness: 0.8 });
  var gFront = new THREE.Mesh(gableGeo, gableMat);
  gFront.position.set(0, eaveY, L / 2 - 0.24);
  houseGroup.add(gFront);
  var gBack = new THREE.Mesh(gableGeo, gableMat);
  gBack.position.set(0, eaveY, -L / 2);
  houseGroup.add(gBack);

  var winMat = new THREE.MeshStandardMaterial({
    color: 0xffd5a6, emissive: 0xe27a38, emissiveIntensity: 0.7,
    roughness: 0.08, metalness: 0.25
  });
  var frameMat = new THREE.MeshStandardMaterial({ color: 0x12161d, roughness: 0.5 });
  [[-2.05, L / 2 + 0.02], [2.05, L / 2 + 0.02], [-1.85, -L / 2 - 0.02], [1.85, -L / 2 - 0.02]].forEach(function (pos) {
    var wf = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.4, 0.08), trimMat);
    wf.position.set(pos[0], wallY + 0.12, pos[1]);
    houseGroup.add(wf);
    var sill = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 0.16), trimMat);
    sill.position.set(pos[0], wallY - 0.6, pos[1] + (pos[1] > 0 ? 0.04 : -0.04));
    houseGroup.add(sill);
    var wg = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.18, 0.1), winMat);
    wg.position.set(pos[0], wallY + 0.12, pos[1]);
    houseGroup.add(wg);
    var mV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.18, 0.12), frameMat);
    mV.position.set(pos[0], wallY + 0.12, pos[1]);
    houseGroup.add(mV);
    var mH = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.045, 0.12), frameMat);
    mH.position.set(pos[0], wallY + 0.12, pos[1]);
    houseGroup.add(mH);
  });

  var chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.65, 0.95), wallMat);
  chimney.position.set(1.55, eaveY + 1.38, -1.3);
  chimney.castShadow = true;
  houseGroup.add(chimney);
  var crown = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.15, 1.12), trimMat);
  crown.position.set(1.55, eaveY + 3.22, -1.3);
  houseGroup.add(crown);
  var flue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 0.55), frameMat);
  flue.position.set(1.55, eaveY + 3.4, -1.3);
  houseGroup.add(flue);

  var timberMat = new THREE.MeshStandardMaterial({
    map: woodPBR.map, bumpMap: woodPBR.bump, bumpScale: 0.02, roughness: 0.78
  });
  var ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, L + 0.95), timberMat);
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

  // --- OLD BUSTED ROOF ---
  var oldRoofGroup = new THREE.Group();
  root.add(oldRoofGroup);
  var oldChunks = [];
  var oldMat = new THREE.MeshStandardMaterial({
    map: oldPBR.map, bumpMap: oldPBR.bump, bumpScale: 0.06, roughness: 0.95, metalness: 0.02
  });
  var tarpMat = new THREE.MeshStandardMaterial({ color: 0x26588c, roughness: 0.52, metalness: 0.08 });
  var cols = 3, zRows = 4;
  var chunkSpan = (slopeLen + 0.1) / cols;
  var chunkLen = (L + 0.95) / zRows;

  [-1, 1].forEach(function (side) {
    for (var c = 0; c < cols; c++) {
      for (var zr = 0; zr < zRows; zr++) {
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
        var warpZ = -side * pitch + ((c + zr) % 2 === 0 ? 0.032 : -0.025);
        var warpX = ((c * 3 + zr) % 3 - 1) * 0.02;

        mesh.position.set(baseX, baseY, baseZ);
        mesh.rotation.set(warpX, 0, warpZ);
        mesh.castShadow = true;
        oldRoofGroup.add(mesh);

        oldChunks.push({
          mesh: mesh, bx: baseX, by: baseY, bz: baseZ, brx: warpX, brz: warpZ,
          vx: side * (2.6 + c * 1.1 + ((zr * 7) % 3) * 0.6),
          vy: 3.4 + ((c + zr) % 3) * 1.3,
          vz: (zr - 1.5) * 1.6,
          rx: (zr - 1.5) * 1.8, ry: side * (1.2 + c * 0.7), rz: side * (-2.2 - c * 0.8)
        });
      }
    }
    var oldGutter = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, L + 0.9),
      new THREE.MeshStandardMaterial({ color: 0x615a52, roughness: 0.85, metalness: 0.35 })
    );
    var gx = side * (halfSpan + 0.22), gy = eaveY - 0.28;
    oldGutter.position.set(gx, gy, 0);
    oldGutter.rotation.set(side * 0.07, 0, side * 0.18);
    oldRoofGroup.add(oldGutter);
    oldChunks.push({
      mesh: oldGutter, bx: gx, by: gy, bz: 0, brx: side * 0.07, brz: side * 0.18,
      vx: side * 5.2, vy: -1.8, vz: 0.6, rx: 0.9, ry: side * 0.7, rz: side * -2.8
    });
  });

  function makeSlopeLayer(thickness, material, lenExtra, spanExtra, yOffset) {
    var g = new THREE.Group();
    var len = L + 0.95 + (lenExtra || 0);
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

  var L1 = makeSlopeLayer(0.11, new THREE.MeshStandardMaterial({ map: woodPBR.map, bumpMap: woodPBR.bump, bumpScale: 0.025, roughness: 0.76 }), 0, 0, 0.06);
  root.add(L1);
  layerGroups.push({ group: L1, drop: 2.2, explodeY: 0.55 });

  var L2 = new THREE.Group();
  var iceMat = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.24, metalness: 0.18 });
  var iceTapeMat = new THREE.MeshStandardMaterial({ color: 0x202731, roughness: 0.2, metalness: 0.24 });
  [-1, 1].forEach(function (side) {
    var eaveStrip = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.035, L + 0.96), iceMat);
    var frac = 0.82;
    eaveStrip.position.set(side * (halfSpan * frac) + side * Math.sin(pitch) * 0.14, eaveY + peakRise * (1 - frac) + Math.cos(pitch) * 0.14, 0);
    eaveStrip.rotation.z = -side * pitch;
    L2.add(eaveStrip);
    var seamStrip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, L + 0.96), iceTapeMat);
    seamStrip.position.set(side * (halfSpan * 0.42) + side * Math.sin(pitch) * 0.14, eaveY + peakRise * 0.58 + Math.cos(pitch) * 0.14, 0);
    seamStrip.rotation.z = -side * pitch;
    L2.add(seamStrip);
  });
  root.add(L2);
  layerGroups.push({ group: L2, drop: 2.4, explodeY: 1.15 });

  var L3 = makeSlopeLayer(0.04, new THREE.MeshStandardMaterial({ map: synthPBR.map, bumpMap: synthPBR.bump, bumpScale: 0.02, roughness: 0.68 }), 0.02, 0.02, 0.19);
  root.add(L3);
  layerGroups.push({ group: L3, drop: 2.6, explodeY: 1.85 });

  var L4 = new THREE.Group();
  var copperMat = new THREE.MeshStandardMaterial({ color: 0xe08444, roughness: 0.22, metalness: 0.88 });
  var gutterMat = new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.34, metalness: 0.72 });
  [-1, 1].forEach(function (side) {
    var drip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, L + 1.02), copperMat);
    drip.position.set(side * (halfSpan + 0.04), eaveY + 0.08, 0);
    L4.add(drip);
    [-1, 1].forEach(function (zSide) {
      var rake = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.06, 0.06, 0.16), copperMat);
      rake.position.set(side * (halfSpan / 2) + side * Math.sin(pitch) * 0.24, eaveY + peakRise / 2 + Math.cos(pitch) * 0.24, zSide * ((L + 0.96) / 2));
      rake.rotation.z = -side * pitch;
      L4.add(rake);
    });
    var gutter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, L + 1.08), gutterMat);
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
  var bootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 24), copperMat);
  bootBase.position.set(-1.35, eaveY + 1.55, 1.4);
  L4.add(bootBase);
  var pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 18), new THREE.MeshStandardMaterial({ color: 0x252b34, roughness: 0.4, metalness: 0.4 }));
  pipe.position.set(-1.35, eaveY + 1.82, 1.4);
  L4.add(pipe);
  root.add(L4);
  layerGroups.push({ group: L4, drop: 2.5, explodeY: 2.55 });

  var L5 = new THREE.Group();
  var starterMat = new THREE.MeshStandardMaterial({ color: 0x1b212b, roughness: 0.62 });
  [-1, 1].forEach(function (side) {
    var st = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.045, L + 0.98), starterMat);
    var frac = 0.92;
    st.position.set(side * (halfSpan * frac) + side * Math.sin(pitch) * 0.27, eaveY + peakRise * (1 - frac) + Math.cos(pitch) * 0.27, 0);
    st.rotation.z = -side * pitch;
    L5.add(st);
  });
  root.add(L5);
  layerGroups.push({ group: L5, drop: 2.4, explodeY: 3.15 });

  var L6 = makeSlopeLayer(0.12, new THREE.MeshStandardMaterial({
    map: shinglePBR.map, bumpMap: shinglePBR.bump, bumpScale: 0.055,
    roughness: 0.82, metalness: 0.08
  }), 0.06, 0.06, 0.34);
  root.add(L6);
  layerGroups.push({ group: L6, drop: 2.9, explodeY: 3.9 });

  var L7 = new THREE.Group();
  var ventCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, L + 0.4),
    new THREE.MeshStandardMaterial({ color: 0x151921, roughness: 0.55 })
  );
  ventCore.position.set(0, peakY + 0.34, 0);
  L7.add(ventCore);
  var capMat = new THREE.MeshStandardMaterial({
    map: shinglePBR.map, bumpMap: shinglePBR.bump, bumpScale: 0.03,
    color: 0x404854, roughness: 0.72, metalness: 0.1
  });
  [-1, 1].forEach(function (side) {
    var capSide = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.075, L + 1.0), capMat);
    capSide.position.set(side * 0.17, peakY + 0.42, 0);
    capSide.rotation.z = -side * (pitch * 0.85);
    capSide.castShadow = true;
    L7.add(capSide);
  });

  var airflowGroup = new THREE.Group();
  var flowParticles = [];
  var coolMat = new THREE.MeshBasicMaterial({ color: 0x52b9ff, transparent: true, opacity: 0.88 });
  var warmMat = new THREE.MeshBasicMaterial({ color: 0xf59e56, transparent: true, opacity: 0.92 });
  var arrowGeo = new THREE.ConeGeometry(0.11, 0.32, 10);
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

  // --- UI & Controls ---
  var uiNum = document.getElementById('ra-num');
  var uiSpec = document.getElementById('ra-spec');
  var uiTitle = document.getElementById('ra-title');
  var uiBody = document.getElementById('ra-body');
  var uiProg = document.getElementById('ra-prog');
  var explodeBtn = document.getElementById('ra-explode');
  var lightBtn = document.getElementById('ra-light');
  var dots = Array.from(document.querySelectorAll('[data-ra-step]'));

  var targetP = 0, currentP = reduceMotion ? 1 : 0;
  var exploded = false, explodeLerp = 0;
  var dayMode = false, dayLerp = 0;
  var activeIdx = -1, clock = 0;
  var dragActive = false, dragX = 0, dragY = 0, userAz = 0, userEl = 0;

  canvas.addEventListener('pointerdown', function (e) {
    dragActive = true; dragX = e.clientX; dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragActive) return;
    userAz -= (e.clientX - dragX) * 0.0065;
    userEl = Math.max(-0.22, Math.min(0.45, userEl + (e.clientY - dragY) * 0.004));
    dragX = e.clientX; dragY = e.clientY;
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
    dots.forEach(function (d, i) { d.setAttribute('aria-current', i === idx ? 'step' : 'false'); });
  }

  function animate() {
    requestAnimationFrame(animate);
    clock += 0.012;

    currentP = reduceMotion ? targetP : (currentP + (targetP - currentP) * 0.1);
    explodeLerp += ((exploded ? 1 : 0) - explodeLerp) * 0.1;
    dayLerp += ((dayMode ? 1 : 0) - dayLerp) * 0.08;

    scene.background.copy(duskBg).lerp(dayBg, dayLerp);
    scene.fog.color.copy(scene.background);
    hemi.intensity = 0.65 + dayLerp * 0.9;
    keyLight.intensity = 2.35 + dayLerp * 0.85;
    porchLight.intensity = 2.2 * (1 - dayLerp * 0.65);
    winMat.emissiveIntensity = (0.4 + currentP * 0.7) * (1 - dayLerp * 0.65);

    if (uiProg) uiProg.style.transform = 'scaleX(' + currentP.toFixed(4) + ')';

    var tearT = Math.max(0, Math.min(1, currentP / 0.15));
    var showOld = !exploded && tearT < 0.98;
    oldRoofGroup.visible = showOld;
    if (showOld) {
      var eTear = easeInQuad(tearT);
      var sc = Math.max(0.01, 1 - tearT * 0.95);
      for (var k = 0; k < oldChunks.length; k++) {
        var ch = oldChunks[k];
        ch.mesh.position.set(ch.bx + ch.vx * eTear, ch.by + ch.vy * eTear, ch.bz + ch.vz * eTear);
        ch.mesh.rotation.set(ch.brx + ch.rx * eTear, ch.ry * eTear, ch.brz + ch.rz * eTear);
        ch.mesh.scale.setScalar(sc);
      }
    }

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
    var cA = LAYERS[seg].cam, cB = LAYERS[seg + 1].cam;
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
