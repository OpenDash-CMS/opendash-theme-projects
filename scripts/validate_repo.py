#!/usr/bin/env python3
"""Standalone read-only repository validator for OpenDash Theme Projects (RFC 001)."""

from __future__ import annotations

import json
import os
from pathlib import Path
import re
import sys
import unicodedata
from typing import Any

ROOT = Path(__file__).resolve().parent.parent

FORBIDDEN_EXTS = {
    ".zip",
    ".sqlite",
    ".sqlite3",
    ".db",
    ".tar",
    ".gz",
    ".zst",
    ".pem",
    ".key",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".avif",
    ".gif",
    ".ico",
    ".mp4",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
    ".mo",
}
FORBIDDEN_NAMES = {
    "seed-meta.json",
    "panel-admin.json",
    "studio-auth.json",
}
SECRET_KEY_RE = re.compile(
    r"(password|secret|private_key|api_token|bearer_token|access_key|smtp_pass|signed_url)",
    re.IGNORECASE,
)
SECRET_VALUE_RE = re.compile(
    r"(?:gh[oprsu]_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|sk_live_[A-Za-z0-9]{16,}|-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----)"
)
HEX64_RE = re.compile(r"^[0-9a-f]{64}$")
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
FOLDER_SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
SEMVER_RE = re.compile(r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$")
ALLOWED_PROJECT_KEYS = {
    "schema_version",
    "id",
    "slug",
    "aliases",
    "theme_id",
    "folder_slug",
    "release_version",
    "theme_version",
    "blueprint_version",
    "demo_version",
    "commerce",
    "default_locale",
    "showcase",
    "targets",
    "visibility",
    "export_selectors",
}
ALLOWED_MANIFEST_KEYS = {"schema_version", "files"}
ALLOWED_MEDIA_ENTRY_KEYS = {
    "scope",
    "key",
    "path",
    "sha256",
    "size",
    "mime",
    "source_kind",
    "license_status",
}


class ValidationError(RuntimeError):
    """Raised when repository hygiene or schema validation fails."""


def read_strict_json(path: Path) -> Any:
    if path.is_symlink():
        raise ValidationError(f"Symlink JSON is forbidden: {path}")
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        raise ValidationError(f"UTF-8 BOM is forbidden: {path}")
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise ValidationError(f"Invalid UTF-8 in {path}: {exc}") from exc

    def no_dups(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
        obj: dict[str, Any] = {}
        for k, v in pairs:
            if k in obj:
                raise ValidationError(f"Duplicate JSON key '{k}' in {path}")
            obj[k] = v
        return obj

    try:
        return json.loads(text, object_pairs_hook=no_dups)
    except json.JSONDecodeError as exc:
        raise ValidationError(f"Malformed JSON in {path}: {exc}") from exc


def check_safe_rel_path(rel: str, label: str) -> None:
    if not isinstance(rel, str) or not rel or rel.startswith("/") or "\\" in rel or "\x00" in rel:
        raise ValidationError(f"Invalid relative POSIX path in {label}: {rel!r}")
    if ":" in rel.split("/")[0]:
        raise ValidationError(f"Drive prefix not allowed in {label}: {rel!r}")
    parts = rel.split("/")
    for seg in parts:
        if not seg or seg in (".", "..") or seg.startswith("."):
            raise ValidationError(f"Unsafe or hidden path segment in {label}: {rel!r}")


def scan_secrets(obj: Any, where: str) -> None:
    if isinstance(obj, dict):
        for k, v in obj.items():
            if SECRET_KEY_RE.search(str(k)):
                raise ValidationError(f"Secret-like key '{k}' forbidden at {where}")
            scan_secrets(v, f"{where}.{k}")
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            scan_secrets(item, f"{where}[{i}]")
    elif isinstance(obj, str) and SECRET_VALUE_RE.search(obj):
        raise ValidationError(f"Secret-like value detected at {where}")


def validate_project_doc(doc: Any, dir_name: str, path: Path) -> dict[str, Any]:
    if not isinstance(doc, dict):
        raise ValidationError(f"{path} must be a JSON object")
    extra = set(doc) - ALLOWED_PROJECT_KEYS
    if extra:
        raise ValidationError(f"{path} has unknown keys: {sorted(extra)}")
    if type(doc.get("schema_version")) is not int or doc["schema_version"] != 1:
        raise ValidationError(f"{path}: schema_version must be integer 1")
    if type(doc.get("id")) is not int or not 1 <= doc["id"] <= 9999:
        raise ValidationError(f"{path}: id must be integer 1..9999")
    slug = doc.get("slug")
    if not isinstance(slug, str) or not SLUG_RE.fullmatch(slug) or slug != dir_name:
        raise ValidationError(f"{path}: slug {slug!r} must match directory {dir_name!r}")
    for key in ("theme_id", "folder_slug"):
        val = doc.get(key)
        if not isinstance(val, str) or not FOLDER_SLUG_RE.fullmatch(val):
            raise ValidationError(f"{path}: invalid {key} {val!r}")
    for key in ("release_version", "theme_version"):
        val = doc.get(key)
        if not isinstance(val, str) or not SEMVER_RE.fullmatch(val):
            raise ValidationError(f"{path}: invalid SemVer {key} {val!r}")
    if type(doc.get("blueprint_version")) is not int or doc["blueprint_version"] < 1:
        raise ValidationError(f"{path}: invalid blueprint_version")
    if type(doc.get("demo_version")) is not int or doc["demo_version"] not in (1, 2):
        raise ValidationError(f"{path}: demo_version must be 1 or 2")
    if type(doc.get("commerce")) is not bool:
        raise ValidationError(f"{path}: commerce must be boolean")
    showcase = doc.get("showcase")
    if not isinstance(showcase, dict):
        raise ValidationError(f"{path}: showcase must be an object")
    origin = showcase.get("origin")
    if not isinstance(origin, str) or not origin.startswith("https://"):
        raise ValidationError(f"{path}: showcase.origin must be non-null https URL")
    targets = doc.get("targets")
    if not isinstance(targets, list) or not targets:
        raise ValidationError(f"{path}: targets must be non-empty list")
    if doc.get("visibility") not in ("private", "public"):
        raise ValidationError(f"{path}: invalid visibility")
    return doc


def validate_manifest_doc(doc: Any, path: Path) -> None:
    if not isinstance(doc, dict):
        raise ValidationError(f"{path} must be a JSON object")
    if set(doc) != ALLOWED_MANIFEST_KEYS:
        raise ValidationError(f"{path} must contain exactly schema_version and files")
    if type(doc.get("schema_version")) is not int or doc["schema_version"] != 1:
        raise ValidationError(f"{path}: schema_version must be integer 1")
    files = doc.get("files")
    if not isinstance(files, list):
        raise ValidationError(f"{path}: files must be a list")
    seen_keys: set[tuple[str, str]] = set()
    seen_paths: dict[tuple[str, str], tuple[str, str]] = {}
    for i, entry in enumerate(files):
        if not isinstance(entry, dict) or set(entry) != ALLOWED_MEDIA_ENTRY_KEYS:
            raise ValidationError(f"{path}: invalid media-manifest entry at index {i}")
        scope = entry["scope"]
        if scope not in ("theme", "demo"):
            raise ValidationError(f"{path}: invalid scope {scope!r} at index {i}")
        key = entry["key"]
        if not isinstance(key, str) or not key:
            raise ValidationError(f"{path}: invalid key at index {i}")
        rel = entry["path"]
        check_safe_rel_path(rel, f"{path}[{i}].path")
        if not isinstance(entry["sha256"], str) or not HEX64_RE.fullmatch(entry["sha256"]):
            raise ValidationError(f"{path}: invalid sha256 at index {i}")
        if type(entry["size"]) is not int or entry["size"] <= 0:
            raise ValidationError(f"{path}: invalid size at index {i}")
        k_id = (scope, key)
        if k_id in seen_keys:
            raise ValidationError(f"{path}: duplicate key at index {i}")
        p_id = (scope, unicodedata.normalize("NFC", rel).casefold())
        prev = seen_paths.get(p_id)
        if prev is not None:
            prev_rel, prev_sha = prev
            if scope != "demo" or prev_rel != rel or prev_sha != entry["sha256"]:
                raise ValidationError(f"{path}: duplicate or colliding path at index {i}")
        else:
            seen_paths[p_id] = (rel, entry["sha256"])
        seen_keys.add(k_id)


def validate_repo(repo_root: Path = ROOT) -> dict[str, Any]:
    themes_dir = repo_root / "themes"
    catalog_path = repo_root / "catalog.json"
    if not catalog_path.is_file():
        raise ValidationError("Missing catalog.json")
    catalog = read_strict_json(catalog_path)
    if (
        not isinstance(catalog, dict)
        or type(catalog.get("schema_version")) is not int
        or catalog["schema_version"] != 1
        or not isinstance(catalog.get("themes"), list)
    ):
        raise ValidationError("Invalid catalog.json schema")

    for dirpath, dirnames, filenames in os.walk(repo_root, followlinks=False):
        current = Path(dirpath)
        if ".git" in dirnames:
            dirnames.remove(".git")
        for d in dirnames:
            if (current / d).is_symlink():
                raise ValidationError(f"Symlink directory forbidden: {current / d}")
        for fname in filenames:
            fpath = current / fname
            if fpath.is_symlink():
                raise ValidationError(f"Symlink file forbidden: {fpath}")
            rel = fpath.relative_to(repo_root).as_posix()
            lower_name = fname.lower()
            if lower_name in FORBIDDEN_NAMES or any(
                lower_name.endswith(ext) for ext in FORBIDDEN_EXTS
            ):
                if rel.startswith("themes/") or not rel.startswith("scripts/"):
                    raise ValidationError(f"Forbidden file or raw binary in Git: {rel}")
            if rel.startswith("themes/") and "/blueprint/media/" in f"/{rel}":
                raise ValidationError(f"Raw media directory forbidden in Git: {rel}")
            if lower_name.endswith(".json"):
                parsed = read_strict_json(fpath)
                scan_secrets(parsed, rel)

    projects: list[dict[str, Any]] = []
    if themes_dir.is_dir():
        for child in sorted(themes_dir.iterdir()):
            if child.name == ".gitkeep":
                continue
            if not child.is_dir():
                raise ValidationError(f"Unexpected non-directory in themes/: {child}")
            proj_path = child / "project.json"
            if not proj_path.is_file():
                raise ValidationError(f"Missing project.json in {child}")
            proj = validate_project_doc(read_strict_json(proj_path), child.name, proj_path)
            manifest_path = child / "blueprint" / "media-manifest.json"
            if not manifest_path.is_file():
                raise ValidationError(f"Missing media-manifest.json in {child}")
            validate_manifest_doc(read_strict_json(manifest_path), manifest_path)
            projects.append(proj)

    seen_ids: set[int] = set()
    seen_slugs: set[str] = set()
    seen_theme_ids: set[str] = set()
    seen_origins: set[str] = set()
    expected_catalog: list[dict[str, Any]] = []
    for proj in sorted(projects, key=lambda item: item["id"]):
        pid = proj["id"]
        slug = proj["slug"]
        tid = proj["theme_id"]
        origin = proj["showcase"]["origin"]
        if pid in seen_ids or slug in seen_slugs or tid in seen_theme_ids or origin in seen_origins:
            raise ValidationError(f"Duplicate id/slug/theme_id/origin detected for {slug}")
        seen_ids.add(pid)
        seen_slugs.add(slug)
        seen_theme_ids.add(tid)
        seen_origins.add(origin)
        expected_catalog.append(
            {
                "id": pid,
                "slug": slug,
                "theme_id": tid,
                "folder_slug": proj["folder_slug"],
                "release_version": proj["release_version"],
                "theme_version": proj["theme_version"],
                "demo_version": proj["demo_version"],
                "commerce": proj["commerce"],
                "showcase_origin": origin,
                "visibility": proj["visibility"],
            }
        )

    if catalog["themes"] != expected_catalog:
        raise ValidationError("catalog.json is out of sync with themes/*/project.json")

    return {"ok": True, "projects": len(projects)}


def main() -> int:
    try:
        report = validate_repo(ROOT)
    except ValidationError as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1
    print(json.dumps(report, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
