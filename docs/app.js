(function () {
  var API_URL = "https://api.github.com/repos/trungdzid3/fit3hub/releases/latest";
  var SUN_SVG = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  var MOON_SVG = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';

  function formatDateVi(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    var day = String(d.getDate()).padStart(2, "0");
    var month = String(d.getMonth() + 1).padStart(2, "0");
    return day + "/" + month + "/" + d.getFullYear();
  }

  function getActiveTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function syncThemeButton(theme) {
    var label = document.querySelector("[data-theme-label]");
    var icon = document.querySelector("[data-theme-icon]");
    var btn = document.querySelector("[data-theme-toggle]");
    var isDark = theme === "dark";
    if (label) label.textContent = isDark ? "Sáng" : "Tối";
    if (icon) icon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    if (btn) {
      btn.setAttribute("aria-label", isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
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

  initThemeToggle();
  initModeButtons();
  initFinishSwatches();
  initCardTilt();
  initScrollReveal();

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

      var metaEl = document.querySelector("[data-release-meta]");
      if (metaEl) {
        var mb = apk.size ? (apk.size / (1024 * 1024)).toFixed(2) + " MB" : "";
        var dt = formatDateVi(rel.published_at || apk.updated_at);
        var parts = [];
        if (mb) parts.push("Dung lượng " + mb);
        if (dt) parts.push("phát hành " + dt);
        if (parts.length > 0) metaEl.textContent = parts.join(", ");
      }
    })
    .catch(function () {
      /* Keep static fallback links to direct releases/latest/download/Fit3-Map.apk URL */
    });
})();
