(function () {
  var KEY = "mbrp-lang";
  var path = location.pathname || "/";

  function currentLang() {
    if (path === "/it" || path.indexOf("/it/") === 0) return "it";
    return "en";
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

  var root = document.querySelector("[data-carousel]");
  if (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll(".carousel-slide"));
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    var dotsWrap = root.querySelector("[data-dots]");
    var index = 0;
    var timer = null;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(nextIndex) {
      if (!slides.length) return;
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var on = i === index;
        slide.classList.toggle("is-active", on);
        slide.setAttribute("aria-hidden", on ? "false" : "true");
      });
      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
          dot.classList.toggle("is-active", i === index);
          dot.setAttribute("aria-current", i === index ? "true" : "false");
        });
      }
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      if (reduce || slides.length < 2) return;
      stop();
      timer = window.setInterval(function () {
        go(index + 1);
      }, 5000);
    }

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot" + (i === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", String(i + 1));
        dot.addEventListener("click", function () {
          go(i);
          start();
        });
        dotsWrap.appendChild(dot);
      });
    }

    if (prev) {
      prev.addEventListener("click", function () {
        go(index - 1);
        start();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        go(index + 1);
        start();
      });
    }

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", function (event) {
      if (!root.contains(event.relatedTarget)) start();
    });
    root.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index - 1);
        start();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(index + 1);
        start();
      }
    });

    go(0);
    start();
  }
})();
