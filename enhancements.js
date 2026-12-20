/**
 * Mejoras progresivas para Apunts ETSEIB:
 * - Registro de Service Worker (PWA) con detección de actualizaciones
 * - Temporizador de estudio / examen (25m Pomodoro, 50m Sesión, 1h15 Parcial, 2h Final)
 * - Notificación visual (toast) + aviso sonoro opcional al terminar (sin alert() bloqueante)
 * - Historial de últimos recursos sincronizado con app.js (window.PortalEnhancements)
 */
(() => {
  "use strict";

  const RECENT_KEY = "etseib_recent_docs";
  const MAX_RECENTS = 6;

  // 1. Registro PWA (solo en http/https)
  if (
    "serviceWorker" in navigator &&
    (location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1")
  ) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // 2. Idioma sincronizado con <html lang="...">
  function getLang() {
    const htmlLang = document.documentElement.getAttribute("lang");
    if (htmlLang === "es") return "es";
    if (htmlLang === "ca") return "ca";
    const active = document.querySelector(".lang-btn.active");
    return active?.dataset?.lang === "es" ? "es" : "ca";
  }

  const LANG_TEXT = {
    ca: {
      title: "Temporitzador d'estudi",
      start: "Inicia",
      pause: "Pausa",
      reset: "Reinicia",
      recents: "Oberts recentment",
      empty: "Encara no has obert cap apunt.",
      done: "Temps acabat! Fes una pausa o revisa el que has fet.",
      presetHints: {
        25: "Pomodoro · 25 min",
        50: "Bloc intens · 50 min",
        75: "Parcial tipus · 1 h 15",
        120: "Examen final · 2 h",
      },
      fabAria: "Obrir temporitzador d'estudi",
      closeAria: "Tancar",
    },
    es: {
      title: "Temporizador de estudio",
      start: "Iniciar",
      pause: "Pausa",
      reset: "Reiniciar",
      recents: "Abiertos recientemente",
      empty: "Aún no has abierto ningún apunte.",
      done: "¡Tiempo terminado! Haz una pausa o revisa tu progreso.",
      presetHints: {
        25: "Pomodoro · 25 min",
        50: "Bloque intenso · 50 min",
        75: "Parcial tipo · 1 h 15",
        120: "Examen final · 2 h",
      },
      fabAria: "Abrir temporizador de estudio",
      closeAria: "Cerrar",
    },
  };

  // 3. Toast no bloqueante
  let toastTimer = null;
  function showToast(msg, durationMs = 3400) {
    let el = document.getElementById("portalToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "portalToast";
      el.className = "portal-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, durationMs);
  }

  // Sonido sutil de fin de temporizador (Web Audio API)
  function playDoneChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.38);
      });
    } catch (_) {
      // Ignorar si el navegador bloquea audio automático
    }
  }

  // 4. Recientes compartidos con app.js
  function loadRecents() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function recordRecent(entry) {
    if (!entry || !entry.href || !entry.title) return;
    const list = loadRecents().filter((item) => item.href !== entry.href);
    list.unshift({
      title: String(entry.title).trim().slice(0, 90),
      href: String(entry.href),
      isInternal: Boolean(entry.isInternal),
      subjectCode: entry.subjectCode || "",
      accent: entry.accent || "#2563eb",
      ts: Date.now(),
    });
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENTS)));
    } catch (_) {}
    renderRecents();
  }

  function renderRecents() {
    const listEl = document.getElementById("stpRecentList");
    if (!listEl) return;
    const t = LANG_TEXT[getLang()];
    const recents = loadRecents();
    listEl.innerHTML = "";
    if (!recents.length) {
      const li = document.createElement("li");
      li.className = "stp-empty";
      li.textContent = t.empty;
      listEl.appendChild(li);
      return;
    }
    recents.forEach((item) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = item.href;
      if (!item.isInternal) {
        a.target = "_blank";
        a.rel = "noopener";
      } else {
        a.addEventListener("click", () => {
          const panel = document.getElementById("studyToolsPanel");
          const fab = document.getElementById("studyToolsFab");
          if (panel) panel.hidden = true;
          if (fab) fab.setAttribute("aria-expanded", "false");
        });
      }
      const titleSpan = document.createElement("span");
      titleSpan.className = "stp-recent-title";
      titleSpan.textContent = item.title;
      a.appendChild(titleSpan);
      if (item.subjectCode) {
        const subjSpan = document.createElement("span");
        subjSpan.className = "stp-recent-subj";
        subjSpan.textContent = item.subjectCode;
        a.appendChild(subjSpan);
      }
      li.appendChild(a);
      listEl.appendChild(li);
    });
  }

  // Exponer API pública inmediatamente para que app.js pueda leer recientes en el primer render
  let togglePanelRef = () => {};
  window.PortalEnhancements = {
    recordRecent,
    loadRecents,
    renderRecents,
    showToast,
    toggleTimerPanel: (forceOpen) => togglePanelRef(forceOpen),
  };

  // 5. Widget de temporizador flotante
  let activeMinutes = 25;
  let totalSeconds = 25 * 60;
  let remainingSeconds = 25 * 60;
  let timerInterval = null;
  let endTimestamp = null;

  function formatTime(sec) {
    const safe = Math.max(0, Math.ceil(sec));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function initWidget() {
    if (document.getElementById("studyToolsFab")) return;

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "studyToolsFab";
    fab.className = "study-tools-fab";
    fab.setAttribute("aria-expanded", "false");
    fab.innerHTML =
      `<span class="timer-dot" aria-hidden="true"></span>` +
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>` +
      `<span id="studyFabLabel">25:00</span>`;

    const panel = document.createElement("div");
    panel.id = "studyToolsPanel";
    panel.className = "study-tools-panel";
    panel.hidden = true;
    panel.innerHTML = `
      <div class="stp-header">
        <span class="stp-title" id="stpTitle">Temporitzador d'estudi</span>
        <button type="button" class="stp-close" id="stpClose" aria-label="Tancar">✕</button>
      </div>
      <div class="stp-timer-display" id="stpDisplay">25:00</div>
      <div class="stp-mode-hint" id="stpModeHint">Pomodoro · 25 min</div>
      <div class="stp-presets">
        <button type="button" class="stp-btn is-active" data-min="25">25m</button>
        <button type="button" class="stp-btn" data-min="50">50m</button>
        <button type="button" class="stp-btn" data-min="75">1h15</button>
        <button type="button" class="stp-btn" data-min="120">2h</button>
      </div>
      <div class="stp-actions">
        <button type="button" class="stp-btn primary" id="stpToggle">Inicia</button>
        <button type="button" class="stp-btn" id="stpReset">Reinicia</button>
      </div>
      <div class="stp-section-label" id="stpRecentLabel">Oberts recentment</div>
      <ul class="stp-recent-list" id="stpRecentList"></ul>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const display = document.getElementById("stpDisplay");
    const fabLabel = document.getElementById("studyFabLabel");
    const toggleBtn = document.getElementById("stpToggle");
    const resetBtn = document.getElementById("stpReset");
    const closeBtn = document.getElementById("stpClose");
    const titleEl = document.getElementById("stpTitle");
    const modeHintEl = document.getElementById("stpModeHint");
    const recentLabelEl = document.getElementById("stpRecentLabel");

    function syncTexts() {
      const t = LANG_TEXT[getLang()];
      titleEl.textContent = t.title;
      recentLabelEl.textContent = t.recents;
      toggleBtn.textContent = timerInterval ? t.pause : t.start;
      resetBtn.textContent = t.reset;
      modeHintEl.textContent = t.presetHints[activeMinutes] || `${activeMinutes} min`;
      fab.setAttribute("aria-label", t.fabAria);
      fab.setAttribute("title", t.title);
      closeBtn.setAttribute("aria-label", t.closeAria);
      renderRecents();
    }

    function updateDisplay() {
      const str = formatTime(remainingSeconds);
      display.textContent = str;
      fabLabel.textContent = str;
    }

    function stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      endTimestamp = null;
      fab.classList.remove("is-running");
      syncTexts();
    }

    function closePanel() {
      panel.hidden = true;
      fab.setAttribute("aria-expanded", "false");
    }

    function togglePanel(forceOpen) {
      const willOpen = typeof forceOpen === "boolean" ? forceOpen : panel.hidden;
      panel.hidden = !willOpen;
      fab.setAttribute("aria-expanded", String(willOpen));
      fab.classList.remove("is-finished");
      if (willOpen) syncTexts();
    }

    fab.addEventListener("click", () => togglePanel());
    closeBtn.addEventListener("click", closePanel);

    // Cerrar al hacer clic fuera o con Escape
    document.addEventListener("click", (e) => {
      if (panel.hidden) return;
      if (!e.target.closest("#studyToolsPanel") && !e.target.closest("#studyToolsFab")) {
        closePanel();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) {
        closePanel();
      }
    });

    panel.querySelectorAll("[data-min]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopTimer();
        fab.classList.remove("is-finished");
        activeMinutes = Number(btn.dataset.min) || 25;
        totalSeconds = activeMinutes * 60;
        remainingSeconds = totalSeconds;
        panel.querySelectorAll("[data-min]").forEach((b) =>
          b.classList.toggle("is-active", b === btn)
        );
        updateDisplay();
        syncTexts();
      });
    });

    toggleBtn.addEventListener("click", () => {
      fab.classList.remove("is-finished");
      if (timerInterval) {
        remainingSeconds = Math.max(0, Math.round((endTimestamp - Date.now()) / 1000));
        stopTimer();
        updateDisplay();
        return;
      }
      if (remainingSeconds <= 0) remainingSeconds = totalSeconds;
      endTimestamp = Date.now() + remainingSeconds * 1000;
      fab.classList.add("is-running");
      timerInterval = setInterval(() => {
        remainingSeconds = Math.max(0, Math.round((endTimestamp - Date.now()) / 1000));
        updateDisplay();
        if (remainingSeconds <= 0) {
          stopTimer();
          fab.classList.add("is-finished");
          playDoneChime();
          showToast(LANG_TEXT[getLang()].done, 6000);
        }
      }, 500);
      syncTexts();
    });

    resetBtn.addEventListener("click", () => {
      stopTimer();
      fab.classList.remove("is-finished");
      remainingSeconds = totalSeconds;
      updateDisplay();
    });

    // Sincronizar idioma cuando app.js cambia <html lang>
    const obs = new MutationObserver(() => syncTexts());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    togglePanelRef = togglePanel;

    updateDisplay();
    syncTexts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWidget);
  } else {
    initWidget();
  }
})();
