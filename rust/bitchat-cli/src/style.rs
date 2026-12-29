//! Unified BitChat CLI Design System (v0.7.1).
//!
//! Shares the exact color tokens, semantic status tones, and 8-color
//! deterministic peer identity palette of the native Rust TUI
//! (`bitchat-core::settings::resolve_theme_tokens_map`), while strictly
//! respecting `NO_COLOR`, `--no-color`, `config.color_output`, and non-TTY
//! output redirection (zero ANSI escape codes when piped or in `--json` mode).

use std::io::{self, IsTerminal};

use _bitchat_core::settings::resolve_theme_tokens_map;
use _bitchat_core::telemetry::sanitize_terminal_text;

/// Exact 8-color deterministic peer identity palette shared with `bitchat-tui`.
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

/// CLI color mode override (`--color <auto|always|never>`, `--no-color`, `config.color_output`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum ColorMode {
    #[default]
    Auto,
    Always,
    Never,
}

impl ColorMode {
    pub fn parse(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "auto" => Some(Self::Auto),
            "always" | "on" | "true" => Some(Self::Always),
            "never" | "off" | "false" | "none" => Some(Self::Never),
            _ => None,
        }
    }
}

/// Detected terminal color rendering capability.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ColorCapability {
    None,
    Ansi16,
    TrueColor,
}

/// Semantic CLI tones aligned with BitChat's Professional Terminal Design System.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Tone {
    Primary,
    Secondary,
    Muted,
    Accent,
    BrightAccent,
    Purple,
    Success,
    Warning,
    Error,
}

#[derive(Debug, Clone, Copy)]
struct Rgb(u8, u8, u8);

fn parse_hex_rgb(hex: &str) -> Option<Rgb> {
    let clean = hex.trim().strip_prefix('#').unwrap_or(hex.trim());
    if clean.len() != 6 {
        return None;
    }
    let r = u8::from_str_radix(&clean[0..2], 16).ok()?;
    let g = u8::from_str_radix(&clean[2..4], 16).ok()?;
    let b = u8::from_str_radix(&clean[4..6], 16).ok()?;
    Some(Rgb(r, g, b))
}

/// Shared CLI styling engine.
#[derive(Debug, Clone)]
pub struct CliStyle {
    capability: ColorCapability,
    primary: Rgb,
    secondary: Rgb,
    muted: Rgb,
    border: Rgb,
    accent: Rgb,
    bright_accent: Rgb,
    purple: Rgb,
    success: Rgb,
    warning: Rgb,
    error: Rgb,
}

impl CliStyle {
    /// Detect terminal color capability and build a `CliStyle` from BitChat theme tokens.
    pub fn resolve(mode: ColorMode, base_theme: &str, accent_name: &str, is_tty: bool) -> Self {
        let capability = detect_color_capability(mode, is_tty);
        let tokens = resolve_theme_tokens_map(base_theme, accent_name);
        let pick = |key: &str, fallback: &str| -> Rgb {
            tokens
                .get(key)
                .and_then(|v| parse_hex_rgb(v))
                .or_else(|| parse_hex_rgb(fallback))
                .unwrap_or(Rgb(230, 237, 243))
        };

        Self {
            capability,
            primary: pick("primary_text", "#e6edf3"),
            secondary: pick("secondary_text", "#c9d1d9"),
            muted: pick("muted_text", "#8b949e"),
            border: pick("border", "#1e2438"),
            accent: pick("accent", "#58a6ff"),
            bright_accent: pick("accent_interactive", "#388bfd"),
            purple: Rgb(0xbc, 0x8c, 0xff), // #bc8cff
            success: pick("success", "#3fb950"),
            warning: pick("warning", "#d29922"),
            error: pick("error", "#f85149"),
        }
    }

    pub fn for_stdout(mode: ColorMode, base_theme: &str, accent_name: &str) -> Self {
        Self::resolve(mode, base_theme, accent_name, io::stdout().is_terminal())
    }

    pub fn for_stderr(mode: ColorMode, base_theme: &str, accent_name: &str) -> Self {
        Self::resolve(mode, base_theme, accent_name, io::stderr().is_terminal())
    }

    pub fn plain() -> Self {
        Self::resolve(ColorMode::Never, "midnight", "blue", false)
    }

    pub fn capability(&self) -> ColorCapability {
        self.capability
    }

    pub fn color_enabled(&self) -> bool {
        self.capability != ColorCapability::None
    }

    /// Sanitize untrusted terminal text (strips ANSI/OSC/CSI escape sequences and control bytes).
    pub fn safe(text: &str) -> String {
        sanitize_terminal_text(text, false)
    }

    fn rgb_for(&self, tone: Tone) -> Rgb {
        match tone {
            Tone::Primary => self.primary,
            Tone::Secondary => self.secondary,
            Tone::Muted => self.muted,
            Tone::Accent => self.accent,
            Tone::BrightAccent => self.bright_accent,
            Tone::Purple => self.purple,
            Tone::Success => self.success,
            Tone::Warning => self.warning,
            Tone::Error => self.error,
        }
    }

