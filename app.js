/**
 * Portal d'Apunts ETSEIB (UPC) — Frontend v1 (Vanilla JS, zero dependencies)
 */

(() => {
  "use strict";

  const STORAGE_LANG_KEY = "etseib_portal_lang";

  const I18N = {
    ca: {
      pageTitle: "Portal d'Apunts · ETSEIB (UPC)",
      brandTitle: "Apunts ETSEIB",
      brandSubtitle: "Enginyeria Industrial · Portal v1",
      searchPlaceholder: "Cerca apunts, assignatures, temes o exàmens...",
      clearSearchAria: "Neteja la cerca",
      loading: "Carregant catàleg d'apunts...",
      loadErrorTitle: "No s'ha pogut carregar catalog.json",
      loadErrorDesc:
        "Si has obert el fitxer directament amb file://, executa 'python3 -m http.server 8000' a la carpeta del repositori i obre http://localhost:8000.",
      heroEyebrow: "ETSEIB · UPC",
      heroTitle: "Repositori unificat d'apunts i exàmens",
      heroDesc:
        "Accés ràpid a teoria explicada, material del professorat, problemes resolts i exàmens d'anys anteriors.",
      metricSubjects: "Assignatures",
      metricResources: "Recursos",
      metricInteractive: "Temes web HTML",
      statTopics: "Temes",
      statExercises: "Exercicis",
      statExams: "Exàmens",
      htmlBadge: "Apunts Web",
      comingSoon: "Pròximament",
      comingSoonBox: "Material en preparació — Pròximament disponible.",
      exploreCta: "Obrir assignatura",
      totalResources: (n) => `${n} ${n === 1 ? "recurs" : "recursos"}`,
      backAllSubjects: "← Totes les assignatures",
      sidebarBlocksTitle: "Blocs de contingut",
      sidebarOtherSubjects: "Assignatures",
      filterAll: "Tots",
      tags: {
        enunciados: "Enunciats",
        resueltos: "Resolts",
        entregables: "Entregables",
      },
      btnReadWeb: "Llegir al web",
      btnDownloadPdf: "Descarregar PDF",
      btnViewPdf: "Veure PDF",
      btnDownload: "Descarregar",
      btnDownloadExt: (ext) => `Descarregar ${ext.toUpperCase()}`,
      emptyBlockTitle: "Sense recursos en aquest bloc",
      emptyBlockDesc: "Encara no hi ha fitxers publicats en aquesta secció.",
      upcomingSubjectTitle: "Pròximament",
      upcomingSubjectDesc:
        "Aquesta assignatura encara no té apuntes publicats al repositori. S'actualitzarà automàticament quan s'afegeixin fitxers.",
      searchResultsHeading: (n, q) =>
        `${n} ${n === 1 ? "resultat" : "resultats"} per a «${q}»`,
      searchNoResultsTitle: "Cap coincidència trobada",
      searchNoResultsDesc: "Prova amb altres paraules clau, sigles (MMC, TEQ, TMAiS, TRs) o un altre bloc.",
      clearSearchBtnText: "Tornar a la vista anterior",
      generalGroup: "General",
      footerLeft: "ETSEIB · Universitat Politècnica de Catalunya (UPC)",
      footerRight: "Portal d'apunts generat automàticament",
    },
    es: {
      pageTitle: "Portal de Apuntes · ETSEIB (UPC)",
      brandTitle: "Apuntes ETSEIB",
      brandSubtitle: "Ingeniería Industrial · Portal v1",
      searchPlaceholder: "Buscar apuntes, asignaturas, temas o exámenes...",
      clearSearchAria: "Limpiar búsqueda",
      loading: "Cargando catálogo de apuntes...",
      loadErrorTitle: "No se pudo cargar catalog.json",
      loadErrorDesc:
        "Si has abierto el archivo directamente con file://, ejecuta 'python3 -m http.server 8000' en la raíz del repositorio y abre http://localhost:8000.",
      heroEyebrow: "ETSEIB · UPC",
      heroTitle: "Repositorio unificado de apuntes y exámenes",
      heroDesc:
        "Acceso directo a teoría explicada, material del profesorado, problemas resueltos y exámenes de convocatorias anteriores.",
      metricSubjects: "Asignaturas",
      metricResources: "Recursos",
      metricInteractive: "Temas web HTML",
      statTopics: "Temas",
      statExercises: "Ejercicios",
      statExams: "Exámenes",
      htmlBadge: "Apuntes Web",
      comingSoon: "Próximamente",
      comingSoonBox: "Material en preparación — Próximamente disponible.",
      exploreCta: "Abrir asignatura",
      totalResources: (n) => `${n} ${n === 1 ? "recurso" : "recursos"}`,
      backAllSubjects: "← Todas las asignaturas",
      sidebarBlocksTitle: "Bloques de contenido",
      sidebarOtherSubjects: "Asignaturas",
      filterAll: "Todos",
      tags: {
        enunciados: "Enunciados",
        resueltos: "Resueltos",
        entregables: "Entregables",
      },
      btnReadWeb: "Leer en web",
      btnDownloadPdf: "Descargar PDF",
      btnViewPdf: "Ver PDF",
      btnDownload: "Descargar",
      btnDownloadExt: (ext) => `Descargar ${ext.toUpperCase()}`,
      emptyBlockTitle: "Sin recursos en este bloque",
      emptyBlockDesc: "Todavía no hay archivos publicados en esta sección.",
      upcomingSubjectTitle: "Próximamente",
      upcomingSubjectDesc:
        "Esta asignatura aún no tiene apuntes publicados en el repositorio. Se actualizará automáticamente al subir archivos.",
      searchResultsHeading: (n, q) =>
        `${n} ${n === 1 ? "resultado" : "resultados"} para «${q}»`,
      searchNoResultsTitle: "Sin resultados",
      searchNoResultsDesc: "Prueba con otros términos, siglas (MMC, TEQ, TMAiS, TRs) o nombre de bloque.",
      clearSearchBtnText: "Volver a la vista anterior",
      generalGroup: "General",
      footerLeft: "ETSEIB · Universitat Politècnica de Catalunya (UPC)",
      footerRight: "Portal de apuntes generado automáticamente",
    },
  };

  const ICONS = {
    book: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>`,
    eye: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
    download: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke-linecap="round"/></svg>`,
  };

  const state = {
    catalog: null,
    flatIndex: [],
    lang: loadSavedLang(),
    activeSubjectId: null,
    activeBlockId: null,
    activeTagFilter: "all",
    searchQuery: "",
  };

  const els = {
    appRoot: document.getElementById("appRoot"),
    searchInput: document.getElementById("globalSearchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    searchKbdHint: document.getElementById("searchKbdHint"),
    brandTitle: document.getElementById("uiBrandTitle"),
    brandSubtitle: document.getElementById("uiBrandSubtitle"),
    footerLeft: document.getElementById("uiFooterLeft"),
    footerRight: document.getElementById("uiFooterRight"),
    langBtns: document.querySelectorAll(".lang-btn"),
  };

  function loadSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === "ca" || saved === "es") return saved;
    } catch (_) {
      // Ignorar errores de almacenamiento privado
    }
    const nav = (navigator.language || "").toLowerCase();
    return nav.startsWith("es") ? "es" : "ca";
  }

  function saveLang(lang) {
    state.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch (_) {
      // Ignorar
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripAccents(str) {
    return String(str ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function t() {
    return I18N[state.lang] || I18N.ca;
  }

  function updateStaticChrome() {
    const tr = t();
    document.documentElement.lang = state.lang;
    document.title = tr.pageTitle;
    els.brandTitle.textContent = tr.brandTitle;
    els.brandSubtitle.textContent = tr.brandSubtitle;
    els.searchInput.placeholder = tr.searchPlaceholder;
    els.clearSearchBtn.setAttribute("aria-label", tr.clearSearchAria);
    els.footerLeft.textContent = tr.footerLeft;
    els.footerRight.textContent = tr.footerRight;

    els.langBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
  }

  function buildSearchIndex(catalog) {
    const blockLabelMap = {};
    for (const b of catalog.blocksMeta) {
      blockLabelMap[b.id] = b.label;
    }

    const list = [];
    for (const subj of catalog.subjects) {
      for (const b of catalog.blocksMeta) {
        const subgroups = subj.blocks[b.id] || [];
        for (const sg of subgroups) {
          for (const item of sg.items) {
            const tagEs = item.tag ? I18N.es.tags[item.tag] || "" : "";
            const tagCa = item.tag ? I18N.ca.tags[item.tag] || "" : "";
            const haystack = stripAccents(
              [
                item.title,
                subj.id,
                subj.code,
                subj.name.ca,
                subj.name.es,
                blockLabelMap[b.id]?.ca || "",
                blockLabelMap[b.id]?.es || "",
                sg.title || "",
                tagCa,
                tagEs,
                item.lang || "",
              ].join(" ")
            );

            list.push({
              item,
              subject: subj,
              blockId: b.id,
              blockLabel: blockLabelMap[b.id],
              subgroupTitle: sg.title,
              haystack,
            });
          }
        }
      }
    }
    state.flatIndex = list;
  }

  function parseRouteFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim();
    if (!raw || !state.catalog) {
      state.activeSubjectId = null;
      state.activeBlockId = null;
      state.activeTagFilter = "all";
      return;
    }

    const [subjPart, blockPart] = raw.split("/");
    const normSubj = stripAccents(subjPart);
    const matchedSubject = state.catalog.subjects.find(
      (s) => stripAccents(s.id) === normSubj || stripAccents(s.code) === normSubj
    );

    if (!matchedSubject) {
      state.activeSubjectId = null;
      state.activeBlockId = null;
      state.activeTagFilter = "all";
      return;
    }

    const prevSubjectId = state.activeSubjectId;
    state.activeSubjectId = matchedSubject.id;

    const validBlockIds = state.catalog.blocksMeta.map((b) => b.id);
    if (blockPart && validBlockIds.includes(blockPart)) {
      state.activeBlockId = blockPart;
    } else if (prevSubjectId !== matchedSubject.id || !validBlockIds.includes(state.activeBlockId)) {
      // Seleccionar por defecto el primer bloque que tenga contenido
      const firstNonEmpty = state.catalog.blocksMeta.find(
        (b) => (matchedSubject.blocks[b.id] || []).length > 0
      );
      state.activeBlockId = firstNonEmpty ? firstNonEmpty.id : state.catalog.blocksMeta[0].id;
    }

    if (prevSubjectId !== matchedSubject.id) {
      state.activeTagFilter = "all";
    }
  }

  function renderResourceCard(item, accentColor, extraContext = null) {
    const tr = t();
    const hasHtml = Boolean(item.htmlPath);
    const hasPdf = Boolean(item.pdfPath);
    const hasOther = Boolean(item.filePath);

    const badges = [];
    if (hasHtml && hasPdf) {
      badges.push(`<span class="badge badge-format-dual">HTML + PDF</span>`);
    } else if (hasHtml) {
      badges.push(`<span class="badge badge-format-dual">HTML</span>`);
    } else if (hasPdf) {
      badges.push(`<span class="badge badge-format-pdf">PDF</span>`);
    } else if (hasOther && item.ext) {
      badges.push(`<span class="badge badge-format-other">${escapeHtml(item.ext.toUpperCase())}</span>`);
    }

    if (item.lang) {
      badges.push(`<span class="badge badge-lang">[${escapeHtml(item.lang)}]</span>`);
    }

    if (item.tag && tr.tags[item.tag]) {
      badges.push(
        `<span class="badge badge-tag-${escapeHtml(item.tag)}">${escapeHtml(tr.tags[item.tag])}</span>`
      );
    }

    if (extraContext && extraContext.subjectCode) {
      badges.push(
        `<span class="badge badge-subject-mini">${escapeHtml(extraContext.subjectCode)}</span>`
      );
    }

    let actionsHtml = "";
    if (hasHtml && hasPdf) {
      actionsHtml = `
        <a class="btn-resource btn-primary-web" href="${escapeHtml(item.htmlPath)}" target="_blank" rel="noopener">
          ${ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
        </a>
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.pdfPath)}" download>
          ${ICONS.download}<span>${escapeHtml(tr.btnDownloadPdf)}</span>
        </a>
      `;
    } else if (hasHtml) {
      actionsHtml = `
        <a class="btn-resource btn-primary-web" href="${escapeHtml(item.htmlPath)}" target="_blank" rel="noopener">
          ${ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
        </a>
      `;
    } else if (hasPdf) {
      actionsHtml = `
        <a class="btn-resource btn-primary-pdf" href="${escapeHtml(item.pdfPath)}" target="_blank" rel="noopener">
          ${ICONS.eye}<span>${escapeHtml(tr.btnViewPdf)}</span>
        </a>
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.pdfPath)}" download>
          ${ICONS.download}<span>${escapeHtml(tr.btnDownload)}</span>
        </a>
      `;
    } else if (hasOther) {
      const extLabel = tr.btnDownloadExt(item.ext || "file");
      actionsHtml = `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.filePath)}" download>
          ${ICONS.download}<span>${escapeHtml(extLabel)}</span>
        </a>
      `;
    }

    const contextLine =
      extraContext && extraContext.breadcrumb
        ? `<p class="resource-context">${escapeHtml(extraContext.breadcrumb)}</p>`
        : "";

    return `
      <article class="resource-card ${hasHtml ? "has-html" : ""}" style="--subject-accent: ${escapeHtml(accentColor)}">
        <div>
          <div class="resource-badges">${badges.join("")}</div>
          <h4 class="resource-title">${escapeHtml(item.title)}</h4>
          ${contextLine}
        </div>
        <div class="resource-actions">
          ${actionsHtml}
        </div>
      </article>
    `;
  }

  function renderHomeView() {
    const tr = t();
    const { totals, subjects } = state.catalog;

    const cardsHtml = subjects
      .map((subj) => {
        const s = subj.stats;
        const subjTitle = subj.name[state.lang] || subj.name.ca;

        const topRightPill = !subj.available
          ? `<span class="subject-soon-pill">${escapeHtml(tr.comingSoon)}</span>`
          : s.html > 0
          ? `<span class="subject-html-pill">${escapeHtml(tr.htmlBadge)} (${s.html})</span>`
          : `<span class="subject-total-muted">${escapeHtml(tr.totalResources(s.total))}</span>`;

        const bodyStats = subj.available
          ? `
            <div class="subject-stats-row">
              <div class="stat-cell">
                <span class="stat-num">${s.temas}</span>
                <span class="stat-label">${escapeHtml(tr.statTopics)}</span>
              </div>
              <div class="stat-cell">
                <span class="stat-num">${s.ejercicios}</span>
                <span class="stat-label">${escapeHtml(tr.statExercises)}</span>
              </div>
              <div class="stat-cell">
                <span class="stat-num">${s.examenes}</span>
                <span class="stat-label">${escapeHtml(tr.statExams)}</span>
              </div>
            </div>
          `
          : `<div class="subject-upcoming-box">${escapeHtml(tr.comingSoonBox)}</div>`;

        const footerCta = subj.available
          ? `
            <div class="subject-card-footer">
              <span class="subject-total-muted">${escapeHtml(tr.totalResources(s.total))}</span>
              <span class="arrow-cta">${escapeHtml(tr.exploreCta)} →</span>
            </div>
          `
          : `
            <div class="subject-card-footer">
              <span class="subject-total-muted">${escapeHtml(tr.comingSoon)}</span>
              <span class="arrow-cta">→</span>
            </div>
          `;

        return `
          <a
            href="#${escapeHtml(subj.id)}"
            class="subject-card ${subj.available ? "" : "is-upcoming"}"
            style="--subject-accent: ${escapeHtml(subj.accent)}"
          >
            <div>
              <div class="subject-card-top">
                <span class="subject-code-pill">${escapeHtml(subj.code)}</span>
                ${topRightPill}
              </div>
              <h2 class="subject-card-title">${escapeHtml(subjTitle)}</h2>
            </div>
            <div>
              ${bodyStats}
              ${footerCta}
            </div>
          </a>
        `;
      })
      .join("");

    els.appRoot.innerHTML = `
      <section class="hero-banner">
        <div class="hero-copy">
          <span class="hero-eyebrow">${escapeHtml(tr.heroEyebrow)}</span>
          <h1 class="hero-title">${escapeHtml(tr.heroTitle)}</h1>
          <p class="hero-desc">${escapeHtml(tr.heroDesc)}</p>
        </div>
        <div class="hero-metrics">
          <div class="hero-metric">
            <span class="hero-metric-val">${totals.activeSubjects}/${totals.subjects}</span>
            <span class="hero-metric-lbl">${escapeHtml(tr.metricSubjects)}</span>
          </div>
          <div class="hero-metric">
            <span class="hero-metric-val">${totals.resources}</span>
            <span class="hero-metric-lbl">${escapeHtml(tr.metricResources)}</span>
          </div>
          <div class="hero-metric">
            <span class="hero-metric-val">${totals.htmlResources}</span>
            <span class="hero-metric-lbl">${escapeHtml(tr.metricInteractive)}</span>
          </div>
        </div>
      </section>

      <section class="subjects-grid" aria-label="${escapeHtml(tr.metricSubjects)}">
        ${cardsHtml}
      </section>
    `;
  }

  function renderSubjectView() {
    const tr = t();
    const subj = state.catalog.subjects.find((s) => s.id === state.activeSubjectId);
    if (!subj) {
      renderHomeView();
      return;
    }

    const subjTitle = subj.name[state.lang] || subj.name.ca;
    const blocksMeta = state.catalog.blocksMeta;
    const activeBlockMeta =
      blocksMeta.find((b) => b.id === state.activeBlockId) || blocksMeta[0];
    const activeBlockLabel = activeBlockMeta.label[state.lang] || activeBlockMeta.label.ca;

    const sidebarBlocksHtml = blocksMeta
      .map((b) => {
        const count = subj.stats[b.id] || 0;
        const isActive = b.id === activeBlockMeta.id;
        const label = b.label[state.lang] || b.label.ca;
        return `
          <button
            type="button"
            class="block-nav-btn ${isActive ? "active" : ""} ${count === 0 ? "is-empty" : ""}"
            data-block-id="${escapeHtml(b.id)}"
          >
            <span>${escapeHtml(label)}</span>
            <span class="block-count-badge">${count}</span>
          </button>
        `;
      })
      .join("");

    const mobileTabsHtml = blocksMeta
      .map((b) => {
        const count = subj.stats[b.id] || 0;
        const isActive = b.id === activeBlockMeta.id;
        const label = b.label[state.lang] || b.label.ca;
        return `
          <button
            type="button"
            class="mobile-tab-btn ${isActive ? "active" : ""}"
            data-block-id="${escapeHtml(b.id)}"
          >
            <span>${escapeHtml(label)}</span>
            <span>(${count})</span>
          </button>
        `;
      })
      .join("");

    const miniSubjectsHtml = state.catalog.subjects
      .map((other) => {
        const isCurrent = other.id === subj.id;
        return `
          <a
            href="#${escapeHtml(other.id)}"
            class="mini-subj-link ${isCurrent ? "current" : ""}"
            style="--subject-accent: ${escapeHtml(other.accent)}"
            title="${escapeHtml(other.name[state.lang] || other.name.ca)}"
          >${escapeHtml(other.code)}</a>
        `;
      })
      .join("");

    let mainBlockContentHtml = "";

    if (!subj.available) {
      mainBlockContentHtml = `
        <div class="empty-box">
          <h3>${escapeHtml(tr.upcomingSubjectTitle)}</h3>
          <p>${escapeHtml(tr.upcomingSubjectDesc)}</p>
        </div>
      `;
    } else {
      const rawSubgroups = subj.blocks[activeBlockMeta.id] || [];

      // Calcular qué etiquetas existen en este bloque para ofrecer filtro rápido
      const tagCounts = {};
      for (const sg of rawSubgroups) {
        for (const it of sg.items) {
          if (it.tag) {
            tagCounts[it.tag] = (tagCounts[it.tag] || 0) + 1;
          }
        }
      }
      const distinctTags = Object.keys(tagCounts);
      if (state.activeTagFilter !== "all" && !tagCounts[state.activeTagFilter]) {
        state.activeTagFilter = "all";
      }

      let tagFilterHtml = "";
      if (distinctTags.length > 1) {
        const totalInBlock = subj.stats[activeBlockMeta.id] || 0;
        const buttons = [
          `<button type="button" class="tag-filter-btn ${
            state.activeTagFilter === "all" ? "active" : ""
          }" data-tag-filter="all">${escapeHtml(tr.filterAll)} (${totalInBlock})</button>`,
          ...distinctTags.map(
            (tg) => `
              <button type="button" class="tag-filter-btn ${
                state.activeTagFilter === tg ? "active" : ""
              }" data-tag-filter="${escapeHtml(tg)}">
                ${escapeHtml(tr.tags[tg] || tg)} (${tagCounts[tg]})
              </button>
            `
          ),
        ];
        tagFilterHtml = `<div class="tag-filters">${buttons.join("")}</div>`;
      }

      const filteredSubgroups = rawSubgroups
        .map((sg, idx) => {
          const items =
            state.activeTagFilter === "all"
              ? sg.items
              : sg.items.filter((it) => it.tag === state.activeTagFilter);
          return {
            ...sg,
            domId: `sg-${idx}`,
            items,
          };
        })
        .filter((sg) => sg.items.length > 0);

      const namedSubgroups = filteredSubgroups.filter((sg) => sg.title);
      const jumpChipsHtml =
        namedSubgroups.length > 1
          ? `
            <nav class="subgroup-jumps" aria-label="Subgrups">
              ${namedSubgroups
                .map((sg) => {
                  const displayTitle = sg.title === "General" ? tr.generalGroup : sg.title;
                  return `<a href="#${escapeHtml(sg.domId)}" class="subgroup-jump-chip" data-scroll-target="${escapeHtml(
                    sg.domId
                  )}">${escapeHtml(displayTitle)} (${sg.items.length})</a>`;
                })
                .join("")}
            </nav>
          `
          : "";

      if (filteredSubgroups.length === 0) {
        mainBlockContentHtml = `
          <div class="block-toolbar">
            <h3 class="block-heading">${escapeHtml(activeBlockLabel)}</h3>
            ${tagFilterHtml}
          </div>
          <div class="empty-box">
            <h3>${escapeHtml(tr.emptyBlockTitle)}</h3>
            <p>${escapeHtml(tr.emptyBlockDesc)}</p>
          </div>
        `;
      } else {
        const subgroupsHtml = filteredSubgroups
          .map((sg) => {
            const cards = sg.items
              .map((item) => renderResourceCard(item, subj.accent))
              .join("");

            if (!sg.title) {
              return `
                <section class="subgroup-section">
                  <div class="resources-grid">${cards}</div>
                </section>
              `;
            }

            const displayTitle = sg.title === "General" ? tr.generalGroup : sg.title;
            return `
              <section class="subgroup-section" id="${escapeHtml(sg.domId)}">
                <div class="subgroup-header">
                  <h4 class="subgroup-title">${escapeHtml(displayTitle)}</h4>
                  <span class="subgroup-count">${escapeHtml(tr.totalResources(sg.items.length))}</span>
                </div>
                <div class="resources-grid">${cards}</div>
              </section>
            `;
          })
          .join("");

        mainBlockContentHtml = `
          <div class="block-toolbar">
            <h3 class="block-heading">${escapeHtml(activeBlockLabel)}</h3>
            ${tagFilterHtml}
          </div>
          ${jumpChipsHtml}
          ${subgroupsHtml}
        `;
      }
    }

    els.appRoot.innerHTML = `
      <div class="subject-layout" style="--subject-accent: ${escapeHtml(subj.accent)}">
        <aside class="subject-sidebar">
          <a href="#" class="back-home-btn">${escapeHtml(tr.backAllSubjects)}</a>

          <div class="sidebar-subject-box">
            <span class="sidebar-subject-code">${escapeHtml(subj.code)}</span>
            <h2 class="sidebar-subject-name">${escapeHtml(subjTitle)}</h2>
          </div>

          <div class="sidebar-section-label">${escapeHtml(tr.sidebarBlocksTitle)}</div>
          <nav class="block-nav-list">
            ${sidebarBlocksHtml}
          </nav>

          <div class="sidebar-section-label">${escapeHtml(tr.sidebarOtherSubjects)}</div>
          <div class="sidebar-subjects-mini">
            ${miniSubjectsHtml}
          </div>
        </aside>

        <div class="subject-content">
          <div class="mobile-back-row">
            <a href="#" class="tag-filter-btn">${escapeHtml(tr.backAllSubjects)}</a>
          </div>

          <header class="subject-header-card">
            <div class="subject-header-top">
              <h1 class="subject-view-title">${escapeHtml(subjTitle)}</h1>
              <div class="subject-summary-pills">
                <span class="summary-pill">${subj.stats.temas} ${escapeHtml(tr.statTopics)}</span>
                <span class="summary-pill">${subj.stats.ejercicios} ${escapeHtml(tr.statExercises)}</span>
                <span class="summary-pill">${subj.stats.examenes} ${escapeHtml(tr.statExams)}</span>
              </div>
            </div>
          </header>

          <div class="mobile-block-tabs" role="tablist">
            ${mobileTabsHtml}
          </div>

          ${mainBlockContentHtml}
        </div>
      </div>
    `;
  }

  function renderSearchResultsView(rawQuery) {
    const tr = t();
    const tokens = stripAccents(rawQuery)
      .split(/\s+/)
      .filter(Boolean);

    const matches = state.flatIndex.filter((entry) =>
      tokens.every((tok) => entry.haystack.includes(tok))
    );

    if (matches.length === 0) {
      els.appRoot.innerHTML = `
        <div class="search-results-header">
          <h2 class="search-results-title">${escapeHtml(tr.searchResultsHeading(0, rawQuery))}</h2>
          <button type="button" class="tag-filter-btn" id="resetSearchInlineBtn">${escapeHtml(
            tr.clearSearchBtnText
          )}</button>
        </div>
        <div class="empty-box">
          <h3>${escapeHtml(tr.searchNoResultsTitle)}</h3>
          <p>${escapeHtml(tr.searchNoResultsDesc)}</p>
        </div>
      `;
      return;
    }

    const cardsHtml = matches
      .map((entry) => {
        const bName = entry.blockLabel[state.lang] || entry.blockLabel.ca;
        const sgPart = entry.subgroupTitle
          ? ` · ${entry.subgroupTitle === "General" ? tr.generalGroup : entry.subgroupTitle}`
          : "";
        return renderResourceCard(entry.item, entry.subject.accent, {
          subjectCode: entry.subject.code,
          breadcrumb: `${entry.subject.name[state.lang] || entry.subject.name.ca} — ${bName}${sgPart}`,
        });
      })
      .join("");

    els.appRoot.innerHTML = `
      <div class="search-results-header">
        <h2 class="search-results-title">${escapeHtml(
          tr.searchResultsHeading(matches.length, rawQuery)
        )}</h2>
        <button type="button" class="tag-filter-btn" id="resetSearchInlineBtn">${escapeHtml(
          tr.clearSearchBtnText
        )}</button>
      </div>
      <div class="resources-grid">
        ${cardsHtml}
      </div>
    `;
  }

  function renderApp() {
    updateStaticChrome();
    if (!state.catalog) return;

    const q = state.searchQuery.trim();
    els.clearSearchBtn.hidden = q.length === 0;
    els.searchKbdHint.hidden = q.length > 0;

    if (q.length > 0) {
      renderSearchResultsView(q);
      return;
    }

    if (state.activeSubjectId) {
      renderSubjectView();
    } else {
      renderHomeView();
    }
  }

  function clearSearchAndRestore() {
    state.searchQuery = "";
    els.searchInput.value = "";
    renderApp();
  }

  function bindEvents() {
    // Cambio de idioma CA | ES
    els.langBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.lang;
        if (nextLang && nextLang !== state.lang) {
          saveLang(nextLang);
          renderApp();
        }
      });
    });

    // Buscador instantáneo
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderApp();
    });

    els.clearSearchBtn.addEventListener("click", () => {
      clearSearchAndRestore();
      els.searchInput.focus();
    });

    // Atajo de teclado '/' o Ctrl+K y Escape
    document.addEventListener("keydown", (e) => {
      if (
        (e.key === "/" && document.activeElement !== els.searchInput) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")
      ) {
        const tag = (document.activeElement?.tagName || "").toLowerCase();
        if (tag !== "input" && tag !== "textarea") {
          e.preventDefault();
          els.searchInput.focus();
        }
      } else if (e.key === "Escape" && state.searchQuery) {
        clearSearchAndRestore();
      }
    });

    // Delegación de clics dentro de appRoot (bloques, filtros de tags, saltos a subgrupos)
    els.appRoot.addEventListener("click", (e) => {
      const blockBtn = e.target.closest("[data-block-id]");
      if (blockBtn) {
        const nextBlock = blockBtn.dataset.blockId;
        if (nextBlock && nextBlock !== state.activeBlockId) {
          state.activeBlockId = nextBlock;
          state.activeTagFilter = "all";
          renderApp();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const tagBtn = e.target.closest("[data-tag-filter]");
      if (tagBtn) {
        state.activeTagFilter = tagBtn.dataset.tagFilter || "all";
        renderApp();
        return;
      }

      const jumpLink = e.target.closest("[data-scroll-target]");
      if (jumpLink) {
        e.preventDefault();
        const targetEl = document.getElementById(jumpLink.dataset.scrollTarget);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      if (e.target.closest("#resetSearchInlineBtn")) {
        clearSearchAndRestore();
      }
    });

    // Si pulsa el logo estando en búsqueda activa, limpiar búsqueda también
    document.getElementById("brandHomeLink").addEventListener("click", () => {
      if (state.searchQuery) {
        state.searchQuery = "";
        els.searchInput.value = "";
      }
    });

    // Navegación por hash (#termodinamica, #tmais, etc.)
    window.addEventListener("hashchange", () => {
      if (state.searchQuery) {
        state.searchQuery = "";
        els.searchInput.value = "";
      }
      parseRouteFromHash();
      renderApp();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  async function init() {
    updateStaticChrome();
    const loadingText = document.getElementById("loadingText");
    if (loadingText) loadingText.textContent = t().loading;

    bindEvents();

    try {
      const res = await fetch("./catalog.json", { cache: "no-cache" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const catalog = await res.json();
      state.catalog = catalog;
      buildSearchIndex(catalog);
      parseRouteFromHash();
      renderApp();
    } catch (err) {
      const tr = t();
      els.appRoot.innerHTML = `
        <div class="empty-box">
          <h3>${escapeHtml(tr.loadErrorTitle)}</h3>
          <p>${escapeHtml(tr.loadErrorDesc)}</p>
        </div>
      `;
      console.error("Error cargando catalog.json:", err);
    }
  }

  init();
})();
