#!/usr/bin/env python3
"""
Generador automático de catalog.json para el portal de apuntes ETSEIB (UPC).
Usa únicamente la librería estándar de Python (os, pathlib, json, re, urllib.parse).
"""

import json
import os
from pathlib import Path
import re
import urllib.parse

REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_FILE = REPO_ROOT / "catalog.json"

SUBJECTS_CONFIG = [
    {
        "id": "termodinamica",
        "code": "TERMO",
        "accent": "#ea580c",
        "aliases": ["termodinamica", "termo"],
        "name": {
            "ca": "Termodinàmica",
            "es": "Termodinámica",
        },
    },
    {
        "id": "mmc",
        "code": "MMC",
        "accent": "#2563eb",
        "aliases": ["mmc", "mecanica_medis_continus", "mecanica_medios_continuos"],
        "name": {
            "ca": "MMC — Mecànica dels Medis Continus",
            "es": "MMC — Mecánica de los Medios Continuos",
        },
    },
    {
        "id": "electrotecnia",
        "code": "ELEC",
        "accent": "#d97706",
        "aliases": ["electrotecnia", "electrotecnica"],
        "name": {
            "ca": "Electrotècnia",
            "es": "Electrotecnia",
        },
    },
    {
        "id": "tsm",
        "code": "TSM",
        "accent": "#7c3aed",
        "aliases": ["tsm", "tecnologia_materials", "materiales"],
        "name": {
            "ca": "TSM — Tecnologia i Selecció de Materials",
            "es": "TSM — Tecnología y Selección de Materiales",
        },
    },
    {
        "id": "tmais",
        "code": "TMAiS",
        "accent": "#0f766e",
        "aliases": ["tmais", "tma", "medi_ambient"],
        "name": {
            "ca": "TMAiS — Tecnologia del Medi Ambient i Sostenibilitat",
            "es": "TMAiS — Tecnología del Medio Ambiente y Sostenibilidad",
        },
    },
    {
        "id": "teq",
        "code": "TEQ",
        "accent": "#16a34a",
        "aliases": ["teq", "qualitat", "calidad"],
        "name": {
            "ca": "TEQ — Tècniques Estadístiques de la Qualitat",
            "es": "TEQ — Técnicas Estadísticas de la Calidad",
        },
    },
]

BLOCKS_META = [
    {
        "id": "teoria_explicada",
        "label": {"ca": "Teoria explicada", "es": "Teoría explicada"},
    },
    {
        "id": "teoria_professorat",
        "label": {"ca": "Teoria professorat", "es": "Teoría profesorado"},
    },
    {
        "id": "ejercicios",
        "label": {"ca": "Exercicis i problemes", "es": "Ejercicios y problemas"},
    },
    {
        "id": "examenes",
        "label": {"ca": "Exàmens", "es": "Exámenes"},
    },
    {
        "id": "material_extra",
        "label": {"ca": "Material extra", "es": "Material extra"},
    },
]

IGNORED_DIRS = {
    "_fuentes_latex",
    "scripts_calculo",
    "img",
    "images",
    "assets",
    "scripts",
    ".git",
    ".github",
    "node_modules",
}

ROOT_IGNORED_FILES = {
    "index.html",
    "styles.css",
    "app.js",
    "catalog.json",
    "readme.md",
    "license",
    "license.md",
    "license.txt",
    ".nojekyll",
    ".gitignore",
}

ALLOWED_EXTENSIONS = {
    ".html",
    ".htm",
    ".pdf",
    ".ppt",
    ".pptx",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
}

ACCENT_TRANS = str.maketrans(
    "àáâäèéêëìíîïòóôöùúûüñçÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜÑÇ",
    "aaaaeeeeiiiioooouuuuncAAAAEEEEIIIIOOOOUUUUNC",
)

