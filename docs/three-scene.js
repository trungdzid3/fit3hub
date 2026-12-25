/* Bright Studio 3D Silver Aluminum + Pearl White Silicone Samsung Galaxy Fit 3 */
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  function createSoftShadowTexture() {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    g.addColorStop(0, "rgba(17, 24, 39, 0.24)");
    g.addColorStop(0.55, "rgba(17, 24, 39, 0.08)");
    g.addColorStop(1, "rgba(17, 24, 39, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    return tex;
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

  function buildSmoothStrap(dir, strapMat) {
    var strapGroup = new THREE.Group();
    var segCount = 5;
    var widths = [1.22, 1.18, 1.14, 1.09, 1.04];
    var yStep = [1.62, 1.88, 2.13, 2.34, 2.50];
    var zStep = [-0.04, -0.10, -0.22, -0.40, -0.62];
    var xRot = [0.14, 0.30, 0.50, 0.72, 0.94];

    for (var i = 0; i < segCount; i++) {
      var w = widths[i];
      var h = 0.38;
      var shape = createRoundedRectShape(w, h, 0.11);
      var geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 4,
        curveSegments: 16
      });
      geo.center();
      var seg = new THREE.Mesh(geo, strapMat);
      seg.position.set(0, dir * yStep[i], zStep[i]);
      seg.rotation.x = dir * xRot[i];
      strapGroup.add(seg);
    }
    return strapGroup;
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
    var height = stage.clientHeight || 464;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    stage.innerHTML = "";
    stage.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 7.6);

    // Bright daylight studio lighting (no cyan/violet neon)
    var hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 1.35);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xf1f5f9, 0.75);
    fillLight.position.set(-5, 2, 4);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.65);
    rimLight.position.set(0, 4, -6);
    scene.add(rimLight);

    // Soft grounded shadow plane beneath watch
    var shadowGeo = new THREE.PlaneGeometry(3.4, 1.4);
    var shadowMat = new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    var shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -2.55, -0.15);
    scene.add(shadowPlane);

    var watchGroup = new THREE.Group();
    scene.add(watchGroup);

    // Sleek Brushed Light Silver Aluminum Chassis (1.92 x 3.04, depth 0.30)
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
      color: 0xe8ecf2,
      metalness: 0.38,
      roughness: 0.26
    });
    var bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    watchGroup.add(bodyMesh);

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
    var bezelMat = new THREE.MeshStandardMaterial({
      color: 0x101318,
      metalness: 0.2,
      roughness: 0.24
    });
    var bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.z = 0.22;
    watchGroup.add(bezelMesh);

    // Flush right-side silver pill button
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

    // Subtle microphone pinhole below side button
    var micMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.2,
      roughness: 0.8
    });
    var micHole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 16), micMat);
    micHole.rotation.z = Math.PI / 2;
    micHole.position.set(1.015, -0.34, 0.0);
    watchGroup.add(micHole);

    // Smooth back sensor disc
    var backMat = new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      metalness: 0.35,
      roughness: 0.38
    });
    var backBump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.06, 32), backMat);
    backBump.rotation.x = Math.PI / 2;
    backBump.position.z = -0.25;
    watchGroup.add(backBump);

    // Smooth tapered pearl-white silicone straps
    var strapMat = new THREE.MeshStandardMaterial({
      color: 0xf1f3f7,
      metalness: 0.02,
      roughness: 0.55
    });
    watchGroup.add(buildSmoothStrap(1, strapMat));
    watchGroup.add(buildSmoothStrap(-1, strapMat));

    // Rounded screen geometry mapped with live Fit3 APK CanvasTexture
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

    var screenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      toneMapped: false
    });
    var screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = 0.262;
    watchGroup.add(screenMesh);

    // Subtle 2.5D protective glass cover with gentle clearcoat
    var glassGeo = new THREE.ShapeGeometry(screenShape, 28);
    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.05,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      depthWrite: false
    });
    var glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.z = 0.272;
    watchGroup.add(glassMesh);

    // Pointer hover + drag-to-rotate state with spring return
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
      var h = stage.clientHeight || 464;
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
        var idleY = reduceMotion ? -0.24 : -0.26 + Math.sin(t * 0.6) * 0.1 + hover.x * 0.22;
        var idleX = reduceMotion ? 0.05 : 0.06 + Math.cos(t * 0.5) * 0.035 + hover.y * 0.14;
        rot.ty += (idleY - rot.ty) * 0.045;
        rot.tx += (idleX - rot.tx) * 0.045;
      }

      rot.x += (rot.tx - rot.x) * 0.12;
      rot.y += (rot.ty - rot.y) * 0.12;

      watchGroup.rotation.x = rot.x;
      watchGroup.rotation.y = rot.y;
      var floatY = reduceMotion ? 0.12 : 0.12 + Math.sin(t * 1.05) * 0.05;
      watchGroup.position.y = floatY;
      var sScale = 1 - (floatY - 0.07) * 0.25;
      shadowPlane.scale.set(sScale, sScale, 1);

      renderer.render(scene, camera);
    }
    animate();
  }

  initWatchScene();
})();