    fn ansi16_code(tone: Tone) -> &'static str {
        match tone {
            Tone::Primary => "97",
            Tone::Secondary => "37",
            Tone::Muted => "90",
            Tone::Accent | Tone::BrightAccent => "94",
            Tone::Purple => "95",
            Tone::Success => "92",
            Tone::Warning => "93",
            Tone::Error => "91",
        }
    }

    /// Apply tone and optional bold weight. Always strips control sequences from `text`.
    pub fn paint(&self, text: &str, tone: Tone, bold: bool) -> String {
        let clean = Self::safe(text);
        match self.capability {
            ColorCapability::None => clean,
            ColorCapability::Ansi16 => {
                let code = Self::ansi16_code(tone);
                if bold {
                    format!("\x1b[1;{code}m{clean}\x1b[0m")
                } else {
                    format!("\x1b[{code}m{clean}\x1b[0m")
                }
            }
            ColorCapability::TrueColor => {
                let Rgb(r, g, b) = self.rgb_for(tone);
                if bold {
                    format!("\x1b[1;38;2;{r};{g};{b}m{clean}\x1b[0m")
                } else {
                    format!("\x1b[38;2;{r};{g};{b}m{clean}\x1b[0m")
                }
            }
        }
    }

    /// Deterministic 8-color peer nickname matching the native Rust TUI.
    pub fn paint_peer(&self, peer_id: &str, nickname: &str) -> String {
        let clean = Self::safe(nickname);
        if !self.color_enabled() {
            return clean;
        }
        let hash = peer_id.bytes().fold(0usize, |acc, b| {
            acc.wrapping_mul(31).wrapping_add(b as usize)
        });
        let hex = PEER_COLORS_HEX[hash % PEER_COLORS_HEX.len()];
        match self.capability {
            ColorCapability::None => clean,
            ColorCapability::Ansi16 => format!("\x1b[1;96m{clean}\x1b[0m"),
            ColorCapability::TrueColor => {
                let Rgb(r, g, b) = parse_hex_rgb(hex).unwrap_or(self.accent);
                format!("\x1b[1;38;2;{r};{g};{b}m{clean}\x1b[0m")
            }
        }
    }

    /// Render a compact semantic status badge (`[OK]`, `[WARN]`, `[ERR]`, `[INFO]`).
    pub fn badge(&self, label: &str, tone: Tone) -> String {
        self.paint(&format!("[{}]", label.to_ascii_uppercase()), tone, true)
    }

    /// Bullet symbol: Unicode `●` on color terminals, ASCII `*` when piped/plain (cp1252-safe).
    pub fn bullet(&self) -> &'static str {
        if self.color_enabled() {
            "●"
        } else {
            "*"
        }
    }

    /// Inline separator: Unicode `•` on color terminals, ASCII `|` when piped/plain.
    pub fn sep(&self) -> &'static str {
        if self.color_enabled() {
            "•"
        } else {
            "|"
        }
    }

    /// Render the branded BitChat header line.
    pub fn brand_header(&self, title: &str, subtitle: &str) -> String {
        let bullet = self.paint(self.bullet(), Tone::Accent, true);
        let brand = self.paint(title, Tone::Primary, true);
        let sub = self.paint(subtitle, Tone::Muted, false);
        let div = self.divider(68);
        format!("{bullet} {brand}  {sub}\n{div}")
    }

    /// Render a section heading.
    pub fn section(&self, title: &str) -> String {
        self.paint(title, Tone::Accent, true)
    }

    /// Render a subtle horizontal divider rule.
    pub fn divider(&self, width: usize) -> String {
        let rule = "─".repeat(width.clamp(16, 100));
        match self.capability {
            ColorCapability::None => "-".repeat(width.clamp(16, 100)),
            ColorCapability::Ansi16 => format!("\x1b[90m{rule}\x1b[0m"),
            ColorCapability::TrueColor => {
                let Rgb(r, g, b) = self.border;
                format!("\x1b[38;2;{r};{g};{b}m{rule}\x1b[0m")
            }
        }
    }

    /// Render an aligned key/value line (`  Key Name:  Value`).
    pub fn kv(&self, key: &str, value: &str, key_width: usize, value_tone: Tone) -> String {
        let safe_key = Self::safe(key);
        let padded = format!("{safe_key:<key_width$}");
        let k = self.paint(&padded, Tone::Muted, false);
        let v = self.paint(value, value_tone, value_tone == Tone::Primary);
        format!("  {k} {v}")
    }

    /// Render a clean, aligned plain/styled table with dynamic column widths.
    pub fn table(&self, headers: &[&str], rows: &[Vec<(String, Tone)>]) -> String {
        let cols = headers.len();
        let mut widths: Vec<usize> = headers.iter().map(|h| h.chars().count()).collect();
        for row in rows {
            for (i, (val, _)) in row.iter().enumerate().take(cols) {
                let len = Self::safe(val).chars().count();
                if len > widths[i] {
                    widths[i] = len;
                }
            }
        }
        // Cap individual column width so tables stay readable on 80-col terminals
        for w in &mut widths {
            *w = (*w).min(46);
        }

        let mut out = Vec::new();
        let header_line: String = headers
            .iter()
            .enumerate()
            .map(|(i, h)| {
                let w = widths[i];
                let padded = format!("{h:<w$}");
                self.paint(&padded, Tone::Accent, true)
            })
            .collect::<Vec<_>>()
            .join("  ");
        out.push(format!("  {header_line}"));

        let total_w: usize = widths.iter().sum::<usize>() + cols.saturating_sub(1) * 2;
        out.push(format!("  {}", self.divider(total_w)));

        for row in rows {
            let line: String = row
                .iter()
                .enumerate()
                .take(cols)
                .map(|(i, (val, tone))| {
                    let clean = Self::safe(val);
                    let w = widths[i];
                    let fitted = truncate_chars(&clean, w, self.color_enabled());
                    let padded = format!("{fitted:<w$}");
                    self.paint(&padded, *tone, false)
                })
                .collect::<Vec<_>>()
                .join("  ");
            out.push(format!("  {line}"));
        }
        out.join("\n")
    }
}

