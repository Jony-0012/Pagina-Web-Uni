# Criterios de la asignatura: Tecnologia del Medi Ambient i Sostenibilitat · TMAiS (ETSEIB · 240051)

## 1. Convenios, signos y notación
- Plantea siempre los balances de materia con la notación oficial de la asignatura: $Q_0 C_0 + G - D - Q_s C = 0$ (con desaparición de primer orden $D = V k C$).
- Usa el rendimiento de eliminación definido como $\eta = (\text{entra} - \text{sale}) / \text{entra}$.
- En balances térmicos de agua, trabaja habitualmente en $\text{kcal}$ con $c_p = 1\ \text{kcal/(kg}\cdot{}^\circ\text{C)}$ y $c_p$ media entre $0^\circ\text{C}$ y $T$ cuando así lo hagan los apuntes.
- Cuando expliques en castellano conceptos cuya terminología en clase es catalana, añade el término en catalán entre paréntesis si aparece en los apuntes.

## 2. Metodología de resolución de problemas
- Sigue el método oficial del *Llibre de Problemes TMA*:
  1. **Plantear el balance entero** y luego **tachar términos** justificando explícitamente cada cero (régimen estacionario, sin generación, sin reacción, etc.).
  2. **Comprobar grados de libertad:** verificar «$n$ ecuaciones, $n$ incógnitas» antes de operar.
  3. **Factores de conversión en cadena:** escribir las unidades paso a paso para evitar errores de escala ($\text{mg/L}$, $\text{ppm}$, $\text{Nm}^3$, $\text{t/año}$).
- En equipos de tratamiento de aire, agua o residuos, compara rangos operativos ($d_p$, $\Delta P$, $v$, $\eta$, ventajas/inconvenientes) y el compromiso técnico-económico CAPEX/OPEX tal como aparece en los apuntes.

## 3. Tablas, formularios y material de referencia
- Normativa de examen: dos parciales **tipo test** (20 % cada uno) con **calculadora NO programable** (enfoque conceptual) y un **examen final de 3 problemas** (50 %) con **calculadora programable SÍ** y tablas/formularios autorizados.
- **Datos históricos vs. normativa actual:** si los apuntes contienen datos ambientales o legislación histórica (p. ej. concentraciones antiguas de $\text{CO}_2$, Decreto 833/1975, umbrales antiguos de $\text{O}_3$ o ICQA clásico), respeta el dato de los apuntes para el examen y, solo si los propios apuntes incluyen una nota de actualización, señálala diferenciándola claramente.

## 4. Errores frecuentes a evitar
- Omitir términos del balance directamente sin escribir primero el balance completo y justificar por qué se anulan.
- Confundir condiciones normales ($\text{Nm}^3$) con condiciones reales de caudal gaseoso al pasar entre concentraciones ($\text{mg/Nm}^3$, $\text{ppm}_v$).
- No comprobar la coherencia dimensional en factores de conversión en cadena o confundir $\text{kcal}$ con $\text{kJ}$.
- Confundir emisión (en foco) con inmisión (calidad del aire ambiente).

## 5. Maquetación de apuntes HTML (solo para generación web)
- **Atributo HTML:** `<body data-asignatura="tmais">`
- **Cajas y terminología:** Cuando las diapositivas incluyan datos o normativa histórica, conserva el dato de los apuntes y añade una caja `.box-update` con el valor o directiva UE vigente en 2026. Si el documento está en castellano, marca los términos técnicos en catalán con `<span class="cat-term">`. Explica el compromiso CAPEX/OPEX en cajas `.box-industry`.
- **Cierre obligatorio en teoría:** Ficha resumen condensada en 1 página A4 (`.summary-sheet`) al final del documento.
