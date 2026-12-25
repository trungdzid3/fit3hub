(function () {
  var API_URL = "https://api.github.com/repos/trungdzid3/fit3-map-releases/releases/latest";

  function formatDateVi(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    var day = String(d.getDate()).padStart(2, "0");
    var month = String(d.getMonth() + 1).padStart(2, "0");
    return day + "/" + month + "/" + d.getFullYear();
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
      });
    }
  }

  initModeButtons();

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
      /* Keep static fallback links to GitHub Releases latest page */
    });
})();
