"""Consistency check for the Recogniser website.

Development-only tool (WEBPLAN 9.7). It reads the three content files under
``website/data/``, the seven HTML pages, the files they reference, and the model
registry in ``backend/model_registry.py``, then reports everything that does not
match the rules the site documents.

The checker is never imported by a page, uses only the Python standard library,
and adds no dependency. Run it from the project root with the project's own
virtual environment:

    .\\venv\\Scripts\\python.exe website\\tools\\check_content.py

Every finding is printed on its own line, and the exit status is 1 when there is
at least one, so the tool can gate a content commit. No finding means exit
status 0. An empty ``updates.json`` or ``releases.json`` is valid: the site
documents both as lists that may hold nothing.

What it deliberately does not do (WEBPLAN 3.7): it never compares
``data/releases.json`` with ``packaging/version.txt``. The two record different
facts and are allowed to differ. At most it notes, informationally, that the
build version is ahead of every recorded release, which is the normal state
during development and never a finding.
"""

from __future__ import annotations

import ast
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

WEBSITE = Path(__file__).resolve().parents[1]
PROJECT = WEBSITE.parent
DATA = WEBSITE / "data"
REGISTRY = PROJECT / "backend" / "model_registry.py"
BUILD_VERSION_FILE = PROJECT / "packaging" / "version.txt"

# The base path the GitHub Pages project site serves the files from. Only
# 404.html uses it, because GitHub Pages serves that page at any depth.
BASE_PATH = "/recogniser-desktop/"

PAGES = (
    "index.html",
    "404.html",
    "models/index.html",
    "models/model.html",
    "updates/index.html",
    "updates/article.html",
    "download/index.html",
)
# Pages that build their content in the browser, so each carries a noscript
# fallback. 404.html is static and has none.
RENDERED_PAGES = tuple(page for page in PAGES if page != "404.html")

MODEL_TEXT_FIELDS = (
    "task",
    "summary",
    "architecture",
    "dataset",
    "inputSize",
    "output",
    "resultPolicy",
)
MODEL_LIST_FIELDS = ("inputs", "limitations", "evaluation")
MODEL_FIELDS = frozenset(
    {
        "id",
        "series",
        "name",
        "category",
        "categoryId",
        "published",
        "updated",
        "image",
        *MODEL_TEXT_FIELDS,
        *MODEL_LIST_FIELDS,
    }
)

UPDATE_TYPES = ("application", "model", "project")
UPDATE_FIELDS = frozenset(
    {"slug", "type", "title", "date", "summary", "body", "models", "release"}
)
BLOCK_FIELDS = {
    "paragraph": frozenset({"type", "text"}),
    "heading": frozenset({"type", "text"}),
    "list": frozenset({"type", "items"}),
    "image": frozenset({"type", "src", "alt", "caption"}),
    "link": frozenset({"type", "text", "url"}),
}

# The platform vocabulary of WEBPLAN 5.5.1. A platform the project has neither
# tested nor documented may not appear in a record at all.
TESTED_PLATFORMS = ("Windows 11 x64",)
TARGET_PLATFORMS = ("Windows 10 x64", "Windows 11 x64")

RELEASE_FIELDS = frozenset(
    {
        "version",
        "date",
        "testedPlatforms",
        "targetPlatforms",
        "installer",
        "installerSize",
        "sha256",
        "sha256Url",
        "githubReleaseUrl",
        "notesSlug",
        "current",
    }
)
# Presence of these is required; a null value records the asset-less state of
# WEBPLAN 5.5.2 rather than an omission.
RELEASE_REQUIRED = (
    "version",
    "date",
    "testedPlatforms",
    "targetPlatforms",
    "installer",
    "sha256Url",
)

ISO_DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
VERSION = re.compile(r"\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.]+)*")
HEX_DIGEST = re.compile(r"[0-9a-f]{64}")
INSTALLER_SIZE = re.compile(r"\d+(?:\.\d+)?\s?(?:KB|MB|GB)")
IMAGE_PATH = re.compile(r"assets/images/[A-Za-z0-9._/-]+")
SCHEME = re.compile(r"[A-Za-z][A-Za-z0-9+.-]*:")

