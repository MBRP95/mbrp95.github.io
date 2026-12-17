(function () {
  var KEY = "mbrp-lang";
  var path = location.pathname || "/";

  function currentLang() {
    if (path === "/en" || path.indexOf("/en/") === 0) return "en";
    return "it";
  }

  document.documentElement.lang = currentLang();
  try {
    localStorage.setItem(KEY, currentLang());
  } catch (e) {}

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[data-lang]");
    if (!link) return;
    try {
      localStorage.setItem(KEY, link.getAttribute("data-lang"));
    } catch (e) {}
  });

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  function setMenu(open) {
    if (!header || !toggle) return;
    header.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (header && toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("open"));
    });
    header.querySelectorAll("#site-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  var printBtn = document.querySelector("[data-print]");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  var shots = Array.prototype.slice.call(
    document.querySelectorAll(".shots img, .case-media img, .stats-shots img")
  );
  if (shots.length) {
    var it = currentLang() === "it";
    var index = 0;
    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", it ? "Immagine ingrandita" : "Enlarged image");
    var frame = document.createElement("div");
    frame.className = "lightbox-frame";
    var large = document.createElement("img");
    large.alt = "";
    frame.appendChild(large);
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lightbox-close";
    closeBtn.textContent = it ? "Chiudi" : "Close";
    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "lightbox-prev";
    prevBtn.textContent = it ? "Precedente" : "Previous";
    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "lightbox-next";
    nextBtn.textContent = it ? "Successiva" : "Next";
    dialog.appendChild(frame);
    dialog.appendChild(closeBtn);
    dialog.appendChild(prevBtn);
    dialog.appendChild(nextBtn);
    document.body.appendChild(dialog);

    function show(i) {
      index = (i + shots.length) % shots.length;
      var src = shots[index];
      large.src = src.currentSrc || src.src;
      large.alt = src.alt || "";
      var many = shots.length > 1;
      prevBtn.hidden = !many;
      nextBtn.hidden = !many;
      if (!dialog.open) dialog.showModal();
      closeBtn.focus();
    }

    shots.forEach(function (img, i) {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute(
        "aria-label",
        (it ? "Ingrandisci: " : "Enlarge: ") + (img.alt || "")
      );
      img.addEventListener("click", function () {
        show(i);
      });
      img.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          show(i);
        }
      });
    });

    closeBtn.addEventListener("click", function () {
      dialog.close();
    });
    prevBtn.addEventListener("click", function () {
      show(index - 1);
    });
    nextBtn.addEventListener("click", function () {
      show(index + 1);
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target === frame) dialog.close();
    });
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
      }
    });
  }

  var STATS_NS = "mbrp95.github.io";
  var STATS_API = "https://abacus.jasoncameron.dev";
  var AUTH_KEY = "mbrp-stats-auth";
  var VISIT_KEY = "mbrp-visit";
  var STATS_HASH =
    "55ad2150bfade25e8d3299cbf27b7ceb7277e8fdc555ab0c6b1c90102ba0028c";

  function isLiveHost() {
    return location.hostname === "mbrp95.github.io";
  }

  function isAuthed() {
    try {
      return localStorage.getItem(AUTH_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function markAuthed() {
    try {
      localStorage.setItem(AUTH_KEY, "1");
    } catch (e) {}
  }

  function isStatsPage() {
    return /\/stats\/?$/.test(path);
  }

  function statsRequest(pathName) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () {
      ctrl.abort();
    }, 4000);
    return fetch(STATS_API + pathName, {
      signal: ctrl.signal,
      mode: "cors",
    }).then(function (res) {
      clearTimeout(timer);
      if (res.status === 404) return { value: 0 };
      if (!res.ok) throw new Error("stats");
      return res.json();
    });
  }

  function readCount(key) {
    return statsRequest("/get/" + STATS_NS + "/" + key).then(function (data) {
      var n = data && data.value;
      return typeof n === "number" ? n : 0;
    });
  }

  function bumpCount(key) {
    return statsRequest("/hit/" + STATS_NS + "/" + key).then(function (data) {
      var n = data && data.value;
      return typeof n === "number" ? n : 0;
    });
  }

  function hexSha256(text) {
    return crypto.subtle
      .digest("SHA-256", new TextEncoder().encode(text))
      .then(function (buf) {
        return Array.from(new Uint8Array(buf))
          .map(function (b) {
            return b.toString(16).padStart(2, "0");
          })
          .join("");
      });
  }

  function pageStatKey() {
    var p = path.replace(/\/index\.html$/, "/");
    if (p === "/" || p === "/it/" || p === "/en/" || p === "/it" || p === "/en") {
      return "page-home";
    }
    if (p.indexOf("/cv") !== -1) return "page-cv";
    if (p.indexOf("smart-key-holder") !== -1) return "page-key";
    if (p.indexOf("pianificatore-turni") !== -1) return "page-turni";
    return "";
  }

  function fillStats() {
    var visitsEl = document.querySelector("[data-stat=visits]");
    var cvEl = document.querySelector("[data-stat=cv]");
    var pageEls = Array.prototype.slice.call(
      document.querySelectorAll("[data-page-stat]")
    );
    var keys = pageEls.map(function (el) {
      return el.getAttribute("data-page-stat");
    });
    Promise.all(
      [readCount("visits"), readCount("cv-downloads")].concat(
        keys.map(function (key) {
          return readCount(key);
        })
      )
    )
      .then(function (values) {
        if (visitsEl) visitsEl.textContent = values[0].toLocaleString("it-IT");
        if (cvEl) cvEl.textContent = values[1].toLocaleString("it-IT");
        pageEls.forEach(function (el, i) {
          el.textContent = values[i + 2].toLocaleString("it-IT");
        });
      })
      .catch(function () {
        var err = document.querySelector("[data-stats-error]");
        if (err) err.hidden = false;
      });
  }

  function showStats() {
    var lock = document.querySelector("[data-stats-lock]");
    var panel = document.querySelector("[data-stats-panel]");
    if (lock) lock.hidden = true;
    if (panel) panel.hidden = false;
    markAuthed();
    fillStats();
  }

  function setupStatsGate() {
    if (!isStatsPage()) return;
    var form = document.querySelector("[data-stats-lock]");
    if (isAuthed()) {
      showStats();
      return;
    }
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = form.querySelector('input[type="password"]');
      var wrong = form.querySelector("[data-stats-wrong]");
      var value = input ? input.value : "";
      hexSha256(value)
        .then(function (hash) {
          if (hash === STATS_HASH) {
            showStats();
            return;
          }
          if (wrong) wrong.hidden = false;
          if (input) {
            input.value = "";
            input.focus();
          }
        })
        .catch(function () {
          if (wrong) wrong.hidden = false;
        });
    });
  }

  setupStatsGate();

  if (isLiveHost() && !isAuthed() && !isStatsPage()) {
    try {
      if (!sessionStorage.getItem(VISIT_KEY)) {
        sessionStorage.setItem(VISIT_KEY, "1");
        bumpCount("visits").catch(function () {});
      }
      var pageKey = pageStatKey();
      if (pageKey && !sessionStorage.getItem("mbrp-" + pageKey)) {
        sessionStorage.setItem("mbrp-" + pageKey, "1");
        bumpCount(pageKey).catch(function () {});
      }
    } catch (e) {}
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest(
      'a[href*="/cv/Maria_Beatriz_Ragucci_Polato_"]'
    );
    if (!link || !isLiveHost() || isAuthed()) return;
    bumpCount("cv-downloads").catch(function () {});
  });
})();
