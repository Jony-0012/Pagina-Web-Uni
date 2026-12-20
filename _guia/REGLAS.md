# Reglas Base de Generación de Apuntes — ETSEIB (UPC)

Lee este archivo + la plantilla correspondiente (`_guia/plantillas/`) + la ficha de matices de la asignatura (`skills/<asignatura>.md`) antes de crear cualquier documento HTML nuevo.

## 1. Arquitectura obligatoria (ahorro de tokens y homogeneidad)
- **PROHIBIDO escribir `<style>` extensos ni cargar scripts de KaTeX manualmente** dentro de cada apunte.
- Todos los HTML nuevos deben enlazar únicamente los recursos compartidos de la raíz:
  - CSS: `<link rel="stylesheet" href="<PREFIJO>assets/apuntes.css" />`
  - JS: `<script defer src="<PREFIJO>assets/apuntes.js"></script>`
- Calcula `<PREFIJO>` según la profundidad del archivo respecto a la raíz del repositorio:
  - 2 carpetas (`termodinamica/examens_resolts/archivo.html`) → `../../`
  - 3 carpetas (`tmais/teoria_explicada/tema_3/archivo.html`) → `../../../`
- Define siempre `<body data-asignatura="...">` con uno de estos valores exactos:
  `termodinamica`, `mmc`, `electrotecnia`, `tsm`, `tmais`, `teq`.

## 2. Convenciones de archivos y rutas
- Nombres de archivo en **minúsculas, sin tildes, sin espacios** y con guiones bajos: `tema_2_diagramas_fases.html`, `examen_junio_2025_resuelto.html`.
- Si el documento incluye gráficos complejos o figuras generadas en Python/SVG externo, guárdalos en una subcarpeta `img/` **dentro de la misma carpeta** del `.html` y enlázalos como `img/fig1_nombre.svg`. Para diagramas sencillos, usa `<svg>` inline dentro de `<figure>`.
- Idioma: respeta el idioma solicitado o el del material fuente (`lang="es"` o `lang="ca"` en `<html>`). Si los apuntes son en castellano y hay terminología oficial catalana relevante de la ETSEIB, indícala la primera vez con `<span class="cat-term">terme</span>`.

## 3. Fórmulas, rigor técnico y estilo visual
- Usa **KaTeX**: `$...$` en línea y `$$...$$` dentro de `<div class="eq-card">` para ecuaciones clave. Escribe unidades en texto recto (`\text{kJ/kg}`, `\text{MPa}`, `\mu\text{g/m}^3`).
  - **Grados en KaTeX:** escribe siempre `^\circ\text{C}` (o `\,{}^\circ\text{C}`), **nunca** `\,^\circ\text{C}` (el espacio fino `\,` seguido de `^` provoca error de parseo en KaTeX).
  - **Desigualdades y `$` en HTML:** dentro de fórmulas KaTeX escribe `\lt` y `\gt` en lugar de `<` y `>` (evita que el parser HTML rompa la fórmula). Comprueba siempre que cada `$` tenga su pareja y no uses símbolos tipográficos de relleno como `§`, `cf.` o `∴`.
  - **Sin desbordamientos laterales:** nada debe sobresalir por los laterales de su contenedor (ni ecuaciones `$$...$$`, ni cajas `.final-answer`, ni tablas). Si una fórmula es larga, divídela en varias líneas (`\begin{aligned}...\end{aligned}` o bloques separados).
  - **SVG sin LaTeX:** dentro de etiquetas `<svg>` no se renderiza KaTeX; usa texto Unicode limpio o `<tspan>` (subíndices/superíndices/subrayados).
- Usa las cajas semánticas de `apuntes.css` con criterio:
  - `.box-physics`: intuición física, hipótesis o criterios de diseño.
  - `.box-exam`: trampas habituales de examen y claves conceptuales.
  - `.box-industry`: contexto industrial o aplicación real.
  - `.box-update`: datos/normativa actualizados si las diapositivas están anticuadas.
  - `.box-error`: errores típicos que invalidan un problema.
- **Formato listo para exportar a PDF A4:** no rompas tablas ni figuras entre páginas; en apuntes de teoría incluye siempre la sección final `.summary-sheet` condensada en 1 página A4.

## 3b. Formato obligatorio para ejercicios y ejemplos resueltos (regla permanente)
Siempre que se incluya un ejercicio o ejemplo resuelto (en apuntes de teoría, colecciones de ejercicios o exámenes), debe identificarse visualmente de inmediato como ejercicio y separar estrictamente en **3 bloques diferenciados** dentro de `<div class="problem-card">`:
1. **Cabecera identificativa (`.problem-header`):** incluir siempre `<span class="problem-badge">Ejercicio</span>` junto al título (`<h3>`) y la etiqueta lateral (`.problem-points`).
2. **Enunciado (`.statement`):** encabezado por `<div class="block-label">Enunciado</div>`. Contiene únicamente el planteamiento y datos proporcionados al alumno, sin mezclar pasos de solución.
3. **Resolución (`.solution-body`):** encabezado por `<div class="block-label">Resolución paso a paso</div>` (puede ir directamente o dentro de `<details class="solution-toggle">`; en **exámenes HTML** debe ir siempre dentro de `<details class="solution-toggle">` **cerrado por defecto**, sin el atributo `open`, incluyendo también `.explanation-box` dentro del desplegable).
   - **Método oficial de la asignatura:** al inicio de la resolución indica brevemente el **`Método:`** oficial usado en la asignatura (ver `skills/<asignatura>.md`) y, si existe, contra qué solucionario oficial se contrasta. Si **no** hay solucionario oficial disponible para verificar el resultado, indícalo explícitamente en una caja `.box-error` o `.box-exam`.
   - **Resolución completa, sin atajos:** prohibido despachar apartados con *"análogamente"*, *"es aislar"*, *"directamente"* o *"queda"*. Cada apartado se resuelve entero y toda simplificación debe justificar qué término se anula y qué dato o hipótesis lo permite.
   - **Fórmulas y procedencia de datos (obligatorio):** siempre que se use una fórmula, antes de sustituir los números se debe escribir primero la **fórmula con las letras (simbólica)** e indicar explícitamente **de dónde sale cada valor** (dato del enunciado, lectura de tablas, cálculo de un paso anterior o hipótesis). En números complejos, muestra siempre la conversión entre forma binómica y polar (módulo y ángulo) sin saltos.
   - **Verificación numérica:** antes de cerrar cualquier ejercicio o examen resuelto, recalcula los valores numéricos clave con Python y comprueba unidades, signos y coherencia física.
   - Destaca el resultado final en `<div class="final-answer">`, siempre con unidades y cuidando que no sobresalga por los laterales.
4. **Explicación (`.explanation-box`):** encabezado por `<div class="block-label">Explicación e interpretación</div>`. Bloque separado al final del ejercicio que explica el razonamiento, el significado físico del resultado y errores frecuentes a evitar.

## 4. Integración en el portal y reglas de edición
- Todos los HTML generados con `assets/apuntes.css` y `assets/apuntes.js` se muestran **automáticamente integrados dentro del portal principal (`index.html`)** con navegación directa **Tema anterior / Tema siguiente** y selector de tema (no necesitan enlaces manuales entre temas ni estilos propios de ancho).
- Tras crear un apunte nuevo, regenera `catalog.json` con `python3 scripts/build_catalog.py` (o `publicar.bat`) para que aparezca integrado en el portal.
- No modifiques apuntes antiguos de otras asignaturas ni el portal (`index.html`, `app.js`, `styles.css`) cuando solo se pida generar un tema, ejercicio o examen nuevo.