# Phrases that state a claim WEBPLAN 3.6 forbids. They are matched
# case-insensitively against page text and content values; the list is short on
# purpose, so a legitimate use is noticed rather than missed.
FORBIDDEN_CLAIMS = (
    "accuracy",
    "precision",
    "recall",
    "benchmark",
    "state of the art",
    "supports windows 10",
    "windows 10/11",
    "compatible with windows 10",
    "works on windows 10",
    "macos",
    "linux",
    "arm64",
    "portable build",
    "microsoft store",
)


class Checker:
    """Collects findings and informational notes in the order they are found."""

    def __init__(self) -> None:
        self.findings: list[str] = []
        self.notes: list[str] = []

    def add(self, where: str, message: str) -> None:
        """Record one finding against the file or page it belongs to."""
        self.findings.append(f"{where}: {message}")

    def note(self, message: str) -> None:
        """Record something worth knowing that is not a failure."""
        self.notes.append(message)


def is_text(value: object) -> bool:
    """True for a string with something in it."""
    return isinstance(value, str) and value.strip() != ""


def date_problem(value: object) -> "str | None":
    """Describe why a value is not a real YYYY-MM-DD date, or return None."""
    if not isinstance(value, str) or not ISO_DATE.fullmatch(value):
        return "is not a YYYY-MM-DD date"
    try:
        date.fromisoformat(value)
    except ValueError:
        return "is not a real calendar date"
    return None


def url_problem(value: object) -> "str | None":
    """Describe why a value is not an absolute http or https URL."""
    if not isinstance(value, str) or value == "" or value != value.strip():
        return "is not an absolute http or https URL"
    parts = urlsplit(value)
    if parts.scheme.lower() not in ("http", "https") or not parts.netloc:
        return "is not an absolute http or https URL"
    return None


def image_path_problem(value: object) -> "str | None":
    """Describe why a value is not an existing path under assets/images/."""
    if not isinstance(value, str) or value.strip() == "":
        return "is empty"
    candidate = value.strip()
    if not IMAGE_PATH.fullmatch(candidate) or ".." in candidate:
        return "is not a path under assets/images/"
    if not (WEBSITE / candidate).is_file():
        return candidate + " does not exist"
    return None


def site_path_problem(value: object, page: Path) -> "str | None":
    """Describe why a relative path would escape the site or miss its target."""
    if not isinstance(value, str) or value.strip() == "":
        return "is empty"
    candidate = value.strip()
    if SCHEME.match(candidate):
        return "starts with a URL scheme"
    if candidate.startswith("/") or "\\" in candidate:
        return "is root-absolute or contains a backslash"
    parts = urlsplit(candidate)
    if parts.path == "":
        return None
    target = (page.parent / parts.path).resolve()
    if target != WEBSITE and WEBSITE not in target.parents:
        return "leaves website/"
    if not target.exists():
        return "resolves to a path that does not exist"
    return None


def load_json(checker: Checker, name: str) -> list:
    """Read one content file, reporting anything that stops it being a list."""
    where = "website/data/" + name
    try:
        text = (DATA / name).read_text(encoding="utf-8")
    except OSError as error:
        checker.add(where, "cannot be read: " + str(error.strerror or error))
        return []
    try:
        values = json.loads(text)
    except json.JSONDecodeError as error:
        checker.add(
            where,
            "line " + str(error.lineno) + " column " + str(error.colno) + ": " + error.msg,
        )
        return []
    if not isinstance(values, list):
        checker.add(where, "is not a JSON array")
        return []
    return values


def literal_fields(call: ast.Call) -> dict:
    """Return the keyword arguments of a call whose values are literals.

    ``CategoryRegistration`` passes a tuple of ``InputMode`` calls for one
    keyword, so anything that is not a literal is left out rather than
    discarding the whole registration.
    """
    fields = {}
    for keyword in call.keywords:
        if keyword.arg is None:
            continue
        try:
            fields[keyword.arg] = ast.literal_eval(keyword.value)
        except (ValueError, TypeError, SyntaxError):
            continue
    return fields


