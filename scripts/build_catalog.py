#!/usr/bin/env python3
"""
Generador automático de catalog.json para el portal de apuntes ETSEIB (UPC).
Usa únicamente la librería estándar de Python (os, pathlib, json, re, urllib.parse, urllib.request, xml.etree.ElementTree).
Soporta:
- Bloque unificado de Teoría (teoria_explicada + teoria_professorat + audios + videos de YouTube)
  agrupado en una fila por tema.
- Fusión HTML+PDF y emparejamiento automático de Exámenes (Enunciado + Solución).
"""

from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_FILE = REPO_ROOT / "catalog.json"
MULTIMEDIA_FILE = REPO_ROOT / "multimedia.json"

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
        "id": "teoria",
        "label": {"ca": "Teoria", "es": "Teoría"},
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
    {
        "id": "multimedia",
        "label": {"ca": "Vídeos i Àudios", "es": "Vídeos y Audios"},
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
    "multimedia.json",
    "readme.md",
    "license",
    "license.md",
    "license.txt",
    ".nojekyll",
    ".gitignore",
    "publicar.bat",
}

DOC_EXTENSIONS = {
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

AUDIO_EXTENSIONS = {
    ".mp3",
    ".m4a",
    ".wav",
    ".ogg",
    ".opus",
    ".aac",
}

ALLOWED_EXTENSIONS = DOC_EXTENSIONS | AUDIO_EXTENSIONS

ACCENT_TRANS = str.maketrans(
    "àáâäèéêëìíîïòóôöùúûüñçÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜÑÇ",
    "aaaaeeeeiiiioooouuuuncAAAAEEEEIIIIOOOOUUUUNC",
)

SOLUTION_TOKEN_RE = re.compile(
    r"(?:^|[\s_\-.])(resueltos?|resolts?|solucions?|soluciones?|solucio|solucion)(?:$|[\s_\-.])",
    flags=re.IGNORECASE,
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
    "estudis", "estadistic", "processos", "capacitat", "recepcio", "fiabilitat",
    "grafics", "introduccio", "millora", "dissenys", "complets", "fraccionals",
    "llibre", "temes", "balanc", "balancos", "unitats", "concentracions",
    "capitol", "objectius", "desenvolupament", "equacions", "quimiques",
    "igualades", "funcio", "versio", "reaccio", "combustio", "sostenibilitat",
    "impacte", "contaminacio", "tractaments", "aigues", "sols", "risc",
    "residus", "propietats", "substancies", "pures", "sistemes", "oberts",
    "cicles", "inversos", "humit", "presentacio", "taules", "solucio",
    "primeres", "activitats", "discrepancia", "analisi", "detallada", "tipus",
    "refredaments", "mescla", "corrents", "buidat", "isotermic", "conceptes",
    "basics", "destudi", "generacio", "dentropia", "formulari", "nova",
    "cinematica", "medi", "continu", "estat", "tensio", "constitutius",
    "elasticitat", "gener", "febrer", "juny", "juliol", "setembre", "novembre",
    "desembre", "exercicis", "resolts", "problemes", "enunciats", "examens",
    "antics", "permutacio", "tardor", "assig", "teledocencia", "qualitat",
}

ES_KEYWORDS = {
    "ejercicios", "resueltos", "resuelto", "resumen", "introduccion",
    "alimentacion", "calculo", "tensiones", "corrientes", "acoplamientos",
    "magneticos", "equivalentes", "potencias", "condensadores", "resonancias",
    "cargas", "lineales", "metodo", "nudos", "distribucion", "transformadores",
    "circuitos", "trifasicos", "trifasico", "monofasico", "fundamentos",
    "termodinamica", "contaminacion", "atmosferica", "suelos", "riesgo",
    "accidental", "residuos", "parte", "solucion", "problemas", "examenes",
    "finales", "enero", "junio", "julio", "redes",
}

PREFIX_SUBGROUP_MAP = {
    "trif": "circuitos_trifasicos",
    "trs": "transformadores",
    "rd": "redes_de_distribucion",
    "monof": "monofasico",
}


def normalize_token(text: str) -> str:
    clean = text.translate(ACCENT_TRANS).lower().strip()
    clean = re.sub(r"[\s\-]+", "_", clean)
    return clean


def natural_sort_key(text: str) -> list:
    norm = text.translate(ACCENT_TRANS).lower()
    return [int(part) if part.isdigit() else part for part in re.split(r"(\d+)", norm)]


def should_ignore_name(name: str, is_root: bool = False) -> bool:
    if not name or name.startswith("_") or name.startswith("."):
        return True
    low = name.lower()
    if low in IGNORED_DIRS:
        return True
    if is_root and low in ROOT_IGNORED_FILES:
        return True
    return False


def encode_rel_url(path: Path) -> str:
    rel_posix = path.relative_to(REPO_ROOT).as_posix()
    encoded = urllib.parse.quote(rel_posix, safe="/")
    return f"./{encoded}"


def map_block(folder_name: str) -> str:
    norm = normalize_token(folder_name)

    if any(k in norm for k in ("multimedia", "audio", "video")):
        return "multimedia"
    if any(k in norm for k in ("teoria", "explicad", "propia", "apunt", "prof", "prfo", "docent", "diapositiv", "slide")):
        return "teoria"
    if any(k in norm for k in ("exam", "exma", "parcial", "final", "reava")):
        return "examenes"
    if any(
        k in norm
        for k in ("exercic", "ejercic", "exeric", "problem", "entregabl", "lliurabl", "practic")
    ):
        return "ejercicios"
    if any(
        k in norm
        for k in ("altre", "otro", "extra", "complement", "taul", "tabla", "formulari", "bibliograf")
    ):
        return "material_extra"
    return "material_extra"


FORMULA_SHEET_TOKENS = ("formulari", "formulario", "chuleta", "taules", "tablas")


def is_formula_sheet(name: str) -> bool:
    norm = normalize_token(name)
    return any(tok in norm for tok in FORMULA_SHEET_TOKENS)


class _HeadingExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.aside_depth = 0
        self.capture_tag: str | None = None
        self.buf: list[str] = []
        self.headings: list[str] = []
        self._seen: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        if t == "aside":
            self.aside_depth += 1
        elif self.aside_depth == 0 and t in ("h2", "h3") and self.capture_tag is None:
            self.capture_tag = t
            self.buf = []

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t == "aside" and self.aside_depth > 0:
            self.aside_depth -= 1
        elif t == self.capture_tag:
            raw = " ".join(self.buf)
            clean = re.sub(r"\s+", " ", raw).strip()
            if clean and len(clean) >= 2:
                norm_key = clean.lower()
                if norm_key not in self._seen:
                    self._seen.add(norm_key)
                    self.headings.append(clean)
            self.capture_tag = None
            self.buf = []

    def handle_data(self, data: str) -> None:
        if self.capture_tag is not None and data:
            self.buf.append(data)


def extract_html_keywords(html_path: Path | None) -> list[str]:
    if html_path is None:
        return []
    try:
        content = html_path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return []
    parser = _HeadingExtractor()
    try:
        parser.feed(content)
        parser.close()
    except Exception:
        return []
    return parser.headings


def load_multimedia_config() -> dict:
    if not MULTIMEDIA_FILE.is_file():
        return {}
    try:
        data = json.loads(MULTIMEDIA_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception as exc:
        print(f"[AVISO] No se pudo leer multimedia.json: {exc}")
        return {}


def parse_exam_key(raw_stem: str) -> tuple[str, bool, str]:
    norm_ascii = raw_stem.translate(ACCENT_TRANS)
    is_sol = bool(SOLUTION_TOKEN_RE.search(norm_ascii))

    cleaned_stem = re.sub(
        r"(?:^|[\s_\-.]+)(resueltos?|resolts?|solucions?|soluciones?|solucio|solucion)(?=$|[\s_\-.]+)",
        " ",
        raw_stem.strip(),
        flags=re.IGNORECASE,
    )
    cleaned_stem = re.sub(r"^[\s_\-.]+|[\s_\-.]+$", "", cleaned_stem)
    cleaned_stem = re.sub(r"[\s_]+", " ", cleaned_stem).strip() or raw_stem.strip()

    base_key = re.sub(r"[^a-z0-9]+", "_", cleaned_stem.translate(ACCENT_TRANS).lower()).strip("_")
    return base_key, is_sol, cleaned_stem


def detect_kind_tag(block_id: str, rel_parts_in_subject: tuple[str, ...], stem: str) -> str | None:
    if block_id not in ("ejercicios", "examenes"):
        return None

    joined = " ".join(normalize_token(p) for p in (*rel_parts_in_subject, stem))

    if block_id == "ejercicios" and any(k in joined for k in ("entregabl", "lliurabl")):
        return "entregables"

    if any(k in joined for k in ("resolt", "resuelt", "solucio", "solucion")):
        return "resueltos"

    return "enunciados"


def format_word_token(word: str, capitalize_word: bool) -> str:
    if not word:
        return word

    stripped_punct = word.strip("()[]{}:.,-")
    low_clean = stripped_punct.lower()

    if low_clean in KNOWN_ACRONYMS:
        replacement = KNOWN_ACRONYMS[low_clean]
        idx = word.lower().find(low_clean)
        if idx >= 0:
            return word[:idx] + replacement + word[idx + len(low_clean) :]

    if re.match(r"^t\d+$", low_clean):
        return word.upper()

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
    text = raw_stem.strip()

    m_t = re.match(r"^[tT](\d+)[_-](.+)$", text)
    if m_t:
        rest = humanize_title(m_t.group(2))
        return f"T{m_t.group(1)} · {rest}"

    text = text.replace("_", " ")
    text = re.sub(r"\b(parte|part)(\d+)\b", r"\1 \2", text, flags=re.IGNORECASE)
    text = re.sub(r"\s+", " ", text).strip()

    words = text.split(" ")
    out = []
    cap_next = True

    for i, w in enumerate(words):
        formatted = format_word_token(w, cap_next)
        out.append(formatted)

        if w in ("-", "–", "—", ":", "·") or w.endswith(":"):
            cap_next = True
        elif (
            i >= 1
            and w.isdigit()
            and normalize_token(words[i - 1]) in ("tema", "t", "capitol", "bloque", "bloc")
        ):
            cap_next = True
        else:
            cap_next = False

    return " ".join(out)


def humanize_group_segment(seg: str) -> str:
    s = seg.strip()
    m_years = re.match(r"^(20\d{2})[_-](20\d{2})$", s)
    if m_years:
        return f"{m_years.group(1)}–{m_years.group(2)}"

    m_t = re.match(r"^[tT](\d+)[_-](.+)$", s)
    if m_t:
        rest = humanize_title(m_t.group(2))
        return f"T{m_t.group(1)} · {rest}"

    m_tema = re.match(r"^tema[_-](\d+)[_-](.+)$", s, flags=re.IGNORECASE)
    if m_tema:
        rest = humanize_title(m_tema.group(2))
        return f"Tema {m_tema.group(1)} · {rest}"

    return humanize_title(s)


def score_language_from_text(text: str) -> str | None:
    if any(ch in text for ch in ("à", "À", "è", "È", "ò", "Ò", "ç", "Ç", "ï", "Ï", "l·l")):
        return "CA"
    if "ñ" in text or "Ñ" in text:
        return "ES"

    norm = text.translate(ACCENT_TRANS).lower()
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
    if html_file is not None:
        html_lang = detect_html_lang(html_file)
        if html_lang:
            return html_lang

    by_name = score_language_from_text(raw_stem)
    if by_name:
        return by_name

    if inner_dirs:
        by_parent = score_language_from_text(inner_dirs[-1])
        if by_parent:
            return by_parent

    return None


def find_subject_dir(aliases: list[str]) -> Path | None:
    normalized_aliases = {normalize_token(a) for a in aliases}
    for entry in sorted(REPO_ROOT.iterdir(), key=lambda p: p.name.lower()):
        if not entry.is_dir() or should_ignore_name(entry.name, is_root=True):
            continue
        if normalize_token(entry.name) in normalized_aliases:
            return entry
    return None


# ---------------------------------------------------------------------------
# Lógica específica del bloque unificado TEORÍA (1 fila por tema)
# ---------------------------------------------------------------------------

def classify_theory_source(rel_parts_in_teoria: tuple[str, ...]) -> tuple[str, tuple[str, ...]]:
    """
    Devuelve (sub_kind, inner_dirs_after_subkind) donde sub_kind es:
    'explicada' | 'professorat' | 'audios'
    """
    if not rel_parts_in_teoria:
        return "professorat", ()

    first = normalize_token(rel_parts_in_teoria[0])
    if any(k in first for k in ("explicad", "propia", "apunt")):
        return "explicada", rel_parts_in_teoria[1:]
    if "audio" in first:
        return "audios", rel_parts_in_teoria[1:]
    if any(k in first for k in ("prof", "prfo", "docent", "diapositiv", "slide")):
        return "professorat", rel_parts_in_teoria[1:]

    return "professorat", rel_parts_in_teoria


def extract_topic_identity(text: str, inner_dirs: tuple[str, ...] = ()) -> tuple[str, str | None, tuple]:
    """
    Extrae (topic_key, subgroup_id_or_None, sort_key) a partir de carpetas o nombre de archivo/vídeo.
    """
    candidates = [*inner_dirs, text]

    # 1) Prefijos de asignaturas con bloques paralelos (Electrotècnia: Trif_1, TRs_1, RD_1, Monof_1)
    for cand in reversed(candidates):
        ascii_cand = cand.translate(ACCENT_TRANS)
        m_pref = re.match(r"^(trif|trs|rd|monof)[_.\s-]*(\d+)", ascii_cand, flags=re.IGNORECASE)
        if m_pref:
            prefix = m_pref.group(1).lower()
            num = int(m_pref.group(2))
            subgroup_id = PREFIX_SUBGROUP_MAP[prefix]
            return f"{prefix}_{num}", subgroup_id, (0, num, natural_sort_key(cand))

    # 2) Patrón estándar: Tema X, T.X, tX, Teoria_tX, Capitol X
    topic_re = re.compile(
        r"(?:^|[\s_\-.])(?:tema|teoria[_.\s-]*t|t|cap[ií]tol)[_.\s-]*(\d+)(?=$|[\s_\-.])",
        flags=re.IGNORECASE,
    )
    for cand in candidates:
        ascii_cand = cand.translate(ACCENT_TRANS)
        m_top = topic_re.search(ascii_cand)
        if m_top:
            num = int(m_top.group(1))
            return f"tema_{num}", None, (0, num, natural_sort_key(cand))

    # 3) Sin número de tema (ej. Presentación, Formulari, Altres)
    norm_fallback = re.sub(r"[^a-z0-9]+", "_", text.translate(ACCENT_TRANS).lower()).strip("_")
    subgroup_id = None
    if inner_dirs and normalize_token(inner_dirs[0]) in ("altres", "otros", "extra", "general"):
        subgroup_id = "altres"
    return f"extra_{norm_fallback}", subgroup_id, (1, 0, natural_sort_key(text))


def clean_topic_display_title(raw_stem: str, fallback_folder: str | None = None) -> str:
    # Quitar sufijos tipo _resumen / _resum solo para el título de fila
    cleaned = re.sub(r"[\s_-]*(resumen|resum)$", "", raw_stem.strip(), flags=re.IGNORECASE).strip()
    if not cleaned:
        cleaned = raw_stem.strip()
    title = humanize_title(cleaned)

    # Si el título queda muy corto tipo "Teoria T3 1" y hay carpeta padre más descriptiva, usar la carpeta
    if fallback_folder and re.match(r"^(teoria\s+)?t\d+([_\s.]\d+)?$", cleaned.translate(ACCENT_TRANS), flags=re.IGNORECASE):
        return humanize_group_segment(fallback_folder)

    return title


def extract_youtube_video_id(url: str) -> str | None:
    url = url.strip()
    patterns = [
        r"(?:youtu\.be/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/watch\?.*?[&?]v=|youtube\.com/watch\?v=)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/embed/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/shorts/)([A-Za-z0-9_-]{11})",
    ]
    for pat in patterns:
        m = re.search(pat, url)
        if m:
            return m.group(1)
    return None


def extract_youtube_playlist_id(url: str) -> str | None:
    m = re.search(r"[?&]list=([A-Za-z0-9_-]+)", url.strip())
    return m.group(1) if m else None


def _extract_videos_from_playlist_html(playlist_id: str) -> list[dict]:
    """
    Fallback para playlists con vídeos 'Ocultos / No listados' (que no salen en el feed XML).
    Extrae videoId y título desde ytInitialData en la página de la playlist.
    """
    page_url = f"https://www.youtube.com/playlist?list={urllib.parse.quote(playlist_id)}"
    req = urllib.request.Request(
        page_url,
        headers={
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            ),
            "Accept-Language": "es-ES,es;q=0.9,ca;q=0.8,en;q=0.7",
            "Cookie": "CONSENT=PENDING+987; SOCS=CAESHAgBEhJnd3NfMjAyMzA4MTAtMF9SQzIaAmVzIAEaBgiA_LyaBg",
        },
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode("utf-8", errors="ignore")

    m_data = re.search(r"(?:var\s+ytInitialData|window\[[\"']ytInitialData[\"']\])\s*=\s*(\{)", html)
    if not m_data:
        return []

    data, _ = json.JSONDecoder().raw_decode(html, m_data.start(1))
    out: list[dict] = []
    seen: set[str] = set()

    def walk(node: object) -> None:
        if isinstance(node, dict):
            renderer = node.get("playlistVideoRenderer")
            if isinstance(renderer, dict):
                vid = renderer.get("videoId")
                title_obj = renderer.get("title") or {}
                runs = title_obj.get("runs") or []
                title = (
                    "".join(r.get("text", "") for r in runs).strip()
                    or title_obj.get("simpleText", "").strip()
                    or f"Vídeo {vid}"
                )
                if vid and vid not in seen:
                    seen.add(vid)
                    out.append(
                        {
                            "title": title,
                            "url": f"https://www.youtube.com/watch?v={vid}",
                            "videoId": vid,
                        }
                    )
                return

            lockup = node.get("lockupViewModel")
            if isinstance(lockup, dict):
                vid = lockup.get("contentId")
                if not vid:
                    vid = (
                        lockup.get("rendererContext", {})
                        .get("commandContext", {})
                        .get("onTap", {})
                        .get("innertubeCommand", {})
                        .get("watchEndpoint", {})
                        .get("videoId")
                    )
                meta = lockup.get("metadata", {}).get("lockupMetadataViewModel", {})
                title = (meta.get("title") or {}).get("content", "").strip() or f"Vídeo {vid}"
                if vid and len(vid) == 11 and vid not in seen:
                    seen.add(vid)
                    out.append(
                        {
                            "title": title,
                            "url": f"https://www.youtube.com/watch?v={vid}",
                            "videoId": vid,
                        }
                    )
                return

            for val in node.values():
                walk(val)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(data)
    return out


def fetch_playlist_videos(playlist_id: str) -> list[dict]:
    """
    Lee los vídeos de una playlist pública u oculta de YouTube sin necesidad de API key.
    Prueba primero el feed XML y, si viene vacío (p. ej. vídeos ocultos), parsea la página HTML.
    """
    feed_url = f"https://www.youtube.com/feeds/videos.xml?playlist_id={urllib.parse.quote(playlist_id)}"
    try:
        req = urllib.request.Request(
            feed_url,
            headers={"User-Agent": "Mozilla/5.0 (compatible; ETSEIB-Portal/1.0)"},
        )
        with urllib.request.urlopen(req, timeout=6) as resp:
            xml_bytes = resp.read()
        root = ET.fromstring(xml_bytes)
        ns = {
            "atom": "http://www.w3.org/2005/Atom",
            "yt": "http://www.youtube.com/xml/schemas/2015",
        }
        out = []
        for entry in root.findall("atom:entry", ns):
            title_el = entry.find("atom:title", ns)
            vid_el = entry.find("yt:videoId", ns)
            if vid_el is not None and vid_el.text:
                vid = vid_el.text.strip()
                title = title_el.text.strip() if (title_el is not None and title_el.text) else f"Vídeo {vid}"
                out.append(
                    {
                        "title": title,
                        "url": f"https://www.youtube.com/watch?v={vid}",
                        "videoId": vid,
                    }
                )
        if out:
            return out
    except Exception as exc:
        print(f"[AVISO] No se pudo leer el feed XML de la playlist {playlist_id}: {exc}")

    try:
        return _extract_videos_from_playlist_html(playlist_id)
    except Exception as exc:
        print(f"[AVISO] No se pudo leer la playlist de YouTube {playlist_id}: {exc}")
        return []


def load_theory_videos(teoria_dirs: list[Path]) -> list[dict]:
    """
    Lee archivos videos.txt dentro de teoria/ (o asignaturas).
    Soporta:
      - playlist: https://www.youtube.com/playlist?list=...
      - Tema 1 | https://youtu.be/...
      - Tema 1 | Título del vídeo | https://youtu.be/...
      - https://youtu.be/...
    """
    videos: list[dict] = []
    seen_ids: set[str] = set()

    for tdir in teoria_dirs:
        vfile = tdir / "videos.txt"
        if not vfile.is_file():
            continue
        try:
            lines = vfile.read_text(encoding="utf-8").splitlines()
        except OSError:
            continue

        for raw_line in lines:
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue

            if line.lower().startswith("playlist:") or "youtube.com/playlist" in line:
                pl_id = extract_youtube_playlist_id(line)
                if pl_id:
                    for v in fetch_playlist_videos(pl_id):
                        if v["videoId"] not in seen_ids:
                            seen_ids.add(v["videoId"])
                            videos.append({"hint": v["title"], **v})
                continue

            parts = [p.strip() for p in line.split("|") if p.strip()]
            if len(parts) == 1:
                url = parts[0]
                vid = extract_youtube_video_id(url)
                if vid and vid not in seen_ids:
                    seen_ids.add(vid)
                    videos.append(
                        {
                            "hint": f"video_{vid}",
                            "title": "Vídeo",
                            "url": url,
                            "videoId": vid,
                        }
                    )
            elif len(parts) == 2:
                hint, url = parts
                vid = extract_youtube_video_id(url)
                if vid and vid not in seen_ids:
                    seen_ids.add(vid)
                    videos.append(
                        {
                            "hint": hint,
                            "title": hint,
                            "url": url,
                            "videoId": vid,
                        }
                    )
            else:
                hint, title, url = parts[0], parts[1], parts[-1]
                vid = extract_youtube_video_id(url)
                if vid and vid not in seen_ids:
                    seen_ids.add(vid)
                    videos.append(
                        {
                            "hint": hint,
                            "title": title,
                            "url": url,
                            "videoId": vid,
                        }
                    )
    return videos


def detect_theory_subblock(inner_dirs: tuple[str, ...]) -> tuple[str, dict] | None:
    """
    Detecta sub-bloques temáticos paralelos (como en Electrotècnia:
    Monofásico, Trifásico, Redes de Distribución, Transformadores).
    """
    norms = [normalize_token(d) for d in inner_dirs]
    if any("redes_de_distribucion" in n or "xarxes" in n for n in norms):
        return "redes_de_distribucion", {"ca": "Xarxes de distribució", "es": "Redes de distribución"}
    if any("transformador" in n for n in norms):
        return "transformadores", {"ca": "Transformadors", "es": "Transformadores"}
    if any("trifasic" in n for n in norms):
        return "trifasico", {"ca": "Trifàsic", "es": "Trifásico"}
    if any("monofasic" in n for n in norms):
        return "monofasico", {"ca": "Monofàsic", "es": "Monofásico"}
    return None


def build_unified_theory_block(
    theory_entries: list[tuple[str, tuple[str, ...], Path]],
    videos_list: list[dict],
    stats: dict,
    subject_id: str = "",
) -> tuple[list[dict], list[dict], list[dict]]:
    """
    Organiza el bloque Teoría en bloques generales:
      1. Teoria Gemini (teoria_explicada)
      2. Teoria professorat (teoria_professorat)
    Los audios sueltos y vídeos se devuelven aparte para el bloque Multimedia,
    mientras que los audios que coinciden por nombre base con un apunte se fusionan
    directamente en la tarjeta del recurso mediante 'audioPath'.
    """
    if not theory_entries and not videos_list:
        return [], [], []

    paired_records: dict[tuple[str, tuple[str, ...], str], dict] = {}
    for sub_kind, inner_dirs, fpath in theory_entries:
        raw_stem = fpath.stem.strip()
        ext = fpath.suffix.lower()
        pkey = (sub_kind, inner_dirs, raw_stem.lower())
        rec = paired_records.get(pkey)
        if rec is None:
            rec = {
                "sub_kind": sub_kind,
                "inner_dirs": inner_dirs,
                "raw_stem": raw_stem,
                "html_file": None,
                "pdf_file": None,
                "audio_file": None,
                "audio_ext": None,
                "other_file": None,
                "other_ext": None,
            }
            paired_records[pkey] = rec

        if ext in (".html", ".htm"):
            rec["html_file"] = fpath
            rec["raw_stem"] = raw_stem
        elif ext == ".pdf":
            rec["pdf_file"] = fpath
        elif ext in AUDIO_EXTENSIONS:
            rec["audio_file"] = fpath
            rec["audio_ext"] = ext.lstrip(".")
        else:
            rec["other_file"] = fpath
            rec["other_ext"] = ext.lstrip(".")

    subblock_order = {
        "monofasico": 1,
        "trifasico": 2,
        "redes_de_distribucion": 3,
        "transformadores": 4,
    }

    buckets: dict[str, list[tuple[tuple[str, ...], dict]]] = {
        "explicada": [],
        "professorat": [],
    }
    audios_items: list[dict] = []
    videos_items: list[dict] = []

    for rec in paired_records.values():
        sub_kind = rec["sub_kind"]
        inner_dirs = rec["inner_dirs"]
        raw_stem = rec["raw_stem"]
        lang = detect_resource_language(rec["html_file"], raw_stem, inner_dirs)

        title = humanize_title(raw_stem)
        context_label = (
            " · ".join(humanize_group_segment(seg) for seg in inner_dirs)
            if inner_dirs
            else None
        )

        is_pure_audio = (
            sub_kind == "audios"
            or (
                rec["html_file"] is None
                and rec["pdf_file"] is None
                and rec["other_file"] is None
                and rec["audio_file"] is not None
            )
        )

        if is_pure_audio:
            aud_path = rec["audio_file"] or rec["other_file"] or rec["pdf_file"] or rec["html_file"]
            if aud_path is None:
                continue
            item: dict = {
                "kind": "audio",
                "title": title,
                "filePath": encode_rel_url(aud_path),
                "ext": rec["audio_ext"] or rec["other_ext"] or "mp3",
                "_stem": raw_stem.lower(),
                "_sort": (natural_sort_key(context_label or ""), natural_sort_key(raw_stem)),
            }
            if context_label:
                item["context"] = context_label
            audios_items.append(item)
            continue

        item = {
            "title": title,
            "lang": lang,
            "_stem": raw_stem.lower(),
            "_sort": (natural_sort_key(context_label or ""), natural_sort_key(raw_stem)),
        }
        if context_label:
            item["context"] = context_label
        if is_formula_sheet(raw_stem):
            item["isFormulaSheet"] = True
        if rec["html_file"] is not None:
            item["htmlPath"] = encode_rel_url(rec["html_file"])
            keywords = extract_html_keywords(rec["html_file"])
            if keywords:
                item["keywords"] = keywords
            stats["html"] += 1
        if rec["pdf_file"] is not None:
            item["pdfPath"] = encode_rel_url(rec["pdf_file"])
        if rec["audio_file"] is not None:
            item["audioPath"] = encode_rel_url(rec["audio_file"])
            item["audioExt"] = rec["audio_ext"]
        if rec["html_file"] is None and rec["pdf_file"] is None and rec["other_file"] is not None:
            item["filePath"] = encode_rel_url(rec["other_file"])
            item["ext"] = rec["other_ext"]

        buckets[sub_kind].append((inner_dirs, item))
        stats["temas"] += 1
        stats["teoria"] += 1
        stats["total"] += 1

    # Emparejar audios de subcarpetas audios/ con el mismo nombre base que un apunte de Teoria
    by_stem: dict[str, dict] = {}
    for _, ex_item in buckets["explicada"]:
        st = ex_item.pop("_stem", None)
        if st:
            by_stem[st] = ex_item
    for _, pr_item in buckets["professorat"]:
        st = pr_item.pop("_stem", None)
        if st and st not in by_stem:
            by_stem[st] = pr_item

    remaining_audios: list[dict] = []
    for aud in audios_items:
        st = aud.pop("_stem", None)
        if st and st in by_stem and "audioPath" not in by_stem[st]:
            by_stem[st]["audioPath"] = aud["filePath"]
            by_stem[st]["audioExt"] = aud["ext"]
        else:
            remaining_audios.append(aud)
    audios_items = remaining_audios

    for vid in videos_list:
        videos_items.append(
            {
                "kind": "video",
                "title": vid["title"],
                "url": vid["url"],
                "videoId": vid["videoId"],
                "_sort": natural_sort_key(vid["title"]),
            }
        )

    def build_parent_block(
        base_id: str,
        base_title: dict,
        entries: list[tuple[tuple[str, ...], dict]],
        use_electrotecnia_children: bool,
        use_folder_children: bool,
    ) -> dict | None:
        if not entries:
            return None

        if use_electrotecnia_children:
            children_map: dict[str, dict] = {}
            for inner_dirs, item in entries:
                sb = detect_theory_subblock(inner_dirs)
                if sb is not None:
                    sb_id, sb_label = sb
                    pri = subblock_order.get(sb_id, 99)
                else:
                    sb_id, sb_label = "general", {"ca": "General", "es": "General"}
                    pri = 0
                ch = children_map.get(sb_id)
                if ch is None:
                    ch = {
                        "id": f"{base_id}::{sb_id}",
                        "title": sb_label,
                        "sort_key": (pri, sb_id),
                        "items": [],
                    }
                    children_map[sb_id] = ch
                # Si ya está agrupado en su subbloque, limpiamos contexto redundante si coincide
                ch["items"].append(item)

            ordered_children = []
            for ch in sorted(children_map.values(), key=lambda c: c["sort_key"]):
                ch["items"].sort(key=lambda it: it.pop("_sort"))
                ordered_children.append(
                    {
                        "id": ch["id"],
                        "title": ch["title"],
                        "items": ch["items"],
                    }
                )
            return {
                "id": base_id,
                "title": base_title,
                "items": [],
                "children": ordered_children,
            }

        if use_folder_children:
            children_map = {}
            for inner_dirs, item in entries:
                if inner_dirs:
                    folder_seg = inner_dirs[0]
                    ch_id = normalize_token(folder_seg)
                    ch_title = humanize_group_segment(folder_seg)
                    pri = 1
                    # Si hay subcarpeta extra (ej. Material Complementari), dejar solo esa como contexto
                    if len(inner_dirs) > 1:
                        item["context"] = " · ".join(humanize_group_segment(s) for s in inner_dirs[1:])
                    else:
                        item.pop("context", None)
                else:
                    ch_id = "general"
                    ch_title = "General"
                    pri = 0

                ch = children_map.get(ch_id)
                if ch is None:
                    ch = {
                        "id": f"{base_id}::{ch_id}",
                        "title": ch_title,
                        "sort_key": (pri, natural_sort_key(ch_title)),
                        "items": [],
                    }
                    children_map[ch_id] = ch
                ch["items"].append(item)

            ordered_children = []
            for ch in sorted(children_map.values(), key=lambda c: c["sort_key"]):
                ch["items"].sort(key=lambda it: it.pop("_sort"))
                ordered_children.append(
                    {
                        "id": ch["id"],
                        "title": ch["title"],
                        "items": ch["items"],
                    }
                )
            return {
                "id": base_id,
                "title": base_title,
                "items": [],
                "children": ordered_children,
            }

        flat_items = [item for _, item in entries]
        flat_items.sort(key=lambda it: it.pop("_sort"))
        return {
            "id": base_id,
            "title": base_title,
            "items": flat_items,
        }

    ordered_subgroups = []

    expl_block = build_parent_block(
        "teoria_explicada",
        {"ca": "Teoria Gemini", "es": "Teoría Gemini"},
        buckets["explicada"],
        use_electrotecnia_children=(subject_id == "electrotecnia"),
        use_folder_children=False,
    )
    if expl_block:
        ordered_subgroups.append(expl_block)

    prof_block = build_parent_block(
        "teoria_professorat",
        {"ca": "Teoria professorat", "es": "Teoría profesorado"},
        buckets["professorat"],
        use_electrotecnia_children=(subject_id == "electrotecnia"),
        use_folder_children=(subject_id == "tsm"),
    )
    if prof_block:
        ordered_subgroups.append(prof_block)

    if audios_items:
        audios_items.sort(key=lambda it: it.pop("_sort"))
    if videos_items:
        videos_items.sort(key=lambda it: it.pop("_sort"))

    return ordered_subgroups, audios_items, videos_items


# ---------------------------------------------------------------------------
# Escaneo principal de asignatura
# ---------------------------------------------------------------------------

def normalize_subject_multimedia(raw_cfg: dict | None) -> dict:
    cfg = raw_cfg if isinstance(raw_cfg, dict) else {}
    playlist_url = str(cfg.get("youtubePlaylistUrl") or "").strip()
    playlist_id = extract_youtube_playlist_id(playlist_url) if playlist_url else None

    videos_out: list[dict] = []
    seen_ids: set[str] = set()
    raw_videos = cfg.get("videos")
    if isinstance(raw_videos, list):
        for entry in raw_videos:
            if isinstance(entry, str):
                url = entry.strip()
                title = ""
            elif isinstance(entry, dict):
                url = str(entry.get("url") or "").strip()
                title = str(entry.get("title") or "").strip()
            else:
                continue
            vid = extract_youtube_video_id(url)
            if vid and vid not in seen_ids:
                seen_ids.add(vid)
                videos_out.append(
                    {
                        "kind": "video",
                        "title": title or f"Vídeo {vid}",
                        "url": url,
                        "videoId": vid,
                    }
                )

    return {
        "youtubePlaylistUrl": playlist_url,
        "youtubePlaylistId": playlist_id,
        "videos": videos_out,
    }


def scan_subject(subject_cfg: dict, multimedia_cfg: dict | None = None) -> dict:
    subj_dir = find_subject_dir(subject_cfg["aliases"])
    subj_multimedia = normalize_subject_multimedia(multimedia_cfg)

    blocks_out: dict[str, list[dict]] = {b["id"]: [] for b in BLOCKS_META}
    stats = {
        "total": 0,
        "teoria": 0,
        "temas": 0,
        "ejercicios": 0,
        "examenes": 0,
        "material_extra": 0,
        "multimedia": 0,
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
            "multimedia": subj_multimedia,
            "stats": stats,
            "blocks": blocks_out,
        }

    grouped_files: dict[tuple[str, str, tuple[str, ...]], dict[str, dict]] = {}
    block_top_dirs: dict[str, set[str]] = {b["id"]: set() for b in BLOCKS_META}

    theory_entries: list[tuple[str, tuple[str, ...], Path]] = []
    theory_dirs: list[Path] = []
    loose_multimedia_audios: list[dict] = []

    for root, dirs, files in os.walk(subj_dir):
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

        if block_id == "teoria" and len(rel_parts) == 1:
            theory_dirs.append(root_path)

        for fname in sorted(files, key=natural_sort_key):
            if should_ignore_name(fname, is_root=False):
                continue
            fpath = root_path / fname
            ext = fpath.suffix.lower()
            if ext not in ALLOWED_EXTENSIONS:
                continue

            if block_id == "teoria":
                if normalize_token(top_block_dir) == "teoria":
                    sub_kind, sub_inner = classify_theory_source(inner_dirs)
                else:
                    sub_kind, sub_inner = classify_theory_source((top_block_dir, *inner_dirs))
                theory_entries.append((sub_kind, sub_inner, fpath))
                continue

            if block_id == "multimedia":
                if ext in AUDIO_EXTENSIONS:
                    context_label = (
                        " · ".join(humanize_group_segment(seg) for seg in inner_dirs)
                        if inner_dirs
                        else None
                    )
                    aud_item: dict = {
                        "kind": "audio",
                        "title": humanize_title(fpath.stem.strip()),
                        "filePath": encode_rel_url(fpath),
                        "ext": ext.lstrip("."),
                        "_sort": (natural_sort_key(context_label or ""), natural_sort_key(fpath.stem.strip())),
                    }
                    if context_label:
                        aud_item["context"] = context_label
                    loose_multimedia_audios.append(aud_item)
                continue

            raw_stem = fpath.stem.strip()
            if top_block_dir:
                block_top_dirs[block_id].add(top_block_dir)

            folder_bucket = grouped_files.setdefault((block_id, top_block_dir, inner_dirs), {})

            if block_id == "examenes" and ext in (".pdf", ".html", ".htm"):
                exam_key, is_sol, cleaned_stem = parse_exam_key(raw_stem)
                entry = folder_bucket.get(exam_key)
                if entry is None:
                    entry = {
                        "raw_stem": cleaned_stem,
                        "html_file": None,
                        "pdf_file": None,
                        "audio_file": None,
                        "audio_ext": None,
                        "statement_file": None,
                        "solution_file": None,
                        "other_file": None,
                        "other_ext": None,
                    }
                    folder_bucket[exam_key] = entry

                if is_sol:
                    entry["solution_file"] = fpath
                else:
                    entry["statement_file"] = fpath
                    entry["raw_stem"] = raw_stem
                continue

            pair_key = raw_stem.lower()
            entry = folder_bucket.get(pair_key)
            if entry is None:
                entry = {
                    "raw_stem": raw_stem,
                    "html_file": None,
                    "pdf_file": None,
                    "audio_file": None,
                    "audio_ext": None,
                    "statement_file": None,
                    "solution_file": None,
                    "other_file": None,
                    "other_ext": None,
                }
                folder_bucket[pair_key] = entry

            if ext in (".html", ".htm"):
                entry["html_file"] = fpath
                entry["raw_stem"] = raw_stem
            elif ext == ".pdf":
                entry["pdf_file"] = fpath
            elif ext in AUDIO_EXTENSIONS:
                entry["audio_file"] = fpath
                entry["audio_ext"] = ext.lstrip(".")
            else:
                entry["other_file"] = fpath
                entry["other_ext"] = ext.lstrip(".")

    # Construir bloque unificado de Teoría
    theory_videos = load_theory_videos(theory_dirs)
    blocks_out["teoria"], theory_loose_audios, theory_video_items = build_unified_theory_block(
        theory_entries, theory_videos, stats, subject_id=subject_cfg["id"]
    )
    loose_multimedia_audios.extend(theory_loose_audios)

    # Construir el resto de bloques estándar
    for block_meta in BLOCKS_META:
        b_id = block_meta["id"]
        if b_id in ("teoria", "multimedia"):
            continue

        multiple_top_dirs = len(block_top_dirs[b_id]) > 1
        block_buckets = [
            (top_dir, inner_dirs, items_map)
            for (blk, top_dir, inner_dirs), items_map in grouped_files.items()
            if blk == b_id and items_map
        ]

        if not block_buckets:
            continue

        all_single_self_named = (
            not multiple_top_dirs
            and len(block_buckets) > 0
            and all(
                len(inner_dirs) == 1
                and len(items_map) == 1
                and normalize_token(inner_dirs[0])
                == normalize_token(next(iter(items_map.values()))["raw_stem"])
                for (_, inner_dirs, items_map) in block_buckets
            )
        )

        single_generic_exercicis = (
            b_id == "ejercicios"
            and not multiple_top_dirs
            and len(block_buckets) == 1
            and block_buckets[0][1] in (("resolts",), ("resueltos",))
        )

        merged_subgroups: dict[str, dict] = {}

        for top_dir, inner_dirs, items_map in block_buckets:
            if all_single_self_named or single_generic_exercicis:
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
                norm_g = normalize_token(group_key)
                if group_key == "__root__":
                    priority = 0
                elif b_id == "examenes" and "2022" in norm_g:
                    priority = 1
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
                audio_file: Path | None = rec.get("audio_file")
                statement_file: Path | None = rec["statement_file"]
                solution_file: Path | None = rec["solution_file"]
                other_file: Path | None = rec["other_file"]

                # Si es un audio suelto sin HTML/PDF homónimo, enviarlo al bloque Multimedia
                if (
                    audio_file is not None
                    and html_file is None
                    and pdf_file is None
                    and statement_file is None
                    and solution_file is None
                    and other_file is None
                ):
                    context_label = (
                        " · ".join(humanize_group_segment(seg) for seg in rel_context)
                        if rel_context
                        else None
                    )
                    aud_item = {
                        "kind": "audio",
                        "title": humanize_title(raw_stem),
                        "filePath": encode_rel_url(audio_file),
                        "ext": rec.get("audio_ext") or "mp3",
                        "_sort": (natural_sort_key(context_label or ""), natural_sort_key(raw_stem)),
                    }
                    if context_label:
                        aud_item["context"] = context_label
                    loose_multimedia_audios.append(aud_item)
                    continue

                item: dict = {
                    "title": humanize_title(raw_stem),
                    "lang": detect_resource_language(html_file, raw_stem, inner_dirs),
                }
                if is_formula_sheet(raw_stem):
                    item["isFormulaSheet"] = True

                if statement_file is not None or solution_file is not None:
                    if statement_file is not None and solution_file is not None:
                        item["statementPath"] = encode_rel_url(statement_file)
                        item["solutionPath"] = encode_rel_url(solution_file)
                        item["tag"] = "resueltos"
                    elif statement_file is not None:
                        item["pdfPath"] = encode_rel_url(statement_file)
                        item["tag"] = "enunciados"
                    elif solution_file is not None:
                        item["solutionPath"] = encode_rel_url(solution_file)
                        item["tag"] = "resueltos"
                else:
                    tag = detect_kind_tag(b_id, rel_context, raw_stem)
                    if tag:
                        item["tag"] = tag

                    if html_file is not None:
                        item["htmlPath"] = encode_rel_url(html_file)
                        keywords = extract_html_keywords(html_file)
                        if keywords:
                            item["keywords"] = keywords
                        stats["html"] += 1
                    if pdf_file is not None:
                        item["pdfPath"] = encode_rel_url(pdf_file)
                    if html_file is None and pdf_file is None and other_file is not None:
                        item["filePath"] = encode_rel_url(other_file)
                        item["ext"] = rec["other_ext"]

                if audio_file is not None:
                    item["audioPath"] = encode_rel_url(audio_file)
                    item["audioExt"] = rec.get("audio_ext") or "mp3"

                item["_sort"] = natural_sort_key(raw_stem)
                sg["items"].append(item)

                stats[b_id] += 1
                stats["total"] += 1

        has_named_subgroups = any(sg["title"] is not None for sg in merged_subgroups.values())
        ordered_subgroups = []
        for sg in sorted(merged_subgroups.values(), key=lambda g: g["sort_key"]):
            if not sg["items"]:
                continue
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

    # Construir bloque Multimedia (audios sueltos + vídeos de multimedia.json / videos.txt)
    multimedia_subgroups: list[dict] = []
    all_videos: list[dict] = []
    seen_vid_ids: set[str] = set()
    for v in (*subj_multimedia["videos"], *theory_video_items):
        vid_id = v.get("videoId")
        if vid_id and vid_id not in seen_vid_ids:
            seen_vid_ids.add(vid_id)
            all_videos.append(v)

    if all_videos:
        multimedia_subgroups.append(
            {
                "id": "videos",
                "title": {"ca": "Vídeos", "es": "Vídeos"},
                "items": all_videos,
            }
        )
        stats["multimedia"] += len(all_videos)
        stats["total"] += len(all_videos)

    if loose_multimedia_audios:
        for aud in loose_multimedia_audios:
            if "_sort" not in aud:
                aud["_sort"] = (natural_sort_key(aud.get("context", "")), natural_sort_key(aud["title"]))
        loose_multimedia_audios.sort(key=lambda it: it.pop("_sort"))
        multimedia_subgroups.append(
            {
                "id": "audios",
                "title": {"ca": "Àudios", "es": "Audios"},
                "items": loose_multimedia_audios,
            }
        )
        stats["multimedia"] += len(loose_multimedia_audios)
        stats["total"] += len(loose_multimedia_audios)

    blocks_out["multimedia"] = multimedia_subgroups

    return {
        "id": subject_cfg["id"],
        "code": subject_cfg["code"],
        "accent": subject_cfg["accent"],
        "folder": subj_dir.name,
        "available": stats["total"] > 0 or bool(subj_multimedia["youtubePlaylistId"]),
        "name": subject_cfg["name"],
        "multimedia": subj_multimedia,
        "stats": stats,
        "blocks": blocks_out,
    }


def build_catalog() -> dict:
    multimedia_map = load_multimedia_config()
    subjects_data = [
        scan_subject(cfg, multimedia_map.get(cfg["id"]))
        for cfg in SUBJECTS_CONFIG
    ]

    totals = {
        "subjects": len(subjects_data),
        "activeSubjects": sum(1 for s in subjects_data if s["available"]),
        "resources": sum(s["stats"]["total"] for s in subjects_data),
        "htmlResources": sum(s["stats"]["html"] for s in subjects_data),
    }

    return {
        "version": "2.0",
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