KNOWN_ACRONYMS = {
    "mmc": "MMC",
    "teq": "TEQ",
    "tmais": "TMAiS",
    "tsm": "TSM",
    "trs": "TRs",
    "rr": "RR",
    "rd": "RD",
    "tma": "TMA",
    "doe": "DOE",
    "dqo": "DQO",
    "dbo": "DBO",
    "ees": "EES",
    "upc": "UPC",
    "etseib": "ETSEIB",
    "xrj": "XRJ",
    "q1": "Q1",
    "q2": "Q2",
    "rsu": "RSU",
    "icqa": "ICQA",
    "bleve": "BLEVE",
    "hazop": "HAZOP",
    "tnt": "TNT",
    "msa": "MSA",
    "aql": "AQL",
    "rql": "RQL",
}

CA_KEYWORDS = {
    "estudis",
    "estadistic",
    "processos",
    "capacitat",
    "recepcio",
    "fiabilitat",
    "grafics",
    "introduccio",
    "millora",
    "dissenys",
    "complets",
    "fraccionals",
    "llibre",
    "temes",
    "balanc",
    "balancos",
    "unitats",
    "concentracions",
    "capitol",
    "objectius",
    "desenvolupament",
    "equacions",
    "quimiques",
    "igualades",
    "funcio",
    "versio",
    "reaccio",
    "combustio",
    "sostenibilitat",
    "impacte",
    "contaminacio",
    "tractaments",
    "aigues",
    "sols",
    "risc",
    "residus",
    "propietats",
    "substancies",
    "pures",
    "sistemes",
    "oberts",
    "cicles",
    "inversos",
    "humit",
    "presentacio",
    "taules",
    "solucio",
    "primeres",
    "activitats",
    "discrepancia",
    "analisi",
    "detallada",
    "tipus",
    "refredaments",
    "mescla",
    "corrents",
    "buidat",
    "isotermic",
    "conceptes",
    "basics",
    "destudi",
    "generacio",
    "dentropia",
    "formulari",
    "nova",
    "cinematica",
    "medi",
    "continu",
    "estat",
    "tensio",
    "constitutius",
    "elasticitat",
    "gener",
    "febrer",
    "juny",
    "juliol",
    "setembre",
    "novembre",
    "desembre",
    "exercicis",
    "resolts",
    "problemes",
    "enunciats",
    "examens",
    "antics",
    "permutacio",
    "tardor",
    "assig",
    "teledocencia",
    "qualitat",
}

ES_KEYWORDS = {
    "ejercicios",
    "resueltos",
    "resuelto",
    "resumen",
    "introduccion",
    "alimentacion",
    "calculo",
    "tensiones",
    "corrientes",
    "acoplamientos",
    "magneticos",
    "equivalentes",
    "potencias",
    "condensadores",
    "resonancias",
    "cargas",
    "lineales",
    "metodo",
    "nudos",
    "distribucion",
    "transformadores",
    "circuitos",
    "trifasicos",
    "trifasico",
    "monofasico",
    "fundamentos",
    "termodinamica",
    "contaminacion",
    "atmosferica",
    "suelos",
    "riesgo",
    "accidental",
    "residuos",
    "parte",
    "solucion",
    "problemas",
    "examenes",
    "finales",
    "enero",
    "junio",
    "julio",
    "redes",
}


def normalize_token(text: str) -> str:
    """Elimina tildes y normaliza separadores para comparaciones tolerantes."""
    clean = text.translate(ACCENT_TRANS).lower().strip()
    clean = re.sub(r"[\s\-]+", "_", clean)
    return clean


def natural_sort_key(text: str) -> list:
    """Clave de ordenación numérica natural (Tema 1, Tema 2... Tema 10)."""
    norm = text.translate(ACCENT_TRANS).lower()
    return [int(part) if part.isdigit() else part for part in re.split(r"(\d+)", norm)]


def should_ignore_name(name: str, is_root: bool = False) -> bool:
    """Determina si una carpeta o archivo debe ignorarse siempre."""
    if not name or name.startswith("_") or name.startswith("."):
        return True
    low = name.lower()
    if low in IGNORED_DIRS:
        return True
    if is_root and low in ROOT_IGNORED_FILES:
        return True
    return False


def encode_rel_url(path: Path) -> str:
    """Devuelve ruta relativa './...' con '/' y codificación URL segura."""
    rel_posix = path.relative_to(REPO_ROOT).as_posix()
    encoded = urllib.parse.quote(rel_posix, safe="/")
    return f"./{encoded}"


