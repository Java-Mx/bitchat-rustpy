//! BitChat native Rust TUI theme & deterministic peer-color system.
//!
//! Consumes the authoritative Rust theme token resolver in
//! `_bitchat_core::settings::resolve_theme_tokens_map` so Midnight Dark,
//! Platinum Black, and all 5 accent palettes match the Python/Textual design
//! specification identically with zero duplicated palette tables.

use _bitchat_core::settings::resolve_theme_tokens_map;
use ratatui::buffer::Buffer;
use ratatui::layout::Rect;
use ratatui::style::Color;

/// Exact 8-color deterministic peer identity palette from `src/bitchat/tui/theme.py`.
pub const PEER_COLORS_HEX: [&str; 8] = [
    "#39c5cf", // Cyan
    "#56d364", // Emerald
    "#e3b341", // Gold
    "#f778ba", // Rose
    "#79c0ff", // Sky Blue
    "#d2a8ff", // Lavender
    "#f0883e", // Amber
    "#ff7b72", // Coral
];

pub const SELF_COLOR_HEX: &str = "#79c0ff";
pub const DM_PURPLE_HEX: &str = "#bc8cff";

pub const BASE_THEME_CHOICES: [(&str, &str, &str); 2] = [
    ("midnight", "Midnight Dark", "Deep navy slate"),
    (
        "platinum_black",
        "Platinum Black",
        "True black & deep graphite",
    ),
];

pub const ACCENT_CHOICES: [(&str, &str, &str); 5] = [
    ("blue", "Midnight Blue", "#58a6ff"),
    ("cyan", "Cyber Cyan", "#39c5cf"),
    ("emerald", "Terminal Emerald", "#56d364"),
    ("purple", "Amethyst Purple", "#bc8cff"),
    ("platinum", "Platinum", "#e2e8f0"),
];

pub const DENSITY_CHOICES: [(&str, &str); 2] = [
    ("comfortable", "Comfortable (Standard spacing)"),
    ("compact", "Compact (Higher information density)"),
];

/// Concrete Ratatui RGB palette resolved from `bitchat-core` theme tokens.
#[derive(Debug, Clone)]
pub struct ThemePalette {
    pub base_theme: String,
    pub base_theme_name: String,
    pub accent_id: String,
    pub accent_name: String,
    pub app_bg: Color,
    pub primary_surface: Color,
    pub secondary_surface: Color,
    pub elevated_surface: Color,
    pub header_bg: Color,
    pub sidebar_bg: Color,
    pub primary_text: Color,
    pub secondary_text: Color,
    pub muted_text: Color,
    pub dim_text: Color,
    pub border: Color,
    pub divider: Color,
    pub button_bg: Color,
    pub button_fg: Color,
    pub button_hover: Color,
    pub button_active_bg: Color,
    pub input_bg: Color,
    pub input_fg: Color,
    pub scrollbar: Color,
    pub accent: Color,
    pub accent_interactive: Color,
    pub border_focus: Color,
    pub border_subtle: Color,
    pub selection: Color,
    pub focus_surface: Color,
    pub table_header_bg: Color,
    pub table_header_fg: Color,
    pub modal_bg: Color,
    pub modal_border: Color,
    pub toast_bg: Color,
    pub collapsible_bg: Color,
    pub error_surface: Color,
    pub error_border: Color,
    pub logo_primary: Color,
    pub logo_subtitle: Color,
    pub success: Color,
    pub warning: Color,
    pub error: Color,
    pub neutral: Color,
    pub self_color: Color,
    pub dm_badge: Color,
}

