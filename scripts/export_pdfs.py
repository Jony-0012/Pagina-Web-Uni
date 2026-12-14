#!/usr/bin/env python3
"""
Script local de exportación de apuntes HTML a PDF (A4) mediante Chrome o Edge headless.
Para ejecutar SOLO en local (Windows / macOS / Linux), NO en Cloudflare Pages.

Uso:
    python3 scripts/export_pdfs.py
    python3 scripts/export_pdfs.py --dry-run
    python3 scripts/export_pdfs.py --force
"""

import argparse
import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys

REPO_ROOT = Path(__file__).resolve().parent.parent

IGNORED_DIRS = {
    "_guia",
    "_fuentes_latex",
    "scripts_calculo",
    "assets",
    "scripts",
    "img",
    "images",
    ".git",
    ".github",
    "node_modules",
    "upcxclaude",
}


def should_ignore_dir(name: str) -> bool:
    return not name or name.startswith("_") or name.startswith(".") or name.lower() in IGNORED_DIRS


def find_browser_executable() -> str | None:
    system = platform.system().lower()
    candidates: list[str] = []

    if system == "windows":
        program_files = os.environ.get("PROGRAMFILES", r"C:\Program Files")
        program_files_x86 = os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")
        local_app_data = os.environ.get("LOCALAPPDATA", "")
        candidates.extend(
            [
                str(Path(program_files) / "Google" / "Chrome" / "Application" / "chrome.exe"),
                str(Path(program_files_x86) / "Google" / "Chrome" / "Application" / "chrome.exe"),
                str(Path(local_app_data) / "Google" / "Chrome" / "Application" / "chrome.exe"),
                str(Path(program_files) / "Microsoft" / "Edge" / "Application" / "msedge.exe"),
                str(Path(program_files_x86) / "Microsoft" / "Edge" / "Application" / "msedge.exe"),
                str(Path(local_app_data) / "Microsoft" / "Edge" / "Application" / "msedge.exe"),
            ]
        )
        for name in ("chrome", "msedge", "chromium"):
            found = shutil.which(name)
            if found:
                candidates.append(found)
    elif system == "darwin":
        candidates.extend(
            [
                "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
                "/Applications/Chromium.app/Contents/MacOS/Chromium",
            ]
        )
        for name in ("google-chrome", "microsoft-edge", "chromium"):
            found = shutil.which(name)
            if found:
                candidates.append(found)
    else:
        for name in (
            "google-chrome",
            "google-chrome-stable",
            "chromium",
            "chromium-browser",
            "microsoft-edge",
            "microsoft-edge-stable",
        ):
            found = shutil.which(name)
            if found:
                candidates.append(found)

    for path in candidates:
        if path and Path(path).is_file():
            return path
    return None


def find_subject_html_files(root_dir: Path) -> list[Path]:
    html_files: list[Path] = []
    for entry in sorted(root_dir.iterdir(), key=lambda p: p.name.lower()):
        if not entry.is_dir() or should_ignore_dir(entry.name):
            continue
        for dirpath, dirnames, filenames in os.walk(entry):
            dirnames[:] = sorted(d for d in dirnames if not should_ignore_dir(d))
            for fname in sorted(filenames):
                if fname.startswith("_") or fname.startswith("."):
                    continue
                low = fname.lower()
                if low == "index.html":
                    continue
                if low.endswith((".html", ".htm")):
                    html_files.append(Path(dirpath) / fname)
    return html_files


def needs_export(html_path: Path, pdf_path: Path, force: bool = False) -> bool:
    if force or not pdf_path.is_file():
        return True
    try:
        return html_path.stat().st_mtime > pdf_path.stat().st_mtime
    except OSError:
        return True


def export_html_to_pdf(browser_exe: str, html_path: Path, pdf_path: Path) -> tuple[bool, str]:
    file_uri = html_path.resolve().as_uri()
    cmd = [
        browser_exe,
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--virtual-time-budget=5000",
        f"--print-to-pdf={pdf_path.resolve()}",
        file_uri,
    ]
    try:
        proc = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=60,
        )
        if proc.returncode == 0 and pdf_path.is_file() and pdf_path.stat().st_size > 0:
            return True, ""
        err = (proc.stderr or proc.stdout or f"exit code {proc.returncode}").strip()
        return False, err
    except Exception as exc:
        return False, str(exc)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Exporta apuntes HTML a PDF (A4) usando Chrome/Edge headless."
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenera todos los PDFs aunque ya existan y estén actualizados.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Muestra qué archivos se exportarían sin generar PDFs.",
    )
    parser.add_argument(
        "--browser",
        type=str,
        default="",
        help="Ruta manual al ejecutable de Chrome o Edge.",
    )
    args = parser.parse_args()

    browser_exe = args.browser or find_browser_executable()
    if not browser_exe:
        print(
            "[ERROR] No se encontró Google Chrome ni Microsoft Edge. "
            "Instala alguno o pasa la ruta con --browser <ruta>.",
            file=sys.stderr,
        )
        return 1

    html_files = find_subject_html_files(REPO_ROOT)
    if not html_files:
        print("[INFO] No se encontraron archivos HTML de apuntes.")
        return 0

    pending: list[tuple[Path, Path]] = []
    skipped = 0
    for html_path in html_files:
        pdf_path = html_path.with_suffix(".pdf")
        if needs_export(html_path, pdf_path, force=args.force):
            pending.append((html_path, pdf_path))
        else:
            skipped += 1

    print(f"[INFO] Navegador detectado: {browser_exe}")
    print(f"[INFO] HTML encontrados: {len(html_files)} | Pendientes: {len(pending)} | Al día: {skipped}")

    if not pending:
        print("[OK] Todos los PDFs están actualizados.")
        return 0

    exported = 0
    failed = 0
    for html_path, pdf_path in pending:
        rel_html = html_path.relative_to(REPO_ROOT).as_posix()
        rel_pdf = pdf_path.relative_to(REPO_ROOT).as_posix()
        if args.dry_run:
            print(f"[DRY-RUN] {rel_html} -> {rel_pdf}")
            continue

        print(f"[EXPORTANDO] {rel_html} -> {rel_pdf}")
        ok, err = export_html_to_pdf(browser_exe, html_path, pdf_path)
        if ok:
            exported += 1
        else:
            failed += 1
            print(f"  [ERROR] Falló la exportación de {rel_html}: {err}", file=sys.stderr)

    if args.dry_run:
        return 0

    print(f"[RESUMEN] Exportados: {exported} | Omitidos: {skipped} | Errores: {failed}")
    return 0 if failed == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
