#!/usr/bin/env python3
"""
Exportador automático de apuntes HTML a PDF (A4) mediante Playwright o Chrome/Edge headless.

Pensado para ejecutarse tanto en GitHub Actions (generando los PDFs directamente en el
artefacto de GitHub Pages sin engordar .git) como en local:

    python3 scripts/export_pdfs.py
    python3 scripts/export_pdfs.py --dry-run
    python3 scripts/export_pdfs.py --cache-dir /tmp/pdf-cache --prune-cache
    python3 scripts/export_pdfs.py --force
"""

from __future__ import annotations

import argparse
import functools
import hashlib
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.parse

REPO_ROOT = Path(__file__).resolve().parent.parent
EXPORT_SCHEMA_VERSION = "v1"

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

ACCENT_TRANS = str.maketrans(
    "àáâäèéêëìíîïòóôöùúûüñçÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜÑÇ",
    "aaaaeeeeiiiioooouuuuncAAAAEEEEIIIIOOOOUUUUNC",
)

EXAM_BLOCK_TOKENS = ("exam", "exma", "parcial", "final", "reava")
SHARED_ASSET_PATHS = ("assets/apuntes.css", "assets/apuntes.js")

RE_SCRIPT_STYLE_SVG = re.compile(
    r"<(script|style|svg)\b[^>]*>.*?</\1>",
    re.IGNORECASE | re.DOTALL,
)
RE_MATH_DELIMITER = re.compile(r"\$|\\\(|\\\[")


def normalize_token(text: str) -> str:
    clean = text.translate(ACCENT_TRANS).lower().strip()
    return re.sub(r"[\s\-]+", "_", clean)


def should_ignore_dir(name: str) -> bool:
    return not name or name.startswith("_") or name.startswith(".") or name.lower() in IGNORED_DIRS


def is_exam_html(html_path: Path, root_dir: Path) -> bool:
    rel_parts = html_path.relative_to(root_dir).parts
    if len(rel_parts) < 2:
        return False
    block_norm = normalize_token(rel_parts[1])
    return any(tok in block_norm for tok in EXAM_BLOCK_TOKENS)


def is_valid_pdf(path: Path) -> bool:
    try:
        if not path.is_file() or path.stat().st_size == 0:
            return False
        with path.open("rb") as f:
            return f.read(5) == b"%PDF-"
    except OSError:
        return False


def find_subject_html_files(root_dir: Path, include_exams: bool = False) -> tuple[list[Path], int]:
    html_files: list[Path] = []
    skipped_exams = 0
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
                    fpath = Path(dirpath) / fname
                    if not include_exams and is_exam_html(fpath, root_dir):
                        skipped_exams += 1
                        continue
                    html_files.append(fpath)
    return html_files, skipped_exams


def find_existing_sibling_pdf(html_path: Path) -> Path | None:
    exact_name = html_path.with_suffix(".pdf").name
    stem_lower = html_path.stem.lower()
    try:
        matches = sorted(
            p
            for p in html_path.parent.iterdir()
            if p.is_file() and p.suffix.lower() == ".pdf" and p.stem.lower() == stem_lower
        )
    except OSError:
        return None
    if not matches:
        return None
    for m in matches:
        if m.name == exact_name:
            return m
    if len(matches) > 1:
        print(
            f"[WARN] Varios PDFs con distinto uso de mayúsculas para {html_path.name}: "
            + ", ".join(m.name for m in matches),
            file=sys.stderr,
        )
    return matches[0]


def resolve_pdf_target(html_path: Path) -> Path:
    existing = find_existing_sibling_pdf(html_path)
    return existing if existing is not None else html_path.with_suffix(".pdf")


class _LocalAssetParser(HTMLParser):
    ATTR_MAP = {
        "img": ("src",),
        "script": ("src",),
        "link": ("href",),
        "source": ("src",),
        "object": ("data",),
        "embed": ("src",),
        "image": ("href", "xlink:href"),
    }

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.refs: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        allowed = self.ATTR_MAP.get(tag.lower())
        if not allowed:
            return
        for k, v in attrs:
            if k.lower() in allowed and v:
                self.refs.append(v.strip())


def html_has_math(raw_html: str) -> bool:
    cleaned = RE_SCRIPT_STYLE_SVG.sub("", raw_html).replace(r"\$", "")
    return bool(RE_MATH_DELIMITER.search(cleaned))


