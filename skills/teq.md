# Criterios de la asignatura: Tècniques Estadístiques de la Qualitat · TEQ (ETSEIB · 240055)

## 1. Convenios, signos y notación
- Mantén una notación estadística rigurosa distinguiendo siempre **parámetros poblacionales** ($\mu, \sigma, p$) de **estimadores muestrales** ($\bar{x}, s, \hat{p}$).
- En control estadístico de procesos (SPC), usa los límites de control ($\text{LCS}, \text{LC}, \text{LCI}$), índices de capacidad ($C_p, C_{pk}, P_p, P_{pk}$) y en estudios R&R las componentes de varianza ($\sigma_{\text{rep}}^2, \sigma_{\text{reprod}}^2, \%R\&R$).

## 2. Metodología de resolución de problemas
- **Contrastes de hipótesis y ANOVA:** estructura siempre la resolución en **5 pasos ordenados**:
  1. Hipótesis nula y alternativa ($H_0 / H_1$).
  2. Estadístico de contraste y su distribución bajo $H_0$.
  3. Región crítica o $p$-valor.
  4. Decisión estadística para el nivel de significación $\alpha$.
  5. **Conclusión práctica en contexto industrial.**
- **Interpretación de salidas de Minitab:** enfoca siempre las explicaciones a interpretar los resultados clave de Minitab ($F$, $p$-valor, $R^2_{\text{aj}}$, efectos principales, interacciones, gráficos multi-vari, diseños factoriales completos/fraccionales y diseños robustos de Taguchi).

## 3. Tablas, formularios y material de referencia
- Normativa y evaluación: 40 % evaluación continua (cuestionarios de casos cortos en Atenea —a menudo con **1 solo intento**— + trabajo en grupo) y 60 % pruebas de síntesis.
- Cuando se analicen tablas de salida de software (Minitab / R), presenta los valores relevantes en tablas Markdown claras destacando $F$, $p$-valor y $R^2_{\text{aj}}$.

## 4. Errores frecuentes a evitar
- Decir «se acepta $H_0$» en lugar de «no hay evidencia estadística suficiente para rechazar $H_0$».
- Concluir solo de forma matemática sin dar la interpretación práctica en el contexto industrial del problema.
- Confundir $C_p$ (capacidad potencial) con $C_{pk}$ (capacidad real centrada) o $C_p/C_{pk}$ (corto plazo) con $P_p/P_{pk}$ (largo plazo).
- Interpretar efectos principales de un DOE sin comprobar antes si existen interacciones significativas en el ANOVA.

## 5. Maquetación de apuntes HTML (solo para generación web)
- **Atributo HTML:** `<body data-asignatura="teq">`
- **Salidas de software:** Cuando haya tablas tipo salida de Minitab / R, reprodúcelas en formato `<table>` limpio destacando los valores clave ($F$, $p$-valor, $R^2_{\text{aj}}$).
