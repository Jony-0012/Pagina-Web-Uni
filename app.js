/**
 * Portal d'Apunts ETSEIB (UPC) — Frontend v1.2
 * - Estética minimalista Notion / Apple
 * - 1 recurso por fila en todas las secciones
 * - Exámenes emparejados (Enunciat + Solució en la misma fila con dos botones)
 * - Subapartados plegables (acordeones) + Expandir/Ocultar todos
 */

(() => {
  "use strict";

  const STORAGE_LANG_KEY = "etseib_portal_lang";
  const STORAGE_THEME_KEY = "theme";
  const STORAGE_PROGRESS_KEY = "etseib_study_progress";
  const STORAGE_FAVORITES_KEY = "etseib_favorites";
  const STORAGE_COLLAPSED_KEY = "etseib_collapsed_groups";
  const STORAGE_AUDIO_POS_KEY = "etseib_audio_positions";
  const STORAGE_LAST_AUDIO_KEY = "etseib_last_audio";
  const STORAGE_READER_HEADER_KEY = "etseib_reader_header_collapsed";
  const PLAYBACK_RATES = [1, 1.25, 1.5, 2];

  const SUBJECT_EXAM_INFO = {
    termodinamica: {
      codeEcts: "240052 · 6,0 ECTS · MMT",
      ca: {
        grading: "0,55·Final + 0,10·Parcial + 0,10·Lab + 0,25·Cont. (parcial i contínua només sumen si milloren el final).",
        allowed: "Formulari manuscrit (1 foli, 2 cares) + Llibret oficial de taules + Calculadora programable.",
        method: "4 passos fixos: (1) esquema i numeració d'estats, (2) 2 propietats a taules (comprovar 0 ≤ x ≤ 1), (3) balanços amb |W| i |Q|, (4) rendiments.",
      },
      es: {
        grading: "0,55·Final + 0,10·Parcial + 0,10·Lab + 0,25·Cont. (parcial y continua solo suman si mejoran el final).",
        allowed: "Formulario manuscrito (1 folio, 2 caras) + Librito oficial de tablas + Calculadora programable.",
        method: "4 pasos fijos: (1) esquema y numeración de estados, (2) 2 propiedades en tablas (comprobar 0 ≤ x ≤ 1), (3) balances con |W| y |Q|, (4) rendimientos.",
      },
    },
    mmc: {
      codeEcts: "240054 · 4,5 ECTS · RMEE",
      ca: {
        grading: "0,30·Parcial + 0,20·Lab/Treball + 0,50·Final (el parcial no té funció màxim: sí que pot baixar).",
        allowed: "Parcial: 1 full A4 propi sense explicacions. Final: només el FORMULARI OFICIAL + calculadora bàsica no programable.",
        method: "[F] per columnes, J = det(F), ε_V = J − 1, [C] = [F]ᵀ[F], λ² = Nᵀ·C·N; tensions i cercles de Mohr amb el conveni d'Ayneto & Ferrer.",
      },
      es: {
        grading: "0,30·Parcial + 0,20·Lab/Trabajo + 0,50·Final (el parcial no tiene función máximo: sí puede bajar).",
        allowed: "Parcial: 1 hoja A4 propia sin explicaciones. Final: solo el FORMULARI OFICIAL + calculadora básica no programable.",
        method: "[F] por columnas, J = det(F), ε_V = J − 1, [C] = [F]ᵀ[F], λ² = Nᵀ·C·N; tensiones y círculos de Mohr con el convenio de Ayneto & Ferrer.",
      },
    },
    electrotecnia: {
      codeEcts: "240053 · 6,0 ECTS · DEE",
      ca: {
        grading: "0,10·Lab + 0,10·ExLab + 0,80·max(0,35·Parcial + 0,65·Final ; Final). Sense nota de lab no hi ha reavaluació.",
        allowed: "Parcial (1 h 15): formulari d'1 full. Final (3 h 30, inclou lab): formulari de 2 fulls (4 cares). Sense unitats el resultat no val.",
        method: "Fasors subratllats en forma polar; mètode de nusos (Millman), Thévenin i Boucherot; en trifàsica, equivalent fase-neutre i Kennelly.",
      },
      es: {
        grading: "0,10·Lab + 0,10·ExLab + 0,80·max(0,35·Parcial + 0,65·Final ; Final). Sin nota de lab no hay reevaluación.",
        allowed: "Parcial (1 h 15): formulario de 1 hoja. Final (3 h 30, incluye lab): formulario de 2 hojas (4 caras). Sin unidades el resultado no vale.",
        method: "Fasores subrayados en forma polar; método de nudos (Millman), Thévenin y Boucherot; en trifásica, equivalente fase-neutro y Kennelly.",
      },
    },
    tsm: {
      codeEcts: "240151 · 4,5 ECTS · CEM",
      ca: {
        grading: "0,40·EP1 + 0,40·EP2 + 0,20·Pràctiques. No hi ha examen final ni funció màxim (reavaluació amb topall de 5).",
        allowed: "Res permès: ni formulari, ni apunts, ni calculadora programable. Assignatura de memorització i comprensió.",
        method: "Connectar Estructura ↔ Propietats ↔ Processat ↔ Aplicació; lectura precisa de diagrames Fe-C, TTT/CCT i índexs d'Ashby.",
      },
      es: {
        grading: "0,40·EP1 + 0,40·EP2 + 0,20·Prácticas. No hay examen final ni función máximo (reevaluación con tope de 5).",
        allowed: "Nada permitido: ni formulario, ni apuntes, ni calculadora programable. Asignatura de memorización y comprensión.",
        method: "Conectar Estructura ↔ Propiedades ↔ Procesado ↔ Aplicación; lectura precisa de diagramas Fe-C, TTT/CCT e índices de Ashby.",
      },
    },
    tmais: {
      codeEcts: "240051 · 6,0 ECTS · EQ",
      ca: {
        grading: "0,10·Pràctiques + 0,20·P1 (test) + 0,20·P2 (test) + 0,50·Final (3 problemes).",
        allowed: "Parcials (test, 1 h): calculadora NO programable. Final (2 h): calculadora programable SÍ + taules i formularis autoritzats.",
        method: "Plantejar sempre el balanç sencer i ratllar termes (Q₀C₀ + G − D − QsC = 0); comprovar n equacions/incògnites i factors de conversió en cadena.",
      },
      es: {
        grading: "0,10·Prácticas + 0,20·P1 (test) + 0,20·P2 (test) + 0,50·Final (3 problemas).",
        allowed: "Parciales (test, 1 h): calculadora NO programable. Final (2 h): calculadora programable SÍ + tablas y formularios autorizados.",
        method: "Plantear siempre el balance entero y tachar términos (Q₀C₀ + G − D − QsC = 0); comprobar n ecuaciones/incógnitas y factores de conversión en cadena.",
      },
    },
    teq: {
      codeEcts: "240055 · 3,0 ECTS · EIO",
      ca: {
        grading: "0,40·Avaluació continuada (qüestionaris de casos curts + treball) + 0,60·Proves de síntesi.",
        allowed: "Normativa ETSEIB; casos d'aula invertida resolts amb Minitab (molts qüestionaris d'Atenea tenen 1 sol intent).",
        method: "Estructura en 5 passos (H₀/H₁, estadístic, p-valor, decisió α, conclusió industrial) i interpretació directa de sortides de Minitab.",
      },
      es: {
        grading: "0,40·Evaluación continua (cuestionarios de casos cortos + trabajo) + 0,60·Pruebas de síntesis.",
        allowed: "Normativa ETSEIB; casos de aula invertida resueltos con Minitab (muchos cuestionarios de Atenea tienen 1 solo intento).",
        method: "Estructura en 5 pasos (H₀/H₁, estadístico, p-valor, decisión α, conclusión industrial) e interpretación directa de salidas de Minitab.",
      },
    },
  };

  const I18N = {
    ca: {
      pageTitle: "Portal d'Apunts · ETSEIB (UPC)",
      brandTitle: "Apunts ETSEIB",
      brandSubtitle: "UPC · Enginyeria Industrial",
      searchPlaceholder: "Cerca apunts, assignatures, temes o exàmens...",
      clearSearchAria: "Neteja la cerca",
      loading: "Carregant catàleg d'apunts...",
      loadErrorTitle: "No s'ha pogut carregar catalog.json",
      loadErrorDesc:
        "Si has obert el fitxer directament amb file://, executa 'python3 -m http.server 8000' a la carpeta del repositori i obre http://localhost:8000.",
      heroEyebrow: "ETSEIB · UPC",
      heroTitle: "Apunts, problemes i exàmens",
      heroDesc:
        "Tot el material del grau organitzat per assignatura i bloc, amb lectura web interactiva i descàrrega directa en PDF.",
      metricSubjects: "assignatures",
      metricResources: "recursos",
      metricInteractive: "temes web",
      metricMastered: "dominats",
      scrollTopAria: "Tornar a dalt",
      statTopics: "Temes",
      statExercises: "Exercicis",
      statExams: "Exàmens",
      htmlBadge: "Web",
      comingSoon: "Pròximament",
      comingSoonBox: "Material en preparació — Pròximament disponible.",
      exploreCta: "Obrir",
      totalResources: (n) => `${n} ${n === 1 ? "recurs" : "recursos"}`,
      backAllSubjects: "← Assignatures",
      sidebarBlocksTitle: "Blocs",
      sidebarOtherSubjects: "Canviar assignatura",
      filterAll: "Tots",
      expandAll: "Expandir tots",
      collapseAll: "Ocultar tots",
      tags: {
        enunciados: "Enunciats",
        resueltos: "Resolts",
        entregables: "Entregables",
      },
      badgePairedExam: "Enunciat + Solució",
      btnReadWeb: "Llegir al web",
      btnDownloadPdf: "PDF",
      btnViewPdf: "Veure PDF",
      btnScanPdf: "Escanejat",
      btnViewScanPdf: "Veure PDF escanejat",
      btnStatement: "Enunciat",
      btnSolution: "Solució",
      btnSolutionPdf: "Solució PDF",
      btnDownload: "Descarregar",
      btnDownloadExt: (ext) => `Descarregar ${ext.toUpperCase()}`,
      colExplained: "Explicada",
      colProfessor: "Professorat",
      colAudio: "Àudio",
      colAudios: "Àudios",
      sgGemini: "Teoria Gemini",
      sgProfessor: "Teoria professorat",
      sgAudios: "Àudios",
      btnListenAudio: "Escoltar àudio",
      closeModal: "Tancar",
      themeToggleToDark: "Activar mode fosc",
      themeToggleToLight: "Activar mode clar",
      studyStatus: {
        pending: "Pendent",
        reviewing: "Repassant",
        mastered: "Dominat",
      },
      progressMastered: (done, total) => `${done} / ${total} dominats`,
      btnOpenFormula: "Obrir Formulari / Taules",
      examSheetSummary: "Guia d'avaluació i normativa d'examen",
      examLabelGrading: "Fórmula de nota",
      examLabelAllowed: "Material permès a l'examen",
      examLabelMethod: "Mètode clau ETSEIB",
      subtitleMatchLabel: "Subtítol:",
      audioPlayAria: "Reproduir o pausar",
      audioCloseAria: "Tancar reproductor",
      emptyBlockTitle: "Sense recursos en aquest bloc",
      emptyBlockDesc: "Encara no hi ha fitxers publicats en aquesta secció.",
      upcomingSubjectTitle: "Pròximament",
      upcomingSubjectDesc:
        "Aquesta assignatura encara no té apunts publicats. S'actualitzarà automàticament quan s'afegeixin fitxers al repositori.",
      searchResultsHeading: (n, q) =>
        `${n} ${n === 1 ? "resultat" : "resultats"} per a «${q}»`,
      searchNoResultsTitle: "Cap coincidència trobada",
      searchNoResultsDesc:
        "Prova amb altres paraules clau, sigles (MMC, TEQ, TMAiS, TRs) o nom de bloc.",
      clearSearchBtnText: "Tornar",
      generalGroup: "General",
      readerPrevTopic: "Tema anterior",
      readerNextTopic: "Tema següent",
      readerSelectTopicAria: "Seleccionar tema o document",
      readerPrintPdf: "Imprimir / PDF",
      readerOpenNewTab: "Obrir en pestanya nova",
      readerHideBar: "Amagar barra superior",
      readerShowBar: "Barra",
      readerShowBarTitle: "Mostrar barra superior",
      readerNotFoundTitle: "Document no trobat",
      readerNotFoundDesc: "No s'ha pogut localitzar aquest apunt al catàleg.",
      favAdd: "Afegeix a preferits",
      favRemove: "Treu de preferits",
      favAddedToast: "Afegit a preferits",
      favRemovedToast: "Tret de preferits",
      quickContinueTitle: "Continua on ho vas deixar",
      quickFavoritesTitle: "Preferits",
      quickClear: "Neteja",
      quickResumeAudio: (timeStr) => `Reprèn àudio · ${timeStr}`,
      readerTimerLabel: "Temporitzador",
      footerLeft: "ETSEIB · Universitat Politècnica de Catalunya (UPC)",
      footerRight: "Portal d'apunts generat automàticament",
    },
    es: {
      pageTitle: "Portal de Apuntes · ETSEIB (UPC)",
      brandTitle: "Apuntes ETSEIB",
      brandSubtitle: "UPC · Ingeniería Industrial",
      searchPlaceholder: "Buscar apuntes, asignaturas, temas o exámenes...",
      clearSearchAria: "Limpiar búsqueda",
      loading: "Cargando catálogo de apuntes...",
      loadErrorTitle: "No se pudo cargar catalog.json",
      loadErrorDesc:
        "Si has abierto el archivo directamente con file://, ejecuta 'python3 -m http.server 8000' en la raíz del repositorio y abre http://localhost:8000.",
      heroEyebrow: "ETSEIB · UPC",
      heroTitle: "Apuntes, problemas y exámenes",
      heroDesc:
        "Todo el material del grado organizado por asignatura y bloque, con lectura web interactiva y descarga directa en PDF.",
      metricSubjects: "asignaturas",
      metricResources: "recursos",
      metricInteractive: "temas web",
      metricMastered: "dominados",
      scrollTopAria: "Volver arriba",
      statTopics: "Temas",
      statExercises: "Ejercicios",
      statExams: "Exámenes",
      htmlBadge: "Web",
      comingSoon: "Próximamente",
      comingSoonBox: "Material en preparación — Próximamente disponible.",
      exploreCta: "Abrir",
      totalResources: (n) => `${n} ${n === 1 ? "recurso" : "recursos"}`,
      backAllSubjects: "← Asignaturas",
      sidebarBlocksTitle: "Bloques",
      sidebarOtherSubjects: "Cambiar asignatura",
      filterAll: "Todos",
      expandAll: "Expandir todos",
      collapseAll: "Ocultar todos",
      tags: {
        enunciados: "Enunciados",
        resueltos: "Resueltos",
        entregables: "Entregables",
      },
      badgePairedExam: "Enunciado + Solución",
      btnReadWeb: "Leer en web",
      btnDownloadPdf: "PDF",
      btnViewPdf: "Ver PDF",
      btnScanPdf: "Escaneado",
      btnViewScanPdf: "Ver PDF escaneado",
      btnStatement: "Enunciado",
      btnSolution: "Solución",
      btnSolutionPdf: "Solución PDF",
      btnDownload: "Descargar",
      btnDownloadExt: (ext) => `Descargar ${ext.toUpperCase()}`,
      colExplained: "Explicada",
      colProfessor: "Profesorado",
      colAudio: "Audio",
      colAudios: "Audios",
      sgGemini: "Teoría Gemini",
      sgProfessor: "Teoría profesorado",
      sgAudios: "Audios",
      btnListenAudio: "Escuchar audio",
      closeModal: "Cerrar",
      themeToggleToDark: "Activar modo oscuro",
      themeToggleToLight: "Activar modo claro",
      studyStatus: {
        pending: "Pendiente",
        reviewing: "Repasando",
        mastered: "Dominado",
      },
      progressMastered: (done, total) => `${done} / ${total} dominados`,
      btnOpenFormula: "Abrir Formulario / Tablas",
      examSheetSummary: "Guía de evaluación y normativa de examen",
      examLabelGrading: "Fórmula de nota",
      examLabelAllowed: "Material permitido en examen",
      examLabelMethod: "Método clave ETSEIB",
      subtitleMatchLabel: "Subtítulo:",
      audioPlayAria: "Reproducir o pausar",
      audioCloseAria: "Cerrar reproductor",
      emptyBlockTitle: "Sin recursos en este bloque",
      emptyBlockDesc: "Todavía no hay archivos publicados en esta sección.",
      upcomingSubjectTitle: "Próximamente",
      upcomingSubjectDesc:
        "Esta asignatura aún no tiene apuntes publicados. Se actualizará automáticamente al subir archivos al repositorio.",
      searchResultsHeading: (n, q) =>
        `${n} ${n === 1 ? "resultado" : "resultados"} para «${q}»`,
      searchNoResultsTitle: "Sin resultados",
      searchNoResultsDesc:
        "Prueba con otros términos, siglas (MMC, TEQ, TMAiS, TRs) o nombre de bloque.",
      clearSearchBtnText: "Volver",
      generalGroup: "General",
      readerPrevTopic: "Tema anterior",
      readerNextTopic: "Tema siguiente",
      readerSelectTopicAria: "Seleccionar tema o documento",
      readerPrintPdf: "Imprimir / PDF",
      readerOpenNewTab: "Abrir en pestaña nueva",
      readerHideBar: "Ocultar barra superior",
      readerShowBar: "Barra",
      readerShowBarTitle: "Mostrar barra superior",
      readerNotFoundTitle: "Documento no encontrado",
      readerNotFoundDesc: "No se pudo localizar este apunte en el catálogo.",
      favAdd: "Añadir a favoritos",
      favRemove: "Quitar de favoritos",
      favAddedToast: "Añadido a favoritos",
      favRemovedToast: "Quitado de favoritos",
      quickContinueTitle: "Continúa donde lo dejaste",
      quickFavoritesTitle: "Favoritos",
      quickClear: "Limpiar",
      quickResumeAudio: (timeStr) => `Reanudar audio · ${timeStr}`,
      readerTimerLabel: "Temporizador",
      footerLeft: "ETSEIB · Universitat Politècnica de Catalunya (UPC)",
      footerRight: "Portal de apuntes generado automáticamente",
    },
  };

  const SUBJECT_ICONS = {
    termodinamica: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-2.2-1.1-4.1-2.5-5.5.2 1.8-.8 3-2 3.2.8-2.2.2-4.6-1.5-6.2z"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 3.7"/></svg>`,
    mmc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/></svg>`,
    electrotecnia: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`,
    tsm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>`,
    tmais: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    teq: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-5 4 3 5-7"/></svg>`,
  };

  const BLOCK_ICONS = {
    teoria: `<svg class="block-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>`,
    teoria_explicada: `<svg class="block-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>`,
    teoria_professorat: `<svg class="block-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>`,
    ejercicios: `<svg class="block-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    examenes: `<svg class="block-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
    material_extra: `<svg class="block-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  };

  const TYPE_ICONS = {
    web: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/></svg>`,
    solved: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    pdf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>`,
    other: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  };

  const ACTION_ICONS = {
    book: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>`,
    eye: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
    check: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    download: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>`,
    audio: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    prof: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>`,
    chevronDown: `<svg class="btn-icon btn-chevron-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
    chevronUp: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>`,
    chevron: `<svg class="subgroup-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
    formula: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="8" x2="16" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    arrowLeft: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`,
    arrowRight: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`,
    print: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
    external: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    sparkle: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
    timer: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>`,
  };

  const state = {
    catalog: null,
    flatIndex: [],
    lang: loadSavedLang(),
    theme: loadSavedTheme(),
    readerHeaderCollapsed: loadReaderHeaderCollapsed(),
    progressMap: loadStudyProgress(),
    favoritesMap: loadFavorites(),
    activeSubjectId: null,
    activeBlockId: null,
    activeNotePath: null,
    activeTagFilter: "all",
    searchQuery: "",
    // Mapa de subgrupos plegados persistido en localStorage
    collapsedMap: loadCollapsedMap(),
    // Drawer abierto en una fila de tema: `${rowId}::${col}` o null
    openDrawerKey: null,
    // Estado del reproductor flotante de audio
    audioState: {
      src: "",
      title: "",
      accent: "#2563eb",
      playbackRate: 1,
      playing: false,
      currentTime: 0,
      duration: 0,
    },
  };

  const audioEl = new Audio();
  audioEl.preload = "metadata";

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
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    floatingAudioPlayer: document.getElementById("floatingAudioPlayer"),
    scrollTopBtn: document.getElementById("scrollTopBtn"),
    metaThemeColor: document.getElementById("metaThemeColor"),
  };

  function loadSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {
      // Ignorar
    }
    return "light";
  }

  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    if (els.metaThemeColor) {
      els.metaThemeColor.setAttribute("content", state.theme === "dark" ? "#0b1120" : "#f8f9fc");
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, state.theme);
    } catch (_) {
      // Ignorar
    }
    updateThemeButtonAria();
    syncReaderIframeTheme();
  }

  function syncReaderIframeTheme() {
    const frame = document.getElementById("noteReaderFrame");
    if (!frame) return;
    try {
      const doc = frame.contentDocument || frame.contentWindow?.document;
      if (doc && doc.documentElement) {
        doc.documentElement.setAttribute("data-theme", state.theme);
      }
    } catch (_) {
      // Ignorar si no es accesible
    }
  }

  function loadReaderHeaderCollapsed() {
    try {
      return localStorage.getItem(STORAGE_READER_HEADER_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function setReaderHeaderCollapsed(collapsed) {
    state.readerHeaderCollapsed = Boolean(collapsed);
    try {
      localStorage.setItem(STORAGE_READER_HEADER_KEY, state.readerHeaderCollapsed ? "1" : "0");
    } catch (_) {
      // Ignorar
    }
    const isReaderActive = document.body.classList.contains("is-reader-active");
    document.body.classList.toggle(
      "is-reader-header-collapsed",
      Boolean(isReaderActive && state.readerHeaderCollapsed)
    );
  }

  function updateThemeButtonAria() {
    const tr = t();
    const label = state.theme === "dark" ? tr.themeToggleToLight : tr.themeToggleToDark;
    if (els.themeToggleBtn) {
      els.themeToggleBtn.setAttribute("aria-label", label);
      els.themeToggleBtn.setAttribute("title", label);
    }
    const readerThemeBtn = document.getElementById("readerThemeToggleBtn");
    if (readerThemeBtn) {
      readerThemeBtn.setAttribute("aria-label", label);
      readerThemeBtn.setAttribute("title", label);
    }
  }

  function loadStudyProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {
      // Ignorar
    }
    return {};
  }

  function saveStudyProgress() {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(state.progressMap));
    } catch (_) {
      // Ignorar
    }
  }

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_FAVORITES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(state.favoritesMap));
    } catch (_) {}
  }

  function loadCollapsedMap() {
    try {
      const raw = localStorage.getItem(STORAGE_COLLAPSED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveCollapsedMap() {
    try {
      localStorage.setItem(STORAGE_COLLAPSED_KEY, JSON.stringify(state.collapsedMap));
    } catch (_) {}
  }

  function loadAudioPositions() {
    try {
      const raw = localStorage.getItem(STORAGE_AUDIO_POS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveAudioPosition(src, sec) {
    if (!src) return;
    try {
      const map = loadAudioPositions();
      if (!Number.isFinite(sec) || sec <= 1) {
        delete map[src];
      } else {
        map[src] = Math.floor(sec);
      }
      localStorage.setItem(STORAGE_AUDIO_POS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function saveLastAudio(src, title, accent, sec) {
    if (!src) return;
    try {
      localStorage.setItem(
        STORAGE_LAST_AUDIO_KEY,
        JSON.stringify({
          src,
          title: title || "Audio",
          accent: accent || "#2563eb",
          time: Math.max(0, Math.floor(sec || 0)),
          ts: Date.now(),
        })
      );
    } catch (_) {}
  }

  function loadLastAudio() {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_AUDIO_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.src ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function getItemPrimaryHref(item, subjectId, blockId) {
    if (item.htmlPath) {
      return {
        href: buildNoteRouteHash(subjectId, blockId, item.htmlPath),
        isInternal: true,
      };
    }
    if (isHtmlPath(item.solutionPath)) {
      return {
        href: buildNoteRouteHash(subjectId, blockId, item.solutionPath),
        isInternal: true,
      };
    }
    const external = item.pdfPath || item.solutionPath || item.statementPath || item.filePath || "";
    return { href: external, isInternal: false };
  }

  function renderFavoriteButton(favKey, meta = {}) {
    if (!favKey) return "";
    const tr = t();
    const isFav = Boolean(state.favoritesMap[favKey]);
    const label = isFav ? tr.favRemove : tr.favAdd;
    return `
      <button
        type="button"
        class="fav-toggle-btn ${isFav ? "is-fav" : ""}"
        data-fav-key="${escapeHtml(favKey)}"
        data-fav-title="${escapeHtml(meta.title || "")}"
        data-fav-href="${escapeHtml(meta.href || "")}"
        data-fav-internal="${meta.isInternal ? "1" : "0"}"
        data-fav-subj="${escapeHtml(meta.subjectCode || "")}"
        data-fav-accent="${escapeHtml(meta.accent || "")}"
        title="${escapeHtml(label)}"
        aria-label="${escapeHtml(label)}"
        aria-pressed="${isFav}"
      >
        ${ACTION_ICONS.star}
      </button>
    `;
  }

  function renderHomeQuickStrip() {
    const tr = t();
    const recents =
      window.PortalEnhancements && typeof window.PortalEnhancements.loadRecents === "function"
        ? window.PortalEnhancements.loadRecents().slice(0, 4)
        : [];
    const lastAudio = loadLastAudio();
    const favEntries = Object.entries(state.favoritesMap)
      .map(([key, val]) => ({ key, ...(val || {}) }))
      .filter((x) => x.href && x.title)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .slice(0, 5);

    const hasContinue = recents.length > 0 || Boolean(lastAudio);
    const hasFavs = favEntries.length > 0;
    if (!hasContinue && !hasFavs) return "";

    let continueHtml = "";
    if (hasContinue) {
      const audioRow = lastAudio
        ? `
          <button
            type="button"
            class="quick-item quick-item-btn"
            style="--item-accent: ${escapeHtml(lastAudio.accent || "#2563eb")}"
            data-play-audio="${escapeHtml(lastAudio.src)}"
            data-audio-title="${escapeHtml(lastAudio.title)}"
            data-audio-accent="${escapeHtml(lastAudio.accent || "#2563eb")}"
          >
            <span class="quick-item-main">
              <span class="quick-item-dot"></span>
              <span class="quick-item-title">${escapeHtml(lastAudio.title)}</span>
            </span>
            <span class="quick-item-meta">${escapeHtml(tr.quickResumeAudio(formatAudioTime(lastAudio.time || 0)))}</span>
          </button>
        `
        : "";
      const recentRows = recents
        .map(
          (r) => `
          <a
            class="quick-item"
            style="--item-accent: ${escapeHtml(r.accent || "#2563eb")}"
            href="${escapeHtml(r.href)}"
            ${r.isInternal ? "" : 'target="_blank" rel="noopener"'}
          >
            <span class="quick-item-main">
              <span class="quick-item-dot"></span>
              <span class="quick-item-title">${escapeHtml(r.title)}</span>
            </span>
            ${r.subjectCode ? `<span class="quick-item-meta">${escapeHtml(r.subjectCode)}</span>` : ""}
          </a>
        `
        )
        .join("");

      continueHtml = `
        <div class="quick-panel">
          <div class="quick-panel-header">
            <h3 class="quick-panel-title">${ACTION_ICONS.clock}<span>${escapeHtml(tr.quickContinueTitle)}</span></h3>
            <button type="button" class="quick-panel-clear" data-clear-recents="true">${escapeHtml(tr.quickClear)}</button>
          </div>
          <div class="quick-list">
            ${audioRow}
            ${recentRows}
          </div>
        </div>
      `;
    }

    let favHtml = "";
    if (hasFavs) {
      const favRows = favEntries
        .map((f) => {
          const isAudioFav = /\.(mp3|m4a|wav|ogg|opus)(\?|#|$)/i.test(f.href || "");
          if (isAudioFav) {
            return `
          <button
            type="button"
            class="quick-item quick-item-btn"
            style="--item-accent: ${escapeHtml(f.accent || "#f59e0b")}"
            data-play-audio="${escapeHtml(f.href)}"
            data-audio-title="${escapeHtml(f.title)}"
            data-audio-accent="${escapeHtml(f.accent || "#f59e0b")}"
          >
            <span class="quick-item-main">
              <span class="quick-item-dot"></span>
              <span class="quick-item-title">${escapeHtml(f.title)}</span>
            </span>
            ${f.subjectCode ? `<span class="quick-item-meta">${escapeHtml(f.subjectCode)}</span>` : ""}
          </button>
        `;
          }
          return `
          <a
            class="quick-item"
            style="--item-accent: ${escapeHtml(f.accent || "#f59e0b")}"
            href="${escapeHtml(f.href)}"
            ${f.isInternal ? "" : 'target="_blank" rel="noopener"'}
          >
            <span class="quick-item-main">
              <span class="quick-item-dot"></span>
              <span class="quick-item-title">${escapeHtml(f.title)}</span>
            </span>
            ${f.subjectCode ? `<span class="quick-item-meta">${escapeHtml(f.subjectCode)}</span>` : ""}
          </a>
        `;
        })
        .join("");

      favHtml = `
        <div class="quick-panel">
          <div class="quick-panel-header">
            <h3 class="quick-panel-title">${ACTION_ICONS.star}<span>${escapeHtml(tr.quickFavoritesTitle)} (${favEntries.length})</span></h3>
          </div>
          <div class="quick-list">
            ${favRows}
          </div>
        </div>
      `;
    }

    return `<section class="quick-strip" aria-label="${escapeHtml(tr.quickContinueTitle)}">${continueHtml}${favHtml}</section>`;
  }

  function getResourceProgressKey(item) {
    return (
      item.htmlPath ||
      item.pdfPath ||
      item.solutionPath ||
      item.statementPath ||
      item.filePath ||
      item.url ||
      item.title ||
      ""
    );
  }

  function getStudyStatus(key) {
    const val = state.progressMap[key];
    if (val === "reviewing" || val === "mastered") return val;
    return "pending";
  }

  function cycleStudyStatus(key) {
    const current = getStudyStatus(key);
    const next =
      current === "pending" ? "reviewing" : current === "reviewing" ? "mastered" : "pending";
    if (next === "pending") {
      delete state.progressMap[key];
    } else {
      state.progressMap[key] = next;
    }
    saveStudyProgress();
    return next;
  }

  function collectSubjectItems(subj) {
    const out = [];
    if (!subj || !subj.blocks) return out;
    for (const blockId of Object.keys(subj.blocks)) {
      const subgroups = subj.blocks[blockId] || [];
      for (const sg of subgroups) {
        if (sg.items && sg.items.length) {
          for (const it of sg.items) out.push(it);
        }
        if (sg.children && sg.children.length) {
          for (const ch of sg.children) {
            for (const it of ch.items || []) out.push(it);
          }
        }
      }
    }
    return out;
  }

  function getSubjectProgress(subj) {
    const items = collectSubjectItems(subj);
    const seen = new Set();
    let total = 0;
    let mastered = 0;
    for (const item of items) {
      const key = getResourceProgressKey(item);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      total += 1;
      if (getStudyStatus(key) === "mastered") mastered += 1;
    }
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    return { mastered, total, pct };
  }

  function getSubjectFormulaSheets(subj) {
    const out = [];
    const seen = new Set();
    if (!subj || !subj.blocks) return out;
    for (const blockId of Object.keys(subj.blocks)) {
      const subgroups = subj.blocks[blockId] || [];
      for (const sg of subgroups) {
        const allLists = [sg.items || []];
        for (const ch of sg.children || []) {
          allLists.push(ch.items || []);
        }
        for (const list of allLists) {
          for (const item of list) {
            if (!item.isFormulaSheet) continue;
            const rawHref = item.htmlPath || item.pdfPath || item.filePath || "";
            if (!rawHref || seen.has(rawHref)) continue;
            seen.add(rawHref);
            out.push({
              title: item.title,
              rawHref,
              href: item.htmlPath ? buildNoteRouteHash(subj.id, blockId, item.htmlPath) : rawHref,
              isHtml: Boolean(item.htmlPath),
            });
          }
        }
      }
    }
    return out;
  }

  function renderProgressBarHtml(prog) {
    const tr = t();
    return `
      <div class="subject-progress-wrap">
        <div class="subject-progress-meta">
          <span>${escapeHtml(tr.progressMastered(prog.mastered, prog.total))}</span>
          <span class="subject-progress-pct">${prog.pct}%</span>
        </div>
        <div class="subject-progress-track" role="progressbar" aria-valuenow="${prog.pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="subject-progress-fill" style="width: ${prog.pct}%"></div>
        </div>
      </div>
    `;
  }

  function renderStudyStatusButton(item) {
    const tr = t();
    const key = getResourceProgressKey(item);
    if (!key) return "";
    const status = getStudyStatus(key);
    const label = tr.studyStatus[status] || tr.studyStatus.pending;
    return `
      <button
        type="button"
        class="study-status-btn status-${status}"
        data-study-key="${escapeHtml(key)}"
        title="${escapeHtml(label)}"
      >
        <span class="study-status-dot" aria-hidden="true"></span>
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }

  function formatAudioTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const totalSec = Math.floor(sec);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function renderFloatingAudioPlayer() {
    const box = els.floatingAudioPlayer;
    if (!box) return;
    const as = state.audioState;
    if (!as.src) {
      box.hidden = true;
      box.innerHTML = "";
      document.body.classList.remove("has-floating-audio");
      return;
    }

    const tr = t();
    box.hidden = false;
    document.body.classList.add("has-floating-audio");
    box.style.setProperty("--subject-accent", as.accent || "#2563eb");

    const pct = as.duration > 0 ? Math.min(100, (as.currentTime / as.duration) * 100) : 0;
    const speedBtns = PLAYBACK_RATES.map(
      (rate) => `
        <button
          type="button"
          class="fap-speed-btn ${as.playbackRate === rate ? "active" : ""}"
          data-fap-rate="${rate}"
        >${rate}x</button>
      `
    ).join("");

    box.innerHTML = `
      <div class="floating-audio-inner">
        <button type="button" class="fap-play-btn" data-fap-toggle="true" aria-label="${escapeHtml(tr.audioPlayAria)}">
          ${as.playing ? ACTION_ICONS.pause : ACTION_ICONS.play}
        </button>
        <div class="fap-meta-and-bar">
          <div class="fap-top-row">
            <span class="fap-title">${escapeHtml(as.title)}</span>
            <span class="fap-time" id="fapTimeLabel">${formatAudioTime(as.currentTime)} / ${formatAudioTime(as.duration)}</span>
          </div>
          <input
            type="range"
            class="fap-range"
            id="fapProgressRange"
            min="0"
            max="100"
            step="0.1"
            value="${pct.toFixed(1)}"
            aria-label="Progrés d'àudio"
          />
        </div>
        <div class="fap-controls-right">
          <div class="fap-speed-group" role="group" aria-label="Velocitat">
            ${speedBtns}
          </div>
          <button type="button" class="fap-close-btn" data-fap-close="true" aria-label="${escapeHtml(tr.audioCloseAria)}" title="${escapeHtml(tr.audioCloseAria)}">✕</button>
        </div>
      </div>
    `;
  }

  function updateFloatingAudioProgressUI() {
    const timeEl = document.getElementById("fapTimeLabel");
    const rangeEl = document.getElementById("fapProgressRange");
    const as = state.audioState;
    if (timeEl) {
      timeEl.textContent = `${formatAudioTime(as.currentTime)} / ${formatAudioTime(as.duration)}`;
    }
    if (rangeEl && document.activeElement !== rangeEl) {
      const pct = as.duration > 0 ? Math.min(100, (as.currentTime / as.duration) * 100) : 0;
      rangeEl.value = pct.toFixed(1);
    }
  }

  function openFloatingAudio(src, title, accent) {
    const as = state.audioState;
    const isSame = as.src === src;
    as.title = title || "Audio";
    as.accent = accent || "#2563eb";
    if (!isSame) {
      const savedPos = loadAudioPositions()[src] || 0;
      as.src = src;
      as.currentTime = savedPos;
      as.duration = 0;
      audioEl.src = src;
      audioEl.playbackRate = as.playbackRate;
      const trySeek = () => {
        if (savedPos > 1 && Number.isFinite(audioEl.duration) && savedPos < audioEl.duration - 2) {
          try {
            audioEl.currentTime = savedPos;
          } catch (_) {}
        }
      };
      audioEl.addEventListener("loadedmetadata", trySeek, { once: true });
      saveLastAudio(src, as.title, as.accent, savedPos);
      audioEl.play().then(() => {
        as.playing = true;
        renderFloatingAudioPlayer();
      }).catch(() => {
        as.playing = false;
        renderFloatingAudioPlayer();
      });
    } else if (audioEl.paused) {
      audioEl.play().then(() => {
        as.playing = true;
        renderFloatingAudioPlayer();
      }).catch(() => {});
    } else {
      audioEl.pause();
      as.playing = false;
      renderFloatingAudioPlayer();
    }
    renderFloatingAudioPlayer();
  }

  function closeFloatingAudio() {
    audioEl.pause();
    audioEl.removeAttribute("src");
    audioEl.load();
    state.audioState.src = "";
    state.audioState.playing = false;
    state.audioState.currentTime = 0;
    state.audioState.duration = 0;
    renderFloatingAudioPlayer();
  }

  function loadSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === "ca" || saved === "es") return saved;
    } catch (_) {
      // Ignorar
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

  function splitSubjectName(fullName) {
    const parts = String(fullName || "").split("—");
    if (parts.length >= 2) {
      return {
        primary: parts[0].trim(),
        secondary: parts.slice(1).join("—").trim(),
      };
    }
    return { primary: fullName, secondary: "" };
  }

  function getSubjectIcon(subjectId) {
    return SUBJECT_ICONS[subjectId] || TYPE_ICONS.pdf;
  }

  function getBlockIcon(blockId, extraClass = "") {
    const svg = BLOCK_ICONS[blockId] || BLOCK_ICONS.material_extra;
    return extraClass ? svg.replace('class="block-nav-icon"', `class="${extraClass}"`) : svg;
  }

  function getSubgroupDisplayTitle(sg) {
    const tr = t();
    if (sg.title && typeof sg.title === "object") {
      return sg.title[state.lang] || sg.title.ca || sg.title.es || "";
    }
    if (sg.id === "teoria_explicada") return tr.sgGemini;
    if (sg.id === "teoria_professorat") return tr.sgProfessor;
    if (sg.id === "audios") return tr.sgAudios;
    if (sg.title === "General") return tr.generalGroup;
    return sg.title;
  }

  function getSubgroupCollapseState(subjectId, blockId, sgId, index, totalNamed) {
    const key = `${subjectId}::${blockId}::${sgId}`;
    if (Object.prototype.hasOwnProperty.call(state.collapsedMap, key)) {
      return state.collapsedMap[key];
    }
    if (blockId === "teoria") {
      return false;
    }
    // Por defecto: si hay más de 3 subapartados, abrir solo el primero para mantener la página muy limpia
    return totalNamed > 3 && index > 0;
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
    if (els.scrollTopBtn) {
      els.scrollTopBtn.setAttribute("aria-label", tr.scrollTopAria);
      els.scrollTopBtn.title = tr.scrollTopAria;
    }

    els.langBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
    updateThemeButtonAria();
    syncReaderIframeTheme();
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
          const allUnits =
            sg.children && sg.children.length > 0
              ? sg.children.map((ch) => ({
                  items: ch.items || [],
                  sgTitle: ch.title,
                  parentTitle: sg.title,
                }))
              : [{ items: sg.items || [], sgTitle: sg.title, parentTitle: null }];

          for (const unit of allUnits) {
            for (const item of unit.items) {
              const tagEs = item.tag ? I18N.es.tags[item.tag] || "" : "";
              const tagCa = item.tag ? I18N.ca.tags[item.tag] || "" : "";
              const formatTitleObj = (tObj) =>
                tObj && typeof tObj === "object"
                  ? `${tObj.ca || ""} ${tObj.es || ""}`
                  : tObj || "";
              const keywords = Array.isArray(item.keywords) ? item.keywords : [];
              const keywordsNorm = keywords.map((kw) => stripAccents(kw));
              const titleHaystack = stripAccents(item.title || "");
              const haystack = stripAccents(
                [
                  item.title,
                  item.context || "",
                  subj.id,
                  subj.code,
                  subj.name.ca,
                  subj.name.es,
                  blockLabelMap[b.id]?.ca || "",
                  blockLabelMap[b.id]?.es || "",
                  formatTitleObj(unit.parentTitle),
                  formatTitleObj(unit.sgTitle),
                  tagCa,
                  tagEs,
                  item.lang || "",
                  ...keywords,
                ].join(" ")
              );

              list.push({
                item,
                subject: subj,
                blockId: b.id,
                blockLabel: blockLabelMap[b.id],
                subgroupTitle: unit.sgTitle,
                titleHaystack,
                keywords,
                keywordsNorm,
                haystack,
              });
            }
          }
        }
      }
    }
    state.flatIndex = list;
  }

  function highlightMatchText(text, tokens) {
    const safe = escapeHtml(text);
    if (!tokens || !tokens.length) return safe;
    const escapedTokens = tokens
      .filter((tok) => tok.length >= 2)
      .map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escapedTokens.length) return safe;
    const re = new RegExp(`(${escapedTokens.join("|")})`, "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }

  function normalizeNotePath(path) {
    const clean = String(path || "").trim().replace(/^\.\//, "");
    try {
      return decodeURIComponent(clean);
    } catch (_) {
      return clean;
    }
  }

  function isHtmlPath(path) {
    return /\.html?$/i.test(String(path || "").trim());
  }

  function getItemWebPath(item) {
    if (!item) return "";
    if (item.htmlPath) return item.htmlPath;
    if (isHtmlPath(item.solutionPath)) return item.solutionPath;
    return "";
  }

  function buildNoteRouteHash(subjectId, blockId, htmlPath) {
    const sId = encodeURIComponent(subjectId || "");
    const bId = encodeURIComponent(blockId || "teoria");
    const rel = String(htmlPath || "").trim().replace(/^\.\//, "");
    return `#${sId}/${bId}/read/${rel}`;
  }

  function getBlockHtmlNotes(subj, blockId) {
    const out = [];
    if (!subj || !subj.blocks) return out;
    const subgroups = subj.blocks[blockId] || [];
    const seen = new Set();

    const pushItems = (items, groupLabel) => {
      for (const item of items || []) {
        const webPath = getItemWebPath(item);
        if (!webPath || seen.has(webPath)) continue;
        seen.add(webPath);
        out.push({
          item,
          blockId,
          groupLabel: groupLabel || "",
          routeHash: buildNoteRouteHash(subj.id, blockId, webPath),
        });
      }
    };

    for (const sg of subgroups) {
      const sgTitle = sg.title ? getSubgroupDisplayTitle(sg) : "";
      if (sg.items && sg.items.length) {
        pushItems(sg.items, sgTitle);
      }
      if (sg.children && sg.children.length) {
        for (const ch of sg.children) {
          const chTitle = ch.title ? getSubgroupDisplayTitle(ch) : "";
          const label = sgTitle && chTitle ? `${sgTitle} · ${chTitle}` : chTitle || sgTitle;
          pushItems(ch.items || [], label);
        }
      }
    }
    return out;
  }

  function findNoteContext(subj, preferredBlockId, notePath) {
    if (!subj || !notePath || !state.catalog) return null;
    const targetNorm = normalizeNotePath(notePath);
    const orderedBlockIds = [
      ...(preferredBlockId ? [preferredBlockId] : []),
      ...state.catalog.blocksMeta
        .map((b) => b.id)
        .filter((id) => id !== preferredBlockId),
    ];

    for (const bId of orderedBlockIds) {
      const notes = getBlockHtmlNotes(subj, bId);
      const idx = notes.findIndex((n) => {
        const webPath = getItemWebPath(n.item);
        return webPath === notePath || normalizeNotePath(webPath) === targetNorm;
      });
      if (idx !== -1) {
        return {
          blockId: bId,
          notes,
          currentIndex: idx,
          entry: notes[idx],
        };
      }
    }
    return null;
  }

  function setReaderModeActive(active) {
    const isActive = Boolean(active);
    document.body.classList.toggle("is-reader-active", isActive);
    document.body.classList.toggle(
      "is-reader-header-collapsed",
      Boolean(isActive && state.readerHeaderCollapsed)
    );
    if (els.appRoot) {
      els.appRoot.classList.toggle("is-reader-mode", isActive);
    }
  }

  function parseRouteFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim();
    if (!raw || !state.catalog) {
      state.activeSubjectId = null;
      state.activeBlockId = null;
      state.activeNotePath = null;
      state.activeTagFilter = "all";
      return;
    }

    const parts = raw.split("/");
    const subjPart = parts[0];
    const blockPart = parts[1];
    const normSubj = stripAccents(subjPart);
    const matchedSubject = state.catalog.subjects.find(
      (s) => stripAccents(s.id) === normSubj || stripAccents(s.code) === normSubj
    );

    if (!matchedSubject) {
      state.activeSubjectId = null;
      state.activeBlockId = null;
      state.activeNotePath = null;
      state.activeTagFilter = "all";
      return;
    }

    const prevSubjectId = state.activeSubjectId;
    state.activeSubjectId = matchedSubject.id;

    const validBlockIds = state.catalog.blocksMeta.map((b) => b.id);
    if (blockPart && validBlockIds.includes(blockPart)) {
      state.activeBlockId = blockPart;
    } else if (prevSubjectId !== matchedSubject.id || !validBlockIds.includes(state.activeBlockId)) {
      const firstNonEmpty = state.catalog.blocksMeta.find(
        (b) => (matchedSubject.blocks[b.id] || []).length > 0
      );
      state.activeBlockId = firstNonEmpty ? firstNonEmpty.id : state.catalog.blocksMeta[0].id;
    }

    if (parts[2] === "read" && parts.length > 3) {
      state.activeNotePath = `./${parts.slice(3).join("/")}`;
    } else {
      state.activeNotePath = null;
    }

    if (prevSubjectId !== matchedSubject.id) {
      state.activeTagFilter = "all";
    }
  }

  function renderSubfileActions(subItem, isExplicada, routeCtx = null) {
    const tr = t();
    const subjId = routeCtx?.subjectId || state.activeSubjectId;
    const blockId = routeCtx?.blockId || state.activeBlockId || "teoria";
    if (subItem.htmlPath && subItem.pdfPath) {
      const readHref = buildNoteRouteHash(subjId, blockId, subItem.htmlPath);
      return `
        <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
          ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
        </a>
        <a class="btn-resource btn-secondary" href="${escapeHtml(subItem.pdfPath)}" download>
          ${ACTION_ICONS.download}<span>${escapeHtml(tr.btnDownloadPdf)}</span>
        </a>
      `;
    }
    if (subItem.htmlPath) {
      const readHref = buildNoteRouteHash(subjId, blockId, subItem.htmlPath);
      return `
        <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
          ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
        </a>
      `;
    }
    if (subItem.pdfPath) {
      return `
        <a class="btn-resource ${isExplicada ? "btn-primary-pdf" : "btn-secondary"}" href="${escapeHtml(subItem.pdfPath)}" target="_blank" rel="noopener">
          ${ACTION_ICONS.eye}<span>${escapeHtml(tr.btnViewPdf)}</span>
        </a>
        <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(subItem.pdfPath)}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
          ${ACTION_ICONS.download}
        </a>
      `;
    }
    if (subItem.filePath) {
      return `
        <a class="btn-resource btn-secondary" href="${escapeHtml(subItem.filePath)}" download>
          ${ACTION_ICONS.download}<span>${escapeHtml(tr.btnDownloadExt(subItem.ext || "file"))}</span>
        </a>
      `;
    }
    return "";
  }

  function renderTopicDrawer(item, rowId, openCol) {
    const tr = t();
    if (!openCol) return "";

    if (openCol === "explicada" || openCol === "professorat") {
      const list = item[openCol] || [];
      if (!list.length) return "";
      const rows = list
        .map(
          (sub) => `
          <div class="topic-drawer-item">
            <div class="topic-drawer-item-info">
              <span class="topic-drawer-item-title">${escapeHtml(sub.title)}</span>
              ${sub.lang ? `<span class="badge badge-lang">${escapeHtml(sub.lang)}</span>` : ""}
            </div>
            <div class="topic-drawer-item-actions">
              ${renderSubfileActions(sub, openCol === "explicada")}
            </div>
          </div>
        `
        )
        .join("");
      return `<div class="topic-drawer">${rows}</div>`;
    }

    if (openCol === "audios") {
      const list = item.audios || [];
      if (!list.length) return "";
      const rows = list
        .map(
          (aud) => `
          <div class="topic-drawer-item is-audio">
            <div class="topic-drawer-item-info">
              <span class="topic-drawer-item-title">${escapeHtml(aud.title)}</span>
              ${aud.ext ? `<span class="badge badge-format-other">${escapeHtml(aud.ext.toUpperCase())}</span>` : ""}
            </div>
            <div class="topic-drawer-audio-wrap">
              <audio class="topic-audio-player" controls preload="none" src="${escapeHtml(aud.filePath || aud.pdfPath || "")}"></audio>
              <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(aud.filePath || aud.pdfPath || "")}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
                ${ACTION_ICONS.download}
              </a>
            </div>
          </div>
        `
        )
        .join("");
      return `<div class="topic-drawer">${rows}</div>`;
    }

    return "";
  }

  function renderTopicRow(item, accentColor, extraContext = null) {
    const tr = t();
    const expl = item.explicada || [];
    const prof = item.professorat || [];
    const auds = item.audios || [];

    const hasHtml = expl.some((x) => Boolean(x.htmlPath));
    const hasExpl = expl.length > 0;

    let typeClass = "type-pdf";
    let typeIcon = TYPE_ICONS.pdf;
    if (hasHtml) {
      typeClass = "type-web";
      typeIcon = TYPE_ICONS.web;
    } else if (hasExpl) {
      typeClass = "type-web";
      typeIcon = ACTION_ICONS.book.replace('class="btn-icon"', "");
    }

    const badges = [];
    if (hasHtml) {
      const hasPdfToo = expl.some((x) => Boolean(x.pdfPath));
      badges.push(`<span class="badge badge-format-dual">${hasPdfToo ? "Web + PDF" : "Web"}</span>`);
    }
    if (item.lang) {
      badges.push(`<span class="badge badge-lang">${escapeHtml(item.lang)}</span>`);
    }
    if (extraContext && extraContext.subjectCode) {
      badges.push(
        `<span class="badge badge-subject-mini">${escapeHtml(extraContext.subjectCode)}</span>`
      );
    }

    const rowKeyBase = `${extraContext?.subjectCode || state.activeSubjectId || "s"}::${item.topicKey}`;
    const openCol =
      state.openDrawerKey && state.openDrawerKey.startsWith(`${rowKeyBase}::`)
        ? state.openDrawerKey.slice(rowKeyBase.length + 2)
        : null;

    const rowSubjId = extraContext?.subjectId || state.activeSubjectId;
    const rowBlockId = extraContext?.blockId || state.activeBlockId || "teoria";

    // Columna 1: Explicada (solo aparece si existe)
    let explHtml = "";
    if (expl.length === 1) {
      const x = expl[0];
      if (x.htmlPath && x.pdfPath) {
        const readHref = buildNoteRouteHash(rowSubjId, rowBlockId, x.htmlPath);
        explHtml = `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
          </a>
          <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(x.pdfPath)}" download title="${escapeHtml(tr.btnDownloadPdf)}" aria-label="${escapeHtml(tr.btnDownloadPdf)}">
            ${ACTION_ICONS.download}
          </a>
        `;
      } else if (x.htmlPath) {
        const readHref = buildNoteRouteHash(rowSubjId, rowBlockId, x.htmlPath);
        explHtml = `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
          </a>
        `;
      } else if (x.pdfPath) {
        explHtml = `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(x.pdfPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.colExplained)}</span>
          </a>
        `;
      } else if (x.filePath) {
        explHtml = `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(x.filePath)}" download>
            ${ACTION_ICONS.download}<span>${escapeHtml(tr.colExplained)}</span>
          </a>
        `;
      }
    } else if (expl.length > 1) {
      const isOpen = openCol === "explicada";
      explHtml = `
        <button type="button" class="btn-resource btn-primary-web ${isOpen ? "is-open" : ""}" data-topic-drawer="${escapeHtml(rowKeyBase)}::explicada" aria-expanded="${isOpen}">
          ${ACTION_ICONS.book}<span>${escapeHtml(tr.colExplained)} (${expl.length})</span>${ACTION_ICONS.chevronDown}
        </button>
      `;
    }

    // Columna 2: Professorat (solo aparece si existe)
    let profHtml = "";
    if (prof.length === 1) {
      const p = prof[0];
      if (p.pdfPath) {
        profHtml = `
          <a class="btn-resource btn-secondary" href="${escapeHtml(p.pdfPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.prof}<span>${escapeHtml(tr.colProfessor)}</span>
          </a>
        `;
      } else if (p.htmlPath) {
        profHtml = `
          <a class="btn-resource btn-secondary" href="${escapeHtml(p.htmlPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.prof}<span>${escapeHtml(tr.colProfessor)}</span>
          </a>
        `;
      } else if (p.filePath) {
        profHtml = `
          <a class="btn-resource btn-secondary" href="${escapeHtml(p.filePath)}" download>
            ${ACTION_ICONS.prof}<span>${escapeHtml(tr.colProfessor)} (${escapeHtml((p.ext || "").toUpperCase())})</span>
          </a>
        `;
      }
    } else if (prof.length > 1) {
      const isOpen = openCol === "professorat";
      profHtml = `
        <button type="button" class="btn-resource btn-secondary ${isOpen ? "is-open" : ""}" data-topic-drawer="${escapeHtml(rowKeyBase)}::professorat" aria-expanded="${isOpen}">
          ${ACTION_ICONS.prof}<span>${escapeHtml(tr.colProfessor)} (${prof.length})</span>${ACTION_ICONS.chevronDown}
        </button>
      `;
    }

    // Columna 3: Àudios (solo aparece si existe)
    let audioHtml = "";
    if (auds.length > 0) {
      const isOpen = openCol === "audios";
      const label = auds.length === 1 ? tr.colAudio : `${tr.colAudios} (${auds.length})`;
      audioHtml = `
        <button type="button" class="btn-resource btn-audio ${isOpen ? "is-open" : ""}" data-topic-drawer="${escapeHtml(rowKeyBase)}::audios" aria-expanded="${isOpen}">
          ${ACTION_ICONS.audio}<span>${escapeHtml(label)}</span>${ACTION_ICONS.chevronDown}
        </button>
      `;
    }

    const contextText =
      extraContext && extraContext.breadcrumb
        ? extraContext.breadcrumb
        : item.context || "";
    const contextLine = contextText
      ? `<p class="resource-context">${escapeHtml(contextText)}</p>`
      : "";

    const explPrimary = expl.find((x) => x.htmlPath) || expl[0] || prof.find((x) => x.htmlPath) || prof[0] || null;
    const topicSubjId = extraContext?.subjectId || state.activeSubjectId;
    const topicBlockId = extraContext?.blockId || state.activeBlockId || "teoria";
    const topicSubjObj = state.catalog?.subjects?.find((s) => s.id === topicSubjId);
    const topicFavLink = explPrimary ? getItemPrimaryHref(explPrimary, topicSubjId, topicBlockId) : { href: "", isInternal: false };
    const topicFavKey = explPrimary ? getResourceProgressKey(explPrimary) : "";
    const topicFavBtnHtml =
      topicFavKey && topicFavLink.href
        ? renderFavoriteButton(topicFavKey, {
            title: item.title,
            href: topicFavLink.href,
            isInternal: topicFavLink.isInternal,
            subjectCode: extraContext?.subjectCode || topicSubjObj?.code || "",
            accent: accentColor,
          })
        : "";

    const drawerHtml = renderTopicDrawer(item, rowKeyBase, openCol);

    return `
      <div class="topic-row-wrapper ${openCol ? "has-open-drawer" : ""}">
        <article class="resource-row topic-row ${hasHtml ? "has-html" : ""}" style="--subject-accent: ${escapeHtml(accentColor)}">
          <div class="resource-row-left">
            <div class="resource-type-icon ${typeClass}" aria-hidden="true">${typeIcon}</div>
            <div class="resource-info">
              <div class="resource-title-line">
                <h4 class="resource-title">${escapeHtml(item.title)}</h4>
                ${badges.length ? `<div class="resource-badges">${badges.join("")}</div>` : ""}
              </div>
              ${contextLine}
            </div>
          </div>
          <div class="topic-columns">
            ${topicFavBtnHtml ? `<div class="topic-col">${topicFavBtnHtml}</div>` : ""}
            ${explHtml ? `<div class="topic-col">${explHtml}</div>` : ""}
            ${profHtml ? `<div class="topic-col">${profHtml}</div>` : ""}
            ${audioHtml ? `<div class="topic-col">${audioHtml}</div>` : ""}
          </div>
        </article>
        ${drawerHtml}
      </div>
    `;
  }

  function renderResourceRow(item, accentColor, extraContext = null) {
    const tr = t();
    const isAudio = item.kind === "audio";
    const hasHtml = Boolean(item.htmlPath);
    const hasHtmlSolution = !hasHtml && isHtmlPath(item.solutionPath);
    const hasPdf = Boolean(item.pdfPath);
    const hasStatement = Boolean(item.statementPath);
    const hasSolution = Boolean(item.solutionPath);
    const hasSolutionPdf = Boolean(item.solutionPdfPath);
    const hasOther = Boolean(item.filePath);

    let typeClass = "type-pdf";
    let typeIcon = TYPE_ICONS.pdf;
    if (isAudio) {
      typeClass = "type-audio";
      typeIcon = ACTION_ICONS.audio.replace('class="btn-icon"', "");
    } else if (hasHtml || hasHtmlSolution) {
      typeClass = "type-web";
      typeIcon = TYPE_ICONS.web;
    } else if (hasStatement && hasSolution) {
      typeClass = "type-solved";
      typeIcon = TYPE_ICONS.solved;
    } else if (!hasPdf && !hasStatement && !hasSolution && hasOther) {
      typeClass = "type-other";
      typeIcon = TYPE_ICONS.other;
    }

    const badges = [];
    if (isAudio && item.ext) {
      badges.push(`<span class="badge badge-format-audio">${escapeHtml(item.ext.toUpperCase())}</span>`);
    } else if (hasHtml && hasPdf) {
      badges.push(`<span class="badge badge-format-dual">Web + PDF</span>`);
    } else if (hasHtml) {
      badges.push(`<span class="badge badge-format-dual">Web</span>`);
    } else if (hasStatement && hasHtmlSolution) {
      badges.push(`<span class="badge badge-format-dual">Web</span>`);
      badges.push(`<span class="badge badge-tag-resueltos">${escapeHtml(tr.badgePairedExam)}</span>`);
    } else if (hasHtmlSolution) {
      badges.push(`<span class="badge badge-format-dual">Web</span>`);
    } else if (hasStatement && hasSolution) {
      badges.push(`<span class="badge badge-tag-resueltos">${escapeHtml(tr.badgePairedExam)}</span>`);
    } else if (hasOther && item.ext) {
      badges.push(`<span class="badge badge-format-other">${escapeHtml(item.ext.toUpperCase())}</span>`);
    }

    if (item.lang) {
      badges.push(`<span class="badge badge-lang">${escapeHtml(item.lang)}</span>`);
    }

    if (item.tag && tr.tags[item.tag] && !(hasStatement && hasSolution)) {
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
    if (isAudio) {
      actionsHtml = `
        <button
          type="button"
          class="btn-resource btn-audio"
          data-play-audio="${escapeHtml(item.filePath || "")}"
          data-audio-title="${escapeHtml(item.title)}"
          data-audio-accent="${escapeHtml(accentColor)}"
        >
          ${ACTION_ICONS.audio}<span>${escapeHtml(tr.btnListenAudio)}</span>
        </button>
        <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(item.filePath || "")}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
          ${ACTION_ICONS.download}
        </a>
      `;
    } else if (hasStatement && hasHtmlSolution) {
      const rowSubjId = extraContext?.subjectId || state.activeSubjectId;
      const rowBlockId = extraContext?.blockId || state.activeBlockId || "examenes";
      const readHref = buildNoteRouteHash(rowSubjId, rowBlockId, item.solutionPath);
      actionsHtml = hasSolutionPdf
        ? `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
          </a>
          <a class="btn-resource btn-secondary" href="${escapeHtml(item.statementPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.eye}<span>${escapeHtml(tr.btnStatement)}</span>
          </a>
          <a class="btn-resource btn-secondary" href="${escapeHtml(item.solutionPdfPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.check}<span>${escapeHtml(tr.btnSolutionPdf)}</span>
          </a>
        `
        : `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
          </a>
          <a class="btn-resource btn-secondary" href="${escapeHtml(item.statementPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.eye}<span>${escapeHtml(tr.btnStatement)}</span>
          </a>
          <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(item.statementPath)}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
            ${ACTION_ICONS.download}
          </a>
        `;
    } else if (hasHtmlSolution && !hasStatement) {
      const rowSubjId = extraContext?.subjectId || state.activeSubjectId;
      const rowBlockId = extraContext?.blockId || state.activeBlockId || "examenes";
      const readHref = buildNoteRouteHash(rowSubjId, rowBlockId, item.solutionPath);
      actionsHtml = hasSolutionPdf
        ? `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
          </a>
          <a class="btn-resource btn-secondary" href="${escapeHtml(item.solutionPdfPath)}" target="_blank" rel="noopener">
            ${ACTION_ICONS.check}<span>${escapeHtml(tr.btnSolutionPdf)}</span>
          </a>
        `
        : `
          <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
            ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
          </a>
        `;
    } else if (hasStatement && hasSolution) {
      // Examen emparejado: 2 botones claros en la misma fila (Enunciat + Solució)
      actionsHtml = `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.statementPath)}" target="_blank" rel="noopener">
          ${ACTION_ICONS.eye}<span>${escapeHtml(tr.btnStatement)}</span>
        </a>
        <a class="btn-resource btn-primary-solution" href="${escapeHtml(item.solutionPath)}" target="_blank" rel="noopener">
          ${ACTION_ICONS.check}<span>${escapeHtml(tr.btnSolution)}</span>
        </a>
      `;
    } else if (hasSolution && !hasStatement) {
      actionsHtml = `
        <a class="btn-resource btn-primary-solution" href="${escapeHtml(item.solutionPath)}" target="_blank" rel="noopener">
          ${ACTION_ICONS.check}<span>${escapeHtml(tr.btnSolution)}</span>
        </a>
        <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(item.solutionPath)}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
          ${ACTION_ICONS.download}
        </a>
      `;
    } else if (hasHtml && hasPdf) {
      const rowSubjId = extraContext?.subjectId || state.activeSubjectId;
      const rowBlockId = extraContext?.blockId || state.activeBlockId || "teoria";
      const readHref = buildNoteRouteHash(rowSubjId, rowBlockId, item.htmlPath);
      actionsHtml = `
        <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
          ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
        </a>
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.pdfPath)}" download>
          ${ACTION_ICONS.download}<span>${escapeHtml(tr.btnDownloadPdf)}</span>
        </a>
      `;
    } else if (hasHtml) {
      const rowSubjId = extraContext?.subjectId || state.activeSubjectId;
      const rowBlockId = extraContext?.blockId || state.activeBlockId || "teoria";
      const readHref = buildNoteRouteHash(rowSubjId, rowBlockId, item.htmlPath);
      actionsHtml = `
        <a class="btn-resource btn-primary-web" href="${escapeHtml(readHref)}">
          ${ACTION_ICONS.book}<span>${escapeHtml(tr.btnReadWeb)}</span>
        </a>
      `;
    } else if (hasPdf) {
      const openLabel = item.tag === "enunciados" ? tr.btnStatement : tr.btnViewPdf;
      actionsHtml = `
        <a class="btn-resource btn-primary-pdf" href="${escapeHtml(item.pdfPath)}" target="_blank" rel="noopener">
          ${ACTION_ICONS.eye}<span>${escapeHtml(openLabel)}</span>
        </a>
        <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(item.pdfPath)}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
          ${ACTION_ICONS.download}
        </a>
      `;
    } else if (hasOther) {
      const extLabel = tr.btnDownloadExt(item.ext || "file");
      actionsHtml = `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.filePath)}" download>
          ${ACTION_ICONS.download}<span>${escapeHtml(extLabel)}</span>
        </a>
      `;
    }

    if (item.scanPdfPath) {
      actionsHtml += `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.scanPdfPath)}" target="_blank" rel="noopener" title="${escapeHtml(tr.btnViewScanPdf)}" aria-label="${escapeHtml(tr.btnViewScanPdf)}">
          ${ACTION_ICONS.eye}<span>${escapeHtml(tr.btnScanPdf)}</span>
        </a>
      `;
    }

    if (item.audioPath && !isAudio) {
      actionsHtml += `
        <button
          type="button"
          class="btn-resource btn-audio"
          data-play-audio="${escapeHtml(item.audioPath)}"
          data-audio-title="${escapeHtml(item.title)}"
          data-audio-accent="${escapeHtml(accentColor)}"
        >
          ${ACTION_ICONS.audio}<span>${escapeHtml(tr.btnListenAudio)}</span>
        </button>
      `;
    }

    const studyBtnHtml = renderStudyStatusButton(item);
    const rowSubjIdForFav = extraContext?.subjectId || state.activeSubjectId;
    const rowBlockIdForFav = extraContext?.blockId || state.activeBlockId || "teoria";
    const rowSubjObj = state.catalog?.subjects?.find((s) => s.id === rowSubjIdForFav);
    const favLinkInfo = getItemPrimaryHref(item, rowSubjIdForFav, rowBlockIdForFav);
    const favBtnHtml = favLinkInfo.href
      ? renderFavoriteButton(getResourceProgressKey(item), {
          title: item.title,
          href: favLinkInfo.href,
          isInternal: favLinkInfo.isInternal,
          subjectCode: extraContext?.subjectCode || rowSubjObj?.code || "",
          accent: accentColor,
        })
      : "";
    if (studyBtnHtml || favBtnHtml) {
      actionsHtml = `${favBtnHtml}${studyBtnHtml}${actionsHtml}`;
    }

    const contextText =
      extraContext && extraContext.breadcrumb
        ? extraContext.breadcrumb
        : item.context || "";
    const contextLine = contextText
      ? `<p class="resource-context">${escapeHtml(contextText)}</p>`
      : "";

    const matchedKeywords =
      extraContext && Array.isArray(extraContext.matchedKeywords)
        ? extraContext.matchedKeywords
        : [];
    const isKeywordHighlight = Boolean(extraContext && extraContext.isKeywordMatch);
    const keywordSnippetHtml =
      matchedKeywords.length > 0
        ? `<p class="keyword-match-snippet"><span class="keyword-match-label">↳ ${escapeHtml(
            tr.subtitleMatchLabel
          )}</span> <span>${matchedKeywords
            .slice(0, 2)
            .map((kw) => highlightMatchText(kw, extraContext.searchTokens))
            .join(" · ")}</span></p>`
        : "";

    return `
      <article class="resource-row ${hasHtml ? "has-html" : ""} ${
      isKeywordHighlight ? "is-keyword-match" : ""
    }" style="--subject-accent: ${escapeHtml(accentColor)}">
        <div class="resource-row-left">
          <div class="resource-type-icon ${typeClass}" aria-hidden="true">${typeIcon}</div>
          <div class="resource-info">
            <div class="resource-title-line">
              <h4 class="resource-title">${escapeHtml(item.title)}</h4>
              ${badges.length ? `<div class="resource-badges">${badges.join("")}</div>` : ""}
            </div>
            ${contextLine}
            ${keywordSnippetHtml}
          </div>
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
    let globalMastered = 0;
    let globalTotal = 0;

    const cardsHtml = subjects
      .map((subj) => {
        const s = subj.stats;
        const fullName = subj.name[state.lang] || subj.name.ca;
        const { primary, secondary } = splitSubjectName(fullName);
        const iconSvg = getSubjectIcon(subj.id);

        const rightPill = !subj.available
          ? `<span class="subject-soon-pill">${escapeHtml(tr.comingSoon)}</span>`
          : s.html > 0
          ? `<span class="subject-html-pill">● ${s.html} ${escapeHtml(tr.htmlBadge)}</span>`
          : `<span class="subject-code-pill">${escapeHtml(subj.code)}</span>`;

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

        const subjProgress = subj.available ? getSubjectProgress(subj) : null;
        if (subjProgress && subjProgress.total > 0) {
          globalMastered += subjProgress.mastered;
          globalTotal += subjProgress.total;
        }
        const progressHtml =
          subjProgress && subjProgress.total > 0 ? renderProgressBarHtml(subjProgress) : "";

        return `
          <a
            href="#${escapeHtml(subj.id)}"
            class="subject-card ${subj.available ? "" : "is-upcoming"}"
            style="--subject-accent: ${escapeHtml(subj.accent)}"
          >
            <div class="subject-card-hero">
              <div class="subject-card-top">
                <span class="subject-icon-box">${iconSvg}</span>
                <div class="subject-top-meta">
                  ${rightPill}
                </div>
              </div>
              <h2 class="subject-card-title">${escapeHtml(primary)}</h2>
              ${secondary ? `<p class="subject-card-subtitle">${escapeHtml(secondary)}</p>` : ""}
            </div>
            <div class="subject-card-body">
              ${bodyStats}
              ${progressHtml}
              ${footerCta}
            </div>
          </a>
        `;
      })
      .join("");

    els.appRoot.innerHTML = `
      <section class="hero-banner">
        <div class="hero-copy">
          <span class="hero-eyebrow"><span class="hero-eyebrow-dot"></span>${escapeHtml(tr.heroEyebrow)}</span>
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
          ${
            globalTotal > 0
              ? (() => {
                  const globalPct = Math.round((globalMastered / globalTotal) * 100);
                  return `
          <div class="hero-metric hero-metric-progress" aria-label="${escapeHtml(tr.progressMastered(globalMastered, globalTotal))}">
            <div class="hero-metric-progress-top">
              <span class="hero-metric-val">${globalPct}%</span>
              <span class="hero-metric-lbl">${globalMastered}/${globalTotal} ${escapeHtml(tr.metricMastered)}</span>
            </div>
            <div class="hero-metric-progress-track" role="progressbar" aria-valuenow="${globalPct}" aria-valuemin="0" aria-valuemax="100">
              <div class="hero-metric-progress-fill" style="width: ${globalPct}%"></div>
            </div>
          </div>`;
                })()
              : ""
          }
        </div>
      </section>

      ${renderHomeQuickStrip()}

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

    const fullName = subj.name[state.lang] || subj.name.ca;
    const { primary, secondary } = splitSubjectName(fullName);
    const subjIcon = getSubjectIcon(subj.id);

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
            <span class="block-nav-main">
              ${getBlockIcon(b.id)}
              <span>${escapeHtml(label)}</span>
            </span>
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
            ${getBlockIcon(b.id)}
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
          ><span class="mini-subj-dot"></span>${escapeHtml(other.code)}</a>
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
              ? sg.items || []
              : (sg.items || []).filter((it) => it.tag === state.activeTagFilter);
          const children = (sg.children || [])
            .map((ch, cIdx) => {
              const chItems =
                state.activeTagFilter === "all"
                  ? ch.items || []
                  : (ch.items || []).filter((it) => it.tag === state.activeTagFilter);
              return {
                ...ch,
                domId: `sg-${idx}-ch-${cIdx}`,
                items: chItems,
              };
            })
            .filter((ch) => ch.items.length > 0);
          const totalCount =
            items.length + children.reduce((acc, ch) => acc + ch.items.length, 0);
          return {
            ...sg,
            domId: `sg-${idx}`,
            items,
            children,
            totalCount,
          };
        })
        .filter((sg) => sg.totalCount > 0);

      const namedSubgroups = filteredSubgroups.filter((sg) => sg.title);
      const anyCollapsed = namedSubgroups.some((sg, idx) =>
        getSubgroupCollapseState(subj.id, activeBlockMeta.id, sg.id, idx, namedSubgroups.length)
      );

      const toggleAllBtnHtml =
        namedSubgroups.length > 1
          ? `<button type="button" class="toggle-all-btn" data-toggle-all="${
              anyCollapsed ? "expand" : "collapse"
            }">${escapeHtml(anyCollapsed ? tr.expandAll : tr.collapseAll)}</button>`
          : "";

      const jumpChipsHtml =
        namedSubgroups.length > 1
          ? `
            <nav class="subgroup-jumps" aria-label="Subgrups">
              ${namedSubgroups
                .map((sg) => {
                  const displayTitle = getSubgroupDisplayTitle(sg);
                  return `<a href="#${escapeHtml(sg.domId)}" class="subgroup-jump-chip" data-scroll-target="${escapeHtml(
                    sg.domId
                  )}" data-sg-key="${escapeHtml(sg.id)}">${escapeHtml(displayTitle)} (${
                    sg.totalCount
                  })</a>`;
                })
                .join("")}
            </nav>
          `
          : "";

      const blockHeadingIcon = getBlockIcon(activeBlockMeta.id, "block-heading-icon");

      if (filteredSubgroups.length === 0) {
        mainBlockContentHtml = `
          <div class="block-toolbar">
            <h3 class="block-heading">${blockHeadingIcon}<span>${escapeHtml(activeBlockLabel)}</span></h3>
            <div class="block-toolbar-right">${tagFilterHtml}</div>
          </div>
          <div class="empty-box">
            <h3>${escapeHtml(tr.emptyBlockTitle)}</h3>
            <p>${escapeHtml(tr.emptyBlockDesc)}</p>
          </div>
        `;
      } else {
        let namedIdx = 0;
        const subgroupsHtml = filteredSubgroups
          .map((sg) => {
            const rows = sg.items
              .map((item) => renderResourceRow(item, subj.accent))
              .join("");

            const nestedHtml =
              sg.children && sg.children.length > 0
                ? `<div class="nested-subgroups-wrap">
                    ${sg.children
                      .map((ch, cIdx) => {
                        const chCollapsed = getSubgroupCollapseState(
                          subj.id,
                          activeBlockMeta.id,
                          ch.id,
                          cIdx,
                          sg.children.length
                        );
                        const chTitle = getSubgroupDisplayTitle(ch);
                        const chRows = ch.items
                          .map((item) => renderResourceRow(item, subj.accent))
                          .join("");
                        return `
                          <section class="subgroup-section nested-subgroup-section ${
                            chCollapsed ? "is-collapsed" : ""
                          }" id="${escapeHtml(ch.domId)}">
                            <button
                              type="button"
                              class="subgroup-toggle nested-subgroup-toggle"
                              data-toggle-subgroup="${escapeHtml(ch.id)}"
                              aria-expanded="${!chCollapsed}"
                            >
                              <span class="subgroup-title">
                                ${ACTION_ICONS.chevron}
                                <span class="subgroup-dot nested-dot"></span>
                                <span>${escapeHtml(chTitle)}</span>
                              </span>
                              <span class="subgroup-count">${escapeHtml(
                                tr.totalResources(ch.items.length)
                              )}</span>
                            </button>
                            <div class="subgroup-body">
                              <div class="resources-list">${chRows}</div>
                            </div>
                          </section>
                        `;
                      })
                      .join("")}
                  </div>`
                : "";

            if (!sg.title) {
              return `
                <section class="subgroup-section is-plain">
                  ${rows ? `<div class="resources-list">${rows}</div>` : ""}
                  ${nestedHtml}
                </section>
              `;
            }

            const isCollapsed = getSubgroupCollapseState(
              subj.id,
              activeBlockMeta.id,
              sg.id,
              namedIdx,
              namedSubgroups.length
            );
            namedIdx += 1;

            const displayTitle = getSubgroupDisplayTitle(sg);
            return `
              <section class="subgroup-section ${isCollapsed ? "is-collapsed" : ""}" id="${escapeHtml(
              sg.domId
            )}">
                <button
                  type="button"
                  class="subgroup-toggle"
                  data-toggle-subgroup="${escapeHtml(sg.id)}"
                  aria-expanded="${!isCollapsed}"
                >
                  <span class="subgroup-title">
                    ${ACTION_ICONS.chevron}
                    <span class="subgroup-dot"></span>
                    <span>${escapeHtml(displayTitle)}</span>
                  </span>
                  <span class="subgroup-count">${escapeHtml(tr.totalResources(sg.totalCount))}</span>
                </button>
                <div class="subgroup-body">
                  ${rows ? `<div class="resources-list">${rows}</div>` : ""}
                  ${nestedHtml}
                </div>
              </section>
            `;
          })
          .join("");

        mainBlockContentHtml = `
          <div class="block-toolbar">
            <h3 class="block-heading">${blockHeadingIcon}<span>${escapeHtml(activeBlockLabel)}</span></h3>
            <div class="block-toolbar-right">
              ${tagFilterHtml}
              ${toggleAllBtnHtml}
            </div>
          </div>
          ${jumpChipsHtml}
          ${subgroupsHtml}
        `;
      }
    }

    const subjProgress = subj.available ? getSubjectProgress(subj) : null;
    const formulaSheets = subj.available ? getSubjectFormulaSheets(subj) : [];
    let formulaBtnHtml = "";
    if (formulaSheets.length === 1) {
      const f = formulaSheets[0];
      const targetAttr = f.isHtml ? "" : ' target="_blank" rel="noopener"';
      formulaBtnHtml = `
        <div class="formula-quick-wrap">
          <a class="formula-quick-btn" href="${escapeHtml(f.href)}"${targetAttr} title="${escapeHtml(f.title)}">
            ${ACTION_ICONS.formula}<span>${escapeHtml(tr.btnOpenFormula)}</span>
          </a>
        </div>
      `;
    } else if (formulaSheets.length > 1) {
      const menuItems = formulaSheets
        .map((f) => {
          const targetAttr = f.isHtml ? "" : ' target="_blank" rel="noopener"';
          return `
            <a class="formula-dropdown-item" href="${escapeHtml(f.href)}"${targetAttr}>
              <span>${escapeHtml(f.title)}</span><span>${f.isHtml ? "→" : "↗"}</span>
            </a>
          `;
        })
        .join("");
      formulaBtnHtml = `
        <div class="formula-quick-wrap">
          <button type="button" class="formula-quick-btn" data-formula-toggle="true" aria-expanded="false">
            ${ACTION_ICONS.formula}<span>${escapeHtml(tr.btnOpenFormula)} (${formulaSheets.length})</span>${ACTION_ICONS.chevronDown}
          </button>
          <div class="formula-dropdown-menu" hidden>
            ${menuItems}
          </div>
        </div>
      `;
    }

    const examInfo = SUBJECT_EXAM_INFO[subj.id];
    const examSheetHtml = examInfo
      ? (() => {
          const info = examInfo[state.lang] || examInfo.es;
          return `
            <details class="subject-exam-sheet">
              <summary class="subject-exam-summary">
                <span class="subject-exam-summary-left">
                  <svg class="subject-exam-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                  </svg>
                  <span>${escapeHtml(tr.examSheetSummary)}</span>
                </span>
                <span class="subject-exam-code">${escapeHtml(examInfo.codeEcts)}</span>
              </summary>
              <div class="subject-exam-grid">
                <div class="subject-exam-item">
                  <span class="subject-exam-label">${escapeHtml(tr.examLabelGrading)}</span>
                  <p class="subject-exam-text">${escapeHtml(info.grading)}</p>
                </div>
                <div class="subject-exam-item">
                  <span class="subject-exam-label">${escapeHtml(tr.examLabelAllowed)}</span>
                  <p class="subject-exam-text">${escapeHtml(info.allowed)}</p>
                </div>
                <div class="subject-exam-item subject-exam-item-wide">
                  <span class="subject-exam-label">${escapeHtml(tr.examLabelMethod)}</span>
                  <p class="subject-exam-text">${escapeHtml(info.method)}</p>
                </div>
              </div>
            </details>
          `;
        })()
      : "";

    const headerBottomHtml =
      (subjProgress && subjProgress.total > 0) || formulaBtnHtml
        ? `
          <div class="subject-header-bottom">
            <div class="subject-header-progress" id="subjectHeaderProgress">
              ${subjProgress && subjProgress.total > 0 ? renderProgressBarHtml(subjProgress) : ""}
            </div>
            ${formulaBtnHtml}
          </div>
        `
        : "";

    els.appRoot.innerHTML = `
      <div class="subject-layout" style="--subject-accent: ${escapeHtml(subj.accent)}">
        <aside class="subject-sidebar">
          <a href="#" class="back-home-btn">${escapeHtml(tr.backAllSubjects)}</a>

          <div class="sidebar-subject-box">
            <span class="sidebar-subject-icon">${subjIcon}</span>
            <div>
              <span class="sidebar-subject-code">${escapeHtml(subj.code)}</span>
              <h2 class="sidebar-subject-name">${escapeHtml(primary)}</h2>
            </div>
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
              <div class="subject-header-id">
                <span class="subject-header-icon">${subjIcon}</span>
                <div>
                  <h1 class="subject-view-title">${escapeHtml(primary)}</h1>
                  ${secondary ? `<p class="subject-view-subtitle">${escapeHtml(secondary)}</p>` : ""}
                </div>
              </div>
              <div class="subject-summary-pills">
                <span class="summary-pill">${subj.stats.temas} ${escapeHtml(tr.statTopics)}</span>
                <span class="summary-pill">${subj.stats.ejercicios} ${escapeHtml(tr.statExercises)}</span>
                <span class="summary-pill">${subj.stats.examenes} ${escapeHtml(tr.statExams)}</span>
              </div>
            </div>
            ${headerBottomHtml}
            ${examSheetHtml}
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
    const normQuery = stripAccents(rawQuery);
    const tokens = normQuery.split(/\s+/).filter(Boolean);

    const matches = state.flatIndex
      .filter((entry) => tokens.every((tok) => entry.haystack.includes(tok)))
      .map((entry) => {
        const titleMatchedAll = tokens.every((tok) => entry.titleHaystack.includes(tok));
        let score = 0;
        if (entry.titleHaystack === normQuery) {
          score += 100;
        } else if (entry.titleHaystack.startsWith(normQuery)) {
          score += 60;
        } else if (titleMatchedAll) {
          score += 40;
        }
        if (entry.item && entry.item.htmlPath) {
          score += 8;
        }
        const matchedKeywords = [];
        const kwList = entry.keywords || [];
        const kwNormList = entry.keywordsNorm || [];
        for (let i = 0; i < kwList.length; i++) {
          const nk = kwNormList[i] ?? stripAccents(kwList[i]);
          if (tokens.some((tok) => nk.includes(tok))) {
            matchedKeywords.push(kwList[i]);
          }
        }
        if (matchedKeywords.length > 0) {
          score += 15;
        }
        return { entry, score, titleMatchedAll, matchedKeywords };
      })
      .sort((a, b) => b.score - a.score);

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

    const rowsHtml = matches
      .map(({ entry, titleMatchedAll, matchedKeywords }) => {
        const bName = entry.blockLabel[state.lang] || entry.blockLabel.ca;
        const sgLabel =
          entry.subgroupTitle && typeof entry.subgroupTitle === "object"
            ? entry.subgroupTitle[state.lang] || entry.subgroupTitle.ca || ""
            : entry.subgroupTitle === "General"
            ? tr.generalGroup
            : entry.subgroupTitle || "";
        const sgPart = sgLabel ? ` · ${sgLabel}` : "";
        const isKeywordMatch = matchedKeywords.length > 0 && !titleMatchedAll;

        return renderResourceRow(entry.item, entry.subject.accent, {
          subjectId: entry.subject.id,
          subjectCode: entry.subject.code,
          blockId: entry.blockId,
          breadcrumb: `${entry.subject.name[state.lang] || entry.subject.name.ca} — ${bName}${sgPart}`,
          matchedKeywords,
          isKeywordMatch,
          searchTokens: tokens,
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
      <section class="subgroup-section is-plain">
        <div class="resources-list">
          ${rowsHtml}
        </div>
      </section>
    `;
  }

  function renderReaderView() {
    const tr = t();
    const subj = state.catalog.subjects.find((s) => s.id === state.activeSubjectId);
    if (!subj) {
      setReaderModeActive(false);
      renderHomeView();
      syncTutorContext(null);
      return;
    }

    const noteCtx = findNoteContext(subj, state.activeBlockId, state.activeNotePath);
    if (!noteCtx) {
      setReaderModeActive(false);
      syncTutorContext(null);
      els.appRoot.innerHTML = `
        <div class="empty-box">
          <h3>${escapeHtml(tr.readerNotFoundTitle)}</h3>
          <p>${escapeHtml(tr.readerNotFoundDesc)}</p>
          <p style="margin-top: 1rem;">
            <a class="btn-resource btn-primary-web" href="#${escapeHtml(subj.id)}/${escapeHtml(state.activeBlockId || "teoria")}">
              ${ACTION_ICONS.arrowLeft}<span>${escapeHtml(splitSubjectName(subj.name[state.lang] || subj.name.ca).primary)}</span>
            </a>
          </p>
        </div>
      `;
      return;
    }

    setReaderModeActive(true);
    state.activeBlockId = noteCtx.blockId;

    const { notes, currentIndex, entry } = noteCtx;
    const item = entry.item;
    const prevEntry = currentIndex > 0 ? notes[currentIndex - 1] : null;
    const nextEntry = currentIndex < notes.length - 1 ? notes[currentIndex + 1] : null;

    const fullName = subj.name[state.lang] || subj.name.ca;
    const { primary } = splitSubjectName(fullName);
    const backHref = `#${encodeURIComponent(subj.id)}/${encodeURIComponent(noteCtx.blockId)}`;

    const distinctGroups = new Set(notes.map((n) => n.groupLabel).filter(Boolean));
    let optionsHtml = "";
    if (distinctGroups.size > 1) {
      const grouped = [];
      const groupMap = new Map();
      for (const n of notes) {
        const lbl = n.groupLabel || tr.generalGroup;
        if (!groupMap.has(lbl)) {
          const arr = [];
          groupMap.set(lbl, arr);
          grouped.push({ lbl, arr });
        }
        groupMap.get(lbl).push(n);
      }
      optionsHtml = grouped
        .map(
          (g) => `
          <optgroup label="${escapeHtml(g.lbl)}">
            ${g.arr
              .map(
                (n) =>
                  `<option value="${escapeHtml(n.routeHash)}" ${
                    n === entry ? "selected" : ""
                  }>${escapeHtml(n.item.title)}</option>`
              )
              .join("")}
          </optgroup>
        `
        )
        .join("");
    } else {
      optionsHtml = notes
        .map(
          (n) =>
            `<option value="${escapeHtml(n.routeHash)}" ${
              n === entry ? "selected" : ""
            }>${escapeHtml(n.item.title)}</option>`
        )
        .join("");
    }

    const studyBtnHtml = renderStudyStatusButton(item);
    const readerFavBtnHtml = renderFavoriteButton(getResourceProgressKey(item), {
      title: item.title,
      href: entry.routeHash,
      isInternal: true,
      subjectCode: subj.code,
      accent: subj.accent,
    });
    const readerTimerBtnHtml = `
      <button type="button" class="btn-resource btn-secondary btn-icon-only" data-open-timer="true" title="${escapeHtml(tr.readerTimerLabel)}" aria-label="${escapeHtml(tr.readerTimerLabel)}">
        ${ACTION_ICONS.timer}
      </button>
    `;
    const audioBtnHtml = item.audioPath
      ? `
        <button
          type="button"
          class="btn-resource btn-audio"
          data-play-audio="${escapeHtml(item.audioPath)}"
          data-audio-title="${escapeHtml(item.title)}"
          data-audio-accent="${escapeHtml(subj.accent)}"
        >
          ${ACTION_ICONS.audio}<span>${escapeHtml(tr.btnListenAudio)}</span>
        </button>
      `
      : "";
    const webPath = getItemWebPath(item);
    const solPdfToolbarHtml = item.solutionPdfPath
      ? `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.solutionPdfPath)}" target="_blank" rel="noopener" title="${escapeHtml(tr.btnSolutionPdf)}">
          ${ACTION_ICONS.check}<span>${escapeHtml(tr.btnSolutionPdf)}</span>
        </a>
        <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(item.solutionPdfPath)}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
          ${ACTION_ICONS.download}
        </a>
      `
      : "";
    const pdfBtnHtml = (item.pdfPath
      ? `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.pdfPath)}" download title="${escapeHtml(tr.btnDownloadPdf)}">
          ${ACTION_ICONS.download}<span>${escapeHtml(tr.btnDownloadPdf)}</span>
        </a>
      `
      : item.statementPath
      ? `
        <a class="btn-resource btn-secondary" href="${escapeHtml(item.statementPath)}" target="_blank" rel="noopener" title="${escapeHtml(tr.btnStatement)}">
          ${ACTION_ICONS.eye}<span>${escapeHtml(tr.btnStatement)}</span>
        </a>
        <a class="btn-resource btn-secondary btn-icon-only" href="${escapeHtml(item.statementPath)}" download title="${escapeHtml(tr.btnDownload)}" aria-label="${escapeHtml(tr.btnDownload)}">
          ${ACTION_ICONS.download}
        </a>
      `
      : "") + solPdfToolbarHtml;

    const themeLabel = state.theme === "dark" ? tr.themeToggleToLight : tr.themeToggleToDark;
    els.appRoot.innerHTML = `
      <section class="reader-shell" style="--subject-accent: ${escapeHtml(subj.accent)}">
        <div class="reader-toolbar">
          <div class="reader-toolbar-left">
            <a class="btn-resource btn-secondary reader-back-btn" href="${escapeHtml(backHref)}">
              ${ACTION_ICONS.arrowLeft}<span>${escapeHtml(primary)}</span>
            </a>
            <span class="reader-subj-pill">${escapeHtml(subj.code)}</span>
            <span class="reader-counter">${currentIndex + 1} / ${notes.length}</span>
          </div>

          <div class="reader-topic-nav" role="navigation" aria-label="${escapeHtml(tr.readerSelectTopicAria)}">
            <button
              type="button"
              class="btn-resource btn-secondary reader-nav-btn"
              data-reader-dir="prev"
              ${prevEntry ? `data-reader-nav="${escapeHtml(prevEntry.routeHash)}" title="${escapeHtml(prevEntry.item.title)}"` : "disabled"}
            >
              ${ACTION_ICONS.arrowLeft}<span class="reader-nav-label">${escapeHtml(tr.readerPrevTopic)}</span>
            </button>

            <select
              id="readerTopicSelect"
              class="reader-topic-select"
              aria-label="${escapeHtml(tr.readerSelectTopicAria)}"
            >
              ${optionsHtml}
            </select>

            <button
              type="button"
              class="btn-resource btn-primary-web reader-nav-btn"
              data-reader-dir="next"
              ${nextEntry ? `data-reader-nav="${escapeHtml(nextEntry.routeHash)}" title="${escapeHtml(nextEntry.item.title)}"` : "disabled"}
            >
              <span class="reader-nav-label">${escapeHtml(tr.readerNextTopic)}</span>${ACTION_ICONS.arrowRight}
            </button>
          </div>

          <div class="reader-toolbar-right">
            <button type="button" class="btn-resource btn-tutor-ia" data-open-tutor-ia="true" title="Tutor IA">
              ${ACTION_ICONS.sparkle}<span class="reader-action-label">Tutor IA</span>
            </button>
            ${readerTimerBtnHtml}
            ${readerFavBtnHtml}
            ${studyBtnHtml}
            ${audioBtnHtml}
            ${pdfBtnHtml}
            <button type="button" class="btn-resource btn-secondary" data-reader-print="true" title="${escapeHtml(tr.readerPrintPdf)}">
              ${ACTION_ICONS.print}<span class="reader-action-label">${escapeHtml(tr.readerPrintPdf)}</span>
            </button>
            <a
              class="btn-resource btn-secondary btn-icon-only"
              href="${escapeHtml(webPath)}"
              target="_blank"
              rel="noopener"
              title="${escapeHtml(tr.readerOpenNewTab)}"
              aria-label="${escapeHtml(tr.readerOpenNewTab)}"
            >
              ${ACTION_ICONS.external}
            </a>
            <button
              type="button"
              id="readerThemeToggleBtn"
              class="btn-resource btn-secondary btn-icon-only reader-theme-btn"
              data-reader-theme="true"
              title="${escapeHtml(themeLabel)}"
              aria-label="${escapeHtml(themeLabel)}"
            >
              <svg class="btn-icon icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
              <svg class="btn-icon icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            </button>
            <button
              type="button"
              class="btn-resource btn-secondary btn-icon-only reader-collapse-btn"
              data-reader-toggle-header="true"
              title="${escapeHtml(tr.readerHideBar)}"
              aria-label="${escapeHtml(tr.readerHideBar)}"
            >
              ${ACTION_ICONS.chevronUp}
            </button>
          </div>
        </div>

        <button
          type="button"
          id="readerRestoreBarBtn"
          class="reader-restore-bar-btn"
          data-reader-toggle-header="true"
          title="${escapeHtml(tr.readerShowBarTitle)}"
          aria-label="${escapeHtml(tr.readerShowBarTitle)}"
        >
          ${ACTION_ICONS.chevronDown}<span>${escapeHtml(tr.readerShowBar)}</span>
        </button>

        <div class="reader-frame-wrap">
          <iframe
            id="noteReaderFrame"
            class="reader-iframe"
            src="${escapeHtml(webPath)}"
            title="${escapeHtml(item.title)}"
          ></iframe>
        </div>
      </section>
    `;

    const frame = document.getElementById("noteReaderFrame");
    if (frame) {
      frame.addEventListener("load", () => {
        syncReaderIframeTheme();
        if (window.TutorIA && typeof window.TutorIA.attachIframe === "function") {
          window.TutorIA.attachIframe(frame);
        }
      });
    }

    if (window.PortalEnhancements && typeof window.PortalEnhancements.recordRecent === "function") {
      window.PortalEnhancements.recordRecent({
        title: item.title,
        href: entry.routeHash,
        isInternal: true,
        subjectCode: subj.code,
        accent: subj.accent,
      });
    }

    syncTutorContext(item);
  }

  function syncTutorContext(temaAbierto) {
    if (!window.TutorIA || typeof window.TutorIA.setContext !== "function") return;
    const subj = state.catalog?.subjects?.find((s) => s.id === state.activeSubjectId) || null;
    const rawName = subj ? subj.name[state.lang] || subj.name.ca || subj.code : "";
    const subjectName = rawName ? splitSubjectName(rawName).primary : "";
    window.TutorIA.setContext({
      catalog: state.catalog,
      subjectId: subj ? subj.id : null,
      subjectName,
      accent: subj ? subj.accent : "#2563eb",
      temaAbierto: temaAbierto || null,
      lang: state.lang,
    });
  }

  function renderApp() {
    updateStaticChrome();
    if (!state.catalog) return;

    const q = state.searchQuery.trim();
    els.clearSearchBtn.hidden = q.length === 0;
    els.searchKbdHint.hidden = q.length > 0;

    if (q.length > 0) {
      setReaderModeActive(false);
      renderSearchResultsView(q);
      syncTutorContext(null);
      return;
    }

    if (state.activeSubjectId && state.activeNotePath) {
      renderReaderView();
    } else if (state.activeSubjectId) {
      setReaderModeActive(false);
      renderSubjectView();
      syncTutorContext(null);
    } else {
      setReaderModeActive(false);
      renderHomeView();
      syncTutorContext(null);
    }
  }

  function clearSearchAndRestore() {
    state.searchQuery = "";
    els.searchInput.value = "";
    renderApp();
  }

  function bindEvents() {
    els.langBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.lang;
        if (nextLang && nextLang !== state.lang) {
          saveLang(nextLang);
          renderApp();
        }
      });
    });

    let searchDebounceTimer = null;
    els.searchInput.addEventListener("input", (e) => {
      const nextVal = e.target.value;
      state.searchQuery = nextVal;
      const trimmedLen = nextVal.trim().length;
      els.clearSearchBtn.hidden = trimmedLen === 0;
      els.searchKbdHint.hidden = trimmedLen > 0;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      if (trimmedLen === 0) {
        renderApp();
        return;
      }
      searchDebounceTimer = setTimeout(() => {
        searchDebounceTimer = null;
        if (state.searchQuery.trim().length > 0) {
          renderApp();
        }
      }, 100);
    });

    els.clearSearchBtn.addEventListener("click", () => {
      clearSearchAndRestore();
      els.searchInput.focus();
    });

    document.addEventListener("keydown", (e) => {
      if (document.body.classList.contains("is-reader-active") && e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === "ArrowLeft") {
          const prevBtn = document.querySelector('[data-reader-dir="prev"]');
          if (prevBtn && prevBtn.dataset.readerNav) {
            e.preventDefault();
            window.location.hash = prevBtn.dataset.readerNav;
          }
          return;
        }
        if (e.key === "ArrowRight") {
          const nextBtn = document.querySelector('[data-reader-dir="next"]');
          if (nextBtn && nextBtn.dataset.readerNav) {
            e.preventDefault();
            window.location.hash = nextBtn.dataset.readerNav;
          }
          return;
        }
      }
      if (
        (e.key === "/" && document.activeElement !== els.searchInput) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")
      ) {
        if (document.body.classList.contains("is-reader-active")) return;
        const tag = (document.activeElement?.tagName || "").toLowerCase();
        if (tag !== "input" && tag !== "textarea") {
          e.preventDefault();
          els.searchInput.focus();
        }
      } else if (e.key === "Escape" && state.searchQuery) {
        clearSearchAndRestore();
      }
    });

    els.appRoot.addEventListener("click", (e) => {
      const hashLink = e.target.closest('a[href^="#"]');
      if (hashLink && !hashLink.hasAttribute("data-scroll-target") && state.searchQuery) {
        const href = hashLink.getAttribute("href");
        state.searchQuery = "";
        els.searchInput.value = "";
        if (href === window.location.hash) {
          e.preventDefault();
          parseRouteFromHash();
          renderApp();
        }
        return;
      }

      const readerNavBtn = e.target.closest("[data-reader-nav]");
      if (readerNavBtn) {
        const nextHash = readerNavBtn.dataset.readerNav;
        if (nextHash) {
          window.location.hash = nextHash;
        }
        return;
      }

      if (e.target.closest("[data-open-tutor-ia]")) {
        if (window.TutorIA && typeof window.TutorIA.toggle === "function") {
          window.TutorIA.toggle();
        }
        return;
      }

      if (e.target.closest("[data-open-timer]")) {
        if (window.PortalEnhancements && typeof window.PortalEnhancements.toggleTimerPanel === "function") {
          window.PortalEnhancements.toggleTimerPanel();
        }
        return;
      }

      if (e.target.closest("[data-clear-recents]")) {
        try {
          localStorage.removeItem("etseib_recent_docs");
          localStorage.removeItem(STORAGE_LAST_AUDIO_KEY);
        } catch (_) {}
        if (window.PortalEnhancements && typeof window.PortalEnhancements.renderRecents === "function") {
          window.PortalEnhancements.renderRecents();
        }
        renderHomeView();
        return;
      }

      const favBtn = e.target.closest("[data-fav-key]");
      if (favBtn) {
        const key = favBtn.dataset.favKey;
        if (key) {
          const tr = t();
          const wasFav = Boolean(state.favoritesMap[key]);
          if (wasFav) {
            delete state.favoritesMap[key];
          } else {
            state.favoritesMap[key] = {
              title: favBtn.dataset.favTitle || key,
              href: favBtn.dataset.favHref || "",
              isInternal: favBtn.dataset.favInternal === "1",
              subjectCode: favBtn.dataset.favSubj || "",
              accent: favBtn.dataset.favAccent || "#f59e0b",
              ts: Date.now(),
            };
          }
          saveFavorites();
          const isNowFav = !wasFav;
          const label = isNowFav ? tr.favRemove : tr.favAdd;
          favBtn.classList.toggle("is-fav", isNowFav);
          favBtn.setAttribute("aria-pressed", String(isNowFav));
          favBtn.setAttribute("aria-label", label);
          favBtn.title = label;
          if (window.PortalEnhancements && typeof window.PortalEnhancements.showToast === "function") {
            window.PortalEnhancements.showToast(isNowFav ? tr.favAddedToast : tr.favRemovedToast, 2000);
          }
        }
        return;
      }

      const pdfExtLink = e.target.closest('a[target="_blank"][href]');
      if (pdfExtLink && /\.(pdf|pptx|docx|xlsx)(\?|#|$)/i.test(pdfExtLink.getAttribute("href") || "")) {
        const row = pdfExtLink.closest(".resource-row");
        const titleEl = row?.querySelector(".resource-title");
        const subj = state.catalog?.subjects?.find((s) => s.id === state.activeSubjectId);
        if (window.PortalEnhancements && typeof window.PortalEnhancements.recordRecent === "function") {
          window.PortalEnhancements.recordRecent({
            title: titleEl?.textContent?.trim() || pdfExtLink.textContent?.trim() || "Document",
            href: pdfExtLink.getAttribute("href"),
            isInternal: false,
            subjectCode: subj?.code || "",
            accent: subj?.accent || "#2563eb",
          });
        }
      }

      if (e.target.closest("[data-reader-toggle-header]")) {
        setReaderHeaderCollapsed(!state.readerHeaderCollapsed);
        return;
      }

      if (e.target.closest("[data-reader-theme]")) {
        applyTheme(state.theme === "dark" ? "light" : "dark");
        return;
      }

      if (e.target.closest("[data-reader-print]")) {
        const frame = document.getElementById("noteReaderFrame");
        if (frame && frame.contentWindow) {
          try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
          } catch (_) {
            // Ignorar
          }
        }
        return;
      }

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

      const sgToggle = e.target.closest("[data-toggle-subgroup]");
      if (sgToggle) {
        const sgId = sgToggle.dataset.toggleSubgroup;
        const section = sgToggle.closest(".subgroup-section");
        if (sgId && section) {
          const nextCollapsed = !section.classList.contains("is-collapsed");
          const key = `${state.activeSubjectId}::${state.activeBlockId}::${sgId}`;
          state.collapsedMap[key] = nextCollapsed;
          saveCollapsedMap();
          section.classList.toggle("is-collapsed", nextCollapsed);
          sgToggle.setAttribute("aria-expanded", String(!nextCollapsed));
        }
        return;
      }

      const toggleAllBtn = e.target.closest("[data-toggle-all]");
      if (toggleAllBtn) {
        const shouldCollapse = toggleAllBtn.dataset.toggleAll === "collapse";
        const subj = state.catalog.subjects.find((s) => s.id === state.activeSubjectId);
        if (subj) {
          const subgroups = subj.blocks[state.activeBlockId] || [];
          for (const sg of subgroups) {
            if (sg.title) {
              const key = `${state.activeSubjectId}::${state.activeBlockId}::${sg.id}`;
              state.collapsedMap[key] = shouldCollapse;
            }
            for (const ch of sg.children || []) {
              const chKey = `${state.activeSubjectId}::${state.activeBlockId}::${ch.id}`;
              state.collapsedMap[chKey] = shouldCollapse;
            }
          }
          saveCollapsedMap();
          renderApp();
        }
        return;
      }

      const jumpLink = e.target.closest("[data-scroll-target]");
      if (jumpLink) {
        e.preventDefault();
        const sgKey = jumpLink.dataset.sgKey;
        if (sgKey) {
          const key = `${state.activeSubjectId}::${state.activeBlockId}::${sgKey}`;
          state.collapsedMap[key] = false;
          saveCollapsedMap();
          renderApp();
        }
        const targetEl = document.getElementById(jumpLink.dataset.scrollTarget);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      const drawerBtn = e.target.closest("[data-topic-drawer]");
      if (drawerBtn) {
        const key = drawerBtn.dataset.topicDrawer;
        state.openDrawerKey = state.openDrawerKey === key ? null : key;
        renderApp();
        return;
      }

      const audioBtn = e.target.closest("[data-play-audio]");
      if (audioBtn) {
        const src = audioBtn.dataset.playAudio;
        if (src) {
          openFloatingAudio(src, audioBtn.dataset.audioTitle || "", audioBtn.dataset.audioAccent || "");
        }
        return;
      }

      const studyBtn = e.target.closest("[data-study-key]");
      if (studyBtn) {
        const key = studyBtn.dataset.studyKey;
        if (key) {
          const next = cycleStudyStatus(key);
          const tr = t();
          const label = tr.studyStatus[next] || tr.studyStatus.pending;
          studyBtn.className = `study-status-btn status-${next}`;
          studyBtn.title = label;
          const spanLabel = studyBtn.querySelector("span:last-child");
          if (spanLabel) spanLabel.textContent = label;

          // Actualizar barra de progreso en la cabecera de la asignatura en vivo
          const headerProgEl = document.getElementById("subjectHeaderProgress");
          if (headerProgEl && state.activeSubjectId && state.catalog) {
            const subj = state.catalog.subjects.find((s) => s.id === state.activeSubjectId);
            if (subj) {
              const prog = getSubjectProgress(subj);
              headerProgEl.innerHTML = prog.total > 0 ? renderProgressBarHtml(prog) : "";
            }
          }
        }
        return;
      }

      const formulaToggle = e.target.closest("[data-formula-toggle]");
      if (formulaToggle) {
        const wrap = formulaToggle.closest(".formula-quick-wrap");
        const menu = wrap ? wrap.querySelector(".formula-dropdown-menu") : null;
        if (menu) {
          const willOpen = menu.hidden;
          menu.hidden = !willOpen;
          formulaToggle.setAttribute("aria-expanded", String(willOpen));
        }
        return;
      }

      if (e.target.closest("#resetSearchInlineBtn")) {
        clearSearchAndRestore();
      }
    });

    els.appRoot.addEventListener("change", (e) => {
      if (e.target && e.target.id === "readerTopicSelect") {
        const nextHash = e.target.value;
        if (nextHash) {
          window.location.hash = nextHash;
        }
      }
    });

    // Cerrar desplegable de formularios al hacer clic fuera
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".formula-quick-wrap")) {
        document.querySelectorAll(".formula-dropdown-menu").forEach((m) => {
          m.hidden = true;
        });
        document.querySelectorAll("[data-formula-toggle]").forEach((btn) => {
          btn.setAttribute("aria-expanded", "false");
        });
      }
    });

    // Botón de Modo Oscuro en la cabecera
    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
      });
    }

    // Sincronizar tema si cambia en otra pestaña (ej. dentro de unos apuntes HTML)
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_THEME_KEY && (e.newValue === "dark" || e.newValue === "light")) {
        state.theme = e.newValue;
        document.documentElement.setAttribute("data-theme", state.theme);
        updateThemeButtonAria();
      } else if (e.key === STORAGE_PROGRESS_KEY) {
        state.progressMap = loadStudyProgress();
        renderApp();
      }
    });

    // Controles del reproductor flotante de audio
    if (els.floatingAudioPlayer) {
      els.floatingAudioPlayer.addEventListener("click", (e) => {
        if (e.target.closest("[data-fap-toggle]")) {
          if (!state.audioState.src) return;
          if (audioEl.paused) {
            audioEl.play().catch(() => {});
          } else {
            audioEl.pause();
          }
          return;
        }
        const rateBtn = e.target.closest("[data-fap-rate]");
        if (rateBtn) {
          const nextRate = parseFloat(rateBtn.dataset.fapRate);
          if (Number.isFinite(nextRate)) {
            state.audioState.playbackRate = nextRate;
            audioEl.playbackRate = nextRate;
            renderFloatingAudioPlayer();
          }
          return;
        }
        if (e.target.closest("[data-fap-close]")) {
          closeFloatingAudio();
        }
      });

      els.floatingAudioPlayer.addEventListener("input", (e) => {
        if (e.target && e.target.id === "fapProgressRange") {
          const pct = parseFloat(e.target.value);
          if (Number.isFinite(pct) && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
            audioEl.currentTime = (pct / 100) * audioEl.duration;
            state.audioState.currentTime = audioEl.currentTime;
            updateFloatingAudioProgressUI();
          }
        }
      });
    }

    audioEl.addEventListener("loadedmetadata", () => {
      state.audioState.duration = audioEl.duration || 0;
      updateFloatingAudioProgressUI();
    });
    let lastAudioSaveTs = 0;
    audioEl.addEventListener("timeupdate", () => {
      state.audioState.currentTime = audioEl.currentTime || 0;
      if (Number.isFinite(audioEl.duration)) {
        state.audioState.duration = audioEl.duration;
      }
      updateFloatingAudioProgressUI();
      const now = Date.now();
      if (state.audioState.src && now - lastAudioSaveTs > 2500) {
        lastAudioSaveTs = now;
        saveAudioPosition(state.audioState.src, state.audioState.currentTime);
        saveLastAudio(
          state.audioState.src,
          state.audioState.title,
          state.audioState.accent,
          state.audioState.currentTime
        );
      }
    });
    audioEl.addEventListener("play", () => {
      state.audioState.playing = true;
      renderFloatingAudioPlayer();
    });
    audioEl.addEventListener("pause", () => {
      state.audioState.playing = false;
      if (state.audioState.src) {
        saveAudioPosition(state.audioState.src, audioEl.currentTime || 0);
        saveLastAudio(
          state.audioState.src,
          state.audioState.title,
          state.audioState.accent,
          audioEl.currentTime || 0
        );
      }
      renderFloatingAudioPlayer();
    });
    audioEl.addEventListener("ended", () => {
      state.audioState.playing = false;
      if (state.audioState.src) {
        saveAudioPosition(state.audioState.src, 0);
      }
      renderFloatingAudioPlayer();
    });

    document.getElementById("brandHomeLink").addEventListener("click", () => {
      if (state.searchQuery) {
        state.searchQuery = "";
        els.searchInput.value = "";
      }
    });

    // Botón flotante para volver arriba
    if (els.scrollTopBtn) {
      const syncScrollTopVisibility = () => {
        const show =
          window.scrollY > 420 && !document.body.classList.contains("is-reader-active");
        els.scrollTopBtn.hidden = !show;
      };
      window.addEventListener("scroll", syncScrollTopVisibility, { passive: true });
      els.scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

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
    applyTheme(state.theme);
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
