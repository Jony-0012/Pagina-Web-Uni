/* ==========================================================================
   SCRIPT COMPARTIDO DE APUNTES — ETSEIB (UPC)
   - Carga KaTeX automáticamente (sin repetir CDN en cada HTML)
   - Inyecta botón "← Volver al portal" con ruta relativa automática
   - Añade botón para desplegar/ocultar todas las soluciones (útil antes de exportar PDF)
   - Gestiona menú móvil y resaltado del índice activo
   ========================================================================== */

(function () {
  // Detectar prefijo relativo a la raíz a partir del propio <script src=".../assets/apuntes.js">
  var scriptEl = document.currentScript;
  var rootPrefix = "./";
  if (scriptEl && scriptEl.getAttribute("src")) {
    var src = scriptEl.getAttribute("src");
    var idx = src.indexOf("assets/apuntes.js");
    if (idx !== -1) {
      rootPrefix = src.slice(0, idx) || "./";
    }
  }

  function loadKaTeX() {
    if (document.querySelector('link[href*="katex"]')) return;

    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";
    document.head.appendChild(link);

    var katexJs = document.createElement("script");
    katexJs.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js";
    katexJs.defer = true;
    katexJs.onload = function () {
      var autoRender = document.createElement("script");
      autoRender.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js";
      autoRender.defer = true;
      autoRender.onload = function () {
        if (typeof renderMathInElement === "function") {
          renderMathInElement(document.body, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false },
              { left: "\\(", right: "\\)", display: false },
              { left: "\\[", right: "\\]", display: true }
            ],
            throwOnError: false
          });
        }
      };
      document.head.appendChild(autoRender);
    };
    document.head.appendChild(katexJs);
  }

  function initUI() {
    var sidebar = document.querySelector(".sidebar");
    var asignatura = document.body.getAttribute("data-asignatura") || "";
    var isCat = (document.documentElement.lang || "").toLowerCase().startsWith("ca");

    // 1. Inyectar botón "Volver al portal" al principio de la sidebar si no existe
    if (sidebar && !sidebar.querySelector(".toc-back-btn")) {
      var backLink = document.createElement("a");
      backLink.className = "toc-back-btn";
      backLink.href = rootPrefix + "index.html" + (asignatura ? "#" + asignatura : "");
      backLink.textContent = isCat ? "← Tornar al portal" : "← Volver al portal";
      sidebar.insertBefore(backLink, sidebar.firstChild);
    }

    // 2. Botón para abrir/cerrar todas las soluciones o autoevaluaciones
    var toggleables = document.querySelectorAll("details.solution-toggle, .quiz-block details");
    if (sidebar && toggleables.length > 0 && !sidebar.querySelector(".toc-secondary-btn")) {
      var actionsBox = sidebar.querySelector(".toc-actions");
      if (!actionsBox) {
        actionsBox = document.createElement("div");
        actionsBox.className = "toc-actions";
        var printBtn = sidebar.querySelector(".toc-print-btn");
        if (printBtn) {
          printBtn.parentNode.insertBefore(actionsBox, printBtn);
          actionsBox.appendChild(printBtn);
        } else {
          sidebar.appendChild(actionsBox);
        }
      }
      var toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "toc-secondary-btn";
      var allOpen = false;
      function updateLabel() {
        toggleBtn.textContent = allOpen
          ? (isCat ? "Ocultar solucions" : "Ocultar soluciones")
          : (isCat ? "Mostrar totes les solucions" : "Mostrar todas las soluciones");
      }
      updateLabel();
      toggleBtn.addEventListener("click", function () {
        allOpen = !allOpen;
        toggleables.forEach(function (d) { d.open = allOpen; });
        updateLabel();
      });
      actionsBox.appendChild(toggleBtn);
    }

    // 3. Botón de menú móvil
    if (sidebar && !document.querySelector(".mobile-toc-btn")) {
      var mobileBtn = document.createElement("button");
      mobileBtn.type = "button";
      mobileBtn.className = "mobile-toc-btn";
      mobileBtn.textContent = isCat ? "☰ Índex" : "☰ Índice";
      mobileBtn.addEventListener("click", function () {
        sidebar.classList.toggle("open");
      });
      document.body.appendChild(mobileBtn);

      sidebar.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          sidebar.classList.remove("open");
        });
      });
    }

    // 4. Resaltado de sección activa en la TOC
    var sections = document.querySelectorAll("main section[id], main .problem-card[id]");
    var tocLinks = document.querySelectorAll(".toc-list a[href^='#']");
    if ("IntersectionObserver" in window && sections.length && tocLinks.length) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var id = entry.target.getAttribute("id");
              tocLinks.forEach(function (link) {
                link.classList.toggle("active", link.getAttribute("href") === "#" + id);
              });
            }
          });
        },
        { rootMargin: "-15% 0px -70% 0px" }
      );
      sections.forEach(function (sec) { observer.observe(sec); });
    }
  }

  loadKaTeX();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUI);
  } else {
    initUI();
  }
})();
