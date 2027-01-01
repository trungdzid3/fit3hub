/* Studio-Grade Three.js + ThreeUI 3D Galaxy Fit 3
 * Upgrades: 6-panel PMREM lightbox HDRI, 2.5D Fresnel specular sweep glass,
 * dynamic AMOLED bounce light, mode-reactive GLSL silk backdrop, dual orbital rings
 * with orbiting energy node, soft-bokeh GPU shader particles, inertial 360° drag + dblclick reset.
 */
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FINISHES = {
    silver: { body: 0xe9edf3, strap: 0xf2f4f8, keeper: 0xe6eaf2, metalness: 0.86, roughness: 0.2 },
    graphite: { body: 0x2c3340, strap: 0x1d2330, keeper: 0x151a23, metalness: 0.82, roughness: 0.26 },
    rose: { body: 0xe8c7be, strap: 0xf5dfd9, keeper: 0xebd0c9, metalness: 0.78, roughness: 0.23 }
  };

  var MODE_ACCENTS = {
    map: 0x3b82f6,
    hud: 0xf59e0b,
    chat: 0x0ea5e9,
    totp: 0x10b981,
    apps: 0x6366f1
  };

  function currentDocTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function createRoundedRectShape(w, h, r) {
    var s = new THREE.Shape();
    var hw = w / 2;
    var hh = h / 2;
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  function createSoftShadowTexture(alphaCenter) {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    g.addColorStop(0, "rgba(2, 6, 23, " + alphaCenter + ")");
    g.addColorStop(0.5, "rgba(2, 6, 23, " + (alphaCenter * 0.36).toFixed(3) + ")");
    g.addColorStop(1, "rgba(2, 6, 23, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  /* 6-panel studio lightbox HDRI for crisp chamfered aluminum specular reflections */
  function buildProceduralEnvTexture(pmrem, theme) {
    var envScene = new THREE.Scene();
    var isDark = theme === "dark";
    envScene.background = new THREE.Color(isDark ? 0x060b14 : 0xeef3f9);

    function addPanel(w, h, color, x, y, z, rx, ry, intensity) {
      var geo = new THREE.PlaneGeometry(w, h);
      var mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide
      });
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, 0);
      envScene.add(m);
    }

    if (isDark) {
      addPanel(16, 6, 0xffffff, 0, 9, 4, Math.PI / 2.2, 0, 2.7);
      addPanel(5, 14, 0x22d3ee, -9, 1, 2.5, 0, Math.PI / 2.1, 3.0);
      addPanel(5, 14, 0x3b82f6, 9, -0.5, 1.5, 0, -Math.PI / 2.1, 2.6);
      addPanel(12, 2.5, 0xe0f2fe, 0, 2.5, -9, 0, 0, 2.2);
      addPanel(12, 4, 0x94a3b8, 0, -8, 4.5, -Math.PI / 2.4, 0, 1.15);
      addPanel(4, 10, 0x818cf8, 5, 5, -6, 0.3, -2.5, 1.8);
    } else {
      addPanel(18, 8, 0xffffff, 0, 9.5, 4, Math.PI / 2.2, 0, 2.9);
      addPanel(8, 13, 0xfff8eb, -9.5, 2, 4, 0, Math.PI / 2.3, 2.25);
      addPanel(8, 13, 0xdbeafe, 9.5, 1, 3, 0, -Math.PI / 2.3, 2.2);
      addPanel(14, 3, 0xffffff, 0, 3, -9, 0, 0, 2.1);
      addPanel(14, 5, 0xf1f5f9, 0, -8, 5.5, -Math.PI / 2.4, 0, 1.55);
      addPanel(5, 10, 0xe0f2fe, -6, 6, -6, 0.25, 2.4, 1.6);
    }

    var rt = pmrem.fromScene(envScene, 0.035);
    envScene.traverse(function (obj) {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
    return rt;
  }

  /* GLSL Volumetric Silk + Caustic Backdrop Shader (reacts to mode, theme, mouse & time) */
  function createCausticBackdrop() {
    var uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color(0xbfdbfe) },
      uColorB: { value: new THREE.Color(0xe0f2fe) },
      uAccent: { value: new THREE.Color(MODE_ACCENTS.map) },
      uAlpha: { value: 0.44 }
    };

    var vert = [
      "varying vec2 vUv;",
      "void main() {",
      "  vUv = uv;",
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
      "}"
    ].join("\n");

    var frag = [
      "uniform float uTime;",
      "uniform vec2 uMouse;",
      "uniform vec3 uColorA;",
      "uniform vec3 uColorB;",
      "uniform vec3 uAccent;",
      "uniform float uAlpha;",
      "varying vec2 vUv;",
      "void main() {",
      "  vec2 p = vUv - 0.5 - uMouse * 0.07;",
      "  float r = length(p * vec2(1.0, 0.92));",
      "  float w1 = sin(p.x * 5.2 + uTime * 0.42 + cos(p.y * 4.2 - uTime * 0.30));",
      "  float w2 = cos(p.y * 6.4 - uTime * 0.34 + sin(p.x * 3.6 + uTime * 0.24));",
      "  float ribbon = pow(clamp(0.5 + 0.5 * sin((p.x * 1.4 - p.y * 1.1) * 7.5 + uTime * 0.55 + w1 * 0.8), 0.0, 1.0), 3.0);",
      "  float silk = clamp(0.5 + 0.3 * w1 + 0.2 * w2, 0.0, 1.0);",
      "  vec3 baseCol = mix(uColorA, uColorB, silk);",
      "  vec3 col = mix(baseCol, uAccent, ribbon * 0.42);",
      "  float vignette = smoothstep(0.58, 0.06, r);",
      "  float alpha = vignette * (0.28 + 0.56 * silk + 0.22 * ribbon) * uAlpha;",
      "  gl_FragColor = vec4(col, alpha);",
      "}"
    ].join("\n");

    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false
    });
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 8.8), mat);
    mesh.position.set(0, 0.1, -2.9);
    return { mesh: mesh, uniforms: uniforms };
  }

  /* 2.5D Fresnel Edge + Specular Sweep Cover Glass (keeps AMOLED text razor-sharp) */
  function createCoverGlassShader() {
    var uniforms = {
      uTilt: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(MODE_ACCENTS.map) },
      uStrength: { value: 0.24 }
    };

    var vert = [
      "varying vec2 vUv;",
      "varying vec3 vNormalView;",
      "varying vec3 vViewPos;",
      "void main() {",
      "  vUv = uv;",
      "  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);",
      "  vViewPos = -mvPos.xyz;",
      "  vNormalView = normalize(normalMatrix * normal);",
      "  gl_Position = projectionMatrix * mvPos;",
      "}"
    ].join("\n");

    var frag = [
      "uniform vec2 uTilt;",
      "uniform float uTime;",
      "uniform vec3 uAccent;",
      "uniform float uStrength;",
      "varying vec2 vUv;",
      "varying vec3 vNormalView;",
      "varying vec3 vViewPos;",
      "void main() {",
      "  vec3 N = normalize(vNormalView);",
      "  vec3 V = normalize(vViewPos);",
      "  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);",
      "  vec2 edge = abs(vUv - 0.5) * 2.0;",
      "  float rim = smoothstep(0.76, 1.0, max(edge.x, edge.y));",
      "  float sweepPos = vUv.x * 0.72 + vUv.y * 0.45 - 0.58 - uTilt.x * 0.42 - uTilt.y * 0.28;",
      "  float sweep = exp(-pow(sweepPos * 6.8, 2.0)) * 0.22;",
      "  float soft = exp(-pow((sweepPos + 0.16) * 3.0, 2.0)) * 0.06;",
      "  float alpha = clamp((sweep + soft + rim * 0.16 + fresnel * 0.28) * uStrength, 0.0, 0.34);",
      "  vec3 col = mix(vec3(1.0), uAccent, rim * 0.38);",
      "  gl_FragColor = vec4(col, alpha);",
      "}"
    ].join("\n");

    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    return { material: mat, uniforms: uniforms };
  }

  /* Custom circular bokeh GPU particle shader (smooth glowing circles instead of harsh squares) */
  function createBokehParticles(count) {
    var pos = new Float32Array(count * 3);
    var sizes = new Float32Array(count);
    var phases = new Float32Array(count);

    for (var m = 0; m < count; m++) {
      var ang = (m / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      var rad = 2.0 + Math.random() * 1.65;
      pos[m * 3] = Math.cos(ang) * rad;
      pos[m * 3 + 1] = (Math.random() - 0.5) * 4.5;
      pos[m * 3 + 2] = -1.0 + (Math.random() - 0.5) * 2.5;
      sizes[m] = 6.0 + Math.random() * 11.0;
      phases[m] = Math.random() * Math.PI * 2;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    var uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uColor: { value: new THREE.Color(MODE_ACCENTS.map) },
      uOpacity: { value: 0.34 }
    };

    var vert = [
      "attribute float aSize;",
      "attribute float aPhase;",
      "uniform float uTime;",
      "uniform float uPixelRatio;",
      "varying float vAlpha;",
      "void main() {",
      "  vec3 p = position;",
      "  p.y += sin(uTime * 0.65 + aPhase) * 0.14;",
      "  p.x += cos(uTime * 0.45 + aPhase) * 0.08;",
      "  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);",
      "  gl_PointSize = aSize * uPixelRatio * (5.2 / max(1.0, -mvPos.z));",
      "  vAlpha = 0.45 + 0.55 * sin(uTime * 1.15 + aPhase * 2.0);",
      "  gl_Position = projectionMatrix * mvPos;",
      "}"
    ].join("\n");

    var frag = [
      "uniform vec3 uColor;",
      "uniform float uOpacity;",
      "varying float vAlpha;",
      "void main() {",
      "  float d = length(gl_PointCoord - vec2(0.5));",
      "  if (d > 0.5) discard;",
      "  float core = smoothstep(0.5, 0.05, d);",
      "  float alpha = pow(core, 1.9) * vAlpha * uOpacity;",
      "  gl_FragColor = vec4(uColor, alpha);",
      "}"
    ].join("\n");

    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    return { points: new THREE.Points(geo, mat), uniforms: uniforms };
  }

  /* Continuous seamless curved silicone band extruded across width */
  function buildSeamlessStrap(dir, strapMat, keeperMat) {
    var group = new THREE.Group();
    var pts = 24;
    var outer = [];
    var inner = [];

    for (var i = 0; i <= pts; i++) {
      var u = i / pts;
      var angle = u * 1.18;
      var yBase = 1.44 + Math.sin(angle) * 1.24;
      var zBase = -0.02 - (1 - Math.cos(angle)) * 1.18;
      var thickness = 0.145 * (1 - u * 0.24);

      var oy = yBase + Math.sin(angle) * (thickness * 0.5);
      var oz = zBase + Math.cos(angle) * (thickness * 0.5);
      var iy = yBase - Math.sin(angle) * (thickness * 0.5);
      var iz = zBase - Math.cos(angle) * (thickness * 0.5);

      if (u < 0.08) {
        var blend = u / 0.08;
        oy = yBase + Math.sin(angle) * (thickness * 0.5) * blend;
        iy = yBase - Math.sin(angle) * (thickness * 0.5) * blend;
        oz = zBase + thickness * 0.5;
        iz = zBase - thickness * 0.5;
      }
      outer.push(new THREE.Vector2(oz, dir * oy));
      inner.push(new THREE.Vector2(iz, dir * iy));
    }

    var shape = new THREE.Shape();
    shape.moveTo(outer[0].x, outer[0].y);
    for (var a = 1; a < outer.length; a++) {
      shape.lineTo(outer[a].x, outer[a].y);
    }
    for (var b = inner.length - 1; b >= 0; b--) {
      shape.lineTo(inner[b].x, inner[b].y);
    }
    shape.closePath();

    var width = 1.08;
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.032,
      bevelSegments: 5,
      curveSegments: 24
    });
    geo.translate(0, 0, -width / 2);
    var mesh = new THREE.Mesh(geo, strapMat);
    mesh.rotation.y = Math.PI / 2;
    group.add(mesh);

    if (dir === -1) {
      var kShape = createRoundedRectShape(1.18, 0.22, 0.06);
      var kGeo = new THREE.ExtrudeGeometry(kShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3
      });
      kGeo.center();
      var keeper = new THREE.Mesh(kGeo, keeperMat);
      keeper.position.set(0, -2.18, -0.34);
      keeper.rotation.x = -0.58;
      group.add(keeper);
    }

    return group;
  }

  function mountFallbackWatch(stage) {
    var demo = window.Fit3WatchDemo;
    if (!demo || !stage) return;
    stage.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.className = "watch-fallback";
    var inner = document.createElement("div");
    inner.className = "watch-fallback-inner";
    inner.appendChild(demo.canvas);
    wrap.appendChild(inner);
    stage.appendChild(wrap);

    function tickFallback() {
      demo.update();
      requestAnimationFrame(tickFallback);
    }
    requestAnimationFrame(tickFallback);
  }

  function initWatchScene() {
    var stage = document.getElementById("threeui-watch");
    var demo = window.Fit3WatchDemo;
    if (!stage || !demo) return;

    if (typeof THREE === "undefined") {
      mountFallbackWatch(stage);
      return;
    }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (err) {
      mountFallbackWatch(stage);
      return;
    }

    var width = stage.clientWidth || 440;
    var height = stage.clientHeight || 484;
    var pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    if ("outputEncoding" in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    stage.innerHTML = "";
    stage.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 7.6);

    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var envRT = null;

    // 1. Mode-reactive GLSL volumetric silk backdrop
    var caustic = createCausticBackdrop();
    scene.add(caustic.mesh);

    // 2. Studio lighting + dynamic AMOLED screen bounce light
    var hemi = new THREE.HemisphereLight(0xffffff, 0xdbeafe, 1.15);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xffffff, 1.18);
    keyLight.position.set(4.5, 6, 7);
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.65);
    fillLight.position.set(-5, 2, 4);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
    rimLight.position.set(0, 4, -6);
    scene.add(rimLight);

    var bounceLight = new THREE.PointLight(MODE_ACCENTS.map, 0.95, 7.5);
    bounceLight.position.set(0, 0.1, 2.35);
    scene.add(bounceLight);

    // 3. Soft grounded shadow plane
    var shadowMat = new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(0.24),
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    var shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.55), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -2.6, -0.2);
    scene.add(shadowPlane);

    // 4. Dual orbital telemetry rings + orbiting energy node
    var haloMatA = new THREE.MeshBasicMaterial({
      color: MODE_ACCENTS.map,
      transparent: true,
      opacity: 0.22
    });
    var haloRingA = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.011, 12, 112), haloMatA);
    haloRingA.rotation.x = 1.12;
    haloRingA.rotation.y = 0.24;
    haloRingA.position.set(0, 0.05, -0.6);
    scene.add(haloRingA);

    var haloMatB = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14
    });
    var haloRingB = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.008, 10, 112), haloMatB);
    haloRingB.rotation.x = 1.38;
    haloRingB.rotation.y = -0.34;
    haloRingB.position.set(0, 0.05, -0.82);
    scene.add(haloRingB);

    var orbNodeMat = new THREE.MeshBasicMaterial({ color: MODE_ACCENTS.map });
    var orbNode = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), orbNodeMat);
    orbNode.position.set(2.38, 0, 0);
    haloRingA.add(orbNode);

    // 5. Soft-bokeh GPU shader particle field (56 particles)
    var bokeh = createBokehParticles(56);
    scene.add(bokeh.points);

    var watchGroup = new THREE.Group();
    scene.add(watchGroup);

    // 6. Chamfered aluminum body (Galaxy Fit 3 exact silhouette)
    var bodyShape = createRoundedRectShape(1.92, 3.04, 0.36);
    var bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.30,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 10,
      curveSegments: 28
    });
    bodyGeo.center();

    var bodyMat = new THREE.MeshStandardMaterial({
      color: FINISHES.silver.body,
      metalness: FINISHES.silver.metalness,
      roughness: FINISHES.silver.roughness,
      envMapIntensity: 1.3
    });
    watchGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

    // Thin matte black inner bezel
    var bezelShape = createRoundedRectShape(1.80, 2.86, 0.28);
    var bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
      curveSegments: 24
    });
    bezelGeo.center();
    var bezelMesh = new THREE.Mesh(
      bezelGeo,
      new THREE.MeshStandardMaterial({ color: 0x0d1016, metalness: 0.28, roughness: 0.2 })
    );
    bezelMesh.position.z = 0.22;
    watchGroup.add(bezelMesh);

    // Flush right-side chamfered Home pill button (NO micHole — Fit 3 has no microphone)
    var btnShape = createRoundedRectShape(0.08, 0.50, 0.038);
    var btnGeo = new THREE.ExtrudeGeometry(btnShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 5
    });
    btnGeo.center();
    var btnMesh = new THREE.Mesh(btnGeo, bodyMat);
    btnMesh.rotation.y = Math.PI / 2;
    btnMesh.position.set(1.01, 0.06, 0.0);
    watchGroup.add(btnMesh);

    // Rear BioActive sensor dome + 4 optical lenses + 2 gold charging pins + 2 quick-release band buttons
    var sensorDome = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.50, 0.075, 40),
      new THREE.MeshStandardMaterial({ color: 0x161b24, metalness: 0.45, roughness: 0.28 })
    );
    sensorDome.rotation.x = Math.PI / 2;
    sensorDome.position.z = -0.255;
    watchGroup.add(sensorDome);

    var lensMat = new THREE.MeshStandardMaterial({ color: 0x05080f, metalness: 0.9, roughness: 0.08 });
    var lensOffsets = [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.14], [0.14, -0.14]];
    for (var l = 0; l < lensOffsets.length; l++) {
      var lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lensOffsets[l][0], lensOffsets[l][1], -0.292);
      watchGroup.add(lens);
    }

    var goldPinMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.92, roughness: 0.2 });
    var pinOffsets = [-0.22, 0.22];
    for (var p = 0; p < pinOffsets.length; p++) {
      var pin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20), goldPinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(pinOffsets[p], -0.78, -0.225);
      watchGroup.add(pin);
    }

    var qrBtnMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.35 });
    var qrGeo = new THREE.BoxGeometry(0.36, 0.11, 0.04);
    var qrTop = new THREE.Mesh(qrGeo, qrBtnMat);
    qrTop.position.set(0, 1.32, -0.225);
    watchGroup.add(qrTop);
    var qrBot = new THREE.Mesh(qrGeo, qrBtnMat);
    qrBot.position.set(0, -1.32, -0.225);
    watchGroup.add(qrBot);

    // Seamless curved silicone straps
    var strapMat = new THREE.MeshStandardMaterial({
      color: FINISHES.silver.strap,
      metalness: 0.02,
      roughness: 0.52
    });
    var keeperMat = new THREE.MeshStandardMaterial({
      color: FINISHES.silver.keeper,
      metalness: 0.02,
      roughness: 0.54
    });
    watchGroup.add(buildSeamlessStrap(1, strapMat, keeperMat));
    watchGroup.add(buildSeamlessStrap(-1, strapMat, keeperMat));

    // Live APK CanvasTexture screen
    var screenTex = new THREE.CanvasTexture(demo.canvas);
    screenTex.minFilter = THREE.LinearFilter;
    screenTex.magFilter = THREE.LinearFilter;
    screenTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    if ("encoding" in screenTex && THREE.sRGBEncoding) {
      screenTex.encoding = THREE.sRGBEncoding;
    }

    var screenW = 1.68;
    var screenH = 2.64;
    var screenShape = createRoundedRectShape(screenW, screenH, 0.22);
    var screenGeo = new THREE.ShapeGeometry(screenShape, 28);
    var posAttr = screenGeo.attributes.position;
    var uvArr = new Float32Array(posAttr.count * 2);
    for (var i = 0; i < posAttr.count; i++) {
      uvArr[i * 2] = (posAttr.getX(i) + screenW / 2) / screenW;
      uvArr[i * 2 + 1] = (posAttr.getY(i) + screenH / 2) / screenH;
    }
    screenGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

    var screenMesh = new THREE.Mesh(
      screenGeo,
      new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })
    );
    screenMesh.position.z = 0.262;
    watchGroup.add(screenMesh);

    // 7. 2.5D Fresnel + Specular Sweep Cover Glass
    var coverGlass = createCoverGlassShader();
    var glassMesh = new THREE.Mesh(new THREE.ShapeGeometry(screenShape, 28), coverGlass.material);
    glassMesh.geometry.setAttribute("uv", new THREE.BufferAttribute(uvArr.slice(), 2));
    glassMesh.position.z = 0.274;
    watchGroup.add(glassMesh);

    // Smooth color lerp targets
    var targetBodyColor = new THREE.Color(FINISHES.silver.body);
    var targetStrapColor = new THREE.Color(FINISHES.silver.strap);
    var targetKeeperColor = new THREE.Color(FINISHES.silver.keeper);
    var targetAccentColor = new THREE.Color(MODE_ACCENTS.map);
    var targetMetal = FINISHES.silver.metalness;
    var targetRough = FINISHES.silver.roughness;

    function setFinish(name) {
      var preset = FINISHES[name] || FINISHES.silver;
      targetBodyColor.setHex(preset.body);
      targetStrapColor.setHex(preset.strap);
      targetKeeperColor.setHex(preset.keeper);
      targetMetal = preset.metalness;
      targetRough = preset.roughness;
    }

    function setMode(mode) {
      var hex = MODE_ACCENTS[mode] || MODE_ACCENTS.map;
      targetAccentColor.setHex(hex);
    }

    function applyTheme(theme) {
      var isDark = theme === "dark";
      if (envRT) {
        envRT.dispose();
        envRT = null;
      }
      envRT = buildProceduralEnvTexture(pmrem, theme);
      scene.environment = envRT.texture;

      if (isDark) {
        renderer.toneMappingExposure = 1.14;
        hemi.color.setHex(0xcbd5e1);
        hemi.groundColor.setHex(0x0f172a);
        hemi.intensity = 0.85;
        keyLight.intensity = 1.24;
        fillLight.color.setHex(0x38bdf8);
        fillLight.intensity = 0.56;
        rimLight.color.setHex(0x06b6d4);
        rimLight.intensity = 1.25;
        bounceLight.intensity = 1.15;
        bodyMat.envMapIntensity = 1.5;
        haloMatA.opacity = 0.38;
        haloMatB.opacity = 0.22;
        bokeh.uniforms.uOpacity.value = 0.52;
        coverGlass.uniforms.uStrength.value = 0.3;
        shadowMat.opacity = 0.5;
        caustic.uniforms.uColorA.value.setHex(0x0e7490);
        caustic.uniforms.uColorB.value.setHex(0x1d4ed8);
        caustic.uniforms.uAlpha.value = 0.36;
      } else {
        renderer.toneMappingExposure = 1.06;
        hemi.color.setHex(0xffffff);
        hemi.groundColor.setHex(0xe2e8f0);
        hemi.intensity = 1.25;
        keyLight.intensity = 1.12;
        fillLight.color.setHex(0xf1f5f9);
        fillLight.intensity = 0.72;
        rimLight.color.setHex(0xe0f2fe);
        rimLight.intensity = 0.75;
        bounceLight.intensity = 0.65;
        bodyMat.envMapIntensity = 1.28;
        haloMatA.opacity = 0.2;
        haloMatB.opacity = 0.12;
        bokeh.uniforms.uOpacity.value = 0.28;
        coverGlass.uniforms.uStrength.value = 0.22;
        shadowMat.opacity = 0.9;
        caustic.uniforms.uColorA.value.setHex(0xbfdbfe);
        caustic.uniforms.uColorB.value.setHex(0xe0f2fe);
        caustic.uniforms.uAlpha.value = 0.46;
      }
    }

    var rot = {
      x: reduceMotion ? 0.05 : 0.18,
      y: reduceMotion ? -0.24 : -1.05,
      tx: 0.06,
      ty: -0.26
    };
    var vel = { x: 0, y: 0 };
    var freeAngle = false;
    var flipImpulse = 0;
    var scaleCur = reduceMotion ? 1.0 : 0.88;
    var drag = { active: false, lastX: 0, lastY: 0 };
    var hover = { x: 0, y: 0 };
    var hintEl = document.querySelector("[data-stage-hint]");
    var hintHidden = false;

    function hideHint() {
      if (hintHidden || !hintEl) return;
      hintHidden = true;
      hintEl.classList.add("is-hidden");
    }

    function pulseFlip() {
      if (reduceMotion) return;
      flipImpulse = 0.3;
    }

    function resetView() {
      freeAngle = false;
      vel.x = 0;
      vel.y = 0;
      rot.tx = 0.06;
      rot.ty = -0.26;
      flipImpulse = 0;
    }

    applyTheme(currentDocTheme());
    window.Fit3ThreeScene = {
      setTheme: applyTheme,
      setFinish: setFinish,
      setMode: setMode,
      pulseFlip: pulseFlip,
      resetView: resetView
    };

    stage.addEventListener("pointerdown", function (e) {
      drag.active = true;
      freeAngle = true;
      vel.x = 0;
      vel.y = 0;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      hideHint();
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    stage.addEventListener("pointermove", function (e) {
      var rect = stage.getBoundingClientRect();
      hover.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      hover.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (!drag.active) return;
      var dx = e.clientX - drag.lastX;
      var dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      var dty = dx * 0.011;
      var dtx = dy * 0.01;
      vel.y = dty;
      vel.x = dtx;
      rot.ty += dty;
      rot.tx = Math.max(-1.2, Math.min(1.2, rot.tx + dtx));
    });

    function endDrag() {
      drag.active = false;
    }
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("pointerleave", function () {
      drag.active = false;
      hover.x = 0;
      hover.y = 0;
    });
    stage.addEventListener("dblclick", resetView);

    window.addEventListener("resize", function () {
      var w = stage.clientWidth || 440;
      var h = stage.clientHeight || 484;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    // Pause rendering when tab is hidden or stage is scrolled off-screen
    var isVisible = true;
    var isTabActive = !document.hidden;
    var rafId = null;

    if ("IntersectionObserver" in window) {
      var visIo = new IntersectionObserver(function (entries) {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible && isTabActive && rafId === null) {
          rafId = requestAnimationFrame(animate);
        }
      }, { threshold: 0.02 });
      visIo.observe(stage);
    }

    document.addEventListener("visibilitychange", function () {
      isTabActive = !document.hidden;
      if (isVisible && isTabActive && rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    });

    var clock = new THREE.Clock();
    function animate() {
      if (!isVisible || !isTabActive) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);
      var t = clock.getElapsedTime();

      if (demo.update()) {
        screenTex.needsUpdate = true;
      }

      // Smooth finish + mode accent transitions
      bodyMat.color.lerp(targetBodyColor, 0.1);
      strapMat.color.lerp(targetStrapColor, 0.1);
      keeperMat.color.lerp(targetKeeperColor, 0.1);
      bodyMat.metalness += (targetMetal - bodyMat.metalness) * 0.1;
      bodyMat.roughness += (targetRough - bodyMat.roughness) * 0.1;

      caustic.uniforms.uAccent.value.lerp(targetAccentColor, 0.08);
      coverGlass.uniforms.uAccent.value.lerp(targetAccentColor, 0.08);
      bounceLight.color.lerp(targetAccentColor, 0.08);
      haloMatA.color.lerp(targetAccentColor, 0.08);
      orbNodeMat.color.lerp(targetAccentColor, 0.08);
      bokeh.uniforms.uColor.value.lerp(targetAccentColor, 0.08);

      if (!reduceMotion) {
        caustic.uniforms.uTime.value = t;
        bokeh.uniforms.uTime.value = t;
        coverGlass.uniforms.uTime.value = t;
      }
      caustic.uniforms.uMouse.value.x += (hover.x - caustic.uniforms.uMouse.value.x) * 0.05;
      caustic.uniforms.uMouse.value.y += (-hover.y - caustic.uniforms.uMouse.value.y) * 0.05;

      scaleCur += (1.0 - scaleCur) * 0.08;
      watchGroup.scale.setScalar(scaleCur);

      var scrollTilt = reduceMotion ? 0 : Math.min(0.22, (window.scrollY || 0) * 0.00042);

      if (!drag.active) {
        if (freeAngle) {
          rot.ty += vel.y;
          rot.tx = Math.max(-1.2, Math.min(1.2, rot.tx + vel.x));
          vel.x *= 0.92;
          vel.y *= 0.92;
        } else {
          var idleY = (reduceMotion ? -0.24 : -0.26 + Math.sin(t * 0.58) * 0.12 + hover.x * 0.26) + flipImpulse;
          var idleX = (reduceMotion ? 0.05 : 0.06 + Math.cos(t * 0.48) * 0.035 + hover.y * 0.15) + scrollTilt;
          rot.ty += (idleY - rot.ty) * 0.05;
          rot.tx += (idleX - rot.tx) * 0.05;
        }
      }
      flipImpulse *= 0.86;

      rot.x += (rot.tx - rot.x) * 0.13;
      rot.y += (rot.ty - rot.y) * 0.13;

      watchGroup.rotation.x = rot.x;
      watchGroup.rotation.y = rot.y;

      coverGlass.uniforms.uTilt.value.set(
        Math.sin(rot.y) + hover.x * 0.35,
        Math.sin(rot.x) - hover.y * 0.25
      );

      var floatY = reduceMotion ? 0.1 : 0.1 + Math.sin(t * 1.05) * 0.05;
      watchGroup.position.y = floatY;
      var sScale = 1 - (floatY - 0.05) * 0.25;
      shadowPlane.scale.set(sScale, sScale, 1);

      if (!reduceMotion) {
        haloRingA.rotation.z = t * 0.18;
        haloRingB.rotation.z = -t * 0.11;
        bokeh.points.rotation.y = t * 0.035 + hover.x * 0.1;
        bokeh.points.rotation.x = hover.y * 0.06;
      }

      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(animate);
  }

  initWatchScene();
})();
