# Criterios de la asignatura: Termodinàmica (ETSEIB · 240052)

## 1. Convenios, signos y notación
- Indica siempre de forma explícita el convenio de signos utilizado en el problema:
  - Criterio habitual de máquinas térmicas: calor entrante $Q_{\text{ent}} > 0$ y trabajo saliente $W_{\text{sal}} > 0$.
  - Balance de flujo estacionario (FEE): $\dot{Q} - \dot{W} = \sum \dot{m}_s h_s - \sum \dot{m}_e h_e$ (con $|\dot{W}|$ y $|\dot{Q}|$ en valor absoluto y el sentido indicado en el esquema).
- Usa propiedades específicas en minúscula ($v, u, h, s$) y totales en mayúscula ($V, U, H, S$), y temperaturas absolutas en Kelvin ($\text{K}$) en fórmulas de Carnot, gases ideales, entropía y exergía.
- Distingue claramente título de vapor $x = m_v / (m_l + m_v) \in [0, 1]$, humedad absoluta $\omega$, humedad relativa $\phi$ y temperatura de bulbo húmedo $T_{bh}$ en psicrometría.

## 2. Metodología de resolución de problemas
- Aplica el esqueleto fijo oficial de 4 pasos de la ETSEIB:
  1. **Esquema y numeración de estados** siguiendo la convención de las presentaciones del profesor.
  2. **Fijar cada estado** con 2 propiedades independientes usando las tablas oficiales (con interpolación lineal o doble cuando sea necesario).
  3. **Balances** de masa, energía, entropía y exergía con $|\dot{W}|$ y $|\dot{Q}|$ en valor absoluto y sentido definido.
  4. **Cálculo de rendimientos** ($\eta_{\text{t}}$, $\eta_{\text{is}}$, $\text{COP}$, $\eta_{\text{ex}}$).
- En ejercicios de ciclos (refrigeración multietapa, Rankine, Brayton, compresores) o psicrometría, presenta siempre una **tabla resumen de estados** (Estado, $p$, $T$, $h$, $s$, $x$ o $\omega, \phi, T_{bh}$) antes de calcular potencias y rendimientos.

## 3. Tablas, formularios y material de referencia
- Normativa de examen: se permite **formulario manuscrito de 1 folio (2 caras)**, el **librito oficial de tablas** (`Taules`) y calculadora programable.
- Especifica siempre qué tabla del librito oficial corresponde (agua vs. R-134a, saturación vs. vapor sobrecalentado, gases ideales, correlaciones de Lee-Kesler o diagrama psicrométrico). Si faltan datos numéricos de tabla en la pregunta, indícalo claramente y señala en qué tabla debe buscarlos el estudiante.

## 4. Errores frecuentes a evitar
- No comprobar el título $0 \le x \le 1$ para validar si el estado es mezcla saturada, líquido comprimido o vapor sobrecalentado.
- Usar temperaturas en $^\circ\text{C}$ en lugar de $\text{K}$ en balances de entropía, rendimiento de Carnot o ecuaciones de gases ideales/reales.
- Omitir verificaciones físicas básicas: $\dot{S}_{\text{gen}} \ge 0$ (Segundo Principio) y coherencia de rendimientos isoentrópicos ($0 < \eta_{\text{is}} \le 1$) y $\text{COP}$.
- Mezclar signos de $\dot{W}$ y $\dot{Q}$ sin mantener coherencia entre el esquema y los balances.

## 5. Maquetación de apuntes HTML (solo para generación web)
- **Atributo HTML:** `<body data-asignatura="termodinamica">`
- **Esquemas y diagramas:** Dibuja siempre que ayude un diagrama de flujo de la instalación y el diagrama termodinámico cualitativo ($T\text{-}s$, $p\text{-}h$ o psicrométrico) en SVG limpio.