def compute_content_hash(html_path: Path, root_dir: Path, shared_hashes: dict[str, str]) -> str:
    rel_html = html_path.relative_to(root_dir).as_posix()
    raw_bytes = html_path.read_bytes()
    raw_text = raw_bytes.decode("utf-8", errors="ignore")

    h = hashlib.sha256()
    h.update(f"schema:{EXPORT_SCHEMA_VERSION}\n".encode("utf-8"))
    h.update(f"html:{rel_html}\n".encode("utf-8"))
    h.update(raw_bytes)
    h.update(b"\n")

    for shared_rel, shared_digest in sorted(shared_hashes.items()):
        h.update(f"shared:{shared_rel}:{shared_digest}\n".encode("utf-8"))

    parser = _LocalAssetParser()
    try:
        parser.feed(raw_text)
        parser.close()
    except Exception:
        pass

    root_resolved = root_dir.resolve()
    local_assets: list[str] = []
    seen: set[str] = set()
    for ref in parser.refs:
        low = ref.lower()
        if low.startswith(("http://", "https://", "data:", "mailto:", "javascript:", "#")):
            continue
        clean_ref = urllib.parse.unquote(ref.split("#", 1)[0].split("?", 1)[0]).strip()
        if not clean_ref:
            continue
        target = (html_path.parent / clean_ref).resolve()
        try:
            rel_asset = target.relative_to(root_resolved).as_posix()
        except ValueError:
            continue
        if rel_asset in shared_hashes or rel_asset in seen:
            continue
        if Path(rel_asset).suffix.lower() in (".html", ".htm", ".pdf"):
            continue
        seen.add(rel_asset)
        local_assets.append(rel_asset)

    for rel_asset in sorted(local_assets):
        asset_path = root_resolved / rel_asset
        if asset_path.is_file():
            digest = hashlib.sha256(asset_path.read_bytes()).hexdigest()
            h.update(f"asset:{rel_asset}:{digest}\n".encode("utf-8"))
        else:
            h.update(f"missing:{rel_asset}\n".encode("utf-8"))

    return h.hexdigest()


def compute_shared_hashes(root_dir: Path) -> dict[str, str]:
    digests: dict[str, str] = {}
    for rel in SHARED_ASSET_PATHS:
        fpath = root_dir / rel
        if fpath.is_file():
            digests[rel] = hashlib.sha256(fpath.read_bytes()).hexdigest()
        else:
            digests[rel] = "MISSING"
    return digests


def cache_filename_for(rel_html: str) -> str:
    return f"files/{hashlib.sha256(rel_html.encode('utf-8')).hexdigest()[:20]}.pdf"


def load_cache_manifest(cache_dir: Path) -> dict[str, dict[str, str]]:
    manifest_path = cache_dir / "manifest.json"
    if not manifest_path.is_file():
        return {}
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except Exception:
        return {}
    if not isinstance(data, dict) or data.get("schema") != EXPORT_SCHEMA_VERSION:
        return {}
    entries = data.get("entries")
    return entries if isinstance(entries, dict) else {}


def save_cache_manifest(cache_dir: Path, entries: dict[str, dict[str, str]]) -> None:
    cache_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = cache_dir / "manifest.json"
    payload = {
        "schema": EXPORT_SCHEMA_VERSION,
        "entries": dict(sorted(entries.items())),
    }
    tmp = manifest_path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(tmp, manifest_path)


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


def needs_export_mtime(html_path: Path, pdf_path: Path, force: bool = False) -> bool:
    if force or not is_valid_pdf(pdf_path):
        return True
    try:
        return html_path.stat().st_mtime > pdf_path.stat().st_mtime
    except OSError:
        return True


def write_github_output(values: dict[str, str]) -> None:
    out_path = os.environ.get("GITHUB_OUTPUT")
    if not out_path:
        return
    try:
        with open(out_path, "a", encoding="utf-8") as f:
            for k, v in values.items():
                f.write(f"{k}={v}\n")
    except OSError as exc:
        print(f"[WARN] No se pudo escribir GITHUB_OUTPUT: {exc}", file=sys.stderr)


