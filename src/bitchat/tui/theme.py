"""Centralized theme tokens, Platinum Black base theme, and identity colors for BitChat TUI.

Authoritative theme resolution is owned by the Rust backend
(`bitchat._bitchat_core.resolve_theme_tokens_raw`). Python screens consume the
resolved token map rather than hardcoding raw color hex values.
"""

from __future__ import annotations

import contextlib
import functools
import zlib
from pathlib import Path
from typing import Any

from bitchat._native import HAS_NATIVE_CORE, _core

# ==============================================================================
# 1. Default Midnight Family Constants (kept for legacy compatibility imports)
# ==============================================================================
COLOR_BG = "#080a0f"
COLOR_SURFACE = "#0f121c"
COLOR_SURFACE_ACTIVE = "#141824"
COLOR_SURFACE_SELECTED = "#1e2438"
COLOR_SURFACE_CARD = "#121520"
COLOR_BORDER = "#22283a"
COLOR_BORDER_MUTED = "#1b2030"
COLOR_TEXT_PRIMARY = "#e6edf3"
COLOR_TEXT_MUTED = "#8b949e"
COLOR_TEXT_DIM = "#57606a"

COLOR_BLUE_ACCENT = "#58a6ff"
COLOR_BLUE_INTERACTIVE = "#388bfd"
COLOR_BLUE_ACTIVE = "#388bfd"
COLOR_BLUE_SURFACE = "#152238"
COLOR_BORDER_FOCUS = "#388bfd"
COLOR_BORDER_FOCUS_SUBTLE = "#28334e"

COLOR_PURPLE_ACCENT = "#bc8cff"
COLOR_PURPLE_SUBTLE = "#a371f7"
COLOR_PURPLE_DIM = "#8957e5"
COLOR_PURPLE_SURFACE = "#271b3d"

# ==============================================================================
# 2. Identity / People Colors (Deterministic, restrained set of 8 distinct colors)
# ==============================================================================
PEER_IDENTITY_COLORS: tuple[str, ...] = (
    "#39c5cf",  # Cyan
    "#56d364",  # Emerald
    "#e3b341",  # Amber
    "#f778ba",  # Pink
    "#79c0ff",  # Sky
    "#d2a8ff",  # Lavender
    "#f0883e",  # Coral
    "#ff7b72",  # Rose
)
COLOR_SELF_IDENTITY = "#79c0ff"

# ==============================================================================
# 3. Semantic Status Colors (Consistent across all base themes & accents)
# ==============================================================================
COLOR_STATUS_SUCCESS = "#3fb950"  # Healthy, connected, verified
COLOR_STATUS_WARNING = "#d29922"  # Degraded, scanning, warning
COLOR_STATUS_ERROR = "#f85149"  # Failed, error, mismatch
COLOR_STATUS_NEUTRAL = "#8b949e"  # Inactive, informational

BASE_THEMES: dict[str, str] = {
    "midnight": "Midnight Dark",
    "platinum_black": "Platinum Black",
}

ACCENT_CHOICES: tuple[str, ...] = ("blue", "cyan", "emerald", "purple", "platinum")