def load_registry(checker: Checker) -> "tuple[dict, dict]":
    """Read the model and category registrations the desktop app declares."""
    where = "backend/model_registry.py"
    try:
        source = REGISTRY.read_text(encoding="utf-8")
    except OSError as error:
        checker.add(where, "cannot be read: " + str(error.strerror or error))
        return {}, {}
    try:
        tree = ast.parse(source)
    except SyntaxError as error:
        checker.add(where, "line " + str(error.lineno) + ": " + str(error.msg))
        return {}, {}
    models = {}
    categories = {}
    for node in ast.walk(tree):
        if not isinstance(node, ast.Call) or not isinstance(node.func, ast.Name):
            continue
        if node.func.id not in ("ModelRegistration", "CategoryRegistration"):
            continue
        fields = literal_fields(node)
        if not is_text(fields.get("id")):
            continue
        if node.func.id == "ModelRegistration":
            models[fields["id"]] = fields
        else:
            categories[fields["id"]] = fields
    return models, categories


def check_model_image(checker: Checker, where: str, label: str, value: object) -> None:
    """A plain path is a decorative image; an object must carry alt text."""
    if value is None:
        return
    if isinstance(value, str):
        problem = image_path_problem(value)
        if problem is not None:
            checker.add(where, label + ": image " + problem)
        return
    if not isinstance(value, dict):
        checker.add(where, label + ": image is neither a path nor an object")
        return
    for key in value:
        if key not in ("src", "alt"):
            checker.add(where, label + ': image has the unknown field "' + str(key) + '"')
    if "src" not in value:
        checker.add(where, label + ": image has no src")
    else:
        problem = image_path_problem(value.get("src"))
        if problem is not None:
            checker.add(where, label + ": image src " + problem)
    if not is_text(value.get("alt")):
        checker.add(
            where,
            label + ": image has no alt text; write a bare path for a decorative image",
        )


def check_model_registry(
    checker: Checker,
    where: str,
    label: str,
    record: dict,
    registry_models: dict,
    registry_categories: dict,
) -> None:
    """Compare one record with the registration the desktop app declares."""
    model_id = record.get("id")
    registration = registry_models.get(model_id) if is_text(model_id) else None
    if registration is None:
        checker.add(where, label + " is not registered in backend/model_registry.py")
        return
    series = record.get("series")
    registered_series = registration.get("series")
    if series != registered_series:
        checker.add(
            where,
            label + ": series is " + repr(series) + " but the registry records "
            + repr(registered_series),
        )
    name = record.get("name")
    registered_name = registration.get("display_name")
    if name != registered_name:
        checker.add(
            where,
            label + ": name is " + repr(name) + " but the registry display_name is "
            + repr(registered_name),
        )
    category_id = record.get("categoryId")
    if category_id is None:
        return
    category = registry_categories.get(category_id) if is_text(category_id) else None
    if category is None:
        checker.add(
            where,
            label + ": categoryId " + repr(category_id) + " is not a registered category",
        )
        return
    category_label = record.get("category")
    registered_label = category.get("label")
    if category_label is not None and category_label != registered_label:
        checker.add(
            where,
            label + ": category is " + repr(category_label)
            + " but the registry label is " + repr(registered_label),
        )


