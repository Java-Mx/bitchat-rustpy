//! Centralized Truecolor Theme Palette consumed directly from `bitchat-core`.
//!
//! Supports both base themes (`midnight` `#080a0f` and `platinum_black` `#000000`)
//! combined with all 5 accents (`blue`, `cyan`, `emerald`, `purple`, `platinum`),
//! with ZERO hardcoded blue overrides in active theme screens.

use _bitchat_core::settings::resolve_theme_tokens_map;

/// Canonical geometric Unicode block wordmark matching BitChat v0.4.2.
pub const WORDMARK_LINES: &[&str] = &[
    "█▀▀▄  ▀█▀  ▀█▀  ▄▀▀▄  █  █  ▄▀▀▄  ▀█▀",
    "█▀▀▄   █    █   █     █▀▀█  █▄▄█   █ ",
    "█▄▄▀  ▄█▄   █   ▀▄▄▀  █  █  █  █   █ ",
];

/// Restrained 8-color deterministic peer identity palette matching `src/bitchat/tui/theme.py`.
pub const PEER_IDENTITY_COLORS: &[Rgb] = &[
    Rgb::new(0x39, 0xc5, 0xcf), // Cyan
    Rgb::new(0x56, 0xd3, 0x64), // Emerald
    Rgb::new(0xe3, 0xb3, 0x41), // Amber
    Rgb::new(0xf7, 0x78, 0xba), // Pink
    Rgb::new(0x79, 0xc0, 0xff), // Sky
    Rgb::new(0xd2, 0xa8, 0xff), // Lavender
    Rgb::new(0xf0, 0x88, 0x3e), // Coral
    Rgb::new(0xff, 0x7b, 0x72), // Rose
];

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Rgb {
    pub r: u8,
    pub g: u8,
    pub b: u8,
}

impl Rgb {
    pub const fn new(r: u8, g: u8, b: u8) -> Self {
        Self { r, g, b }
    }

    pub fn from_hex(hex: &str) -> Self {
        let s = hex.trim().trim_start_matches('#');
        if s.len() != 6 {
            return Self::new(0xe6, 0xed, 0xf3);
        }
        let r = u8::from_str_radix(&s[0..2], 16).unwrap_or(0);
        let g = u8::from_str_radix(&s[2..4], 16).unwrap_or(0);
        let b = u8::from_str_radix(&s[4..6], 16).unwrap_or(0);
        Self { r, g, b }
    }

    pub fn to_hex(self) -> String {
        format!("#{:02x}{:02x}{:02x}", self.r, self.g, self.b)
    }

    pub fn to_crossterm(self) -> crossterm::style::Color {
        crossterm::style::Color::Rgb {
            r: self.r,
            g: self.g,
            b: self.b,
        }
    }
}

/// Deterministic identity color for a peer nickname/ID.
pub fn peer_identity_color(identifier: &str) -> Rgb {
    let mut hash: u32 = 2166136261;
    for b in identifier.as_bytes() {
        hash ^= *b as u32;
        hash = hash.wrapping_mul(16777619);
    }
    PEER_IDENTITY_COLORS[(hash as usize) % PEER_IDENTITY_COLORS.len()]
}

#[derive(Debug, Clone)]
pub struct ThemePalette {
    pub base_theme: String,
    pub base_theme_name: String,
    pub accent_id: String,
    pub accent_name: String,

    pub app_bg: Rgb,
    pub primary_surface: Rgb,
    pub secondary_surface: Rgb,
    pub elevated_surface: Rgb,
    pub header_bg: Rgb,
    pub sidebar_bg: Rgb,

    pub primary_text: Rgb,
    pub secondary_text: Rgb,
    pub muted_text: Rgb,
    pub dim_text: Rgb,

    pub border: Rgb,
    pub divider: Rgb,
    pub border_focus: Rgb,
    pub border_subtle: Rgb,

    pub accent: Rgb,
    pub accent_interactive: Rgb,
    pub selection: Rgb,
    pub focus_surface: Rgb,
    pub logo_primary: Rgb,

    pub button_bg: Rgb,
    pub button_fg: Rgb,
    pub button_hover: Rgb,
    pub input_bg: Rgb,
    pub input_fg: Rgb,
    pub scrollbar: Rgb,

    pub success: Rgb,
    pub warning: Rgb,
    pub error: Rgb,
    pub neutral: Rgb,
}

impl ThemePalette {
    /// Resolve the complete truecolor theme palette directly from `bitchat-core`.
    pub fn resolve(base_theme: &str, accent: &str) -> Self {
        let map = resolve_theme_tokens_map(base_theme, accent);
        let get_rgb = |key: &str, fallback: &str| -> Rgb {
            Rgb::from_hex(map.get(key).map(|s| s.as_str()).unwrap_or(fallback))
        };
        let get_str = |key: &str, fallback: &str| -> String {
            map.get(key)
                .cloned()
                .unwrap_or_else(|| fallback.to_string())
        };

        Self {
            base_theme: get_str("base_theme", "midnight"),
            base_theme_name: get_str("base_theme_name", "Midnight Dark"),
            accent_id: get_str("accent_id", "blue"),
            accent_name: get_str("name", "Midnight Blue"),
            app_bg: get_rgb("app_bg", "#080a0f"),
            primary_surface: get_rgb("primary_surface", "#0f121c"),
            secondary_surface: get_rgb("secondary_surface", "#161b26"),
            elevated_surface: get_rgb("elevated_surface", "#1b2130"),
            header_bg: get_rgb("header_bg", "#0a0d14"),
            sidebar_bg: get_rgb("sidebar_bg", "#0d1117"),
            primary_text: get_rgb("primary_text", "#e6edf3"),
            secondary_text: get_rgb("secondary_text", "#c9d1d9"),
            muted_text: get_rgb("muted_text", "#8b949e"),
            dim_text: get_rgb("dim_text", "#57606a"),
            border: get_rgb("border", "#22283a"),
            divider: get_rgb("divider", "#1b2030"),
            border_focus: get_rgb("border_focus", "#58a6ff"),
            border_subtle: get_rgb("border_subtle", "#28334e"),
            accent: get_rgb("accent", "#58a6ff"),
            accent_interactive: get_rgb("accent_interactive", "#388bfd"),
            selection: get_rgb("selection", "#1e2438"),
            focus_surface: get_rgb("focus_surface", "#202838"),
            logo_primary: get_rgb("logo_primary", "#58a6ff"),
            button_bg: get_rgb("button_bg", "#161b22"),
            button_fg: get_rgb("button_fg", "#e6edf3"),
            button_hover: get_rgb("button_hover", "#21262d"),
            input_bg: get_rgb("input_bg", "#121624"),
            input_fg: get_rgb("input_fg", "#e6edf3"),
            scrollbar: get_rgb("scrollbar", "#30363d"),
            success: get_rgb("success", "#3fb950"),
            warning: get_rgb("warning", "#d29922"),
            error: get_rgb("error", "#f85149"),
            neutral: get_rgb("neutral", "#8b949e"),
        }
    }
}