def _fallback_resolve_tokens(base_theme: str, accent: str) -> dict[str, str]:
    """Fallback token map used only if the native extension is not yet rebuilt."""
    is_pb = base_theme.strip().lower().replace("-", "_") in (
        "platinum_black",
        "platinumblack",
        "black",
        "oled",
    )
    norm_acc = accent.strip().lower()
    if norm_acc in ("midnight-blue", "midnight_blue"):
        norm_acc = "blue"
    elif norm_acc in ("cyber-cyan", "cyber_cyan"):
        norm_acc = "cyan"
    elif norm_acc in ("terminal-emerald", "terminal_emerald", "green"):
        norm_acc = "emerald"
    elif norm_acc in ("amethyst-purple", "amethyst_purple"):
        norm_acc = "purple"
    elif norm_acc in ("silver", "neutral", "platinum-neutral"):
        norm_acc = "platinum"
    elif norm_acc not in ACCENT_CHOICES:
        norm_acc = "blue"

    acc_map = {
        "blue": (
            "Midnight Blue",
            "#58a6ff",
            "#388bfd",
            "#28334e",
            "#0e1929" if is_pb else "#1e2438",
            "#15253d" if is_pb else "#202838",
        ),
        "cyan": (
            "Cyber Cyan",
            "#39c5cf",
            "#2ba8b3",
            "#1d3840",
            "#0b1c20" if is_pb else "#10262e",
            "#11282e" if is_pb else "#14303c",
        ),
        "emerald": (
            "Terminal Emerald",
            "#56d364",
            "#3fb950",
            "#1d3a24",
            "#0c1d11" if is_pb else "#13261a",
            "#122b19" if is_pb else "#15331c",
        ),
        "purple": (
            "Amethyst Purple",
            "#bc8cff",
            "#a371f7",
            "#392557",
            "#181026" if is_pb else "#271b3d",
            "#221636" if is_pb else "#2a1b42",
        ),
        "platinum": (
            "Platinum",
            "#e2e8f0",
            "#cbd5e1",
            "#3a3f4b",
            "#1c1e24" if is_pb else "#222733",
            "#262932" if is_pb else "#2a303f",
        ),
    }
    name, acc_hex, acc_int, acc_sub, sel_bg, focus_bg = acc_map[norm_acc]
    if is_pb:
        base = {
            "base_theme": "platinum_black",
            "base_theme_name": "Platinum Black",
            "app_bg": "#000000",
            "primary_surface": "#090a0c",
            "secondary_surface": "#111216",
            "elevated_surface": "#17191f",
            "header_bg": "#050507",
            "sidebar_bg": "#060709",
            "primary_text": "#e8eaed",
            "secondary_text": "#c5cad3",
            "muted_text": "#8b909a",
            "dim_text": "#565b66",
            "border": "#242730",
            "divider": "#191b22",
            "button_bg": "#14161b",
            "button_fg": "#e8eaed",
            "button_hover": "#1f222a",
            "input_bg": "#0c0d10",
            "input_fg": "#e8eaed",
            "scrollbar": "#2b2f3a",
        }
    else:
        base = {
            "base_theme": "midnight",
            "base_theme_name": "Midnight Dark",
            "app_bg": "#080a0f",
            "primary_surface": "#0f121c",
            "secondary_surface": "#161b26",
            "elevated_surface": "#1b2130",
            "header_bg": "#0a0d14",
            "sidebar_bg": "#0d1117",
            "primary_text": "#e6edf3",
            "secondary_text": "#c9d1d9",
            "muted_text": "#8b949e",
            "dim_text": "#57606a",
            "border": "#22283a",
            "divider": "#1b2030",
            "button_bg": "#161b22",
            "button_fg": "#e6edf3",
            "button_hover": "#21262d",
            "input_bg": "#121624",
            "input_fg": "#e6edf3",
            "scrollbar": "#30363d",
        }
    base.update(
        {
            "accent_id": norm_acc,
            "name": name,
            "accent": acc_hex,
            "accent_interactive": acc_int,
            "border_focus": acc_hex,
            "border_subtle": acc_sub,
            "selection": sel_bg,
            "focus_surface": focus_bg,
            "logo_primary": acc_hex,
            "logo_subtitle": base["muted_text"],
            "success": COLOR_STATUS_SUCCESS,
            "warning": COLOR_STATUS_WARNING,
            "error": COLOR_STATUS_ERROR,
            "neutral": COLOR_STATUS_NEUTRAL,
        }
    )
    return base


@functools.lru_cache(maxsize=32)
def _cached_theme_tokens(bt: str, acc: str) -> dict[str, str]:
    if (
        HAS_NATIVE_CORE
        and _core is not None
        and hasattr(_core, "resolve_theme_tokens_raw")
    ):
        return dict(_core.resolve_theme_tokens_raw(bt, acc))
    return _fallback_resolve_tokens(bt, acc)


def get_theme_tokens(
    accent: str | None = None, base_theme: str | None = None
) -> dict[str, str]:
    """Retrieve the complete authoritative token map from Rust for (base_theme, accent)."""
    bt = (base_theme or "midnight").strip().lower()
    acc = (accent or "blue").strip().lower()
    return dict(_cached_theme_tokens(bt, acc))


def normalize_base_theme(base_theme: str | None) -> str:
    """Normalize a base theme identifier to 'midnight' or 'platinum_black'."""
    norm = (base_theme or "midnight").strip().lower().replace("-", "_")
    if norm in ("platinum_black", "platinumblack", "black", "oled"):
        return "platinum_black"
    return "midnight"


def normalize_accent(accent: str | None) -> str:
    """Normalize an accent identifier to a supported canonical key."""
    norm = (accent or "blue").strip().lower()
    aliases = {
        "midnight-blue": "blue",
        "midnight_blue": "blue",
        "cyber-cyan": "cyan",
        "cyber_cyan": "cyan",
        "terminal-emerald": "emerald",
        "terminal_emerald": "emerald",
        "green": "emerald",
        "amethyst-purple": "purple",
        "amethyst_purple": "purple",
        "silver": "platinum",
        "neutral": "platinum",
        "platinum-neutral": "platinum",
    }
    norm = aliases.get(norm, norm)
    return norm if norm in ACCENT_CHOICES else "blue"


