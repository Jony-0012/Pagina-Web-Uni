/* ==========================================================================
   SCRIPT COMPARTIDO DE APUNTES — ETSEIB (UPC)
   - Carga KaTeX automáticamente (sin repetir CDN en cada HTML)
   - Inyecta botón "← Volver al portal" con ruta relativa automática
   - Añade botón para desplegar/ocultar todas las soluciones (útil antes de exportar PDF)
   - Gestiona menú móvil y resaltado del índice activo
   ========================================================================== */

(function () {
  // Aplicar tema guardado inmediatamente para evitar parpadeo
  var STORAGE_THEME_KEY = "theme";
  function getSavedTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    return "light";
  }
  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch (_) {}
    return next;
  }
  applyTheme(getSavedTheme());

  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_THEME_KEY && (e.newValue === "dark" || e.newValue === "light")) {
      document.documentElement.setAttribute("data-theme", e.newValue);
    }
  });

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
    if (document.querySelector('link[href*="katex"]')) {
      document.documentElement.dataset.katexState = "custom";
      return;
    }

    document.documentElement.dataset.katexState = "loading";

    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";
    document.head.appendChild(link);

    var katexJs = document.createElement("script");
    katexJs.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js";
    katexJs.defer = true;
    katexJs.onerror = function () {
      document.documentElement.dataset.katexState = "error";
    };
    katexJs.onload = function () {
      var autoRender = document.createElement("script");
      autoRender.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js";
      autoRender.defer = true;
      autoRender.onerror = function () {
        document.documentElement.dataset.katexState = "error";
      };
      autoRender.onload = function () {
        try {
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
          document.documentElement.dataset.katexState = "ready";
        } catch (_) {
          document.documentElement.dataset.katexState = "error";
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
    var isEmbedded = false;
    try {
      isEmbedded = window.self !== window.top;
    } catch (_) {
      isEmbedded = true;
    }
    if (isEmbedded) {
      document.body.classList.add("is-embedded");
    }

    // 1. Inyectar barra superior en sidebar: botón "Volver al portal" + botón Modo Oscuro
    if (sidebar) {
      var topBar = sidebar.querySelector(".toc-top-bar");
      var backLink = sidebar.querySelector(".toc-back-btn");
      if (!topBar) {
        topBar = document.createElement("div");
        topBar.className = "toc-top-bar";
        if (backLink) {
          backLink.parentNode.insertBefore(topBar, backLink);
          topBar.appendChild(backLink);
        } else {
          backLink = document.createElement("a");
          backLink.className = "toc-back-btn";
          backLink.href = rootPrefix + "index.html" + (asignatura ? "#" + asignatura : "");
          backLink.textContent = isCat ? "← Tornar al portal" : "← Volver al portal";
          topBar.appendChild(backLink);
          sidebar.insertBefore(topBar, sidebar.firstChild);
        }
      }

      if (!topBar.querySelector(".toc-embedded-label")) {
        var embLabel = document.createElement("span");
        embLabel.className = "toc-embedded-label";
        embLabel.textContent = isCat ? "Índex del tema" : "Índice del tema";
        topBar.insertBefore(embLabel, topBar.firstChild);
      }

      if (!topBar.querySelector(".toc-theme-btn")) {
        var themeBtn = document.createElement("button");
        themeBtn.type = "button";
        themeBtn.className = "toc-theme-btn";
        themeBtn.setAttribute("aria-label", isCat ? "Canviar tema" : "Cambiar tema");
        themeBtn.title = isCat ? "Mode clar / fosc" : "Modo claro / oscuro";
        themeBtn.innerHTML =
          '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>' +
          '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
        themeBtn.addEventListener("click", function () {
          var current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
          applyTheme(current === "dark" ? "light" : "dark");
        });
        topBar.appendChild(themeBtn);
      }

      if (!topBar.querySelector(".toc-collapse-btn")) {
        var collapseBtn = document.createElement("button");
        collapseBtn.type = "button";
        collapseBtn.className = "toc-collapse-btn";
        collapseBtn.setAttribute("aria-label", isCat ? "Ocultar índex" : "Ocultar índice");
        collapseBtn.title = isCat ? "Ocultar índex" : "Ocultar índice";
        collapseBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
        topBar.appendChild(collapseBtn);

        var showTocBtn = document.createElement("button");
        showTocBtn.type = "button";
        showTocBtn.className = "desktop-toc-show-btn";
        showTocBtn.setAttribute("aria-label", isCat ? "Mostrar índex" : "Mostrar índice");
        showTocBtn.title = isCat ? "Mostrar índex" : "Mostrar índice";
        showTocBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
          '<span>' + (isCat ? "Índex" : "Índice") + '</span>';
        document.body.appendChild(showTocBtn);

        function setTocCollapsed(collapsed) {
          document.body.classList.toggle("toc-collapsed", collapsed);
          try {
            localStorage.setItem("apuntes_toc_collapsed", collapsed ? "1" : "0");
          } catch (_) {}
        }

        try {
          if (localStorage.getItem("apuntes_toc_collapsed") === "1") {
            document.body.classList.add("toc-collapsed");
          }
        } catch (_) {}

        collapseBtn.addEventListener("click", function () {
          setTocCollapsed(true);
        });
        showTocBtn.addEventListener("click", function () {
          setTocCollapsed(false);
        });
      }
    }

    // 1b. Cronómetro opcional de práctica si el documento es un examen (.exam-info-bar)
    if (sidebar && document.querySelector(".exam-info-bar") && !sidebar.querySelector(".exam-timer-widget")) {
      var timerWidget = document.createElement("div");
      timerWidget.className = "exam-timer-widget";
      var defaultMinutes = 120;
      var totalSeconds = defaultMinutes * 60;
      var remainingSeconds = totalSeconds;
      var intervalId = null;

      function formatHMS(secs) {
        var s = Math.max(0, Math.floor(secs));
        var h = Math.floor(s / 3600);
        var m = Math.floor((s % 3600) / 60);
        var r = s % 60;
        return (
          String(h).padStart(2, "0") +
          ":" +
          String(m).padStart(2, "0") +
          ":" +
          String(r).padStart(2, "0")
        );
      }

      var lblTitle = isCat ? "Cronòmetre d'examen" : "Cronómetro de examen";
      var lblStart = isCat ? "Iniciar" : "Iniciar";
      var lblPause = isCat ? "Pausar" : "Pausar";
      var lblReset = isCat ? "Reiniciar" : "Reiniciar";

      timerWidget.innerHTML =
        '<div class="exam-timer-header"><span>' + lblTitle + '</span><span>⏱</span></div>' +
        '<div class="exam-timer-display">' + formatHMS(remainingSeconds) + '</div>' +
        '<div class="exam-timer-presets">' +
          '<button type="button" class="exam-timer-preset-btn" data-mins="60">1h</button>' +
          '<button type="button" class="exam-timer-preset-btn active" data-mins="120">2h</button>' +
          '<button type="button" class="exam-timer-preset-btn" data-mins="150">2h30m</button>' +
        '</div>' +
        '<div class="exam-timer-controls">' +
          '<button type="button" class="exam-timer-ctrl-btn primary" data-action="toggle">' + lblStart + '</button>' +
          '<button type="button" class="exam-timer-ctrl-btn" data-action="reset">' + lblReset + '</button>' +
        '</div>';

      var displayEl = timerWidget.querySelector(".exam-timer-display");
      var toggleCtrlBtn = timerWidget.querySelector('[data-action="toggle"]');
      var resetCtrlBtn = timerWidget.querySelector('[data-action="reset"]');
      var presetBtns = timerWidget.querySelectorAll(".exam-timer-preset-btn");

      function updateTimerView() {
        displayEl.textContent = formatHMS(remainingSeconds);
        timerWidget.classList.toggle("is-finished", remainingSeconds === 0);
        timerWidget.classList.toggle("is-warning", remainingSeconds > 0 && remainingSeconds <= 600);
        toggleCtrlBtn.textContent = intervalId ? lblPause : lblStart;
      }

      function stopTimer() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }

      presetBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          stopTimer();
          var mins = parseInt(btn.getAttribute("data-mins"), 10) || 120;
          totalSeconds = mins * 60;
          remainingSeconds = totalSeconds;
          presetBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
          updateTimerView();
        });
      });

      toggleCtrlBtn.addEventListener("click", function () {
        if (intervalId) {
          stopTimer();
          updateTimerView();
          return;
        }
        if (remainingSeconds <= 0) {
          remainingSeconds = totalSeconds;
        }
        intervalId = setInterval(function () {
          if (remainingSeconds > 0) {
            remainingSeconds -= 1;
            updateTimerView();
            if (remainingSeconds === 0) {
              stopTimer();
              updateTimerView();
            }
          }
        }, 1000);
        updateTimerView();
      });

      resetCtrlBtn.addEventListener("click", function () {
        stopTimer();
        remainingSeconds = totalSeconds;
        updateTimerView();
      });

      var actionsRef = sidebar.querySelector(".toc-actions") || sidebar.querySelector(".toc-print-btn");
      if (actionsRef && actionsRef.parentNode === sidebar) {
        sidebar.insertBefore(timerWidget, actionsRef);
      } else {
        sidebar.appendChild(timerWidget);
      }
    }

    // 1c. En exámenes HTML, ocultar todas las soluciones por defecto
    var isExamPage =
      Boolean(document.querySelector(".exam-info-bar")) ||
      /\/examens\//i.test(decodeURIComponent(window.location.pathname || ""));
    if (isExamPage) {
      document.querySelectorAll("details.solution-toggle").forEach(function (d) {
        d.open = false;
      });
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
      var allOpen = Array.prototype.some.call(toggleables, function (d) { return d.open; });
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
      toggleables.forEach(function (d) {
        d.addEventListener("toggle", function () {
          allOpen = Array.prototype.some.call(toggleables, function (item) { return item.open; });
          updateLabel();
        });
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
    tocLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        var href = link.getAttribute("href");
        if (!href || href.length < 2) return;
        var target = document.getElementById(href.slice(1));
        if (!target) return;
        var parentDetails = target.closest("details.solution-toggle");
        if (parentDetails && !parentDetails.open) {
          parentDetails.open = true;
        }
      });
    });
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

    // 5. Navegación Anterior / Siguiente cuando se abre el HTML de forma independiente
    if (sidebar && !isEmbedded && window.location.protocol !== "file:" && typeof fetch === "function") {
      injectStandaloneSiblingNav(sidebar, asignatura, isCat);
    }
  }

  function injectStandaloneSiblingNav(sidebar, asignatura, isCat) {
    fetch(rootPrefix + "catalog.json", { cache: "no-cache" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (catalog) {
        if (!catalog || !Array.isArray(catalog.subjects)) return;
        var currentPathname = decodeURIComponent(window.location.pathname || "");
        var matchedBlockNotes = null;
        var currentIdx = -1;

        for (var i = 0; i < catalog.subjects.length; i++) {
          var subj = catalog.subjects[i];
          if (asignatura && subj.id !== asignatura) continue;
          var blocks = subj.blocks || {};
          var blockIds = Object.keys(blocks);
          for (var b = 0; b < blockIds.length; b++) {
            var notes = [];
            var subgroups = blocks[blockIds[b]] || [];
            for (var s = 0; s < subgroups.length; s++) {
              var sg = subgroups[s];
              (sg.items || []).forEach(function (it) { if (it.htmlPath) notes.push(it); });
              (sg.children || []).forEach(function (ch) {
                (ch.items || []).forEach(function (it) { if (it.htmlPath) notes.push(it); });
              });
            }
            for (var n = 0; n < notes.length; n++) {
              var relClean = decodeURIComponent(notes[n].htmlPath.replace(/^\.\//, ""));
              if (currentPathname.endsWith("/" + relClean) || currentPathname === relClean) {
                matchedBlockNotes = notes;
                currentIdx = n;
                break;
              }
            }
            if (matchedBlockNotes) break;
          }
          if (matchedBlockNotes) break;
        }

        if (!matchedBlockNotes || matchedBlockNotes.length <= 1 || currentIdx === -1) return;
        if (sidebar.querySelector(".toc-sibling-nav")) return;

        var prevItem = currentIdx > 0 ? matchedBlockNotes[currentIdx - 1] : null;
        var nextItem = currentIdx < matchedBlockNotes.length - 1 ? matchedBlockNotes[currentIdx + 1] : null;

        var nav = document.createElement("div");
        nav.className = "toc-sibling-nav";

        var prevLink = document.createElement("a");
        prevLink.className = "toc-sibling-btn" + (prevItem ? "" : " is-disabled");
        prevLink.textContent = isCat ? "← Anterior" : "← Anterior";
        if (prevItem) {
          prevLink.href = rootPrefix + prevItem.htmlPath.replace(/^\.\//, "");
          prevLink.title = prevItem.title;
        } else {
          prevLink.setAttribute("aria-disabled", "true");
        }

        var nextLink = document.createElement("a");
        nextLink.className = "toc-sibling-btn" + (nextItem ? "" : " is-disabled");
        nextLink.textContent = isCat ? "Següent →" : "Siguiente →";
        if (nextItem) {
          nextLink.href = rootPrefix + nextItem.htmlPath.replace(/^\.\//, "");
          nextLink.title = nextItem.title;
        } else {
          nextLink.setAttribute("aria-disabled", "true");
        }

        nav.appendChild(prevLink);
        nav.appendChild(nextLink);

        var actionsBox = sidebar.querySelector(".toc-actions");
        if (actionsBox) {
          actionsBox.parentNode.insertBefore(nav, actionsBox.nextSibling);
        } else {
          sidebar.appendChild(nav);
        }
      })
      .catch(function () {});
  }

  function initReadingProgressBar() {
    if (document.querySelector(".reading-progress-bar")) return;
    var bar = document.createElement("div");
    bar.className = "reading-progress-bar";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var ticking = false;
    function updateBar() {
      ticking = false;
      var docEl = document.documentElement;
      var scrollTop = window.scrollY || docEl.scrollTop || 0;
      var maxScroll = (docEl.scrollHeight || 0) - window.innerHeight;
      if (maxScroll <= 40) {
        bar.style.width = "0%";
        return;
      }
      var pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      bar.style.width = pct.toFixed(1) + "%";
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateBar);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateBar, { passive: true });
    updateBar();
  }

  function initBackToTop() {
    if (document.querySelector(".back-to-top-btn")) return;
    var isCat = (document.documentElement.lang || "").toLowerCase().startsWith("ca");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top-btn";
    btn.setAttribute("aria-label", isCat ? "Tornar a dalt" : "Volver arriba");
    btn.title = isCat ? "Tornar a dalt" : "Volver arriba";
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>';
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(btn);

    function updateVisibility() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      btn.classList.toggle("is-visible", scrollTop > 420);
    }

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
  }

  function initPrintAutoExpand() {
    var closedBeforePrint = [];
    window.addEventListener("beforeprint", function () {
      closedBeforePrint = [];
      document.querySelectorAll("details.solution-toggle, .quiz-block details").forEach(function (d) {
        if (!d.open) {
          closedBeforePrint.push(d);
          d.open = true;
        }
      });
    });
    window.addEventListener("afterprint", function () {
      closedBeforePrint.forEach(function (d) {
        d.open = false;
      });
      closedBeforePrint = [];
    });
  }

  loadKaTeX();
  initPrintAutoExpand();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initUI();
      initReadingProgressBar();
      initBackToTop();
    });
  } else {
    initUI();
    initReadingProgressBar();
    initBackToTop();
  }
})();