def check_models(checker: Checker, records: list, registry_models: dict, registry_categories: dict) -> "set":
    """Validate every model record in models.json and return the valid ids."""
    where = "website/data/models.json"
    seen = {}
    valid_ids = set()
    for index, record in enumerate(records):
        label = "model " + str(index)
        if not isinstance(record, dict):
            checker.add(where, label + " is not an object")
            continue
        model_id = record.get("id")
        if is_text(model_id):
            label = 'model "' + model_id + '"'
            if model_id in seen:
                checker.add(
                    where,
                    label + " repeats the id of " + "model " + str(seen[model_id]),
                )
            else:
                seen[model_id] = index
                valid_ids.add(model_id)
        else:
            checker.add(where, label + " has no non-empty id")
        for key in record:
            if key not in MODEL_FIELDS:
                checker.add(where, label + ': has the unknown field "' + str(key) + '"')
        if "name" in record and not is_text(record.get("name")):
            checker.add(where, label + ": name is not a non-empty string")
        series = record.get("series")
        if series is not None and (isinstance(series, bool) or not isinstance(series, int)):
            checker.add(where, label + ": series is not an integer")
        for field in ("published", "updated"):
            value = record.get(field)
            if value is None:
                continue
            problem = date_problem(value)
            if problem is not None:
                checker.add(where, label + ": " + field + " " + problem)
        for field in MODEL_TEXT_FIELDS:
            value = record.get(field)
            if value is not None and not is_text(value):
                checker.add(where, label + ": " + field + " is not a non-empty string")
        for field in MODEL_LIST_FIELDS:
            value = record.get(field)
            if value is None:
                continue
            if not isinstance(value, list):
                checker.add(where, label + ": " + field + " is not a list")
                continue
            for position, entry in enumerate(value):
                if not is_text(entry):
                    checker.add(
                        where,
                        label + ": " + field + " item " + str(position)
                        + " is not a non-empty string",
                    )
        check_model_image(checker, where, label, record.get("image"))
        if registry_models:
            check_model_registry(
                checker, where, label, record, registry_models, registry_categories
            )
    for model_id in sorted(registry_models):
        if model_id not in seen:
            checker.add(
                where,
                'the registry model "' + model_id + '" has no record',
            )
    return valid_ids


def check_content_url(checker: Checker, where: str, label: str, value: object) -> None:
    """Accept an absolute http(s) URL or a relative path that resolves."""
    if not is_text(value):
        checker.add(where, label + " has no URL")
        return
    candidate = value.strip()
    if SCHEME.match(candidate):
        problem = url_problem(candidate)
        if problem is not None:
            checker.add(where, label + ": url " + problem)
        return
    problem = site_path_problem(candidate, WEBSITE / "updates" / "article.html")
    if problem is not None:
        checker.add(where, label + ": url " + problem)


def check_body(checker: Checker, where: str, label: str, body: object) -> None:
    """Validate the ordered blocks of one update (WEBPLAN 5.4)."""
    if body is None:
        return
    if not isinstance(body, list):
        checker.add(where, label + ": body is not a list")
        return
    for position, block in enumerate(body):
        block_label = label + ": body block " + str(position)
        if not isinstance(block, dict):
            checker.add(where, block_label + " is not an object")
            continue
        kind = block.get("type")
        if kind not in BLOCK_FIELDS:
            checker.add(where, block_label + " has the unsupported type " + repr(kind))
            continue
        block_label = block_label + " (" + kind + ")"
        for key in block:
            if key not in BLOCK_FIELDS[kind]:
                checker.add(
                    where, block_label + ': has the unknown field "' + str(key) + '"'
                )
        if kind in ("paragraph", "heading"):
            if not is_text(block.get("text")):
                checker.add(where, block_label + " has no non-empty text")
        elif kind == "list":
            items = block.get("items")
            if not isinstance(items, list) or not items:
                checker.add(where, block_label + " has no items")
                continue
            for item_position, item in enumerate(items):
                if not is_text(item):
                    checker.add(
                        where,
                        block_label + ": item " + str(item_position)
                        + " is not a non-empty string",
                    )
        elif kind == "image":
            problem = image_path_problem(block.get("src"))
            if problem is not None:
                checker.add(where, block_label + ": src " + problem)
            if not is_text(block.get("alt")):
                checker.add(where, block_label + " has no alt text")
            caption = block.get("caption")
            if caption is not None and not is_text(caption):
                checker.add(where, block_label + ": caption is not a non-empty string")
        elif kind == "link":
            check_content_url(checker, where, block_label, block.get("url"))
            if not is_text(block.get("text")):
                checker.add(where, block_label + " has no link text")


