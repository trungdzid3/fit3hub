/* Studio-Grade Three.js + ThreeUI 3D Galaxy Fit 3 with GLSL Silk Caustics & 3 Hardware Finishes */
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FINISHES = {
    silver: { body: 0xe9edf3, strap: 0xf2f4f8, keeper: 0xe6eaf2, metalness: 0.82, roughness: 0.22 },
    graphite: { body: 0x2e3440, strap: 0x1e2430, keeper: 0x161b24, metalness: 0.78, roughness: 0.28 },
    rose: { body: 0xe8c7be, strap: 0xf5dfd9, keeper: 0xebd0c9, metalness: 0.76, roughness: 0.24 }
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
    var g = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    g.addColorStop(0, "rgba(2, 6, 23, " + alphaCenter + ")");
    g.addColorStop(0.55, "rgba(2, 6, 23, " + (alphaCenter * 0.35).toFixed(3) + ")");
    g.addColorStop(1, "rgba(2, 6, 23, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function buildProceduralEnvTexture(pmrem, theme) {
    var envScene = new THREE.Scene();
    var isDark = theme === "dark";
    envScene.background = new THREE.Color(isDark ? 0x0b1120 : 0xeef2f7);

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
      addPanel(14, 6, 0xffffff, 0, 8, 4, Math.PI / 2.2, 0, 2.2);
      addPanel(6, 12, 0x06b6d4, -8, 1, 2, 0, Math.PI / 2.1, 2.4);
      addPanel(6, 12, 0x2563eb, 8, -1, 1, 0, -Math.PI / 2.1, 2.0);
      addPanel(10, 4, 0xe2e8f0, 0, -7, 5, -Math.PI / 2.5, 0, 1.1);
    } else {
      addPanel(16, 8, 0xffffff, 0, 9, 4, Math.PI / 2.2, 0, 2.6);
      addPanel(8, 12, 0xfff8eb, -9, 2, 4, 0, Math.PI / 2.3, 2.1);
      addPanel(8, 12, 0xe0f2fe, 9, 1, 3, 0, -Math.PI / 2.3, 2.0);
      addPanel(12, 5, 0xf8fafc, 0, -7, 6, -Math.PI / 2.4, 0, 1.5);
    }

    var rt = pmrem.fromScene(envScene, 0.04);
    envScene.traverse(function (obj) {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
    return rt;
  }

  /* GLSL Silk Caustic Backdrop Shader */
  function createCausticBackdrop() {
    var uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color(0xbfdbfe) },
      uColorB: { value: new THREE.Color(0xe0f2fe) },
      uAlpha: { value: 0.42 }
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
      "uniform float uAlpha;",
      "varying vec2 vUv;",
      "void main() {",
      "  vec2 p = vUv - 0.5 - uMouse * 0.06;",
      "  float r = length(p * vec2(1.0, 0.9));",
      "  float w1 = sin(p.x * 5.2 + uTime * 0.45 + cos(p.y * 4.4 - uTime * 0.32));",
      "  float w2 = cos(p.y * 6.0 - uTime * 0.38 + sin(p.x * 3.8 + uTime * 0.25));",
      "  float silk = clamp(0.5 + 0.32 * w1 + 0.22 * w2, 0.0, 1.0);",
      "  vec3 col = mix(uColorA, uColorB, silk);",
      "  float vignette = smoothstep(0.62, 0.08, r);",
      "  float alpha = vignette * (0.35 + 0.65 * silk) * uAlpha;",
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
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), mat);
    mesh.position.set(0, 0.1, -2.8);
    return { mesh: mesh, uniforms: uniforms };
  }

  /* Continuous seamless curved silicone band extruded across width */
  function buildSeamlessStrap(dir, strapMat, keeperMat) {
    var group = new THREE.Group();
    var pts = 22;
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      mountFallbackWatch(stage);
      return;
    }

    var width = stage.clientWidth || 440;
    var height = stage.clientHeight || 484;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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

    // GLSL silk caustic backdrop behind watch
    var caustic = createCausticBackdrop();
    scene.add(caustic.mesh);

    // Studio lighting
    var hemi = new THREE.HemisphereLight(0xffffff, 0xdbeafe, 1.15);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4.5, 6, 7);
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.65);
    fillLight.position.set(-5, 2, 4);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xbae6fd, 0.85);
    rimLight.position.set(0, 4, -6);
    scene.add(rimLight);

    // Soft grounded shadow plane
    var shadowMat = new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(0.24),
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    var shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.5), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -2.58, -0.2);
    scene.add(shadowPlane);

    // Delicate orbit halo ring
    var haloMat = new THREE.MeshBasicMaterial({
      color: 0x0b63d6,
      transparent: true,
      opacity: 0.2
    });
    var haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.011, 12, 96), haloMat);
    haloRing.rotation.x = 1.12;
    haloRing.rotation.y = 0.24;
    haloRing.position.set(0, 0.05, -0.65);
    scene.add(haloRing);

    // Ambient studio dust motes
    var moteCount = 36;
    var motePos = new Float32Array(moteCount * 3);
    for (var m = 0; m < moteCount; m++) {
      var ang = (m / moteCount) * Math.PI * 2;
      var rad = 2.0 + Math.random() * 1.45;
      motePos[m * 3] = Math.cos(ang) * rad;
      motePos[m * 3 + 1] = (Math.random() - 0.5) * 4.4;
      motePos[m * 3 + 2] = -0.8 + (Math.random() - 0.5) * 2.4;
    }
    var moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    var moteMat = new THREE.PointsMaterial({
      color: 0x3b82f6,
      size: 0.055,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    var motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    var watchGroup = new THREE.Group();
    scene.add(watchGroup);

    // 1. Chamfered aluminum body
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
      envMapIntensity: 1.25
    });
    watchGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

    // 2. Thin matte black inner bezel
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
      new THREE.MeshStandardMaterial({ color: 0x0e1117, metalness: 0.25, roughness: 0.22 })
    );
    bezelMesh.position.z = 0.22;
    watchGroup.add(bezelMesh);

    // 3. Flush right-side pill button + mic pinhole
    var btnShape = createRoundedRectShape(0.08, 0.50, 0.038);
    var btnGeo = new THREE.ExtrudeGeometry(btnShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4
    });
    btnGeo.center();
    var btnMesh = new THREE.Mesh(btnGeo, bodyMat);
    btnMesh.rotation.y = Math.PI / 2;
    btnMesh.position.set(1.01, 0.08, 0.0);
    watchGroup.add(btnMesh);

    var micHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.2, roughness: 0.8 })
    );
    micHole.rotation.z = Math.PI / 2;
    micHole.position.set(1.015, -0.34, 0.0);
    watchGroup.add(micHole);

    // 4. Rear BioActive sensor dome + 4 optical lenses + 2 gold charging pins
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

    // 5. Seamless curved silicone straps (color-animated across finishes)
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

    // 6. Live APK CanvasTexture screen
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

    // 7. 2.5D clearcoat cover glass
    var glassMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(screenShape, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.055,
        roughness: 0.07,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.09,
        depthWrite: false
      })
    );
    glassMesh.position.z = 0.273;
    watchGroup.add(glassMesh);

    // Color lerp targets for smooth finish switching
    var targetBodyColor = new THREE.Color(FINISHES.silver.body);
    var targetStrapColor = new THREE.Color(FINISHES.silver.strap);
    var targetKeeperColor = new THREE.Color(FINISHES.silver.keeper);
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

    function applyTheme(theme) {
      var isDark = theme === "dark";
      if (envRT) {
        envRT.dispose();
        envRT = null;
      }
      envRT = buildProceduralEnvTexture(pmrem, theme);
      scene.environment = envRT.texture;

      if (isDark) {
        renderer.toneMappingExposure = 1.12;
        hemi.color.setHex(0xcbd5e1);
        hemi.groundColor.setHex(0x0f172a);
        hemi.intensity = 0.85;
        keyLight.intensity = 1.2;
        fillLight.color.setHex(0x38bdf8);
        fillLight.intensity = 0.55;
        rimLight.color.setHex(0x06b6d4);
        rimLight.intensity = 1.15;
        bodyMat.envMapIntensity = 1.45;
        haloMat.color.setHex(0x38bdf8);
        haloMat.opacity = 0.36;
        moteMat.color.setHex(0x38bdf8);
        moteMat.opacity = 0.42;
        shadowMat.opacity = 0.5;
        caustic.uniforms.uColorA.value.setHex(0x0e7490);
        caustic.uniforms.uColorB.value.setHex(0x1d4ed8);
        caustic.uniforms.uAlpha.value = 0.32;
      } else {
        renderer.toneMappingExposure = 1.06;
        hemi.color.setHex(0xffffff);
        hemi.groundColor.setHex(0xe2e8f0);
        hemi.intensity = 1.25;
        keyLight.intensity = 1.1;
        fillLight.color.setHex(0xf1f5f9);
        fillLight.intensity = 0.72;
        rimLight.color.setHex(0xe0f2fe);
        rimLight.intensity = 0.7;
        bodyMat.envMapIntensity = 1.25;
        haloMat.color.setHex(0x0b63d6);
        haloMat.opacity = 0.18;
        moteMat.color.setHex(0x0b63d6);
        moteMat.opacity = 0.22;
        shadowMat.opacity = 0.92;
        caustic.uniforms.uColorA.value.setHex(0xbfdbfe);
        caustic.uniforms.uColorB.value.setHex(0xe0f2fe);
        caustic.uniforms.uAlpha.value = 0.48;
      }
    }

    // Entrance glide + tactile flip impulse on screen mode switch
    var rot = {
      x: reduceMotion ? 0.05 : 0.18,
      y: reduceMotion ? -0.24 : -1.05,
      tx: 0.06,
      ty: -0.26
    };
    var flipImpulse = 0;
    var scaleCur = reduceMotion ? 1.0 : 0.88;
    var drag = { active: false, lastX: 0, lastY: 0 };
    var hover = { x: 0, y: 0 };

    function pulseFlip() {
      if (reduceMotion) return;
      flipImpulse = 0.28;
    }

    applyTheme(currentDocTheme());
    window.Fit3ThreeScene = {
      setTheme: applyTheme,
      setFinish: setFinish,
      pulseFlip: pulseFlip
    };

    stage.addEventListener("pointerdown", function (e) {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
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
      rot.ty += dx * 0.011;
      rot.tx = Math.max(-1.05, Math.min(1.05, rot.tx + dy * 0.01));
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

    window.addEventListener("resize", function () {
      var w = stage.clientWidth || 440;
      var h = stage.clientHeight || 484;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    var clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      var t = clock.getElapsedTime();

      if (demo.update()) {
        screenTex.needsUpdate = true;
      }

      // Smooth finish color morphing
      bodyMat.color.lerp(targetBodyColor, 0.1);
      strapMat.color.lerp(targetStrapColor, 0.1);
      keeperMat.color.lerp(targetKeeperColor, 0.1);
      bodyMat.metalness += (targetMetal - bodyMat.metalness) * 0.1;
      bodyMat.roughness += (targetRough - bodyMat.roughness) * 0.1;

      // Update caustic shader uniforms
      if (!reduceMotion) {
        caustic.uniforms.uTime.value = t;
      }
      caustic.uniforms.uMouse.value.x += (hover.x - caustic.uniforms.uMouse.value.x) * 0.05;
      caustic.uniforms.uMouse.value.y += (-hover.y - caustic.uniforms.uMouse.value.y) * 0.05;

      // Entrance scale settle
      scaleCur += (1.0 - scaleCur) * 0.08;
      watchGroup.scale.setScalar(scaleCur);

      // Gentle scroll parallax
      var scrollTilt = reduceMotion ? 0 : Math.min(0.24, (window.scrollY || 0) * 0.00045);

      if (!drag.active) {
        var idleY = (reduceMotion ? -0.24 : -0.26 + Math.sin(t * 0.58) * 0.12 + hover.x * 0.24) + flipImpulse;
        var idleX = (reduceMotion ? 0.05 : 0.06 + Math.cos(t * 0.48) * 0.035 + hover.y * 0.14) + scrollTilt;
        rot.ty += (idleY - rot.ty) * 0.045;
        rot.tx += (idleX - rot.tx) * 0.045;
      }
      flipImpulse *= 0.86;

      rot.x += (rot.tx - rot.x) * 0.12;
      rot.y += (rot.ty - rot.y) * 0.12;

      watchGroup.rotation.x = rot.x;
      watchGroup.rotation.y = rot.y;

      var floatY = reduceMotion ? 0.1 : 0.1 + Math.sin(t * 1.05) * 0.05;
      watchGroup.position.y = floatY;
      var sScale = 1 - (floatY - 0.05) * 0.25;
      shadowPlane.scale.set(sScale, sScale, 1);

      if (!reduceMotion) {
        haloRing.rotation.z = t * 0.12;
        motes.rotation.y = t * 0.04 + hover.x * 0.12;
        motes.rotation.x = hover.y * 0.08;
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  initWatchScene();
})();
