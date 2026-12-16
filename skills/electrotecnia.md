# Criterios de la asignatura: Electrotècnia (ETSEIB · 240053)

## 1. Convenios, signos y notación
- Distingue siempre valores instantáneos $v(t), i(t)$, valores eficaces $V, I$ y **fasores complejos con subrayado inferior** (nunca barra superior `\bar{...}`): $\underline{V} = V\angle\varphi$, $\underline{U}_1$, $\underline{I}$, impedancias $\underline{Z} = R + jX$, admitancias $\underline{Y}$ y potencias complejas $\underline{S} = P + jQ$.
- Expresa los fasores preferentemente en forma polar para tensiones/corrientes y binómica para impedancias y potencias cuando facilite los cálculos.
- **Unidades obligatorias:** en los exámenes de Electrotècnia un resultado sin unidades ($\text{V}, \text{A}, \Omega, \text{W}, \text{var}, \text{VA}$) no es válido; inclúyelas siempre en cada resultado intermedio y final.

## 2. Metodología de resolución de problemas
- Aplica los métodos oficiales del curso (presentaciones de monofásica y método de nudos):
  - **Análisis de circuitos:** método de nudos (incluyendo fórmula de Millman), equivalente de Thévenin y **teorema de Boucherot** para el balance de potencias activas y reactivas.
  - **Circuitos trifásicos:** especifica siempre si las tensiones son **de línea ($U_L$)** o **de fase ($U_F$)** y si la carga está en estrella ($\text{Y}$) o triángulo ($\Delta$). Resuelve preferentemente mediante el **circuito equivalente monofásico fase-neutro** y la transformación de **Kennelly** ($\Delta \leftrightarrow \text{Y}$).
  - **Transformadores y máquinas eléctricas:** indica siempre a qué lado está referido el circuito equivalente (primario o secundario) y distingue pérdidas en el hierro ($P_{\text{Fe}}$, ensayo de vacío) de pérdidas en el cobre ($P_{\text{Cu}}$, ensayo de cortocircuito).

## 3. Tablas, formularios y material de referencia
- Normativa de examen: parcial de 1 h 15 con formulario de **1 hoja**; final de 3 h 30 con formulario de **2 hojas (4 caras)** que incluye preguntas de laboratorio.
- Apóyate en los triángulos de potencias ($P, Q, S, \varphi$) y relaciones de fase/línea ($U_L = \sqrt{3}\,U_F$, $I_L = \sqrt{3}\,I_F$ según conexión) exactamente como aparecen en los apuntes.

## 4. Errores frecuentes a evitar
- Entregar resultados numéricos sin unidades o confundir $\text{W}$, $\text{var}$ y $\text{VA}$.
- Confundir tensiones de línea ($U_L$) con tensiones de fase ($U_F$) o aplicar $\sqrt{3}$ donde no corresponde en sistemas trifásicos.
- Usar valor máximo (amplitud) en lugar de valor eficaz al escribir fasores o calcular potencias.
- Olvidar multiplicar por el factor $3$ al pasar de potencia monofásica por fase a potencia trifásica total, o no especificar a qué devanado está referido el circuito equivalente de un transformador.

## 5. Maquetación de apuntes HTML (solo para generación web)
- **Atributo HTML:** `<body data-asignatura="electrotecnia">`
- **Esquemas SVG:** Incluye esquemas circuitales claros y triángulos de potencias ($P, Q, S, \varphi$) cuando mejoren la comprensión. En esquemas SVG usa `<tspan text-decoration="underline">u</tspan>₁` en lugar de barras superiores (`ū`, `ī`, `z̄`).