def check_updates(
    checker: Checker, records: list, model_ids: "set", release_versions: "set"
) -> "set":
    """Validate every update in updates.json and return the valid slugs."""
    where = "website/data/updates.json"
    seen = set()
    for index, record in enumerate(records):
        label = "update " + str(index)
        if not isinstance(record, dict):
            checker.add(where, label + " is not an object")
            continue
        slug = record.get("slug")
        if is_text(slug):
            label = 'update "' + slug + '"'
            if not SLUG.fullmatch(slug):
                checker.add(where, label + ": slug is not lower-case and hyphenated")
            if slug in seen:
                checker.add(where, label + " repeats an earlier slug")
            seen.add(slug)
        else:
            checker.add(where, label + " has no non-empty slug")
        for key in record:
            if key not in UPDATE_FIELDS:
                checker.add(where, label + ': has the unknown field "' + str(key) + '"')
        kind = record.get("type")
        if kind not in UPDATE_TYPES:
            checker.add(
                where,
                label + ": type is " + repr(kind)
                + "; expected application, model, or project",
            )
        if not is_text(record.get("title")):
            checker.add(where, label + ": title is not a non-empty string")
        if "date" not in record or record.get("date") is None:
            checker.add(where, label + " has no publication date")
        else:
            problem = date_problem(record.get("date"))
            if problem is not None:
                checker.add(where, label + ": date " + problem)
        if not is_text(record.get("summary")):
            checker.add(where, label + ": summary is not a non-empty string")
        check_body(checker, where, label, record.get("body"))
        names = record.get("models")
        if names is not None:
            if not isinstance(names, list):
                checker.add(where, label + ": models is not a list")
            else:
                for position, name in enumerate(names):
                    if not is_text(name):
                        checker.add(
                            where,
                            label + ": models item " + str(position)
                            + " is not a model id",
                        )
                    elif name not in model_ids:
                        checker.add(
                            where,
                            label + ": models item " + str(position) + ' names "'
                            + name + '", which no model record defines',
                        )
        release = record.get("release")
        if release is not None:
            if not is_text(release):
                checker.add(where, label + ": release is not a version string")
            elif release not in release_versions:
                checker.add(
                    where,
                    label + ": release " + repr(release)
                    + " does not match any record in releases.json",
                )
    return seen


def check_platform_list(
    checker: Checker,
    where: str,
    label: str,
    field: str,
    value: object,
    vocabulary: "tuple[str, ...]",
) -> None:
    """Keep a platform list inside the agreed wording of WEBPLAN 5.5.1."""
    allowed = ", ".join(vocabulary)
    if not isinstance(value, list) or not value:
        checker.add(where, label + ": " + field + " is not a non-empty list")
        return
    seen = set()
    for position, entry in enumerate(value):
        item = label + ": " + field + " item " + str(position)
        if not isinstance(entry, str):
            checker.add(where, item + " is not a string")
            continue
        if entry not in vocabulary:
            checker.add(
                where, item + " is " + repr(entry) + ", which is outside the agreed wording: "
                + allowed
            )
            continue
        if entry in seen:
            checker.add(where, item + " repeats " + repr(entry))
        seen.add(entry)


