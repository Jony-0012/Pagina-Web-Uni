/* ==========================================================================
   MOTOR INTERACTIVO DE CUESTIONARIOS — TEQ · ETSEIB (UPC)
   Soporta:
   - data-type="select"   (desplegable de opción única)
   - data-type="multi"    (casillas de verificación con crédito parcial Moodle)
   - data-type="number"   (entrada numérica con coma o punto + rangos alternativos)
   Guarda automáticamente el progreso en localStorage.
   ========================================================================== */
(function () {
  "use strict";

  function parseLocaleNumber(raw) {
    if (typeof raw !== "string") return NaN;
    var s = raw.trim().replace(/\s+/g, "").replace(/€/g, "").replace(/%/g, "");
    if (!s) return NaN;
    // Soportar coma decimal europea (2,017) y punto decimal (2.017)
    if (s.indexOf(",") !== -1 && s.indexOf(".") !== -1) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (s.indexOf(",") !== -1) {
      s = s.replace(",", ".");
    }
    var n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatScore(val) {
    return val.toFixed(2).replace(".", ",");
  }

  function initInteractiveQuiz() {
    var quizRoot = document.querySelector("[data-quiz-id]");
    if (!quizRoot) return;

    var quizId = quizRoot.getAttribute("data-quiz-id");
    var storageKey = "etseib_iq_" + quizId;
    var items = Array.prototype.slice.call(quizRoot.querySelectorAll(".iq-item[data-qid]"));
    if (!items.length) return;

    var state = loadState();

    function loadState() {
      try {
        var raw = localStorage.getItem(storageKey);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") return parsed;
        }
      } catch (_) {}
      return { answers: {}, checked: {} };
    }

    function saveState() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch (_) {}
    }

    function getItemWeight(el) {
      var w = Number(el.getAttribute("data-points"));
      return Number.isFinite(w) && w > 0 ? w : 1;
    }

    function clearVisualMarks(el) {
      el.classList.remove("is-correct", "is-partial", "is-wrong");
      el.querySelectorAll(".iq-option").forEach(function (lbl) {
        lbl.classList.remove("opt-ok", "opt-missed", "opt-bad");
        var b = lbl.querySelector(".iq-opt-badge");
        if (b) b.remove();
      });
      var fb = el.querySelector(".iq-feedback");
      if (fb) {
        fb.classList.remove("is-visible", "fb-ok", "fb-partial", "fb-bad");
        fb.innerHTML = "";
      }
      var st = el.querySelector(".iq-q-status");
      if (st) st.textContent = "Pendent";
    }

    function addOptBadge(lbl, text) {
      var span = document.createElement("span");
      span.className = "iq-opt-badge";
      span.textContent = text;
      lbl.appendChild(span);
    }

    function readUserValue(el) {
      var qtype = el.getAttribute("data-type");
      if (qtype === "select") {
        var sel = el.querySelector("select.iq-select");
        return sel ? sel.value : "";
      }
      if (qtype === "multi") {
        var checked = [];
        el.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
          checked.push(cb.value);
        });
        return checked;
      }
      if (qtype === "number") {
        var inp = el.querySelector("input.iq-input");
        return inp ? inp.value : "";
      }
      return "";
    }

    function applyUserValue(el, val) {
      var qtype = el.getAttribute("data-type");
      if (qtype === "select") {
        var sel = el.querySelector("select.iq-select");
        if (sel && typeof val === "string") sel.value = val;
      } else if (qtype === "multi") {
        var arr = Array.isArray(val) ? val : [];
        el.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
          cb.checked = arr.indexOf(cb.value) !== -1;
        });
      } else if (qtype === "number") {
        var inp = el.querySelector("input.iq-input");
        if (inp && typeof val === "string") inp.value = val;
      }
    }

    function evaluateItem(el) {
      clearVisualMarks(el);
      var qtype = el.getAttribute("data-type");
      var fb = el.querySelector(".iq-feedback");
      var st = el.querySelector(".iq-q-status");
      var ansAttr = el.getAttribute("data-answer") || "";
      var extraNote = el.getAttribute("data-feedback") || "";
      var officialText = el.getAttribute("data-answer-label") || "";
      var fraction = 0;

      if (qtype === "select") {
        var userSel = readUserValue(el);
        if (!userSel) {
          if (fb) {
            fb.className = "iq-feedback is-visible fb-bad";
            fb.innerHTML = "Selecciona una opció abans de comprovar.";
          }
          return null;
        }
        if (userSel === ansAttr) {
          fraction = 1;
          el.classList.add("is-correct");
          if (st) st.textContent = "Correcte · 1/1";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-ok";
            fb.innerHTML = "<strong>✓ Correcte.</strong> " + extraNote;
          }
        } else {
          fraction = 0;
          el.classList.add("is-wrong");
          if (st) st.textContent = "Incorrecte · 0/1";
          var correctLbl = officialText || ansAttr;
          var selEl = el.querySelector("select.iq-select");
          if (!officialText && selEl) {
            var opt = selEl.querySelector('option[value="' + ansAttr.replace(/"/g, '\\"') + '"]');
            if (opt) correctLbl = opt.textContent;
          }
          if (fb) {
            fb.className = "iq-feedback is-visible fb-bad";
            fb.innerHTML =
              "<strong>✗ Incorrecte.</strong> Resposta oficial: <strong>" +
              escapeHtml(correctLbl) +
              "</strong>." +
              (extraNote ? " " + extraNote : "");
          }
        }
      } else if (qtype === "multi") {
        var correctVals = ansAttr
          .split("|")
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
        var chosen = readUserValue(el);
        if (!chosen.length) {
          if (fb) {
            fb.className = "iq-feedback is-visible fb-bad";
            fb.innerHTML = "Marca com a mínim una opció abans de comprovar.";
          }
          return null;
        }
        var totalOpts = el.querySelectorAll('input[type="checkbox"]').length;
        var wrongChoices = Math.max(1, totalOpts - correctVals.length);
        var rightPicked = 0;
        var wrongPicked = 0;

        el.querySelectorAll(".iq-option").forEach(function (lbl) {
          var cb = lbl.querySelector('input[type="checkbox"]');
          if (!cb) return;
          var isKey = correctVals.indexOf(cb.value) !== -1;
          if (cb.checked && isKey) {
            rightPicked += 1;
            lbl.classList.add("opt-ok");
            addOptBadge(lbl, "✓ Correcta");
          } else if (cb.checked && !isKey) {
            wrongPicked += 1;
            lbl.classList.add("opt-bad");
            addOptBadge(lbl, "✗ No correcta");
          } else if (!cb.checked && isKey) {
            lbl.classList.add("opt-missed");
            addOptBadge(lbl, "! Faltava");
          }
        });

        // Puntuación estilo Moodle: +1/k por cada acierto, -1/m por cada error (mínimo 0)
        var rawFrac = rightPicked / correctVals.length - wrongPicked / wrongChoices;
        fraction = Math.max(0, Math.min(1, rawFrac));

        if (rightPicked === correctVals.length && wrongPicked === 0) {
          el.classList.add("is-correct");
          if (st) st.textContent = "Correcte · 100%";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-ok";
            fb.innerHTML = "<strong>✓ Correcte!</strong> Has encertat totes les afirmacions. " + extraNote;
          }
        } else if (fraction > 0 || rightPicked > 0) {
          el.classList.add("is-partial");
          if (st) st.textContent = "Parcial · " + Math.round(fraction * 100) + "%";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-partial";
            fb.innerHTML =
              "<strong>◐ Parcialment correcte</strong> (" +
              rightPicked +
              "/" +
              correctVals.length +
              " correctes, " +
              wrongPicked +
              " incorrecta" +
              (wrongPicked === 1 ? "" : "s") +
              "). Revisa les opcions marcades en ambre i vermell. " +
              extraNote;
          }
        } else {
          el.classList.add("is-wrong");
          if (st) st.textContent = "Incorrecte · 0%";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-bad";
            fb.innerHTML =
              "<strong>✗ Incorrecte.</strong> Les opcions correctes estan destacades en ambre. " +
              extraNote;
          }
        }
      } else if (qtype === "number") {
        var rawVal = readUserValue(el);
        var num = parseLocaleNumber(rawVal);
        if (!Number.isFinite(num)) {
          if (fb) {
            fb.className = "iq-feedback is-visible fb-bad";
            fb.innerHTML = "Introdueix un valor numèric (s'accepta coma o punt decimal).";
          }
          return null;
        }
        var target = Number(el.getAttribute("data-answer"));
        var tol = Number(el.getAttribute("data-tol") || "0");
        var altRangesAttr = el.getAttribute("data-alt-ranges") || "";
        var matchedMain = Math.abs(num - target) <= tol;
        var matchedAltMsg = "";

        if (!matchedMain && altRangesAttr) {
          // Formato JSON: [{"min":1.30,"max":1.38,"msg":"..."}]
          try {
            var alts = JSON.parse(altRangesAttr);
            for (var i = 0; i < alts.length; i++) {
              if (num >= alts[i].min && num <= alts[i].max) {
                matchedAltMsg = alts[i].msg || "";
                break;
              }
            }
          } catch (_) {}
        }

        if (matchedMain) {
          fraction = 1;
          el.classList.add("is-correct");
          if (st) st.textContent = "Correcte · 1/1";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-ok";
            fb.innerHTML =
              "<strong>✓ Correcte.</strong> Valor oficial Atenea: <strong>" +
              escapeHtml(officialText || String(target).replace(".", ",")) +
              "</strong>. " +
              extraNote;
          }
        } else if (matchedAltMsg) {
          fraction = 1;
          el.classList.add("is-correct");
          if (st) st.textContent = "Correcte (alt.) · 1/1";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-ok";
            fb.innerHTML =
              "<strong>✓ Correcte!</strong> " +
              matchedAltMsg +
              " (Clau de referència Atenea: <strong>" +
              escapeHtml(officialText || String(target).replace(".", ",")) +
              "</strong>).";
          }
        } else {
          fraction = 0;
          el.classList.add("is-wrong");
          if (st) st.textContent = "Incorrecte · 0/1";
          if (fb) {
            fb.className = "iq-feedback is-visible fb-bad";
            fb.innerHTML =
              "<strong>✗ Incorrecte.</strong> Valor oficial Atenea: <strong>" +
              escapeHtml(officialText || String(target).replace(".", ",")) +
              "</strong>." +
              (extraNote ? " " + extraNote : "");
          }
        }
      }

      return fraction;
    }

    function updateToolbar() {
      var earned = 0;
      var totalWeight = 0;
      var checkedCount = 0;

      items.forEach(function (el) {
        var qid = el.getAttribute("data-qid");
        var w = getItemWeight(el);
        totalWeight += w;
        if (Object.prototype.hasOwnProperty.call(state.checked, qid) && state.checked[qid] !== null) {
          checkedCount += 1;
          earned += state.checked[qid] * w;
        }
      });

      var score10 = totalWeight > 0 ? (earned / totalWeight) * 10 : 0;
      var scoreEl = quizRoot.querySelector(".iq-score-pill");
      var progText = quizRoot.querySelector(".iq-progress-text");
      var progFill = quizRoot.querySelector(".iq-progress-fill");
      if (scoreEl) {
        scoreEl.textContent = checkedCount > 0 ? formatScore(score10) + " / 10,00" : "— / 10,00";
      }
      if (progText) {
        progText.textContent = checkedCount + " / " + items.length + " comprovades";
      }
      if (progFill) {
        var pct = items.length > 0 ? (checkedCount / items.length) * 100 : 0;
        progFill.style.width = pct.toFixed(1) + "%";
      }
    }

    // Conectar eventos por pregunta y restaurar estado guardado
    items.forEach(function (el) {
      var qid = el.getAttribute("data-qid");
      if (Object.prototype.hasOwnProperty.call(state.answers, qid)) {
        applyUserValue(el, state.answers[qid]);
      }

      el.addEventListener("change", function () {
        state.answers[qid] = readUserValue(el);
        saveState();
      });

      var numInp = el.querySelector("input.iq-input");
      if (numInp) {
        numInp.addEventListener("input", function () {
          state.answers[qid] = numInp.value;
          saveState();
        });
        numInp.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter") {
            ev.preventDefault();
            var res = evaluateItem(el);
            if (res !== null) {
              state.checked[qid] = res;
              saveState();
              updateToolbar();
            }
          }
        });
      }

      var checkBtn = el.querySelector(".iq-check-btn");
      if (checkBtn) {
        checkBtn.addEventListener("click", function () {
          state.answers[qid] = readUserValue(el);
          var res = evaluateItem(el);
          if (res !== null) {
            state.checked[qid] = res;
            saveState();
            updateToolbar();
          }
        });
      }

      if (Object.prototype.hasOwnProperty.call(state.checked, qid) && state.checked[qid] !== null) {
        var restored = evaluateItem(el);
        state.checked[qid] = restored;
      }
    });

    // Botón global: Comprovar tot
    var checkAllBtn = quizRoot.querySelector("[data-iq-action='check-all']");
    if (checkAllBtn) {
      checkAllBtn.addEventListener("click", function () {
        items.forEach(function (el) {
          var qid = el.getAttribute("data-qid");
          state.answers[qid] = readUserValue(el);
          var res = evaluateItem(el);
          if (res !== null) {
            state.checked[qid] = res;
          }
        });
        saveState();
        updateToolbar();
      });
    }

    // Botón global: Mostrar / Ocultar totes les solucions
    var toggleAllBtn = quizRoot.querySelector("[data-iq-action='toggle-solutions']");
    if (toggleAllBtn) {
      var detailsList = Array.prototype.slice.call(quizRoot.querySelectorAll("details.solution-toggle"));
      function syncSolLabel() {
        var anyOpen = detailsList.some(function (d) { return d.open; });
        toggleAllBtn.textContent = anyOpen ? "Ocultar solucions" : "Mostrar solucions";
      }
      toggleAllBtn.addEventListener("click", function () {
        var openNext = !detailsList.some(function (d) { return d.open; });
        detailsList.forEach(function (d) { d.open = openNext; });
        syncSolLabel();
      });
      detailsList.forEach(function (d) {
        d.addEventListener("toggle", syncSolLabel);
      });
      syncSolLabel();
    }

    // Botón global: Reiniciar
    var resetBtn = quizRoot.querySelector("[data-iq-action='reset']");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (!window.confirm("Vols esborrar les teves respostes guardades d'aquest cas?")) return;
        state = { answers: {}, checked: {} };
        saveState();
        items.forEach(function (el) {
          var qtype = el.getAttribute("data-type");
          if (qtype === "select") {
            var s = el.querySelector("select.iq-select");
            if (s) s.value = "";
          } else if (qtype === "multi") {
            el.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
          } else if (qtype === "number") {
            var inp = el.querySelector("input.iq-input");
            if (inp) inp.value = "";
          }
          clearVisualMarks(el);
        });
        updateToolbar();
      });
    }

    updateToolbar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInteractiveQuiz);
  } else {
    initInteractiveQuiz();
  }
})();