def map_block(folder_name: str) -> str:
    """Mapea el nombre de subcarpeta de asignatura a uno de los 5 bloques estándar."""
    norm = normalize_token(folder_name)

    if any(k in norm for k in ("explicad", "propia", "apunt")):
        return "teoria_explicada"
    if any(k in norm for k in ("prof", "prfo", "docent", "diapositiv", "slide")) or norm == "teoria":
        return "teoria_professorat"
    if any(k in norm for k in ("exam", "exma", "parcial", "final", "reava")):
        return "examenes"
    if any(
        k in norm
        for k in (
            "exercic",
            "ejercic",
            "exeric",
            "problem",
            "entregabl",
            "lliurabl",
            "practic",
        )
    ):
        return "ejercicios"
    if any(
        k in norm
        for k in (
            "altre",
            "otro",
            "extra",
            "complement",
            "taul",
            "tabla",
            "formulari",
            "bibliograf",
        )
    ):
        return "material_extra"
    return "material_extra"


def detect_kind_tag(block_id: str, rel_parts_in_subject: tuple[str, ...], stem: str) -> str | None:
    """
    Detecta la etiqueta visual según el bloque y subcarpeta/nombre:
    - ejercicios -> 'entregables' | 'resueltos' | 'enunciados'
    - examenes   -> 'resueltos' | 'enunciados'
    """
    if block_id not in ("ejercicios", "examenes"):
        return None

    joined = " ".join(normalize_token(p) for p in (*rel_parts_in_subject, stem))

    if block_id == "ejercicios" and any(k in joined for k in ("entregabl", "lliurabl")):
        return "entregables"

    if any(k in joined for k in ("resolt", "resuelt", "solucio", "solucion")):
        return "resueltos"

    return "enunciados"


def format_word_token(word: str, capitalize_word: bool) -> str:
    """Formatea una palabra respetando siglas, fórmulas y mayúsculas existentes."""
    if not word:
        return word

    stripped_punct = word.strip("()[]{}:.,-")
    low_clean = stripped_punct.lower()

    if low_clean in KNOWN_ACRONYMS:
        replacement = KNOWN_ACRONYMS[low_clean]
        idx = word.lower().find(low_clean)
        if idx >= 0:
            return word[:idx] + replacement + word[idx + len(low_clean) :]

    # Si ya contiene mayúsculas internas o es código tipo P12, T.3, ExELE..., conservar
    if any(ch.isupper() for ch in word[1:]) or (
        len(word) >= 2 and word[0].isupper() and any(ch.isdigit() for ch in word)
    ):
        return word

    if word[0].isupper():
        return word

    if capitalize_word:
        return word[0].upper() + word[1:]
    return word


def humanize_title(raw_stem: str) -> str:
    """Convierte un nombre base de archivo en un título limpio y legible."""
    text = raw_stem.strip()
    text = text.replace("_", " ")
    # Separar sufijos pegados tipo parte1 -> Parte 1
    text = re.sub(r"\b(parte|part)(\d+)\b", r"\1 \2", text, flags=re.IGNORECASE)
    text = re.sub(r"\s+", " ", text).strip()

    words = text.split(" ")
    out = []
    cap_next = True

    for i, w in enumerate(words):
        formatted = format_word_token(w, cap_next)
        out.append(formatted)

        low_norm = normalize_token(w).strip("_")
        # Capitalizar después de "Tema 8", separadores o inicio
        if w in ("-", "–", "—", ":", "·") or w.endswith(":"):
            cap_next = True
        elif (
            i >= 1
            and w.isdigit()
            and normalize_token(words[i - 1]) in ("tema", "t", "capitol", "bloque", "bloc")
        ):
            cap_next = True
        elif low_norm in ("parte", "part"):
            cap_next = False
        else:
            cap_next = False

    return " ".join(out)


