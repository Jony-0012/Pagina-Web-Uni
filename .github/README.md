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
1. Coloca tus archivos `.pdf`, `.html` o audios dentro de la carpeta de la asignatura y su bloque correspondiente:
   - **Teoría** (`teoria/`):
     - `teoria/teoria_explicada/` (tus apuntes en `.html`/`.pdf`)
     - `teoria/teoria_professorat/` (diapositivas o material docente)
     - `teoria/audios/` (`.mp3`, `.m4a`, `.wav`, `.ogg`, etc.)
     - `teoria/videos.txt` (enlaces de YouTube por tema o URL de playlist: `playlist: https://www.youtube.com/playlist?list=...` o `Tema 1 | https://youtu.be/...`)
   - **Otros bloques**: `exercicis/` o `problemes/`, `examens/`, `altres/`.
   - Si subes un `.html` y un `.pdf` con el **mismo nombre base** en la misma carpeta (ej. `tema_8_estudis_rr.html` y `tema_8_estudis_rr.pdf`), el portal los fusionará automáticamente en una sola tarjeta con **Leer en web** + **Descargar PDF**.
   - Las carpetas auxiliares (`img/`, `_fuentes_latex/`, `scripts_calculo/`, o cualquier carpeta que empiece por `_` o `.`) se ignoran automáticamente en el catálogo, pero las imágenes relativas `img/...` de cada HTML siguen funcionando sin cambios.
2. Haz `git add`, `git commit` y `git push` a `main`.
3. **GitHub Actions** regenerará automáticamente los `.pdf` (A4, con soluciones desplegadas) únicamente para los `.html` modificados fuera de `examens/` (usando caché por hash SHA-256 sin subir binarios nuevos a Git), ejecutará `python3 scripts/build_catalog.py` y publicará la web actualizada en GitHub Pages.
   - La carpeta `examens/` se omite por defecto para no sobrescribir nunca enunciados ni soluciones oficiales del profesorado.
   - Si alguna vez quieres generar PDFs en local, puedes ejecutar `python scripts/export_pdfs.py` (admite `--dry-run`, `--force`, `--only-existing` y `--cache-dir <carpeta>`).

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
