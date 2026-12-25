/* ThreeUI Interactive 3D Galaxy Fit 3 Scene, Ambient Particle Field & Glass Card Tilt */
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initGlassCardTilt() {
    if (reduceMotion) return;
    var cards = document.querySelectorAll(".glass-card");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener("pointermove", function (e) {
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          var px = (x / rect.width) * 100;
          var py = (y / rect.height) * 100;
          var rx = ((y / rect.height) - 0.5) * -6;
          var ry = ((x / rect.width) - 0.5) * 6;
          card.style.setProperty("--mx", px.toFixed(1) + "%");
          card.style.setProperty("--my", py.toFixed(1) + "%");
          card.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-2px)";
        });
        card.addEventListener("pointerleave", function () {
          card.style.transform = "";
        });
      })(cards[i]);
    }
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

  function initAmbientBg() {
    var canvas = document.getElementById("threeui-bg");
    if (!canvas || typeof THREE === "undefined") return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (err) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 14;

    var count = 240;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var palette = [
      new THREE.Color(0x06b6d4),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0x2563eb),
      new THREE.Color(0x7c3aed)
    ];

    for (var i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
      var c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    var mat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    var points = new THREE.Points(geom, mat);
    scene.add(points);

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener("pointermove", function (e) {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener("resize", function () {
      var w = window.innerWidth;
      var h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });

    var clock = new THREE.Clock();
    function animateBg() {
      requestAnimationFrame(animateBg);
      var t = clock.getElapsedTime();
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      var scrollRatio = window.scrollY / Math.max(1, document.body.scrollHeight);
      if (!reduceMotion) {
        points.rotation.y = t * 0.02 + mouse.x * 0.08;
        points.rotation.x = mouse.y * 0.06 + scrollRatio * 0.25;
      }
      renderer.render(scene, camera);
    }
    animateBg();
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
    var height = stage.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    stage.innerHTML = "";
    stage.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.2);

    // ThreeUI Dual-Tone Lighting
    var ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);

    var keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(3.5, 4.5, 5.5);
    scene.add(keyLight);

    var cyanRim = new THREE.DirectionalLight(0x06b6d4, 2.2);
    cyanRim.position.set(-5.0, 2.5, 2.5);
    scene.add(cyanRim);

    var violetBack = new THREE.PointLight(0x8b5cf6, 2.4, 18);
    violetBack.position.set(4.5, -3.2, -1.5);
    scene.add(violetBack);

    var watchGroup = new THREE.Group();
    scene.add(watchGroup);

    // Brushed aluminum body (Galaxy Fit 3 proportions: ~1.88 x 3.00)
    var bodyShape = createRoundedRectShape(1.94, 3.02, 0.36);
    var bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.08,
      bevelSegments: 8,
      curveSegments: 24
    });
    bodyGeo.center();

    var bodyMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.24
    });
    var bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    watchGroup.add(bodyMesh);

    // Dark anodized inner bezel
    var bezelShape = createRoundedRectShape(1.78, 2.86, 0.29);
    var bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 20
    });
    bezelGeo.center();
    var bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0b0f17,
      metalness: 0.3,
      roughness: 0.22
    });
    var bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.z = 0.28;
    watchGroup.add(bezelMesh);

    // Right-side hardware pill button + microphone pinhole
    var btnShape = createRoundedRectShape(0.11, 0.56, 0.05);
    var btnGeo = new THREE.ExtrudeGeometry(btnShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 4
    });
    btnGeo.center();
    var btnMesh = new THREE.Mesh(btnGeo, bodyMat);
    btnMesh.rotation.y = Math.PI / 2;
    btnMesh.position.set(1.07, 0.06, 0.0);
    watchGroup.add(btnMesh);

    // Back ceramic/sensor bump
    var backMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.4,
      roughness: 0.35
    });
    var backBump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 32), backMat);
    backBump.rotation.x = Math.PI / 2;
    backBump.position.z = -0.32;
    watchGroup.add(backBump);

    // Curved fluoroelastomer straps (top & bottom)
    var strapMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.08,
      roughness: 0.62
    });
    function buildStrap(dir) {
      var strapGroup = new THREE.Group();
      var baseShape = createRoundedRectShape(1.18, 0.72, 0.14);
      var segGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3
      });
      segGeo.center();
      var seg1 = new THREE.Mesh(segGeo, strapMat);
      seg1.position.set(0, dir * 1.76, -0.05);
      seg1.rotation.x = dir * 0.22;
      strapGroup.add(seg1);

      var seg2 = new THREE.Mesh(segGeo, strapMat);
      seg2.scale.set(0.95, 1.05, 0.92);
      seg2.position.set(0, dir * 2.28, -0.34);
      seg2.rotation.x = dir * 0.62;
      strapGroup.add(seg2);

      return strapGroup;
    }
    watchGroup.add(buildStrap(1));
    watchGroup.add(buildStrap(-1));

    // Rounded screen geometry mapped with live Fit3 APK CanvasTexture
    var screenTex = new THREE.CanvasTexture(demo.canvas);
    screenTex.minFilter = THREE.LinearFilter;
    screenTex.magFilter = THREE.LinearFilter;
    screenTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    if ("encoding" in screenTex && THREE.sRGBEncoding) {
      screenTex.encoding = THREE.sRGBEncoding;
    }

    var screenShape = createRoundedRectShape(1.62, 2.54, 0.21);
    var screenGeo = new THREE.ShapeGeometry(screenShape, 24);
    var posAttr = screenGeo.attributes.position;
    var uvArr = new Float32Array(posAttr.count * 2);
    for (var i = 0; i < posAttr.count; i++) {
      uvArr[i * 2] = (posAttr.getX(i) + 0.81) / 1.62;
      uvArr[i * 2 + 1] = (posAttr.getY(i) + 1.27) / 2.54;
    }
    screenGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

    var screenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      toneMapped: false
    });
    var screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = 0.34;
    watchGroup.add(screenMesh);

    // Subtle protective cover glass with clearcoat reflection
    var glassGeo = new THREE.ShapeGeometry(screenShape, 24);
    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false
    });
    var glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.z = 0.352;
    watchGroup.add(glassMesh);

    // Pointer hover + drag-to-rotate state
    var rot = { x: 0.08, y: -0.34, tx: 0.08, ty: -0.34 };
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
      rot.ty += dx * 0.009;
      rot.tx = Math.max(-0.85, Math.min(0.85, rot.tx + dy * 0.009));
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
      var h = stage.clientHeight || 460;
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
        var idleY = reduceMotion ? -0.28 : -0.32 + Math.sin(t * 0.65) * 0.14 + hover.x * 0.24;
        var idleX = reduceMotion ? 0.06 : 0.08 + Math.cos(t * 0.55) * 0.05 + hover.y * 0.16;
        rot.ty += (idleY - rot.ty) * 0.04;
        rot.tx += (idleX - rot.tx) * 0.04;
      }

      rot.x += (rot.tx - rot.x) * 0.12;
      rot.y += (rot.ty - rot.y) * 0.12;

      watchGroup.rotation.x = rot.x;
      watchGroup.rotation.y = rot.y;
      watchGroup.position.y = reduceMotion ? 0 : Math.sin(t * 1.1) * 0.07;

      renderer.render(scene, camera);
    }
    animate();
  }

  initGlassCardTilt();
  initAmbientBg();
  initWatchScene();
})();