def check_releases(checker: Checker, records: list, note_slugs: "set") -> "set":
    """Validate every release record and return the declared versions."""
    where = "website/data/releases.json"
    versions = set()
    current = 0
    for index, record in enumerate(records):
        label = "release " + str(index)
        if not isinstance(record, dict):
            checker.add(where, label + " is not an object")
            continue
        version = record.get("version")
        if is_text(version):
            label = 'release "' + version + '"'
            if not VERSION.fullmatch(version):
                checker.add(where, label + ": version is not a dotted version number")
            if version in versions:
                checker.add(where, label + " repeats an earlier version")
            versions.add(version)
        else:
            checker.add(where, label + " has no non-empty version")
        for key in record:
            if key not in RELEASE_FIELDS:
                checker.add(where, label + ': has the unknown field "' + str(key) + '"')
        installer = record.get("installer")
        for field in ("installer", "sha256Url", "githubReleaseUrl"):
            value = record.get(field)
            if value is None:
                continue
            problem = url_problem(value)
            if problem is not None:
                checker.add(where, label + ": " + field + " " + problem)
        date_value = record.get("date")
        if date_value is not None:
            problem = date_problem(date_value)
            if problem is not None:
                checker.add(where, label + ": date " + problem)
        elif installer is not None:
            checker.add(
                where, label + ": date is null while an installer URL is recorded"
            )
        size = record.get("installerSize")
        if size is not None:
            if not is_text(size) or not INSTALLER_SIZE.fullmatch(size.strip()):
                checker.add(
                    where,
                    label + ": installerSize is not written as a size, such as 42.1 MB",
                )
        digest = record.get("sha256")
        if digest is not None:
            if not isinstance(digest, str) or not HEX_DIGEST.fullmatch(digest):
                checker.add(
                    where,
                    label + ": sha256 is not 64 lower-case hexadecimal characters",
                )
        if "testedPlatforms" in record:
            check_platform_list(
                checker, where, label, "testedPlatforms", record.get("testedPlatforms"),
                TESTED_PLATFORMS,
            )
        if "targetPlatforms" in record:
            check_platform_list(
                checker, where, label, "targetPlatforms", record.get("targetPlatforms"),
                TARGET_PLATFORMS,
            )
        slug = record.get("notesSlug")
        if slug is not None:
            if not is_text(slug):
                checker.add(where, label + ": notesSlug is not a slug")
            elif slug not in note_slugs:
                checker.add(
                    where,
                    label + ": notesSlug " + repr(slug)
                    + " names an article that updates.json does not define",
                )
        flag = record.get("current")
        if flag is not None and not isinstance(flag, bool):
            checker.add(where, label + ": current is not true or false")
        if flag is True:
            current += 1
            for field in RELEASE_REQUIRED:
                if field not in record:
                    checker.add(
                        where,
                        label + " is flagged current but has no " + field
                        + " field; record null while the value is unverified",
                    )
    if current > 1:
        checker.add(
            where,
            "more than one release is flagged current, so the Download page shows "
            "its content-error state",
        )
    return versions


TAG = re.compile(r"<([a-zA-Z][a-zA-Z0-9-]*)((?:\s[^<>]*?)?)>")
ATTRIBUTE = re.compile(r'([a-zA-Z-]+)\s*=\s*"([^"]*)"')
COMMENT = re.compile(r"<!--.*?-->", re.S)
HEADING = re.compile(r"<h([1-6])\b")
HEADER_BLOCK = re.compile(r"<header\b.*?</header>", re.S)
FOOTER_BLOCK = re.compile(r"<footer\b.*?</footer>", re.S)
FIRST_ANCHOR = re.compile(r"<a\b[^>]*>")


def check_page_structure(checker: Checker, where: str, text: str) -> None:
    """Check the document-level rules of WEBPLAN 10 M5 and section 7."""
    if not re.search(r'<meta charset="utf-8">', text, re.I):
        checker.add(where, 'has no <meta charset="utf-8">')
    if not re.search(r'<html lang="[^"]+">', text):
        checker.add(where, "has no lang attribute on <html>")
    if not re.search(r"<title>[^<]+</title>", text):
        checker.add(where, "has no non-empty <title>")
    if not re.search(r'<meta name="viewport" content="[^"]+">', text):
        checker.add(where, "has no viewport meta tag")
    if not re.search(r'<link rel="icon" href="[^"]+"', text):
        checker.add(where, "has no favicon link")
    for tag in ("header", "nav", "main", "footer"):
        if not re.search("<" + tag + r"[\s>]", text):
            checker.add(where, "has no <" + tag + "> element")
    if not re.search(r'<main\b[^>]*\bid="main"', text):
        checker.add(where, 'has no <main id="main"> for the skip link to target')
    anchor = FIRST_ANCHOR.search(text)
    if anchor is None:
        checker.add(where, "has no links")
    else:
        opening = anchor.group(0)
        if 'class="skip-link"' not in opening or 'href="#main"' not in opening:
            checker.add(
                where,
                "the first link is not the skip link to #main, so it is not the "
                "first focusable element",
            )
    levels = [int(level) for level in HEADING.findall(text)]
    if not levels:
        checker.add(where, "has no headings")
    else:
        firsts = levels.count(1)
        if firsts != 1:
            checker.add(where, "has " + str(firsts) + " h1 headings instead of one")
        if levels[0] != 1:
            checker.add(where, "does not open with its h1")
        previous = levels[0]
        for level in levels[1:]:
            if level > previous + 1:
                checker.add(where, "skips from h" + str(previous) + " to h" + str(level))
                break
            previous = level
    if where.split("/", 1)[1] in RENDERED_PAGES and "<noscript>" not in text:
        checker.add(
            where,
            "has no <noscript> notice for the content it renders with JavaScript",
        )


