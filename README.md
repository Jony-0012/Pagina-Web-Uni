# Portal d'Apunts ETSEIB (UPC)

Portal web estático que unifica y publica automáticamente en **GitHub Pages** los apuntes, problemas y exámenes del grado en la ETSEIB (UPC).

## Asignaturas incluidas
- **Termodinàmica** (`termodinamica/`)
- **MMC — Mecànica dels Medis Continus** (`MMC/`)
- **Electrotècnia** (`electrotecnia/`)
- **TSM — Tecnologia i Selecció de Materials** (`tsm/`)
- **TMAiS — Tecnologia del Medi Ambient i Sostenibilitat** (`tmais/`)
- **TEQ — Tècniques Estadístiques de la Qualitat** (`TEQ/`)

## Cómo añadir nuevos apuntes
1. Coloca tus archivos `.pdf` o `.html` dentro de la carpeta de la asignatura y su bloque correspondiente (`teoria_explicada/`, `teoria_professorat/`, `problemes/` o `exercicis_resolts/`, `enunciats_examens/` o `examens_resolts/`, `altres/`).
   - Si subes un `.html` y un `.pdf` con el **mismo nombre base** en la misma carpeta (ej. `tema_8_estudis_rr.html` y `tema_8_estudis_rr.pdf`), el portal los fusionará automáticamente en una sola tarjeta con **Leer en web** + **Descargar PDF**.
   - Las carpetas auxiliares (`img/`, `_fuentes_latex/`, `scripts_calculo/`, o cualquier carpeta que empiece por `_` o `.`) se ignoran automáticamente en el catálogo, pero las imágenes relativas `img/...` de cada HTML siguen funcionando sin cambios.
2. Haz `git add`, `git commit` y `git push` a `main`.
3. **GitHub Actions** ejecutará automáticamente `python3 scripts/build_catalog.py` y publicará la web actualizada en GitHub Pages.

## Cómo probar la web en local
1. Regenera el catálogo tras añadir o mover archivos:
   ```bash
   python3 scripts/build_catalog.py
   ```
   *(En Windows puedes usar `python scripts/build_catalog.py` o `py scripts/build_catalog.py`).*
2. Levanta un servidor estático local desde la raíz del repositorio:
   ```bash
   python3 -m http.server 8000
   ```
3. Abre [http://localhost:8000](http://localhost:8000) en el navegador.
