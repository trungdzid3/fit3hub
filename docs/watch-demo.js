/* Pixel-accurate 256x402 (2x = 512x804) Galaxy Fit 3 screen demo ported from Fit3 APK MapTileRenderer.java */
(function () {
  var LOGICAL_W = 256;
  var LOGICAL_H = 402;
  var SCALE = 2;

  var canvas = document.createElement("canvas");
  canvas.width = LOGICAL_W * SCALE;
  canvas.height = LOGICAL_H * SCALE;
  var ctx = canvas.getContext("2d");

  var state = {
    mode: "map",
    dirty: true,
    startTime: performance.now(),
    lastDrawMs: 0,
    icons: {}
  };

  var ICON_LIST = [
    { key: "map", label: "Bản đồ", src: "assets/icons/ic_app_map.png" },
    { key: "totp", label: "2FA", src: "assets/icons/ic_app_totp.png" },
    { key: "notes", label: "Ghi chú", src: "assets/icons/ic_app_notes.png" },
    { key: "amlich", label: "Lịch âm", src: "assets/icons/ic_app_amlich.png" },
    { key: "qr", label: "Ví QR", src: "assets/icons/ic_app_qr.png" },
    { key: "flappy", label: "Flappy", src: "assets/icons/ic_app_flappy.png" }
  ];

  ICON_LIST.forEach(function (item) {
    var img = new Image();
    img.onload = function () {
      state.icons[item.key] = img;
      if (state.mode === "apps") state.dirty = true;
    };
    img.src = item.src;
  });

  function roundRectPath(c, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function topRoundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h);
    c.closePath();
  }

  function getClockString() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    return hh + ":" + mm;
  }

  function drawSpeedLimitCircle(c, cx, cy, r, limit) {
    c.save();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();

    var sw = r * 0.185;
    c.strokeStyle = "#D92D20";
    c.lineWidth = sw;
    c.beginPath();
    c.arc(cx, cy, r - sw * 0.5, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = "#111318";
    c.font = "700 " + Math.round(r * 0.88) + "px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(String(limit), cx, cy + 1);
    c.restore();
  }

  function drawCurrentSpeedCircle(c, cx, cy, r, speedKmh, overspeed) {
    c.save();
    c.fillStyle = overspeed ? "#D92D20" : "#1A73E8";
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.8;
    c.beginPath();
    c.arc(cx, cy, r - 1.2, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "700 " + Math.round(r * 0.82) + "px 'Be Vietnam Pro', sans-serif";
    c.fillText(String(speedKmh), cx, cy - 3);

    c.fillStyle = "rgba(255,255,255,0.95)";
    c.font = "700 " + Math.round(r * 0.38) + "px 'Be Vietnam Pro', sans-serif";
    c.fillText("km/h", cx, cy + r * 0.44);
    c.restore();
  }

  function drawRightTurnArrow(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = size * 0.13;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(size * 0.32, size * 0.86);
    c.lineTo(size * 0.32, size * 0.38);
    c.quadraticCurveTo(size * 0.32, size * 0.25, size * 0.45, size * 0.25);
    c.lineTo(size * 0.78, size * 0.25);
    c.stroke();

    c.beginPath();
    c.moveTo(size * 0.62, size * 0.08);
    c.lineTo(size * 0.82, size * 0.25);
    c.lineTo(size * 0.62, size * 0.42);
    c.stroke();
    c.restore();
  }

  function drawMapMode(c, elapsed) {
    // Pure dark AMOLED vector base
    c.fillStyle = "#080B10";
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle city blocks & scrolling road grid
    var scroll = (elapsed * 22) % 88;
    c.save();
    c.strokeStyle = "#161E2B";
    c.lineWidth = 6;
    for (var gx = -24; gx <= LOGICAL_W + 40; gx += 64) {
      c.beginPath();
      c.moveTo(gx, 0);
      c.lineTo(gx, LOGICAL_H);
      c.stroke();
    }
    for (var gy = -88 + scroll; gy <= LOGICAL_H + 88; gy += 88) {
      c.beginPath();
      c.moveTo(0, gy);
      c.lineTo(LOGICAL_W, gy);
      c.stroke();
    }

    // Secondary arterials
    c.strokeStyle = "#222D3F";
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(128, 0);
    c.lineTo(128, LOGICAL_H);
    c.moveTo(0, 142 + (scroll * 0.35 - 15));
    c.lineTo(LOGICAL_W, 142 + (scroll * 0.35 - 15));
    c.stroke();

    // Subtle park / river polygon tint
    c.fillStyle = "rgba(16, 185, 129, 0.08)";
    roundRectPath(c, 152, 52 + (scroll * 0.35 - 15), 86, 62, 10);
    c.fill();
    c.fillStyle = "rgba(14, 165, 233, 0.09)";
    c.fillRect(216, 0, 40, LOGICAL_H);

    // Route polyline with dark blue border and #1A73E8 fill
    var turnY = 142 + (scroll * 0.35 - 15);
    c.lineCap = "round";
    c.lineJoin = "round";

    c.strokeStyle = "#0F4BA8";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(128, 304);
    c.lineTo(128, turnY);
    c.lineTo(256, turnY);
    c.stroke();

    c.strokeStyle = "#1A73E8";
    c.lineWidth = 7.5;
    c.beginPath();
    c.moveTo(128, 304);
    c.lineTo(128, turnY);
    c.lineTo(256, turnY);
    c.stroke();

    // White turn chevron along route (from drawRouteTurnArrows)
    c.strokeStyle = "#1967D2";
    c.lineWidth = 4.6;
    c.beginPath();
    c.moveTo(128, turnY + 12);
    c.quadraticCurveTo(128, turnY, 142, turnY);
    c.stroke();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(128, turnY + 12);
    c.quadraticCurveTo(128, turnY, 142, turnY);
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#1967D2";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(150, turnY);
    c.lineTo(140, turnY - 5);
    c.lineTo(140, turnY + 5);
    c.closePath();
    c.fill();
    c.stroke();

    // Navigation arrow at (128, 206)
    var cx = 128;
    var cy = 200;
    c.fillStyle = "rgba(26, 115, 232, 0.24)";
    c.beginPath();
    c.arc(cx, cy, 20, 0, Math.PI * 2);
    c.fill();

    c.beginPath();
    c.moveTo(cx, cy - 13);
    c.lineTo(cx + 9.5, cy + 8.5);
    c.lineTo(cx, cy + 4);
    c.lineTo(cx - 9.5, cy + 8.5);
    c.closePath();
    c.fillStyle = "#1A73E8";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.5;
    c.lineJoin = "round";
    c.fill();
    c.stroke();
    c.restore();

    // 1. Top center clock pill (y = 6..30)
    var clock = getClockString();
    roundRectPath(c, 96, 6, 64, 24, 12);
    c.fillStyle = "rgba(20, 23, 29, 0.72)";
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.font = "700 13.5px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(clock, 128, 18.5);

    // 2. Left stacked speed circles (x = 38)
    var speed = 46 + Math.round(Math.sin(elapsed * 0.8) * 1);
    drawSpeedLimitCircle(c, 38, 54, 27, 50);
    drawCurrentSpeedCircle(c, 38, 118, 27, speed, false);

    // Upcoming limit pill (#EA580C)
    roundRectPath(c, 6, 151, 78, 21, 10.5);
    c.fillStyle = "#EA580C";
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.9)";
    c.lineWidth = 1.2;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.font = "700 10.5px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("↓40 · 180m", 45, 162);

    // 3. ETA pill (y = 224..250)
    roundRectPath(c, 50, 224, 156, 26, 13);
    c.fillStyle = "rgba(16, 19, 24, 0.78)";
    c.fill();
    c.strokeStyle = "rgba(255, 255, 255, 0.34)";
    c.lineWidth = 1.2;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.font = "700 12.5px 'Be Vietnam Pro', sans-serif";
    c.fillText("4,2 km · 9 phút", 128, 237.5);

    // WazeMod alert pill (y = 256..284)
    roundRectPath(c, 38, 256, 180, 28, 13);
    c.fillStyle = "rgba(16, 19, 24, 0.9)";
    c.fill();
    c.strokeStyle = "rgba(255, 193, 7, 0.85)";
    c.lineWidth = 1.4;
    c.stroke();
    c.fillStyle = "#FFD54F";
    c.font = "700 12.5px 'Be Vietnam Pro', sans-serif";
    c.fillText("Cam tốc độ · 300m", 128, 270.5);

    // 4. Bottom translucent HUD panel (y = 290..402)
    topRoundRectPath(c, 0, 290, LOGICAL_W, 112, 22);
    c.fillStyle = "rgba(30, 34, 42, 0.84)";
    c.fill();
    c.strokeStyle = "rgba(255, 255, 255, 0.28)";
    c.lineWidth = 1.2;
    c.stroke();

    drawRightTurnArrow(c, 14, 300, 56);

    c.fillStyle = "#FFFFFF";
    c.font = "700 28px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText("150 m", 80, 329);

    c.fillStyle = "rgba(255,255,255,0.96)";
    c.font = "700 17px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.fillText("Nguyễn Huệ", LOGICAL_W / 2, 378);
  }

  function drawSpeedCamTriangle(c, cx, cy) {
    c.save();
    c.beginPath();
    c.moveTo(cx, cy - 30);
    c.lineTo(cx + 35, cy + 26);
    c.lineTo(cx - 35, cy + 26);
    c.closePath();
    c.fillStyle = "#FACC15";
    c.fill();
    c.strokeStyle = "#D92D20";
    c.lineWidth = 6.5;
    c.lineJoin = "round";
    c.stroke();

    // Camera glyph inside QCVN warning triangle
    c.fillStyle = "#111827";
    roundRectPath(c, cx - 12, cy - 4, 18, 13, 3);
    c.fill();
    c.beginPath();
    c.moveTo(cx + 6, cy + 0.5);
    c.lineTo(cx + 13, cy - 3.5);
    c.lineTo(cx + 13, cy + 8.5);
    c.lineTo(cx + 6, cy + 4.5);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawTrafficLightBox(c, cx, cy, elapsed) {
    c.save();
    roundRectPath(c, cx - 18, cy - 33, 36, 66, 10);
    c.fillStyle = "#1F2937";
    c.fill();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.4;
    c.stroke();

    var phase = Math.floor(elapsed / 2.2) % 3;
    var lamps = [
      { y: cy - 18, color: phase === 0 ? "#EF4444" : "#450A0A" },
      { y: cy, color: phase === 1 ? "#F59E0B" : "#451A03" },
      { y: cy + 18, color: phase === 2 ? "#22C55E" : "#052E16" }
    ];
    lamps.forEach(function (l) {
      c.fillStyle = l.color;
      c.beginPath();
      c.arc(cx, l.y, 7.2, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
  }

  function drawFreeDriveMode(c, elapsed) {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    var leftCx = 66;
    var rightCx = 182;

    // Top clock
    c.fillStyle = "#F3F4F6";
    c.font = "700 20px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(getClockString(), LOGICAL_W / 2, 26);

    // Row 1: Speed limit (50) + live speed (48 km/h)
    drawSpeedLimitCircle(c, leftCx, 98, 38, 50);
    var liveSpeed = 48 + Math.round(Math.sin(elapsed * 0.7) * 1);
    c.fillStyle = "#FFFFFF";
    c.font = "700 46px 'Be Vietnam Pro', sans-serif";
    c.fillText(String(liveSpeed), rightCx, 92);
    c.fillStyle = "#9CA3AF";
    c.font = "600 15px 'Be Vietnam Pro', sans-serif";
    c.fillText("km/h", rightCx, 128);

    // Row 2: Speed camera QCVN warning triangle
    drawSpeedCamTriangle(c, leftCx, 198);
    c.fillStyle = "#FFFFFF";
    c.font = "700 32px 'Be Vietnam Pro', sans-serif";
    c.fillText("300m", rightCx, 188);
    c.fillStyle = "#FACC15";
    c.font = "600 14px 'Be Vietnam Pro', sans-serif";
    c.fillText("Cam tốc độ", rightCx, 218);

    // Row 3: Traffic light
    drawTrafficLightBox(c, leftCx, 290, elapsed);
    c.fillStyle = "#FFFFFF";
    c.font = "700 32px 'Be Vietnam Pro', sans-serif";
    c.fillText("150m", rightCx, 282);
    c.fillStyle = "#F87171";
    c.font = "600 14px 'Be Vietnam Pro', sans-serif";
    c.fillText("Đèn đỏ", rightCx, 312);

    // Divider line at y = 344
    c.strokeStyle = "rgba(255,255,255,0.2)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(24, 344);
    c.lineTo(LOGICAL_W - 24, 344);
    c.stroke();

    // Bottom road name
    c.fillStyle = "#F3F4F6";
    c.font = "700 18px 'Be Vietnam Pro', sans-serif";
    c.fillText("Tân Hòa Đông", LOGICAL_W / 2, 372);
  }

  function formatPseudoTotp(periodIndex) {
    var v = Math.abs((periodIndex * 2654435761) % 900000) + 100000;
    var s = String(v);
    return s.slice(0, 3) + " " + s.slice(3, 6);
  }

  function drawTotpMode(c) {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    var nowMs = Date.now();
    var periodIndex = Math.floor(nowMs / 30000);
    var remainSec = 30 - ((nowMs / 1000) % 30);
    var progress = remainSec / 30;
    var code = formatPseudoTotp(periodIndex);

    c.fillStyle = "#38BDF8";
    c.font = "700 14px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("2FA Offline", LOGICAL_W / 2, 34);

    c.fillStyle = "#94A3B8";
    c.font = "500 13.5px 'Be Vietnam Pro', sans-serif";
    c.fillText("Google · fit3hub", LOGICAL_W / 2, 66);

    // Big 6-digit code
    c.fillStyle = "#FFFFFF";
    c.font = "700 42px 'Be Vietnam Pro', sans-serif";
    c.fillText(code, LOGICAL_W / 2, 130);

    // 30s animated countdown ring
    var ringCx = LOGICAL_W / 2;
    var ringCy = 236;
    var ringR = 54;
    c.strokeStyle = "rgba(148, 163, 184, 0.22)";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
    c.stroke();

    var ringColor = remainSec <= 6 ? "#EF4444" : "#38BDF8";
    c.strokeStyle = ringColor;
    c.lineCap = "round";
    c.beginPath();
    c.arc(ringCx, ringCy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    c.stroke();

    c.fillStyle = "#F8FAFC";
    c.font = "700 26px 'Be Vietnam Pro', sans-serif";
    c.fillText(Math.ceil(remainSec) + "s", ringCx, ringCy);

    // Bottom hint pill
    roundRectPath(c, 34, 336, 188, 36, 18);
    c.fillStyle = "rgba(56, 189, 248, 0.14)";
    c.fill();
    c.strokeStyle = "rgba(56, 189, 248, 0.36)";
    c.lineWidth = 1.2;
    c.stroke();

    c.fillStyle = "#7DD3FC";
    c.font = "600 12.5px 'Be Vietnam Pro', sans-serif";
    c.fillText("Giữ để chép sang ĐT", LOGICAL_W / 2, 354.5);
  }

  function drawAppsMode(c) {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    c.fillStyle = "#F8FAFC";
    c.font = "700 15px 'Be Vietnam Pro', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("Ứng dụng (" + getClockString() + ")", LOGICAL_W / 2, 26);

    var cols = [68, 188];
    var rows = [92, 198, 304];

    ICON_LIST.forEach(function (item, idx) {
      var col = idx % 2;
      var row = Math.floor(idx / 2);
      var cx = cols[col];
      var cy = rows[row];

      // Subtle AMOLED tile ring
      roundRectPath(c, cx - 44, cy - 42, 88, 86, 20);
      c.fillStyle = idx === 0 ? "rgba(37, 99, 235, 0.22)" : "rgba(30, 41, 59, 0.56)";
      c.fill();
      c.strokeStyle = idx === 0 ? "rgba(56, 189, 248, 0.5)" : "rgba(148, 163, 184, 0.18)";
      c.lineWidth = 1.2;
      c.stroke();

      var img = state.icons[item.key];
      if (img && img.complete) {
        c.drawImage(img, cx - 23, cy - 30, 46, 46);
      } else {
        c.fillStyle = "#334155";
        c.beginPath();
        c.arc(cx, cy - 7, 20, 0, Math.PI * 2);
        c.fill();
      }

      c.fillStyle = "#F1F5F9";
      c.font = "600 12px 'Be Vietnam Pro', sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(item.label, cx, cy + 29);
    });
  }

  function render(force) {
    var now = performance.now();
    // Cap screen redraw to ~24fps to stay lightweight on GPU texture uploads
    if (!force && !state.dirty && now - state.lastDrawMs < 42) {
      return false;
    }
    state.lastDrawMs = now;
    state.dirty = false;

    var elapsed = (now - state.startTime) / 1000;
    ctx.save();
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

    if (state.mode === "hud") {
      drawFreeDriveMode(ctx, elapsed);
    } else if (state.mode === "totp") {
      drawTotpMode(ctx);
    } else if (state.mode === "apps") {
      drawAppsMode(ctx);
    } else {
      drawMapMode(ctx, elapsed);
    }

    ctx.restore();
    return true;
  }

  render(true);

  window.Fit3WatchDemo = {
    canvas: canvas,
    getMode: function () {
      return state.mode;
    },
    setMode: function (mode) {
      if (mode !== "map" && mode !== "hud" && mode !== "totp" && mode !== "apps") {
        mode = "map";
      }
      state.mode = mode;
      state.dirty = true;
      render(true);
    },
    update: function () {
      return render(false);
    }
  };
})();