def check_root_path(
    checker: Checker, where: str, path: Path, tag: str, key: str, value: str
) -> None:
    """404.html is the only page allowed to use the base path (WEBPLAN 12.3)."""
    shown = "<" + tag + " " + key + '="' + value + '">'
    if path.name != "404.html":
        checker.add(where, shown + " is root-absolute; other pages use relative paths")
        return
    if not value.startswith(BASE_PATH):
        checker.add(where, shown + " is outside the " + BASE_PATH + " base path")
        return
    remainder = value[len(BASE_PATH):] or "index.html"
    if remainder.endswith("/"):
        remainder += "index.html"
    if not (WEBSITE / remainder).exists():
        checker.add(where, shown + " has no file at " + remainder)


def check_page_resources(checker: Checker, where: str, path: Path, text: str) -> None:
    """Check every link and resource path in one page (WEBPLAN 7.4, 9.5)."""
    for match in TAG.finditer(text):
        tag = match.group(1).lower()
        attributes = dict(ATTRIBUTE.findall(match.group(2)))
        for key in ("href", "src"):
            raw = attributes.get(key)
            if raw is None:
                continue
            value = raw.strip()
            if value == "":
                checker.add(where, "<" + tag + "> has an empty " + key)
                continue
            if value.startswith("#"):
                continue
            if SCHEME.match(value) or value.startswith("//"):
                if tag != "a" or key != "href":
                    checker.add(
                        where,
                        "<" + tag + "> loads " + value
                        + ", which is a resource from another origin",
                    )
                    continue
                problem = url_problem(value)
                if problem is not None:
                    checker.add(where, "the link to " + value + " " + problem)
                continue
            if value.startswith("/"):
                check_root_path(checker, where, path, tag, key, value)
                continue
            problem = site_path_problem(value, path)
            if problem is not None:
                checker.add(
                    where, "<" + tag + " " + key + '="' + value + '"> ' + problem
                )
        if tag == "img" and "alt" not in attributes:
            checker.add(where, "an <img> has no alt attribute")
        if attributes.get("target") == "_blank":
            if "noopener" not in attributes.get("rel", "").split():
                checker.add(where, 'a link opening a new tab has no rel="noopener"')


def check_claims(checker: Checker, where: str, text: str) -> None:
    """Refuse the claim wording WEBPLAN 3.6 and M5 forbid."""
    lowered = text.lower()
    for phrase in FORBIDDEN_CLAIMS:
        if phrase in lowered:
            checker.add(where, 'contains the unsupported wording "' + phrase + '"')
    if "windows 10" in lowered:
        if "documented target" not in lowered or "has not been tested" not in lowered:
            checker.add(
                where,
                "mentions Windows 10 without stating that it is a documented target "
                "whose compatibility has not been tested",
            )


def strings_in(value: object) -> list:
    """Every string inside a decoded content file, in document order."""
    found = []
    if isinstance(value, str):
        found.append(value)
    elif isinstance(value, dict):
        for item in value.values():
            found.extend(strings_in(item))
    elif isinstance(value, list):
        for item in value:
            found.extend(strings_in(item))
    return found


def check_content_claims(
    checker: Checker, models: list, updates: list, releases: list
) -> None:
    """Apply the page wording rules to the text a content file holds."""
    files = (
        ("website/data/models.json", models),
        ("website/data/updates.json", updates),
        ("website/data/releases.json", releases),
    )
    reported = set()
    for where, records in files:
        for record in records:
            for text in strings_in(record):
                lowered = text.lower()
                for phrase in FORBIDDEN_CLAIMS:
                    if phrase in lowered and (where, phrase) not in reported:
                        reported.add((where, phrase))
                        checker.add(
                            where,
                            'contains the unsupported wording "' + phrase + '"',
                        )


