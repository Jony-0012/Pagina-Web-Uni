# MEMORIA — Portal d'Apunts ETSEIB (UPC)

Decisiones firmes de arquitectura, reglas de mantenimiento y prioridades pendientes del portal web (`PAGINA WEB UNI`).

---

## 1. Decisiones firmes

| # | Decisión | Motivo |
|---|---|---|
| 1 | `UPCxClaude/` está excluida en `.gitignore` y en `IGNORED_DIRS` de todos los scripts | Pesa ~2,05 GB e incluye datos personales y PDFs de terceros; se usa solo como biblioteca local de consulta, nunca se publica en GitHub Pages. |
| 2 | Un único CSS/JS compartido (`assets/apuntes.css` y `assets/apuntes.js`) para todos los apuntes HTML | Ahorro de tokens, estética homogénea y compatibilidad automática con el lector integrado del portal y modo oscuro. |
| 3 | Cero duplicados con nombres distintos | Antes de copiar un PDF, formulario o examen nuevo, comprobar que no exista ya en la asignatura (validar con `scripts/check_notes.py`). |
| 4 | Ficha de evaluación y normativa de examen integrada en `app.js` (`SUBJECT_EXAM_INFO`) | Permite ver de un vistazo la fórmula de nota, el material permitido en examen y el método clave ETSEIB en CA/ES sin salir de la asignatura. |
| 5 | Métodos oficiales y verificación en `_guia/REGLAS.md` y `_guia/matices/` | Garantiza que los ejercicios resueltos sigan exactamente el convenio y notación de cada departamento ETSEIB y se verifiquen numéricamente con Python. |

---

## 2. Cobertura actual y huecos prioritarios

- **TERMO (240052):** 8 temas HTML de teoría completos. *Pendiente:* hojas de ejercicios resueltos HTML (T1, T4) y exámenes resueltos HTML.
- **MMC (240054):** 7 temas HTML + 9 exámenes finales resueltos HTML. *Pendiente:* parciales y ejercicios de T1–T3.
- **ELECTRO (240053):** 24 temas HTML de teoría completos. *Pendiente:* hojas de ejercicios resueltos HTML de T1 (monofásica/potencias), T3 (trifásica) y T4 (redes de distribución).
- **TSM (240151):** 6 temas HTML de teoría + 12 exámenes recientes/resueltos (`examens/`). *Pendiente:* audios cortos estilo NotebookLM (asignatura sin apuntes en examen).
- **TMAiS (240051):** 7 temas HTML + 5 hojas de problemas HTML + 11 exámenes resueltos/recientes (`examens/`) + formulario autorizado (`altres/formulari_tmais.pdf`).
- **TEQ (240055):** 13 temas HTML de teoría + 10 exámenes parciales y finales resueltos (`examens/`). *Pendiente:* añadir `exercicis/` (casos cortos Minitab).

---

## 3. Flujo de mantenimiento rápido

1. Crear o editar apuntes siguiendo `_guia/REGLAS.md` y `_guia/matices/<asignatura>.md`.
2. Validar calidad HTML/KaTeX y ausencia de duplicados: `python3 scripts/check_notes.py`.
3. Regenerar catálogo y publicar: ejecutar `publicar.bat` (o `python3 scripts/build_catalog.py` + `git push`).