def humanize_group_segment(seg: str) -> str:
    """Convierte un nombre de subcarpeta en un encabezado de subgrupo limpio."""
    s = seg.strip()
    # Rango de años 2022_2026 -> 2022–2026
    m_years = re.match(r"^(20\d{2})[_-](20\d{2})$", s)
    if m_years:
        return f"{m_years.group(1)}–{m_years.group(2)}"

    # Prefijo corto de tema t0_conceptes_basics -> T0 · Conceptes basics
    m_t = re.match(r"^[tT](\d+)[_-](.+)$", s)
    if m_t:
        rest = humanize_title(m_t.group(2))
        return f"T{m_t.group(1)} · {rest}"

    # Prefijo largo tema_3_contaminacion... -> Tema 3 · Contaminacion...
    m_tema = re.match(r"^tema[_-](\d+)[_-](.+)$", s, flags=re.IGNORECASE)
    if m_tema:
        rest = humanize_title(m_tema.group(2))
        return f"Tema {m_tema.group(1)} · {rest}"

    return humanize_title(s)


def score_language_from_text(text: str) -> str | None:
    """Infiere CA o ES por palabras clave presentes en un nombre de archivo o carpeta."""
    # Comprobar caracteres inequívocos primero
    if any(ch in text for ch in ("à", "À", "è", "È", "ò", "Ò", "ç", "Ç", "ï", "Ï", "l·l")):
        return "CA"
    if "ñ" in text or "Ñ" in text:
        return "ES"

    norm = text.translate(ACCENT_TRANS).lower()
    # Separar también números pegados (ej. parte1 -> parte)
    norm_alpha = re.sub(r"\d+", " ", norm)
    tokens = [tok for tok in re.split(r"[^a-z]+", norm_alpha) if tok]

    ca_hits = sum(1 for tok in tokens if tok in CA_KEYWORDS)
    es_hits = sum(1 for tok in tokens if tok in ES_KEYWORDS)

    if ca_hits > es_hits:
        return "CA"
    if es_hits > ca_hits:
        return "ES"
    return None


def detect_html_lang(html_path: Path) -> str | None:
    """Lee únicamente los primeros 500 bytes de un .html para extraer <html lang='...'>."""
    try:
        with open(html_path, "rb") as fh:
            head = fh.read(500).decode("utf-8", errors="ignore")
        match = re.search(r"<html[^>]*\blang\s*=\s*[\"']?([a-zA-Z\-]+)", head, flags=re.IGNORECASE)
        if match:
            code = match.group(1).lower()
            if code.startswith("ca"):
                return "CA"
            if code.startswith("es"):
                return "ES"
            if code.startswith("en"):
                return "EN"
    except OSError:
        return None
    return None


def detect_resource_language(
    html_file: Path | None,
    raw_stem: str,
    inner_dirs: tuple[str, ...],
) -> str | None:
    """Detecta el idioma del recurso ([CA] / [ES] / null)."""
    if html_file is not None:
        html_lang = detect_html_lang(html_file)
        if html_lang:
            return html_lang

    by_name = score_language_from_text(raw_stem)
    if by_name:
        return by_name

    # Si el nombre de archivo es neutro (ej. Tema 1 - P12.pdf), mirar subcarpeta temática inmediata
    if inner_dirs:
        by_parent = score_language_from_text(inner_dirs[-1])
        if by_parent:
            return by_parent

    return None


def find_subject_dir(aliases: list[str]) -> Path | None:
    """Busca la carpeta real de la asignatura en la raíz del repositorio (case-insensitive)."""
    normalized_aliases = {normalize_token(a) for a in aliases}
    for entry in sorted(REPO_ROOT.iterdir(), key=lambda p: p.name.lower()):
        if not entry.is_dir() or should_ignore_name(entry.name, is_root=True):
            continue
        if normalize_token(entry.name) in normalized_aliases:
            return entry
    return None


