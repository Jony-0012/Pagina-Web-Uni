# Criterios de la asignatura: Mecànica dels Medis Continus · MMC (ETSEIB · 240054)

## 1. Convenios, signos y notación
- Vectores y tensores en negrita ($\boldsymbol{\sigma}, \boldsymbol{\varepsilon}, \mathbf{t}, \mathbf{n}, \mathbf{u}, \mathbf{F}, \mathbf{C}$) o notación indicial clara ($\sigma_{ij}, \varepsilon_{ij}$).
- Especifica siempre el sistema de referencia adoptado: cartesiano $(x, y, z)$ o cilíndrico $(r, \theta, z)$.
- **Convenio de signos:** tracción positiva ($\sigma > 0$) y compresión negativa ($\sigma < 0$). En tensiones cortantes y círculos de Mohr, indica explícitamente el criterio de signos adoptado según las presentaciones del curso y el libro de Ayneto & Ferrer.
- En cinemática de medios continuos, escribe el gradiente de deformación $[\mathbf{F}]$ por columnas, $J = \det\mathbf{F}$, deformación volumétrica $\varepsilon_V = J - 1$, tensor de Cauchy-Green $[\mathbf{C}] = [\mathbf{F}]^T[\mathbf{F}]$ y alargamiento $\lambda^2 = \mathbf{N}^T \mathbf{C} \mathbf{N}$.

## 2. Metodología de resolución de problemas
- Estructura siempre la resolución en tres bloques ordenados:
  1. **Geometría, hipótesis y condiciones de contorno:** distinguir claramente tensión plana vs. deformación plana, material elástico lineal isótropo y condiciones de contorno en desplazamientos o tensiones.
  2. **Ecuaciones de gobierno:** equilibrio, compatibilidad y relación constitutiva (ley de Hooke generalizada).
  3. **Resultados de resistencia:** tensiones principales ordenadas ($\sigma_1 \ge \sigma_2 \ge \sigma_3$), tensión tangencial máxima $\tau_{\text{máx}}$ y criterio de plastificación (Von Mises / Tresca).

## 3. Tablas, formularios y material de referencia
- Normativa de examen: en el parcial se permite 1 hoja A4 propia **sin explicaciones**; en el examen final **solo el `FORMULARI OFICIAL`** y calculadora básica no programable.
- Cita explícitamente qué ecuaciones provienen del formulario oficial (invariantes, ley de Hooke, criterios de plastificación, expresiones en cilíndricas).

## 4. Errores frecuentes a evitar
- Confundir las hipótesis de **tensión plana** ($\sigma_{zz} = 0$, pero $\varepsilon_{zz} \ne 0$) con **deformación plana** ($\varepsilon_{zz} = 0$, pero $\sigma_{zz} \ne 0$).
- Ordenar mal las tensiones principales (olvidar $\sigma_3 = 0$ en estados planos al calcular $\tau_{\text{máx}}$ o el criterio de Tresca).
- Errores de conversión de unidades: vigilar siempre $\text{N/mm}^2 = \text{MPa}$ y $\text{GPa} = 10^3\ \text{MPa}$.
- Construir $[\mathbf{F}]$ por filas en lugar de por columnas.

## 5. Maquetación de apuntes HTML (solo para generación web)
- **Atributo HTML:** `<body data-asignatura="mmc">`
- **Gráficos SVG:** Usa SVG limpios para estados tensionales elementales y círculos de Mohr.
