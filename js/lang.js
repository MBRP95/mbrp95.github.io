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
})();