class _QuietHTTPHandler(SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        return


def start_local_server(root_dir: Path) -> tuple[ThreadingHTTPServer, int]:
    handler = functools.partial(_QuietHTTPHandler, directory=str(root_dir))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def launch_playwright_browser(playwright_obj, browser_override: str):
    if browser_override:
        return playwright_obj.chromium.launch(headless=True, executable_path=browser_override)

    # En Linux/CI suele estar preinstalado Google Chrome (sin descargar Chromium aparte).
    if platform.system().lower() == "linux" and (
        shutil.which("google-chrome") or shutil.which("google-chrome-stable")
    ):
        try:
            return playwright_obj.chromium.launch(headless=True, channel="chrome")
        except Exception as exc:
            print(f"[WARN] No se pudo iniciar channel=chrome ({exc}); probando Chromium de Playwright.", file=sys.stderr)

    try:
        return playwright_obj.chromium.launch(headless=True)
    except Exception:
        for channel in ("chrome", "msedge"):
            try:
                return playwright_obj.chromium.launch(headless=True, channel=channel)
            except Exception:
                continue
        raise


def render_page_with_playwright(context, url: str, target_pdf: Path, requires_katex: bool) -> None:
    page = context.new_page()
    try:
        page.set_default_timeout(45000)
        page.goto(url, wait_until="load", timeout=45000)

        # Esperar a que assets/apuntes.js termine de cargar y renderizar KaTeX
        try:
            page.wait_for_function(
                """() => {
                    const s = document.documentElement.dataset.katexState;
                    return s === 'ready' || s === 'error' || s === 'custom';
                }""",
                timeout=25000,
            )
        except Exception as exc:
            if requires_katex:
                raise RuntimeError(f"Tiempo agotado esperando renderizado KaTeX: {exc}") from exc

        katex_state = page.evaluate("() => document.documentElement.dataset.katexState || ''")
        if katex_state == "error" and requires_katex:
            raise RuntimeError("No se pudo cargar KaTeX desde el CDN (posible fallo de red)")

        # Esperar fuentes e imágenes locales (con tope para no bloquear si una fuente externa tarda)
        page.evaluate(
            """async () => {
                const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
                if (document.fonts && document.fonts.ready) {
                    await Promise.race([document.fonts.ready, timeout(5000)]);
                }
                const imgs = Array.from(document.querySelectorAll('img'));
                await Promise.race([
                    Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((res) => {
                        img.addEventListener('load', res, { once: true });
                        img.addEventListener('error', res, { once: true });
                    }))),
                    timeout(10000),
                ]);
                document.documentElement.setAttribute('data-theme', 'light');
                document.querySelectorAll('details.solution-toggle, .quiz-block details').forEach((d) => {
                    d.open = true;
                });
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            }"""
        )

        page.emulate_media(media="print")

        with tempfile.NamedTemporaryFile(
            dir=str(target_pdf.parent), suffix=".pdf.tmp", delete=False
        ) as tf:
            tmp_path = Path(tf.name)
        try:
            page.pdf(
                path=str(tmp_path),
                print_background=True,
                prefer_css_page_size=True,
                display_header_footer=False,
            )
            if not is_valid_pdf(tmp_path):
                raise RuntimeError("El PDF generado está vacío o no tiene cabecera %PDF- válida")
            os.replace(tmp_path, target_pdf)
        finally:
            if tmp_path.exists():
                try:
                    tmp_path.unlink()
                except OSError:
                    pass
    finally:
        page.close()


def export_batch_with_playwright(
    items: list[tuple[Path, Path, str]],
    root_dir: Path,
    browser_override: str,
) -> tuple[list[tuple[Path, Path, str]], list[tuple[Path, str]]]:
    from playwright.sync_api import sync_playwright

    server, port = start_local_server(root_dir)
    succeeded: list[tuple[Path, Path, str]] = []
    failed: list[tuple[Path, str]] = []
    try:
        with sync_playwright() as p:
            browser = launch_playwright_browser(p, browser_override)
            try:
                context = browser.new_context()
                context.route(
                    "**/catalog.json",
                    lambda route: route.fulfill(
                        status=200,
                        content_type="application/json",
                        body="{}",
                    ),
                )
                for html_path, pdf_path, content_hash in items:
                    rel_html = html_path.relative_to(root_dir).as_posix()
                    rel_pdf = pdf_path.relative_to(root_dir).as_posix()
                    url = f"http://127.0.0.1:{port}/{urllib.parse.quote(rel_html, safe='/')}"
                    raw_html = html_path.read_text(encoding="utf-8", errors="ignore")
                    requires_katex = html_has_math(raw_html)

                    print(f"[EXPORTANDO] {rel_html} -> {rel_pdf}")
                    last_err = ""
                    ok = False
                    for attempt in range(1, 3):
                        try:
                            render_page_with_playwright(context, url, pdf_path, requires_katex)
                            ok = True
                            break
                        except Exception as exc:
                            last_err = str(exc)
                            if attempt < 2:
                                print(f"  [REINTENTO {attempt}] {rel_html}: {last_err}", file=sys.stderr)
                    if ok:
                        succeeded.append((html_path, pdf_path, content_hash))
                    else:
                        print(f"  [ERROR] Falló {rel_html}: {last_err}", file=sys.stderr)
                        failed.append((html_path, last_err))
                context.close()
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()

    return succeeded, failed


def export_html_with_browser_cli(browser_exe: str, html_path: Path, pdf_path: Path) -> tuple[bool, str]:
    file_uri = html_path.resolve().as_uri()
    with tempfile.NamedTemporaryFile(
        dir=str(pdf_path.parent), suffix=".pdf.tmp", delete=False
    ) as tf:
        tmp_path = Path(tf.name)
    cmd = [
        browser_exe,
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--virtual-time-budget=10000",
        f"--print-to-pdf={tmp_path.resolve()}",
        file_uri,
    ]
    try:
        proc = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=90,
        )
        if proc.returncode == 0 and is_valid_pdf(tmp_path):
            os.replace(tmp_path, pdf_path)
            return True, ""
        err = (proc.stderr or proc.stdout or f"exit code {proc.returncode}").strip()
        return False, err
    except Exception as exc:
        return False, str(exc)
    finally:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass


