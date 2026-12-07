//! Strict Terminal Escape-Sequence & Control-Character Sanitizer.
//!
//! Every untrusted string originating from remote peers (nicknames, messages,
//! SSIDs, addresses, error diagnostics) MUST pass through this module before
//! being written to the terminal cell buffer.
//!
//! Defends against:
//! - ANSI CSI sequences (`ESC [ ... final`)
//! - ANSI OSC sequences (`ESC ] ... BEL` / `ESC ] ... ST`, e.g. terminal title/clipboard injection)
//! - DCS / SOS / PM / APC sequences (`ESC P/X/^/_ ... ST`)
//! - Standalone 2-byte ESC sequences and 8-bit C1 CSI/OSC controls (`U+0080..=U+009F`)
//! - C0 control characters (`U+0000..=U+001F`, `U+007F`), except optional `\n` in multiline text
//! - Unicode BiDi override / Trojan-Source directional spoofing characters (`U+202A..=U+202E`, `U+2066..=U+2069`, `U+200E`, `U+200F`, `U+061C`)

fn is_bidi_override(c: char) -> bool {
    matches!(
        c,
        '\u{061C}'
            | '\u{200E}'
            | '\u{200F}'
            | '\u{202A}'..='\u{202E}'
            | '\u{2066}'..='\u{2069}'
    )
}

/// Strip all terminal escape sequences, control characters, and BiDi overrides.
/// Preserves `\n` if `allow_newlines` is true; otherwise converts whitespace controls to spaces.
pub fn sanitize_terminal_text_with_options(input: &str, allow_newlines: bool) -> String {
    let mut out = String::with_capacity(input.len());
    let mut chars = input.chars().peekable();

    while let Some(c) = chars.next() {
        // 7-bit ESC sequence
        if c == '\x1b' {
            match chars.peek().copied() {
                // CSI: ESC [ params intermediate final (0x40..=0x7E)
                Some('[') => {
                    chars.next();
                    for ch in chars.by_ref() {
                        if ('@'..='~').contains(&ch) {
                            break;
                        }
                    }
                }
                // OSC / DCS / SOS / PM / APC: terminated by BEL (\x07) or ST (ESC \)
                Some(']') | Some('P') | Some('X') | Some('^') | Some('_') => {
                    chars.next();
                    while let Some(ch) = chars.next() {
                        if ch == '\x07' {
                            break;
                        }
                        if ch == '\x1b' && chars.peek() == Some(&'\\') {
                            chars.next();
                            break;
                        }
                    }
                }
                // Short 2-byte ESC sequence (e.g. ESC c, ESC 7, ESC 8)
                Some(_) => {
                    chars.next();
                }
                None => {}
            }
            continue;
        }

        // 8-bit C1 CSI (U+009B)
        if c == '\u{009B}' {
            for ch in chars.by_ref() {
                if ('@'..='~').contains(&ch) {
                    break;
                }
            }
            continue;
        }

        // 8-bit C1 OSC / DCS / APC / PM / SOS (U+0090, U+0098, U+009D, U+009E, U+009F)
        if matches!(
            c,
            '\u{0090}' | '\u{0098}' | '\u{009D}' | '\u{009E}' | '\u{009F}'
        ) {
            for ch in chars.by_ref() {
                if ch == '\x07' || ch == '\u{009C}' {
                    break;
                }
            }
            continue;
        }

        if c == '\n' {
            if allow_newlines {
                out.push('\n');
            } else {
                out.push(' ');
            }
            continue;
        }
        if c == '\t' {
            out.push(' ');
            continue;
        }

        // Drop all remaining C0/C1 controls, DEL, and BiDi overrides
        if c.is_control() || is_bidi_override(c) {
            continue;
        }

        out.push(c);
    }

    out
}

/// Sanitize untrusted peer text for multiline display (e.g. chat messages).
pub fn sanitize_terminal_text(input: &str) -> String {
    sanitize_terminal_text_with_options(input, true)
}

/// Sanitize untrusted peer text for single-line display (nicknames, headers, addresses, SSIDs).
pub fn sanitize_single_line(input: &str) -> String {
    sanitize_terminal_text_with_options(input, false)
        .trim()
        .to_string()
}