fn truncate_chars(s: &str, max_chars: usize, unicode: bool) -> String {
    let count = s.chars().count();
    if count <= max_chars {
        return s.to_string();
    }
    if max_chars <= 3 {
        return s.chars().take(max_chars).collect();
    }
    if unicode {
        let mut out: String = s.chars().take(max_chars - 1).collect();
        out.push('…');
        out
    } else {
        let mut out: String = s.chars().take(max_chars - 3).collect();
        out.push_str("...");
        out
    }
}

/// Detect effective color capability honoring `NO_COLOR`, `CLICOLOR_FORCE`, `COLORTERM`, `TERM`, and TTY state.
pub fn detect_color_capability(mode: ColorMode, is_tty: bool) -> ColorCapability {
    match mode {
        ColorMode::Never => return ColorCapability::None,
        ColorMode::Always => {
            return if supports_truecolor_env() {
                ColorCapability::TrueColor
            } else {
                ColorCapability::Ansi16
            };
        }
        ColorMode::Auto => {}
    }

    // Standard NO_COLOR convention (https://no-color.org)
    if std::env::var_os("NO_COLOR").is_some_and(|v| !v.is_empty()) {
        return ColorCapability::None;
    }

    if !is_tty {
        // Only emit colors on non-TTY if CLICOLOR_FORCE is non-zero
        let forced = std::env::var("CLICOLOR_FORCE")
            .ok()
            .is_some_and(|v| !v.trim().is_empty() && v.trim() != "0");
        if !forced {
            return ColorCapability::None;
        }
    }

    if std::env::var("TERM")
        .ok()
        .is_some_and(|t| t.eq_ignore_ascii_case("dumb"))
    {
        return ColorCapability::None;
    }

    if supports_truecolor_env() {
        ColorCapability::TrueColor
    } else {
        ColorCapability::Ansi16
    }
}

fn supports_truecolor_env() -> bool {
    if let Ok(ct) = std::env::var("COLORTERM") {
        let lower = ct.to_ascii_lowercase();
        if lower.contains("truecolor") || lower.contains("24bit") {
            return true;
        }
    }
    if std::env::var_os("WT_SESSION").is_some() {
        return true; // Windows Terminal supports 24-bit color
    }
    if let Ok(term) = std::env::var("TERM") {
        let lower = term.to_ascii_lowercase();
        if lower.contains("256color") || lower.contains("xterm") || lower.contains("kitty") {
            return true;
        }
    }
    cfg!(target_os = "windows")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_plain_style_emits_zero_ansi_escapes_and_sanitizes_injection() {
        let st = CliStyle::plain();
        assert!(!st.color_enabled());
        let painted = st.paint(
            "hello \x1b[31mred\x1b[0m \x1b]0;pwn\x07world",
            Tone::Accent,
            true,
        );
        assert!(!painted.contains('\x1b'));
        assert!(!painted.contains('\x07'));
        assert!(painted.contains("hello"));
        assert!(painted.contains("world"));
        let hdr = st.brand_header("BitChat v0.7.1", "Native Rust");
        assert!(
            hdr.is_ascii(),
            "plain brand_header must be ASCII-safe for Windows cp1252 pipes"
        );
    }

    #[test]
    fn test_color_mode_never_overrides_tty_and_always_enables_color() {
        assert_eq!(
            detect_color_capability(ColorMode::Never, true),
            ColorCapability::None
        );
        assert_ne!(
            detect_color_capability(ColorMode::Always, false),
            ColorCapability::None
        );
    }
}