impl ThemePalette {
    /// Resolve a `ThemePalette` directly from `bitchat-core`'s authoritative token map.
    pub fn resolve(base_theme: &str, accent: &str) -> Self {
        let map = resolve_theme_tokens_map(base_theme, accent);
        let get = |k: &str, fallback: &str| -> Color {
            map.get(k)
                .map(String::as_str)
                .and_then(parse_hex_color)
                .unwrap_or_else(|| parse_hex_color(fallback).unwrap_or(Color::Reset))
        };

        let norm_base = map
            .get("base_theme")
            .cloned()
            .unwrap_or_else(|| "midnight".to_string());
        let is_platinum = norm_base == "platinum_black";

        let primary_text = get("primary_text", "#e6edf3");
        let primary_surface = get("primary_surface", "#0f121c");
        let secondary_surface = get("secondary_surface", "#161b26");
        let border = get("border", "#22283a");
        let selection = get("selection", "#1e2438");

        let table_header_bg = if is_platinum {
            parse_hex_color("#1e2027").unwrap()
        } else {
            parse_hex_color("#232936").unwrap()
        };
        let toast_bg = if is_platinum {
            parse_hex_color("#121318").unwrap()
        } else {
            parse_hex_color("#151923").unwrap()
        };
        let collapsible_bg = if is_platinum {
            parse_hex_color("#111318").unwrap()
        } else {
            parse_hex_color("#141925").unwrap()
        };

        Self {
            base_theme: norm_base,
            base_theme_name: map
                .get("base_theme_name")
                .cloned()
                .unwrap_or_else(|| "Midnight Dark".to_string()),
            accent_id: map
                .get("accent_id")
                .cloned()
                .unwrap_or_else(|| "blue".to_string()),
            accent_name: map
                .get("name")
                .cloned()
                .unwrap_or_else(|| "Midnight Blue".to_string()),
            app_bg: get("app_bg", "#080a0f"),
            primary_surface,
            secondary_surface,
            elevated_surface: get("elevated_surface", "#1b2130"),
            header_bg: get("header_bg", "#0a0d14"),
            sidebar_bg: get("sidebar_bg", "#0d1117"),
            primary_text,
            secondary_text: get("secondary_text", "#c9d1d9"),
            muted_text: get("muted_text", "#8b949e"),
            dim_text: get("dim_text", "#57606a"),
            border,
            divider: get("divider", "#1b2030"),
            button_bg: get("button_bg", "#161b22"),
            button_fg: get("button_fg", "#e6edf3"),
            button_hover: get("button_hover", "#21262d"),
            button_active_bg: selection,
            input_bg: get("input_bg", "#121624"),
            input_fg: get("input_fg", "#e6edf3"),
            scrollbar: get("scrollbar", "#30363d"),
            accent: get("accent", "#58a6ff"),
            accent_interactive: get("accent_interactive", "#388bfd"),
            border_focus: get("border_focus", "#58a6ff"),
            border_subtle: get("border_subtle", "#28334e"),
            selection,
            focus_surface: get("focus_surface", "#202838"),
            table_header_bg,
            table_header_fg: primary_text,
            modal_bg: primary_surface,
            modal_border: border,
            toast_bg,
            collapsible_bg,
            error_surface: parse_hex_color("#140d0d").unwrap_or(primary_surface),
            error_border: parse_hex_color("#4a2222").unwrap_or(border),
            logo_primary: get("logo_primary", "#58a6ff"),
            logo_subtitle: get("logo_subtitle", "#8b949e"),
            success: get("success", "#3fb950"),
            warning: get("warning", "#d29922"),
            error: get("error", "#f85149"),
            neutral: get("neutral", "#8b949e"),
            self_color: parse_hex_color(SELF_COLOR_HEX).unwrap_or(Color::Cyan),
            dm_badge: parse_hex_color(DM_PURPLE_HEX).unwrap_or(Color::Magenta),
        }
    }
}

/// Linearly blend two RGB colors (gracefully falling back to `a` on non-RGB colors).
pub fn blend_rgb(a: Color, b: Color, t: f32) -> Color {
    let t = t.clamp(0.0, 1.0);
    match (a, b) {
        (Color::Rgb(r1, g1, b1), Color::Rgb(r2, g2, b2)) => Color::Rgb(
            (f32::from(r1) + (f32::from(r2) - f32::from(r1)) * t).round() as u8,
            (f32::from(g1) + (f32::from(g2) - f32::from(g1)) * t).round() as u8,
            (f32::from(b1) + (f32::from(b2) - f32::from(b1)) * t).round() as u8,
        ),
        _ => a,
    }
}

/// Apply a restrained translucent dark scrim across `area` so modals float over
/// a softly dimmed live background, matching Python Textual's modal backdrop.
pub fn dim_background(buf: &mut Buffer, area: Rect, backdrop: Color) {
    for y in area.y..area.y.saturating_add(area.height) {
        for x in area.x..area.x.saturating_add(area.width) {
            let cell = &mut buf[(x, y)];
            cell.set_fg(blend_rgb(cell.fg, backdrop, 0.72));
            cell.set_bg(blend_rgb(cell.bg, backdrop, 0.78));
        }
    }
}

/// Parse a `#rrggbb` hex string into `Color::Rgb`.
pub fn parse_hex_color(hex: &str) -> Option<Color> {
    let clean = hex.trim().strip_prefix('#').unwrap_or(hex.trim());
    if clean.len() != 6 {
        return None;
    }
    let r = u8::from_str_radix(&clean[0..2], 16).ok()?;
    let g = u8::from_str_radix(&clean[2..4], 16).ok()?;
    let b = u8::from_str_radix(&clean[4..6], 16).ok()?;
    Some(Color::Rgb(r, g, b))
}

/// Exact IEEE 802.3 CRC32 (matches Python's `zlib.crc32(s.encode("utf-8"))`).
pub fn crc32_ieee(bytes: &[u8]) -> u32 {
    let mut crc: u32 = 0xFFFF_FFFF;
    for &b in bytes {
        crc ^= u32::from(b);
        for _ in 0..8 {
            let mask = (crc & 1).wrapping_neg();
            crc = (crc >> 1) ^ (0xEDB8_8320 & mask);
        }
    }
    !crc
}

/// Deterministic peer identity hex color matching `src/bitchat/tui/theme.py::get_peer_color`.
pub fn peer_color_hex(identifier: &str) -> &'static str {
    let lower = identifier.trim().to_ascii_lowercase();
    if matches!(lower.as_str(), "you" | "self" | "local") {
        return SELF_COLOR_HEX;
    }
    if identifier.is_empty() {
        return PEER_COLORS_HEX[0];
    }
    let idx = (crc32_ieee(identifier.as_bytes()) as usize) % PEER_COLORS_HEX.len();
    PEER_COLORS_HEX[idx]
}

/// Deterministic peer identity Ratatui `Color`.
pub fn peer_color(identifier: &str) -> Color {
    parse_hex_color(peer_color_hex(identifier)).unwrap_or(Color::Cyan)
}