def scan_subject(subject_cfg: dict) -> dict:
    """Escanea recursivamente una asignatura y construye sus bloques, subgrupos y contadores."""
    subj_dir = find_subject_dir(subject_cfg["aliases"])

    blocks_out: dict[str, list[dict]] = {b["id"]: [] for b in BLOCKS_META}
    stats = {
        "total": 0,
        "temas": 0,
        "teoria_explicada": 0,
        "teoria_professorat": 0,
        "ejercicios": 0,
        "examenes": 0,
        "material_extra": 0,
        "html": 0,
    }

    if subj_dir is None:
        return {
            "id": subject_cfg["id"],
            "code": subject_cfg["code"],
            "accent": subject_cfg["accent"],
            "folder": None,
            "available": False,
            "name": subject_cfg["name"],
            "stats": stats,
            "blocks": blocks_out,
        }

    # Agrupamos primero por carpeta física exacta para fusionar pares HTML + PDF
    # clave: (block_id, top_block_dir, inner_dirs_tuple) -> { norm_stem: record }
    grouped_files: dict[tuple[str, str, tuple[str, ...]], dict[str, dict]] = {}
    block_top_dirs: dict[str, set[str]] = {b["id"]: set() for b in BLOCKS_META}

    for root, dirs, files in os.walk(subj_dir):
        # Filtrar subcarpetas ignoradas in-place para no recorrerlas
        dirs[:] = sorted(
            [d for d in dirs if not should_ignore_name(d, is_root=False)],
            key=natural_sort_key,
        )

        root_path = Path(root)
        rel_parts = root_path.relative_to(subj_dir).parts

        if len(rel_parts) == 0:
            top_block_dir = ""
            block_id = "material_extra"
            inner_dirs: tuple[str, ...] = ()
        else:
            top_block_dir = rel_parts[0]
            block_id = map_block(top_block_dir)
            inner_dirs = tuple(rel_parts[1:])

        for fname in sorted(files, key=natural_sort_key):
            if should_ignore_name(fname, is_root=False):
                continue
            fpath = root_path / fname
            ext = fpath.suffix.lower()
            if ext not in ALLOWED_EXTENSIONS:
                continue

            raw_stem = fpath.stem
            pair_key = raw_stem.strip().lower()

            if top_block_dir:
                block_top_dirs[block_id].add(top_block_dir)

            folder_bucket = grouped_files.setdefault((block_id, top_block_dir, inner_dirs), {})
            entry = folder_bucket.get(pair_key)
            if entry is None:
                entry = {
                    "raw_stem": raw_stem.strip(),
                    "html_file": None,
                    "pdf_file": None,
                    "other_file": None,
                    "other_ext": None,
                }
                folder_bucket[pair_key] = entry

            if ext in (".html", ".htm"):
                entry["html_file"] = fpath
                # Preferir el stem del HTML si difiere en espacios
                entry["raw_stem"] = raw_stem.strip()
            elif ext == ".pdf":
                entry["pdf_file"] = fpath
            else:
                entry["other_file"] = fpath
                entry["other_ext"] = ext.lstrip(".")

    # Construir subgrupos ordenados por cada bloque
    for block_meta in BLOCKS_META:
        b_id = block_meta["id"]
        multiple_top_dirs = len(block_top_dirs[b_id]) > 1

        # Recopilar carpetas pertenecientes a este bloque
        block_buckets = [
            (top_dir, inner_dirs, items_map)
            for (blk, top_dir, inner_dirs), items_map in grouped_files.items()
            if blk == b_id and items_map
        ]

        if not block_buckets:
            continue

        # Detectar si todas las subcarpetas son wrappers 1-a-1 (ej. TEQ/teoria_explicada/tema_8.../tema_8...)
        all_single_self_named = (
            not multiple_top_dirs
            and len(block_buckets) > 0
            and all(
                len(inner_dirs) == 1
                and len(items_map) == 1
                and normalize_token(inner_dirs[0]) == normalize_token(next(iter(items_map.values()))["raw_stem"])
                for (_, inner_dirs, items_map) in block_buckets
            )
        )

        merged_subgroups: dict[str, dict] = {}

        for top_dir, inner_dirs, items_map in block_buckets:
            if all_single_self_named:
                group_segments: tuple[str, ...] = ()
            elif multiple_top_dirs and top_dir:
                group_segments = (top_dir, *inner_dirs)
            else:
                group_segments = inner_dirs

            group_key = "/".join(group_segments) if group_segments else "__root__"
            group_title = (
                " · ".join(humanize_group_segment(seg) for seg in group_segments)
                if group_segments
                else None
            )

            rel_context = (top_dir, *inner_dirs) if top_dir else inner_dirs

            sg = merged_subgroups.get(group_key)
            if sg is None:
                # Priorizar grupos de resueltos antes de enunciados cuando coexisten
                norm_g = normalize_token(group_key)
                if group_key == "__root__":
                    priority = 0
                elif b_id in ("examenes", "ejercicios") and any(
                    k in norm_g for k in ("resolt", "resuelt", "solucio")
                ):
                    priority = 1
                else:
                    priority = 2

                sg = {
                    "id": group_key,
                    "title": group_title,
                    "sort_key": (priority, natural_sort_key(group_title or "")),
                    "items": [],
                }
                merged_subgroups[group_key] = sg

            for pair_key in sorted(items_map.keys(), key=natural_sort_key):
                rec = items_map[pair_key]
                raw_stem = rec["raw_stem"]
                html_file: Path | None = rec["html_file"]
                pdf_file: Path | None = rec["pdf_file"]
                other_file: Path | None = rec["other_file"]

                item: dict = {
                    "title": humanize_title(raw_stem),
                    "lang": detect_resource_language(html_file, raw_stem, inner_dirs),
                }

                tag = detect_kind_tag(b_id, rel_context, raw_stem)
                if tag:
                    item["tag"] = tag

                if html_file is not None:
                    item["htmlPath"] = encode_rel_url(html_file)
                    stats["html"] += 1
                if pdf_file is not None:
                    item["pdfPath"] = encode_rel_url(pdf_file)
                if html_file is None and pdf_file is None and other_file is not None:
                    item["filePath"] = encode_rel_url(other_file)
                    item["ext"] = rec["other_ext"]

                item["_sort"] = natural_sort_key(raw_stem)
                sg["items"].append(item)

                stats[b_id] += 1
                stats["total"] += 1

        # Si hay tanto archivos sueltos (__root__) como subcarpetas con nombre, titular "General" al grupo raíz
        has_named_subgroups = any(sg["title"] is not None for sg in merged_subgroups.values())
        ordered_subgroups = []
        for sg in sorted(merged_subgroups.values(), key=lambda g: g["sort_key"]):
            sg["items"].sort(key=lambda it: it.pop("_sort"))
            title = sg["title"]
            if title is None and has_named_subgroups:
                title = "General"
            ordered_subgroups.append(
                {
                    "id": sg["id"],
                    "title": title,
                    "items": sg["items"],
                }
            )

        blocks_out[b_id] = ordered_subgroups

    stats["temas"] = stats["teoria_explicada"] + stats["teoria_professorat"]

    return {
        "id": subject_cfg["id"],
        "code": subject_cfg["code"],
        "accent": subject_cfg["accent"],
        "folder": subj_dir.name,
        "available": stats["total"] > 0,
        "name": subject_cfg["name"],
        "stats": stats,
        "blocks": blocks_out,
    }


def build_catalog() -> dict:
    """Construye el diccionario completo del catálogo."""
    subjects_data = [scan_subject(cfg) for cfg in SUBJECTS_CONFIG]

    totals = {
        "subjects": len(subjects_data),
        "activeSubjects": sum(1 for s in subjects_data if s["available"]),
        "resources": sum(s["stats"]["total"] for s in subjects_data),
        "htmlResources": sum(s["stats"]["html"] for s in subjects_data),
    }

    return {
        "version": "1.0",
        "school": "ETSEIB (UPC)",
        "totals": totals,
        "blocksMeta": BLOCKS_META,
        "subjects": subjects_data,
    }


def main() -> None:
    catalog = build_catalog()
    with open(OUTPUT_FILE, "w", encoding="utf-8") as fh:
        json.dump(catalog, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    totals = catalog["totals"]
    print(
        f"[OK] catalog.json generado: {totals['resources']} recursos en "
        f"{totals['activeSubjects']}/{totals['subjects']} asignaturas "
        f"({totals['htmlResources']} con versión web HTML)."
    )


if __name__ == "__main__":
    main()
