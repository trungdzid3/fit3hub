(function () {
  var API_URL = "https://api.github.com/repos/trungdzid3/fit3hub/releases/latest";
  var SUN_SVG = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  var MOON_SVG = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';

  var I18N = {
    vi: {
      "doc.title": "Fit3 Hub: Ứng dụng đồng hành cho Galaxy Fit 3",
      "doc.desc": "Tải Fit3 Hub APK cho Samsung Galaxy Fit 3 (SM-R390): Bản đồ dẫn đường offline và trạm sạc EV, Tin nhắn Zalo/Messenger, Call Bridge VoIP 24/7, Tiết kiệm pin OneUI và 14 ứng dụng AMOLED.",
      "nav.aria": "Điều hướng chính",
      "nav.features": "Tính năng",
      "nav.apps": "Ứng dụng",
      "nav.install": "Cài đặt",
      "nav.download": "Tải APK",
      "lang.toggleText": "EN",
      "lang.toggleAria": "Switch to English",
      "theme.toLight": "Sáng",
      "theme.toDark": "Tối",
      "theme.ariaToLight": "Chuyển sang giao diện sáng",
      "theme.ariaToDark": "Chuyển sang giao diện tối",
      "hero.title": "Fit3 Hub cho Galaxy Fit 3",
      "hero.lead": "Bản đồ dẫn đường offline & trạm sạc EV, Tin nhắn Zalo/Messenger, Call Bridge VoIP 24/7, Tiết kiệm pin OneUI và 14 ứng dụng AMOLED.",
      "hero.ctaPrimary": "Tải Fit3 Hub (.apk)",
      "hero.ctaSecondary": "Xem bản phát hành",
      "hero.releaseFallback": "Tự động lấy bản APK mới nhất từ GitHub Releases",
      "hero.visualAria": "Mô hình 3D Galaxy Fit 3 chạy giao diện Fit3 Hub",
      "hero.stageAria": "Mô hình 3D đồng hồ Galaxy Fit 3 tương tác",
      "hero.stageHint": "Kéo xoay 360° · Nhấp đúp đặt lại",
      "mode.aria": "Chuyển màn hình demo từ APK",
      "mode.map": "Bản đồ",
      "mode.hud": "HUD",
      "mode.chat": "Tin nhắn",
      "mode.totp": "2FA",
      "mode.apps": "Ứng dụng",
      "swatch.aria": "Chọn màu vỏ Galaxy Fit 3",
      "swatch.silver": "Màu bạc dây trắng",
      "swatch.graphite": "Màu than chì",
      "swatch.rose": "Màu vàng hồng",
      "features.title": "Tính năng chính",
      "features.lead": "Tối ưu AMOLED, BLE 0xF3F0 hai chiều và tự động tiết kiệm pin trên mọi thiết bị.",
      "f1.title": "Dẫn đường offline & Trạm sạc EV",
      "f1.desc": "Bản đồ Google/OSM tự phục hồi, định tuyến xuyên Việt vn_all offline, hơn 22.000 trạm sạc & đổi pin xe điện, biển báo QCVN, xoay 3 chiều tự động và giữ màn hình khi hạ tay.",
      "f2.title": "Tin nhắn & Call Bridge VoIP 24/7",
      "f2.desc": "Hộp thư Zalo, Messenger, Telegram, SMS trên cổ tay, bàn phím tiếng Việt Telex/2X/T9, báo rung và từ chối cuộc gọi VoIP tức thì qua BLE 0xF3F0.",
      "f3.title": "Tiết kiệm pin chuẩn OneUI",
      "f3.desc": "3 mức Tắt / Tiết kiệm / Siêu tiết kiệm, tự bật dưới 15% và BLE nền thông minh.",
      "f4.title": "2FA Offline & Bảo mật",
      "f4.desc": "Tối đa 10 mã xác thực 30 giây mã hóa AES-GCM, quét QR và chép nhanh sang điện thoại.",
      "f5.title": "Nhà thông minh LAN trực tiếp",
      "f5.desc": "Điều khiển Tuya, Sonoff, Kasa, Tapo, Xiaomi, Broadlink IR, Home Assistant và MQTT trực tiếp qua mạng nội bộ.",
      "f6.title": "Mặt vòng đeo & FW gốc",
      "f6.desc": "Cài mặt vòng đeo .bin và nhận chỉ dẫn Google Maps ngay cả trên FW gốc/AZE2; khôi phục FW Samsung gốc bất kỳ lúc nào.",
      "apps.title": "14 Ứng dụng (.f3x)",
      "apps.lead": "Gọn nhẹ trên AMOLED, tối ưu pin và cài trực tiếp từ Fit3 Hub.",
      "a1.name": "Bản đồ & HUD",
      "a1.desc": "Dẫn đường offline vn_all, trạm sạc EV, xoay 3 chiều và giữ màn hình khi hạ tay.",
      "a2.name": "Tin nhắn",
      "a2.desc": "Đọc Zalo, Messenger, Telegram, SMS; trả lời nhanh miễn phí, gõ Telex/2X/T9 với FW Pro.",
      "a3.name": "2FA Bảo mật",
      "a3.desc": "Mã xác thực 30 giây AES-GCM, hỗ trợ quét QR.",
      "a4.name": "Nhà thông minh",
      "a4.desc": "6 giao thức LAN trực tiếp và Broadlink IR.",
      "a5.name": "Giá vàng",
      "a5.desc": "SJC/PNJ tự cập nhật mỗi ngày lúc 09:15 & 14:30.",
      "a6.name": "Ví QR",
      "a6.desc": "Lưu mã thanh toán và quét nhanh 4 khe.",
      "a7.name": "Ghi chú",
      "a7.desc": "Checklist và ghi chú đồng bộ 2 chiều qua BLE.",
      "a8.name": "Lịch âm",
      "a8.desc": "Tra cứu ngày âm dương, can chi.",
      "a9.name": "Bộ nhớ",
      "a9.desc": "Theo dõi /user, /nand và số app bằng font Samsung gốc.",
      "a10.name": "Pomodoro",
      "a10.desc": "Đếm giờ tập trung và nghỉ ngắn rung nhẹ.",
      "a11.name": "Bảng điểm",
      "a11.desc": "Ghi tỉ số hai đội nhanh khi chơi thể thao.",
      "a12.name": "Xúc xắc",
      "a12.desc": "Tung xúc xắc ngẫu nhiên gọn trên cổ tay.",
      "a13.name": "2048",
      "a13.desc": "Game xếp số bốn hướng mượt mà.",
      "a14.name": "Flappy Bird",
      "a14.desc": "Game giải trí nhẹ pin trên màn hình AMOLED.",
      "install.title": "Cài đặt 3 bước",
      "install.lead": "Yêu cầu Android 8.0 trở lên và Galaxy Fit 3 đã ghép đôi.",
      "s1.title": "Tải APK",
      "s1.desc": "Lấy tệp Fit3-Map.apk mới nhất, mở và xác nhận cài đặt.",
      "s2.title": "Cấp quyền",
      "s2.desc": "Cho phép Bluetooth, GPS, Đọc thông báo và chọn đồng hồ.",
      "s3.title": "Dùng ngay hoặc nâng cấp FW",
      "s3.desc": "Dùng ngay chỉ dẫn Google Maps & mặt vòng đeo trên FW gốc/AZE2, hoặc cập nhật Firmware Free/Pro trên nền R390XXU0AZA3 (pin >50%) để mở trọn 14 ứng dụng và BLE 2 chiều.",
      "footer.meta": "Fit3 Hub cho Samsung Galaxy Fit 3 (SM-R390, R390XXU0AZA3).",
      "footer.history": "Lịch sử phiên bản",
      "footer.download": "Tải bản mới nhất"
    },
    en: {
      "doc.title": "Fit3 Hub: Companion App for Galaxy Fit 3",
      "doc.desc": "Download Fit3 Hub APK for Samsung Galaxy Fit 3 (SM-R390): offline navigation and EV stations, Zalo/Messenger chat, 24/7 VoIP Call Bridge, OneUI power saving, and 14 AMOLED apps.",
      "nav.aria": "Primary navigation",
      "nav.features": "Features",
      "nav.apps": "Apps",
      "nav.install": "Install",
      "nav.download": "Download",
      "lang.toggleText": "VI",
      "lang.toggleAria": "Chuyển sang tiếng Việt",
      "theme.toLight": "Light",
      "theme.toDark": "Dark",
      "theme.ariaToLight": "Switch to light mode",
      "theme.ariaToDark": "Switch to dark mode",
      "hero.title": "Fit3 Hub for Galaxy Fit 3",
      "hero.lead": "Offline navigation & EV stations, Zalo/Messenger inbox, 24/7 VoIP Call Bridge, OneUI power saving, and 14 AMOLED apps.",
      "hero.ctaPrimary": "Download Fit3 Hub (.apk)",
      "hero.ctaSecondary": "View releases",
      "hero.releaseFallback": "Direct download of the latest APK from GitHub Releases",
      "hero.visualAria": "Interactive 3D Galaxy Fit 3 running Fit3 Hub",
      "hero.stageAria": "Interactive 3D Galaxy Fit 3 watch model",
      "hero.stageHint": "Drag to rotate 360° · Double-click to reset",
      "mode.aria": "Switch watch demo screen",
      "mode.map": "Map",
      "mode.hud": "HUD",
      "mode.chat": "Messages",
      "mode.totp": "2FA",
      "mode.apps": "Apps",
      "swatch.aria": "Choose Galaxy Fit 3 finish",
      "swatch.silver": "Silver finish, white band",
      "swatch.graphite": "Graphite finish",
      "swatch.rose": "Pink gold finish",
      "features.title": "Key Features",
      "features.lead": "AMOLED-tuned, bidirectional BLE 0xF3F0, and smart battery saving on any Android phone.",
      "f1.title": "Offline Navigation & EV Stations",
      "f1.desc": "Self-healing Google/OSM maps, offline vn_all routing, 22,000+ EV charging & battery swap stations, road signs, 3-way auto-rotate, and wrist-down keep-awake.",
      "f2.title": "Messages & 24/7 VoIP Call Bridge",
      "f2.desc": "Zalo, Messenger, Telegram, and SMS inbox on your wrist, Telex/2X/T9 keyboard, instant VoIP call vibration and quick reject over BLE 0xF3F0.",
      "f3.title": "OneUI-Style Power Saving",
      "f3.desc": "Off / Eco / Ultra Eco modes, auto-enable below 15%, and smart background BLE.",
      "f4.title": "Offline 2FA & Security",
      "f4.desc": "Up to 10 AES-GCM encrypted 30-second TOTP codes with QR scanning and one-hold phone copy.",
      "f5.title": "Direct LAN Smart Home",
      "f5.desc": "Control Tuya, Sonoff, Kasa, Tapo, Xiaomi, Broadlink IR, Home Assistant, and MQTT directly over local LAN.",
      "f6.title": "Watchfaces & Stock FW Support",
      "f6.desc": "Install .bin watchfaces and get Google Maps turn guidance even on stock/AZE2 firmware; revert to Samsung stock firmware anytime.",
      "apps.title": "14 Native Apps (.f3x)",
      "apps.lead": "Lightweight AMOLED apps installed directly from Fit3 Hub.",
      "a1.name": "Map & HUD",
      "a1.desc": "Offline vn_all routing, EV stations, 3-way rotation, and wrist-down keep-awake.",
      "a2.name": "Messages",
      "a2.desc": "Read Zalo, Messenger, Telegram & SMS; free quick replies, full Telex/2X/T9 keyboard with FW Pro.",
      "a3.name": "2FA Vault",
      "a3.desc": "30-second AES-GCM TOTP codes with QR import.",
      "a4.name": "Smart Home",
      "a4.desc": "6 direct LAN protocols plus Broadlink IR.",
      "a5.name": "Gold Prices",
      "a5.desc": "SJC/PNJ auto-sync daily at 09:15 & 14:30.",
      "a6.name": "QR Wallet",
      "a6.desc": "Store payment QR codes across 4 quick slots.",
      "a7.name": "Notes",
      "a7.desc": "Checklists and notes synced both ways over BLE.",
      "a8.name": "Lunar Calendar",
      "a8.desc": "Vietnamese lunar dates and stem-branch cycle.",
      "a9.name": "Storage",
      "a9.desc": "Inspect /user, /nand and app count using stock Samsung fonts.",
      "a10.name": "Pomodoro",
      "a10.desc": "Focus and break timer with gentle haptics.",
      "a11.name": "Scoreboard",
      "a11.desc": "Track two-team scores quickly during games.",
      "a12.name": "Dice",
      "a12.desc": "Quick random dice roller on your wrist.",
      "a13.name": "2048",
      "a13.desc": "Smooth four-way sliding number puzzle.",
      "a14.name": "Flappy Bird",
      "a14.desc": "Lightweight AMOLED arcade game.",
      "install.title": "3-Step Setup",
      "install.lead": "Requires Android 8.0+ and a paired Galaxy Fit 3.",
      "s1.title": "Download APK",
      "s1.desc": "Get the latest Fit3-Map.apk, open it, and confirm install.",
      "s2.title": "Grant Permissions",
      "s2.desc": "Allow Bluetooth, GPS, Notification Access, and pick your watch.",
      "s3.title": "Use Now or Upgrade FW",
      "s3.desc": "Use Google Maps turn alerts & watchfaces right away on stock/AZE2 FW, or flash Free/Pro firmware on R390XXU0AZA3 (>50% battery) to unlock all 14 apps and bidirectional BLE.",
      "footer.meta": "Fit3 Hub for Samsung Galaxy Fit 3 (SM-R390, R390XXU0AZA3).",
      "footer.history": "Release history",
      "footer.download": "Download latest"
    }
  };

  var latestRelease = null;

  function formatDate(iso, lang) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    var day = String(d.getDate()).padStart(2, "0");
    var month = String(d.getMonth() + 1).padStart(2, "0");
    if (lang === "en") return d.getFullYear() + "-" + month + "-" + day;
    return day + "/" + month + "/" + d.getFullYear();
  }

  function getActiveLang() {
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "vi";
  }

  function getActiveTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function tr(key, lang) {
    var dict = I18N[lang || getActiveLang()] || I18N.vi;
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (I18N.vi[key] || "");
  }

  function syncThemeButton(theme) {
    var lang = getActiveLang();
    var label = document.querySelector("[data-theme-label]");
    var icon = document.querySelector("[data-theme-icon]");
    var btn = document.querySelector("[data-theme-toggle]");
    var isDark = theme === "dark";
    if (label) label.textContent = tr(isDark ? "theme.toLight" : "theme.toDark", lang);
    if (icon) icon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    if (btn) {
      btn.setAttribute("aria-label", tr(isDark ? "theme.ariaToLight" : "theme.ariaToDark", lang));
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
  }

  function renderReleaseMeta(lang) {
    var metaEl = document.querySelector("[data-release-meta]");
    if (!metaEl) return;
    if (!latestRelease || !latestRelease.apk) {
      metaEl.textContent = tr("hero.releaseFallback", lang);
      return;
    }
    var apk = latestRelease.apk;
    var rel = latestRelease.rel;
    var mb = apk.size ? (apk.size / (1024 * 1024)).toFixed(2) + " MB" : "";
    var dt = formatDate(rel.published_at || apk.updated_at, lang);
    var parts = [];
    if (mb) parts.push((lang === "en" ? "Size " : "Dung lượng ") + mb);
    if (dt) parts.push((lang === "en" ? "released " : "phát hành ") + dt);
    metaEl.textContent = parts.length > 0 ? parts.join(", ") : tr("hero.releaseFallback", lang);
  }

  function applyLang(lang) {
    var next = lang === "en" ? "en" : "vi";
    document.documentElement.setAttribute("data-lang", next);
    document.documentElement.lang = next;
    try { localStorage.setItem("fit3-lang", next); } catch (e) {}

    document.title = tr("doc.title", next);
    var descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute("content", tr("doc.desc", next));

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      if (key === "hero.releaseFallback" && latestRelease && latestRelease.apk) continue;
      nodes[i].textContent = tr(key, next);
    }

    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    for (var j = 0; j < ariaNodes.length; j++) {
      var aKey = ariaNodes[j].getAttribute("data-i18n-aria");
      ariaNodes[j].setAttribute("aria-label", tr(aKey, next));
    }

    var langBtn = document.querySelector("[data-lang-toggle]");
    var langLabel = document.querySelector("[data-lang-label]");
    if (langLabel) langLabel.textContent = tr("lang.toggleText", next);
    if (langBtn) langBtn.setAttribute("aria-label", tr("lang.toggleAria", next));

    syncThemeButton(getActiveTheme());
    renderReleaseMeta(next);

    if (window.Fit3WatchDemo && typeof window.Fit3WatchDemo.setLang === "function") {
      window.Fit3WatchDemo.setLang(next);
    }
  }

  function initLangToggle() {
    var btn = document.querySelector("[data-lang-toggle]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      applyLang(getActiveLang() === "en" ? "vi" : "en");
    });
  }

  function initThemeToggle() {
    var btn = document.querySelector("[data-theme-toggle]");
    syncThemeButton(getActiveTheme());
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = getActiveTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("fit3-theme", next); } catch (e) {}
      syncThemeButton(next);
      if (window.Fit3ThreeScene && typeof window.Fit3ThreeScene.setTheme === "function") {
        window.Fit3ThreeScene.setTheme(next);
      }
    });
  }

  function initModeButtons() {
    var buttons = document.querySelectorAll("[data-watch-mode]");
    if (!buttons.length) return;
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var mode = this.getAttribute("data-watch-mode");
        for (var j = 0; j < buttons.length; j++) {
          var active = buttons[j] === this;
          buttons[j].classList.toggle("is-active", active);
          buttons[j].setAttribute("aria-pressed", active ? "true" : "false");
        }
        if (window.Fit3WatchDemo && typeof window.Fit3WatchDemo.setMode === "function") {
          window.Fit3WatchDemo.setMode(mode);
        }
        if (window.Fit3ThreeScene) {
          if (typeof window.Fit3ThreeScene.setMode === "function") {
            window.Fit3ThreeScene.setMode(mode);
          }
          if (typeof window.Fit3ThreeScene.pulseFlip === "function") {
            window.Fit3ThreeScene.pulseFlip();
          }
        }
      });
    }
  }

  function initFinishSwatches() {
    var buttons = document.querySelectorAll("[data-watch-finish]");
    if (!buttons.length) return;
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var finish = this.getAttribute("data-watch-finish");
        for (var j = 0; j < buttons.length; j++) {
          var active = buttons[j] === this;
          buttons[j].classList.toggle("is-active", active);
          buttons[j].setAttribute("aria-pressed", active ? "true" : "false");
        }
        if (window.Fit3ThreeScene && typeof window.Fit3ThreeScene.setFinish === "function") {
          window.Fit3ThreeScene.setFinish(finish);
        }
      });
    }
  }

  /* ThreeUI 3D Micro-Tilt & Cursor Specular Spotlight for desktop fine-pointer devices */
  function initCardTilt() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) return;

    var cards = document.querySelectorAll(".surface-card");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var raf = null;
        var nx = 0;
        var ny = 0;

        function apply() {
          raf = null;
          var rx = (-ny * 3.5).toFixed(2);
          var ry = (nx * 3.5).toFixed(2);
          card.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-2px)";
        }

        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var px = ((e.clientX - r.left) / r.width) * 100;
          var py = ((e.clientY - r.top) / r.height) * 100;
          card.style.setProperty("--mx", px.toFixed(1) + "%");
          card.style.setProperty("--my", py.toFixed(1) + "%");
          nx = (px / 100 - 0.5) * 2;
          ny = (py / 100 - 0.5) * 2;
          if (!raf) raf = requestAnimationFrame(apply);
        });

        card.addEventListener("pointerleave", function () {
          if (raf) {
            cancelAnimationFrame(raf);
            raf = null;
          }
          card.style.transform = "";
        });
      })(cards[i]);
    }
  }

  function initScrollReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add("is-visible");
      return;
    }

    document.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k++) {
        if (entries[k].isIntersecting) {
          entries[k].target.classList.add("is-visible");
          io.unobserve(entries[k].target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

    for (var j = 0; j < els.length; j++) {
      io.observe(els[j]);
    }
  }

  initLangToggle();
  initThemeToggle();
  initModeButtons();
  initFinishSwatches();
  initCardTilt();
  initScrollReveal();
  applyLang(getActiveLang());

  fetch(API_URL, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (rel) {
      if (!rel || !Array.isArray(rel.assets)) return;
      var apk = rel.assets.find(function (a) {
        return a && typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk");
      });
      if (!apk || !apk.browser_download_url) return;

      var links = document.querySelectorAll("[data-apk-download]");
      for (var i = 0; i < links.length; i++) {
        links[i].setAttribute("href", apk.browser_download_url);
        links[i].setAttribute("download", apk.name);
      }

      var tagEl = document.querySelector("[data-release-tag]");
      if (tagEl && rel.tag_name) {
        tagEl.textContent = rel.tag_name;
      }

      latestRelease = { rel: rel, apk: apk };
      renderReleaseMeta(getActiveLang());
    })
    .catch(function () {
      /* Keep static fallback links to direct releases/latest/download/Fit3-Map.apk URL */
    });
})();
