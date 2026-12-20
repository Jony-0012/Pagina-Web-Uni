#!/usr/bin/env python3
"""
Validador rápido de calidad y duplicados para el Portal d'Apunts ETSEIB (UPC).
Usa únicamente la librería estándar de Python.

Comprueba en todas las asignaturas:
1. Duplicados exactos (mismo hash SHA-256 con distinto nombre o ruta).
2. Enlaces obligatorios a assets/apuntes.css y assets/apuntes.js con prefijo correcto.
3. Atributo <body data-asignatura="..."> válido.
4. Errores típicos de KaTeX (\\,^\\circ, delimitadores $ impares).
5. Imágenes locales (img/...) rotas.

Uso:
    python3 scripts/check_notes.py
"""

from collections import defaultdict
import hashlib
import os
from pathlib import Path
import re
import sys

REPO_ROOT = Path(__file__).resolve().parent.parent
SUBJECT_DIRS = ("termodinamica", "mmc", "electrotecnia", "tsm", "tmais", "teq")
IGNORED_DIRS = {"_fuentes_latex", "scripts_calculo", "img", "images", ".git", "upcxclaude"}

RE_BAD_DEGREE = re.compile(r"\\,\s*\^\\circ")
RE_IMG_SRC = re.compile(r'<img\b[^>]*\bsrc=["\']([^"\']+)["\']', re.IGNORECASE)
RE_BODY_ASIG = re.compile(r'<body\b[^>]*\bdata-asignatura=["\']([^"\']+)["\']', re.IGNORECASE)
RE_SCRIPT_STYLE = re.compile(r"<(script|style|svg)\b[^>]*>.*?</\1>", re.IGNORECASE | re.DOTALL)
RE_BOX_NO_BASE = re.compile(r'class=["\']box-(?:physics|exam|industry|update|error)["\']', re.IGNORECASE)
RE_LEGACY_SIDEBAR = re.compile(r'class=["\'](?:sidebar-header|sidebar-actions|toc|sol-global-btn)["\']', re.IGNORECASE)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def check_html(path: Path, subject_id: str) -> list[str]:
    issues: list[str] = []
    rel = path.relative_to(REPO_ROOT).as_posix()
    depth = len(path.relative_to(REPO_ROOT).parts) - 1
    expected_prefix = "../" * depth

    try:
        raw = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return [f"[ENCODING] {rel}: no es UTF-8 válido"]

    if f'{expected_prefix}assets/apuntes.css' not in raw:
        issues.append(f"[CSS] {rel}: falta enlace '{expected_prefix}assets/apuntes.css'")
    if f'{expected_prefix}assets/apuntes.js' not in raw:
        issues.append(f"[JS]  {rel}: falta enlace '{expected_prefix}assets/apuntes.js'")

    m_asig = RE_BODY_ASIG.search(raw)
    if not m_asig:
        issues.append(f"[BODY] {rel}: falta data-asignatura=\"{subject_id}\" en <body>")
    elif m_asig.group(1) != subject_id:
        issues.append(f"[BODY] {rel}: data-asignatura=\"{m_asig.group(1)}\" (esperado \"{subject_id}\")")

    if RE_BAD_DEGREE.search(raw):
        issues.append(f"[KATEX] {rel}: contiene '\\,^\\circ' (usar '^\\circ' o '\\,{{}}^\\circ')")

    if RE_BOX_NO_BASE.search(raw):
        issues.append(f"[FORMAT] {rel}: caja semántica sin clase base 'box' (usar class=\"box box-...\")")

    if RE_LEGACY_SIDEBAR.search(raw):
        issues.append(f"[FORMAT] {rel}: usa clases de sidebar heredadas (sidebar-header/sidebar-actions/toc/sol-global-btn)")

    if "toc-print-btn" not in raw:
        issues.append(f"[FORMAT] {rel}: falta botón 'toc-print-btn' en el sidebar")

    if "problem-card" in raw:
        if "problem-badge" not in raw:
            issues.append(f"[FORMAT] {rel}: tiene .problem-card sin .problem-badge")
        if "block-label" not in raw:
            issues.append(f"[FORMAT] {rel}: tiene .problem-card sin .block-label")

    # Comprobar $ sueltos fuera de <script>, <style> y <svg>
    cleaned = RE_SCRIPT_STYLE.sub("", raw)
    cleaned_no_escaped = cleaned.replace(r"\$", "")
    cleaned_no_block = cleaned_no_escaped.replace("$$", "")
    dollar_count = cleaned_no_block.count("$")
    if dollar_count % 2 != 0:
        issues.append(f"[KATEX] {rel}: número impar de delimitadores '$' ({dollar_count}); posible fórmula rota")

    # Comprobar imágenes locales
    for src in RE_IMG_SRC.findall(raw):
        if src.startswith(("http://", "https://", "data:", "#")):
            continue
        img_path = (path.parent / src).resolve()
        if not img_path.is_file():
            issues.append(f"[IMG] {rel}: imagen no encontrada -> {src}")

    return issues


def main() -> int:
    all_issues: list[str] = []
    dup_warnings: list[str] = []
    html_checked = 0

    for subj in SUBJECT_DIRS:
        subj_dir = REPO_ROOT / subj
        if not subj_dir.is_dir():
            continue

        hashes: dict[str, list[str]] = defaultdict(list)

        for dirpath, dirnames, filenames in os.walk(subj_dir):
            dirnames[:] = sorted(d for d in dirnames if d.lower() not in IGNORED_DIRS and not d.startswith("."))
            for fname in sorted(filenames):
                if fname.startswith("."):
                    continue
                fpath = Path(dirpath) / fname
                rel = fpath.relative_to(REPO_ROOT).as_posix()
                hashes[sha256_file(fpath)].append(rel)

                if fpath.suffix.lower() in (".html", ".htm"):
                    html_checked += 1
                    all_issues.extend(check_html(fpath, subj))

        for digest, paths in hashes.items():
            if len(paths) > 1:
                dup_warnings.append(f"[DUPLICADO {subj}] Mismo contenido ({digest[:8]}):\n  - " + "\n  - ".join(paths))

    print(f"HTML revisados: {html_checked}")
    print(f"Avisos de calidad HTML/KaTeX: {len(all_issues)}")
    print(f"Grupos de archivos duplicados exactos: {len(dup_warnings)}")

    if dup_warnings:
        print("\n=== DUPLICADOS DETECTADOS ===")
        for w in dup_warnings:
            print(w)

    if all_issues:
        print("\n=== AVISOS HTML / KATEX ===")
        for issue in all_issues:
            print(issue)

    return 1 if (all_issues or dup_warnings) else 0


if __name__ == "__main__":
    sys.exit(main())
