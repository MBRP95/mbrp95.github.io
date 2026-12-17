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
    document.querySelectorAll(".shots img, .case-media img")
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
})();
