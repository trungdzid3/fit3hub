/* Studio-Grade Three.js + ThreeUI 3D Galaxy Fit 3 (Silver Aluminum + Pearl White Seamless Silicone) */
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* Continuous seamless curved silicone band extruded across width */
  function buildSeamlessStrap(dir, strapMat, keeperMat) {
    var group = new THREE.Group();
    var pts = 22;
    var outer = [];
    var inner = [];

    for (var i = 0; i <= pts; i++) {
      var u = i / pts;
      // Smooth wrist arc starting seamlessly inside the lug (y = 1.44)
      var angle = u * 1.18;
      var yBase = 1.44 + Math.sin(angle) * 1.24;
      var zBase = -0.02 - (1 - Math.cos(angle)) * 1.18;

      var thickness = 0.145 * (1 - u * 0.24);
      var nx = Math.cos(angle); // radial outward along +Y at u=0
      var nz = -Math.sin(angle); // tilt toward -Z as arc wraps

      // Offset perpendicular to the arc tangent
      var oy = yBase + Math.sin(angle) * (thickness * 0.5);
      var oz = zBase + Math.cos(angle) * (thickness * 0.5);
      var iy = yBase - Math.sin(angle) * (thickness * 0.5);
      var iz = zBase - Math.cos(angle) * (thickness * 0.5);

      // Avoid degenerate vertical offset near angle=0 by blending with Z normal
      if (u < 0.08) {
        var blend = u / 0.08;
        oy = yBase;
        iy = yBase;
        oz = zBase + thickness * 0.5;
        iz = zBase - thickness * 0.5;
        if (blend > 0) {
          oy = yBase + Math.sin(angle) * (thickness * 0.5) * blend;
          iy = yBase - Math.sin(angle) * (thickness * 0.5) * blend;
        }
      }
      outer.push(new THREE.Vector2(oz, dir * oy));
      inner.push(new THREE.Vector2(iz, dir * iy));
      void nx;
      void nz;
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
    // Center along extrusion axis Z, then map extrusion Z -> watch width X
    geo.translate(0, 0, -width / 2);
    var mesh = new THREE.Mesh(geo, strapMat);
    mesh.rotation.y = Math.PI / 2;
    group.add(mesh);

    // Matching subtle strap keeper loop on the lower band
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

    var width = stage.clientWidth || 420;
    var height = stage.clientHeight || 468;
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

    // Lights adjusted smoothly per theme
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

    // Soft grounded shadow plane beneath watch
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

    // Subtle ThreeUI orbit halo ring around watch stage
    var haloMat = new THREE.MeshBasicMaterial({
      color: 0x0b63d6,
      transparent: true,
      opacity: 0.2
    });
    var haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.012, 12, 96), haloMat);
    haloRing.rotation.x = 1.12;
    haloRing.rotation.y = 0.24;
    haloRing.position.set(0, 0.05, -0.65);
    scene.add(haloRing);

    // Delicate drifting dust motes reacting to pointer parallax
    var moteCount = 36;
    var motePos = new Float32Array(moteCount * 3);
    for (var m = 0; m < moteCount; m++) {
      var angle = (m / moteCount) * Math.PI * 2;
      var rad = 2.0 + Math.random() * 1.45;
      motePos[m * 3] = Math.cos(angle) * rad;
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

    // 1. Chamfered brushed silver aluminum chassis (Galaxy Fit 3 proportions)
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
      color: 0xe9edf3,
      metalness: 0.82,
      roughness: 0.22,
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
    var bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0e1117,
      metalness: 0.25,
      roughness: 0.22
    });
    var bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.z = 0.22;
    watchGroup.add(bezelMesh);

    // 3. Flush right-side aluminum pill button + mic pinhole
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

    // 4. Authentic rear BioActive optical sensor dome + 4 lenses + 2 gold charging pins
    var backMat = new THREE.MeshStandardMaterial({
      color: 0x161b24,
      metalness: 0.45,
      roughness: 0.28
    });
    var sensorDome = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.075, 40), backMat);
    sensorDome.rotation.x = Math.PI / 2;
    sensorDome.position.z = -0.255;
    watchGroup.add(sensorDome);

    var lensMat = new THREE.MeshStandardMaterial({
      color: 0x05080f,
      metalness: 0.9,
      roughness: 0.08
    });
    var lensOffsets = [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.14], [0.14, -0.14]];
    for (var l = 0; l < lensOffsets.length; l++) {
      var lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lensOffsets[l][0], lensOffsets[l][1], -0.292);
      watchGroup.add(lens);
    }

    var goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.92,
      roughness: 0.2
    });
    var pinOffsets = [-0.22, 0.22];
    for (var p = 0; p < pinOffsets.length; p++) {
      var pin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20), goldPinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(pinOffsets[p], -0.78, -0.225);
      watchGroup.add(pin);
    }

    // 5. Seamless curved pearl-white silicone straps
    var strapMat = new THREE.MeshStandardMaterial({
      color: 0xf2f4f8,
      metalness: 0.02,
      roughness: 0.52
    });
    var keeperMat = new THREE.MeshStandardMaterial({
      color: 0xe6eaf2,
      metalness: 0.02,
      roughness: 0.54
    });
    watchGroup.add(buildSeamlessStrap(1, strapMat, keeperMat));
    watchGroup.add(buildSeamlessStrap(-1, strapMat, keeperMat));

    // 6. Rounded live APK screen texture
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
      }
    }

    applyTheme(currentDocTheme());
    window.Fit3ThreeScene = { setTheme: applyTheme };

    // Pointer hover + full 360-degree drag-to-rotate with gentle return
    var rot = { x: 0.06, y: -0.28, tx: 0.06, ty: -0.28 };
    var drag = { active: false, lastX: 0, lastY: 0 };
    var hover = { x: 0, y: 0 };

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
      var w = stage.clientWidth || 420;
      var h = stage.clientHeight || 468;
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

      if (!drag.active) {
        var idleY = reduceMotion ? -0.24 : -0.26 + Math.sin(t * 0.58) * 0.12 + hover.x * 0.24;
        var idleX = reduceMotion ? 0.05 : 0.06 + Math.cos(t * 0.48) * 0.035 + hover.y * 0.14;
        rot.ty += (idleY - rot.ty) * 0.04;
        rot.tx += (idleX - rot.tx) * 0.04;
      }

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
