# Matices — MMC · Mecànica dels Medis Continus (ETSEIB)

- **Atributo HTML:** `<body data-asignatura="mmc">`
- **Notación:** Vectores y tensores en negrita ($\boldsymbol{\sigma}, \boldsymbol{\varepsilon}, \mathbf{t}, \mathbf{n}, \mathbf{u}$) o notación indicial clara ($\sigma_{ij}, \varepsilon_{ij}$). Especifica siempre el sistema de referencia $(x,y,z)$ o $(r,\theta,z)$.
- **Convenio de signos:** Tracción positiva ($\sigma > 0$), compresión negativa ($\sigma < 0$). En cortantes y círculo de Mohr, indica el criterio de signos adoptado.
- **Bloques recomendados en problemas:**
  1. Definición de geometría, hipótesis (tensión plana vs. deformación plana, material elástico lineal isótropo) y condiciones de contorno.
  2. Ecuaciones de equilibrio / compatibilidad / ley de Hooke.
  3. Tensiones principales ($\sigma_1 \ge \sigma_2 \ge \sigma_3$), $\tau_{\text{máx}}$ y criterio de plastificación (Von Mises / Tresca).
- **Unidades y gráficos:** Vigila conversiones $\text{N/mm}^2 = \text{MPa}$ y $\text{GPa} = 10^3\ \text{MPa}$. Usa SVG para estados tensionales elementales y círculos de Mohr.