def apply_theme_classes_atomic(
    app: Any,
    base_theme: str,
    accent: str,
    density: str,
) -> bool:
    """Atomically apply theme/accent/density classes to ``app`` in a single stylesheet pass.

    Returns True if any root class actually changed, False on a zero-cost no-op.
    """
    bt = normalize_base_theme(base_theme)
    acc = normalize_accent(accent)
    dens = "compact" if str(density).strip().lower() == "compact" else "comfortable"

    bt_cls = base_theme_css_class(bt)
    acc_cls = f"accent-{acc}"
    dens_cls = f"density-{dens}"
    desired = {bt_cls, acc_cls, dens_cls}

    current_classes = set(getattr(app, "classes", ()))
    non_theme = {
        c
        for c in current_classes
        if not c.startswith(("theme-", "accent-", "density-"))
    }
    target_classes = non_theme | desired

    changed = target_classes != current_classes
    if hasattr(app, "current_base_theme"):
        app.current_base_theme = bt
    if hasattr(app, "current_accent"):
        app.current_accent = acc
    if hasattr(app, "current_density"):
        app.current_density = dens

    if not changed:
        return False

    batch_ctx = (
        app.batch_update()
        if callable(getattr(app, "batch_update", None))
        else contextlib.nullcontext()
    )
    with batch_ctx:
        app.set_classes(target_classes)
        if hasattr(app, "_theme_generation"):
            app._theme_generation += 1
    return True


def get_app_theme_tokens(app: Any | None) -> dict[str, str]:
    """Resolve the active theme tokens for a running Textual application instance."""
    if app is None:
        return get_theme_tokens("blue", "midnight")
    accent = getattr(app, "current_accent", None)
    base_theme = getattr(app, "current_base_theme", None)
    cfg = getattr(app, "config", None)
    if accent is None and cfg is not None:
        accent = getattr(cfg, "accent", "blue")
    if base_theme is None and cfg is not None:
        base_theme = getattr(cfg, "base_theme", "midnight")
    return get_theme_tokens(
        accent=accent or "blue", base_theme=base_theme or "midnight"
    )


def base_theme_css_class(base_theme: str | None) -> str:
    """Return the Textual CSS root class for the given base theme."""
    norm = (base_theme or "midnight").strip().lower().replace("-", "_")
    if norm in ("platinum_black", "platinumblack", "black", "oled"):
        return "theme-platinum-black"
    return "theme-midnight"


# Backward-compatible token maps populated from the authoritative resolver
THEME_TOKENS: dict[str, dict[str, str]] = {
    acc: get_theme_tokens(acc, "midnight") for acc in ACCENT_CHOICES
}
THEME_TOKENS["midnight-blue"] = THEME_TOKENS["blue"]
THEME_TOKENS["cyber-cyan"] = THEME_TOKENS["cyan"]
THEME_TOKENS["terminal-emerald"] = THEME_TOKENS["emerald"]
THEME_TOKENS["amethyst-purple"] = THEME_TOKENS["purple"]
THEME_TOKENS["platinum-black"] = get_theme_tokens("platinum", "platinum_black")
THEME_TOKENS["platinum_black"] = THEME_TOKENS["platinum-black"]

ACCENT_THEMES: dict[str, dict[str, str]] = {
    acc: {
        "name": THEME_TOKENS[acc]["name"],
        "primary": THEME_TOKENS[acc]["accent"],
        "interactive": THEME_TOKENS[acc]["accent_interactive"],
        "active": THEME_TOKENS[acc]["accent"],
        "surface": THEME_TOKENS[acc]["selection"],
        "border_focus": THEME_TOKENS[acc]["border_focus"],
        "border_subtle": THEME_TOKENS[acc]["border_subtle"],
    }
    for acc in ACCENT_CHOICES
}


def get_peer_color(identifier: str) -> str:
    """Return a deterministic, stable identity color for a peer."""
    if not identifier:
        return COLOR_TEXT_MUTED
    if identifier.lower() in ("you", "self", "local"):
        return COLOR_SELF_IDENTITY

    digest = zlib.crc32(identifier.encode("utf-8"))
    return PEER_IDENTITY_COLORS[digest % len(PEER_IDENTITY_COLORS)]


# Legacy compatibility aliases
COLOR_BG_DARK = COLOR_BG
COLOR_PANEL_BG = COLOR_SURFACE
COLOR_ACCENT = COLOR_BLUE_ACCENT
COLOR_SUCCESS = COLOR_STATUS_SUCCESS
COLOR_WARNING = COLOR_STATUS_WARNING
COLOR_ERROR = COLOR_STATUS_ERROR
COLOR_SECURITY = COLOR_PURPLE_SUBTLE

TCSS_FILE = Path(__file__).parent / "styles" / "app.tcss"
TCSS_STYLES = TCSS_FILE.read_text(encoding="utf-8") if TCSS_FILE.exists() else ""
