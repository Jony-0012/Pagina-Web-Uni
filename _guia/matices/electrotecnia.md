# Matices — Electrotècnia (ETSEIB)

- **Atributo HTML:** `<body data-asignatura="electrotecnia">`
- **Método oficial ETSEIB:** Fasores con complejos subrayados y forma polar; análisis por **nudos (Millman)**, **Thévenin** y **teorema de Boucherot** para potencias; en trifásica, circuito equivalente fase-neutro y transformación **Kennelly** ($\Delta \leftrightarrow \text{Y}$). Referencia: presentaciones `Monof_N` y `MNudos_N` (Luis Sainz).
- **Normativa de examen (240053):** Parcial (1 h 15, formulario de **1 hoja**) y final (3 h 30, formulario de **2 hojas / 4 caras**, incluye preguntas de laboratorio). **Un resultado sin unidades no es válido.**
- **Notación fasorial:** Distingue claramente valores instantáneos $v(t), i(t)$, valores eficaces $V, I$ y fasores complejos con barra inferior (subrayado): $\underline{V} = V\angle\varphi$, $\underline{U}_1$, $\underline{I}$, impedancias $\underline{Z} = R + jX$, admitancias $\underline{Y}$ y potencias complejas $\underline{S} = P + jQ$ (nunca `\bar{...}`). En esquemas SVG usa `<tspan text-decoration="underline">u</tspan>₁` en lugar de barras superiores (`ū`, `ī`, `z̄`).
- **Circuitos trifásicos:** Especifica siempre si las tensiones dadas son **de línea ($U_L$)** o **de fase ($U_F$)**, si la carga está en estrella ($\text{Y}$) o triángulo ($\Delta$), y resuelve preferentemente mediante el circuito equivalente monofásico en estrella.
- **Transformadores y máquinas:** Indica claramente a qué lado está referido el circuito equivalente (primario o secundario) y distingue pérdidas en el hierro ($P_{\text{Fe}}$, ensayo de vacío) de pérdidas en el cobre ($P_{\text{Cu}}$, ensayo de cortocircuito).
- **Esquemas SVG:** Incluye esquemas circuitales claros y triángulos de potencias ($P, Q, S, \varphi$) cuando mejoren la comprensión.