def detect_engine(requested: str) -> str:
    if requested != "auto":
        return requested
    try:
        import playwright.sync_api  # noqa: F401
        return "playwright"
    except ImportError:
        return "browser"


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(
        description="Exporta apuntes HTML a PDF (A4) usando Playwright o Chrome/Edge headless."
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenera todos los PDFs aunque existan en caché o parezcan actualizados.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Muestra qué archivos se exportarían o recuperarían de caché sin escribir PDFs.",
    )
    parser.add_argument(
        "--cache-dir",
        type=str,
        default="",
        help="Carpeta externa de caché por hash SHA-256 (ideal para GitHub Actions).",
    )
    parser.add_argument(
        "--prune-cache",
        action="store_true",
        help="Elimina del caché entradas de HTMLs que ya no existen o están excluidos.",
    )
    parser.add_argument(
        "--include-exams",
        action="store_true",
        help="Incluye la carpeta examens/ (desactivado por defecto para no pisar PDFs oficiales).",
    )
    parser.add_argument(
        "--only-existing",
        action="store_true",
        help="Solo regenera HTMLs que ya tienen un PDF homónimo en su carpeta.",
    )
    parser.add_argument(
        "--engine",
        choices=("auto", "playwright", "browser"),
        default="auto",
        help="Motor de renderizado (auto prefiere playwright si está instalado).",
    )
    parser.add_argument(
        "--browser",
        type=str,
        default="",
        help="Ruta manual al ejecutable de Chrome, Edge o Chromium.",
    )
    args = parser.parse_args()

    html_files, skipped_exams = find_subject_html_files(REPO_ROOT, include_exams=args.include_exams)
    if not html_files:
        print("[INFO] No se encontraron archivos HTML de apuntes.")
        write_github_output({"updated": "false", "exported": "0", "cached": "0", "failed": "0"})
        return 0

    selected: list[tuple[Path, Path]] = []
    skipped_missing_pair = 0
    for html_path in html_files:
        existing_pdf = find_existing_sibling_pdf(html_path)
        if args.only_existing and existing_pdf is None:
            skipped_missing_pair += 1
            continue
        target_pdf = existing_pdf if existing_pdf is not None else html_path.with_suffix(".pdf")
        selected.append((html_path, target_pdf))

    cache_dir = Path(args.cache_dir).resolve() if args.cache_dir else None
    manifest_entries: dict[str, dict[str, str]] = {}
    shared_hashes: dict[str, str] = {}
    cache_updated = False

    pending: list[tuple[Path, Path, str]] = []
    from_cache = 0
    up_to_date = 0

    if cache_dir is not None:
        manifest_entries = load_cache_manifest(cache_dir)
        shared_hashes = compute_shared_hashes(REPO_ROOT)
        active_keys: set[str] = set()

        for html_path, target_pdf in selected:
            rel_html = html_path.relative_to(REPO_ROOT).as_posix()
            active_keys.add(rel_html)
            digest = compute_content_hash(html_path, REPO_ROOT, shared_hashes)
            entry = manifest_entries.get(rel_html)
            cache_file_rel = entry.get("cache_file", "") if isinstance(entry, dict) else ""
            cache_pdf = cache_dir / cache_file_rel if cache_file_rel else None

            if (
                not args.force
                and isinstance(entry, dict)
                and entry.get("hash") == digest
                and cache_pdf is not None
                and is_valid_pdf(cache_pdf)
            ):
                from_cache += 1
                if args.dry_run:
                    rel_pdf = target_pdf.relative_to(REPO_ROOT).as_posix()
                    print(f"[CACHE-HIT] {rel_html} -> {rel_pdf}")
                else:
                    shutil.copy2(cache_pdf, target_pdf)
            else:
                pending.append((html_path, target_pdf, digest))

        if args.prune_cache:
            stale_keys = [k for k in manifest_entries if k not in active_keys]
            if stale_keys:
                cache_updated = True
                for k in stale_keys:
                    old_rel = manifest_entries[k].get("cache_file", "")
                    if old_rel and not args.dry_run:
                        old_path = cache_dir / old_rel
                        if old_path.is_file():
                            try:
                                old_path.unlink()
                            except OSError:
                                pass
                    if not args.dry_run:
                        manifest_entries.pop(k, None)
                print(f"[INFO] Entradas antiguas de caché limpiadas: {len(stale_keys)}")
    else:
        for html_path, target_pdf in selected:
            if needs_export_mtime(html_path, target_pdf, force=args.force):
                pending.append((html_path, target_pdf, ""))
            else:
                up_to_date += 1

    print(
        f"[INFO] HTML evaluados: {len(selected)} | Exámenes omitidos: {skipped_exams} "
        f"| Sin PDF previo omitidos: {skipped_missing_pair} | Pendientes: {len(pending)} "
        f"| Caché: {from_cache} | Al día: {up_to_date}"
    )

    if args.dry_run:
        for html_path, target_pdf, _ in pending:
            rel_html = html_path.relative_to(REPO_ROOT).as_posix()
            rel_pdf = target_pdf.relative_to(REPO_ROOT).as_posix()
            print(f"[DRY-RUN] {rel_html} -> {rel_pdf}")
        return 0

    exported = 0
    failed = 0

    if pending:
        engine = detect_engine(args.engine)
        print(f"[INFO] Motor de exportación: {engine}")

        if engine == "playwright":
            succeeded, errors = export_batch_with_playwright(pending, REPO_ROOT, args.browser)
            failed = len(errors)
            for html_path, pdf_path, digest in succeeded:
                exported += 1
                if cache_dir is not None:
                    rel_html = html_path.relative_to(REPO_ROOT).as_posix()
                    rel_cache_file = cache_filename_for(rel_html)
                    dst = cache_dir / rel_cache_file
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(pdf_path, dst)
                    manifest_entries[rel_html] = {"hash": digest, "cache_file": rel_cache_file}
                    cache_updated = True
        else:
            browser_exe = args.browser or find_browser_executable()
            if not browser_exe:
                print(
                    "[ERROR] No se encontró Playwright ni Google Chrome / Microsoft Edge. "
                    "Instala Playwright o pasa la ruta con --browser <ruta>.",
                    file=sys.stderr,
                )
                return 1
            print(f"[INFO] Navegador detectado: {browser_exe}")
            for html_path, pdf_path, digest in pending:
                rel_html = html_path.relative_to(REPO_ROOT).as_posix()
                rel_pdf = pdf_path.relative_to(REPO_ROOT).as_posix()
                print(f"[EXPORTANDO] {rel_html} -> {rel_pdf}")
                ok, err = export_html_with_browser_cli(browser_exe, html_path, pdf_path)
                if ok:
                    exported += 1
                    if cache_dir is not None:
                        rel_cache_file = cache_filename_for(rel_html)
                        dst = cache_dir / rel_cache_file
                        dst.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copy2(pdf_path, dst)
                        manifest_entries[rel_html] = {"hash": digest, "cache_file": rel_cache_file}
                        cache_updated = True
                else:
                    failed += 1
                    print(f"  [ERROR] Falló la exportación de {rel_html}: {err}", file=sys.stderr)

    if cache_dir is not None and cache_updated:
        save_cache_manifest(cache_dir, manifest_entries)

    print(
        f"[RESUMEN] Exportados: {exported} | Recuperados de caché: {from_cache} "
        f"| Al día: {up_to_date} | Errores: {failed}"
    )
    write_github_output(
        {
            "updated": "true" if cache_updated else "false",
            "exported": str(exported),
            "cached": str(from_cache),
            "failed": str(failed),
        }
    )
    return 0 if failed == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