def replace_url(match: "re.Match") -> str:
    """Rewrite a link to how it would look from the site root."""
    value = match.group(2)
    if value.startswith(BASE_PATH):
        value = "/" + value[len(BASE_PATH):]
    elif value.startswith("../"):
        value = "/" + value[3:]
    elif not SCHEME.match(value) and not value.startswith(("/", "#")):
        value = "/" + value
    if value in ("", "/"):
        value = "/index.html"
    return match.group(1) + '="' + value + '"'


def normalise_block(text: str) -> str:
    """Compare header and footer blocks apart from the active marker and depth."""
    text = re.sub(r'\s+aria-current="page"', "", text)
    text = re.sub(r'(href|src)="([^"]*)"', replace_url, text)
    return re.sub(r"\s+", " ", text).strip()


def check_shared_blocks(checker: Checker, texts: dict) -> None:
    """Report a header or footer that has drifted between the pages."""
    blocks_by_name = (
        (HEADER_BLOCK, "<header>"),
        (FOOTER_BLOCK, "<footer>"),
    )
    for pattern, label in blocks_by_name:
        blocks = {}
        for page, text in texts.items():
            match = pattern.search(text)
            if match is None:
                checker.add("website/" + page, "has no " + label + " block")
                continue
            blocks[page] = normalise_block(match.group(0))
        if len(blocks) < 2:
            continue
        expected = blocks.get("index.html") or next(iter(blocks.values()))
        for page, block in blocks.items():
            if block != expected:
                checker.add(
                    "website/" + page,
                    "the " + label + " block differs from the one the other pages use",
                )


def check_pages(checker: Checker) -> None:
    """Check the seven pages, then the blocks they share."""
    texts = {}
    for name in PAGES:
        path = WEBSITE / name
        where = "website/" + name
        if not path.is_file():
            checker.add(where, "the page is missing")
            continue
        text = path.read_text(encoding="utf-8")
        texts[name] = text
        visible = COMMENT.sub("", text)
        check_page_structure(checker, where, visible)
        check_page_resources(checker, where, path, visible)
        check_claims(checker, where, visible)
    check_shared_blocks(checker, texts)


def version_tuple(value: str) -> "tuple | None":
    match = re.match(r"(\d+)\.(\d+)\.(\d+)", value)
    if match is None:
        return None
    return tuple(int(part) for part in match.groups())


def note_build_version(checker: Checker, versions: "set") -> None:
    """Mention a build ahead of every release without making it a finding."""
    try:
        build = BUILD_VERSION_FILE.read_text(encoding="utf-8").strip()
    except OSError:
        return
    build_number = version_tuple(build)
    if build_number is None:
        return
    recorded = [version_tuple(value) for value in versions]
    known = [value for value in recorded if value is not None]
    if known and build_number <= max(known):
        return
    checker.note(
        "packaging/version.txt holds build " + build
        + ", which is ahead of every published release; that is the normal state "
        "during development and is not an error (WEBPLAN 3.7)"
    )


def main() -> int:
    checker = Checker()
    models = load_json(checker, "models.json")
    updates = load_json(checker, "updates.json")
    releases = load_json(checker, "releases.json")
    registry_models, registry_categories = load_registry(checker)

    model_ids = check_models(checker, models, registry_models, registry_categories)
    versions = set()
    for record in releases:
        if isinstance(record, dict) and is_text(record.get("version")):
            versions.add(record["version"])
    slugs = check_updates(checker, updates, model_ids, versions)
    check_releases(checker, releases, slugs)
    check_content_claims(checker, models, updates, releases)
    check_pages(checker)
    note_build_version(checker, versions)

    for message in checker.notes:
        print("note: " + message)
    for message in checker.findings:
        print(message)
    print(
        "checked "
        + str(len(models)) + " model record(s), "
        + str(len(updates)) + " update record(s), "
        + str(len(releases)) + " release record(s), "
        + str(len(PAGES)) + " page(s)"
    )
    if checker.findings:
        print(str(len(checker.findings)) + " finding(s)")
        return 1
    print("no findings")
    return 0


if __name__ == "__main__":
    sys.exit(main())
