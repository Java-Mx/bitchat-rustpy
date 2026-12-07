//! Deterministic Truecolor SVG Snapshot Renderer from `CellBuffer`.
//!
//! Produces crisp terminal screenshots of any BitChat screen directly from the
//! differential cell buffer for reproducible visual comparison against v0.4.2.

use std::fmt::Write as _;

use crate::renderer::buffer::CellBuffer;
use crate::theme::Rgb;

fn xml_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(c),
        }
    }
    out
}

/// Render a `CellBuffer` into a standalone truecolor SVG terminal frame.
pub fn render_buffer_to_svg(buf: &CellBuffer, window_title: &str) -> String {
    let cols = buf.width() as usize;
    let rows = buf.height() as usize;
    let char_w = 8.4f64;
    let line_h = 18.0f64;
    let pad_x = 14.0f64;
    let pad_y = 12.0f64;
    let titlebar_h = 30.0f64;

    let svg_w = (cols as f64 * char_w + pad_x * 2.0).ceil() as usize;
    let svg_h = (rows as f64 * line_h + pad_y * 2.0 + titlebar_h).ceil() as usize;

    let default_bg = buf
        .get(0, 0)
        .map(|c| c.style.bg)
        .unwrap_or(Rgb::new(8, 10, 15));

    let mut svg = String::with_capacity(svg_w * 32);
    let _ = writeln!(
        svg,
        r#"<svg xmlns="http://www.w3.org/2000/svg" width="{svg_w}" height="{svg_h}" viewBox="0 0 {svg_w} {svg_h}">"#
    );
    let _ = writeln!(
        svg,
        r#"<defs><style>.t {{ font-family: 'Cascadia Mono','JetBrains Mono','Consolas','DejaVu Sans Mono',monospace; font-size: 14px; white-space: pre; }}</style></defs>"#
    );

    // Outer terminal window chrome
    let _ = writeln!(
        svg,
        r##"<rect x="0" y="0" width="{svg_w}" height="{svg_h}" rx="8" fill="{}"/>"##,
        default_bg.to_hex()
    );
    let _ = writeln!(
        svg,
        r##"<rect x="0" y="0" width="{svg_w}" height="{titlebar_h}" rx="8" fill="#14171f"/>"##
    );
    let _ = writeln!(
        svg,
        r##"<rect x="0" y="{}" width="{svg_w}" height="8" fill="#14171f"/>"##,
        (titlebar_h - 8.0) as usize
    );
    // Window control dots
    let _ = writeln!(
        svg,
        r##"<circle cx="18" cy="15" r="5" fill="#f85149"/><circle cx="34" cy="15" r="5" fill="#d29922"/><circle cx="50" cy="15" r="5" fill="#3fb950"/>"##
    );
    let _ = writeln!(
        svg,
        r##"<text x="70" y="19" class="t" fill="#8b949e" font-size="12">{}</text>"##,
        xml_escape(window_title)
    );

    // Cell backgrounds (run-length encoded per row for compact SVGs)
    for y in 0..rows {
        let py = titlebar_h + pad_y + (y as f64) * line_h;
        let mut x = 0usize;
        while x < cols {
            let cell = buf.cells()[y * cols + x];
            let bg = if cell.style.reverse {
                cell.style.fg
            } else {
                cell.style.bg
            };
            let mut run = 1usize;
            while x + run < cols {
                let next = buf.cells()[y * cols + x + run];
                let next_bg = if next.style.reverse {
                    next.style.fg
                } else {
                    next.style.bg
                };
                if next_bg == bg {
                    run += 1;
                } else {
                    break;
                }
            }
            if bg != default_bg {
                let px = pad_x + (x as f64) * char_w;
                let rw = (run as f64) * char_w + 0.4;
                let _ = writeln!(
                    svg,
                    r#"<rect x="{px:.1}" y="{py:.1}" width="{rw:.1}" height="{:.1}" fill="{}"/>"#,
                    line_h + 0.4,
                    bg.to_hex()
                );
            }
            x += run;
        }
    }

    // Foreground text spans (run-length encoded by style per row)
    for y in 0..rows {
        let baseline = titlebar_h + pad_y + (y as f64) * line_h + 13.5;
        let mut x = 0usize;
        while x < cols {
            let cell = buf.cells()[y * cols + x];
            if cell.continuation || cell.ch == ' ' {
                x += 1;
                continue;
            }
            let fg = if cell.style.reverse {
                cell.style.bg
            } else {
                cell.style.fg
            };
            let bold = cell.style.bold;
            let dim = cell.style.dim;
            let start_x = x;
            let mut run_text = String::new();
            while x < cols {
                let c = buf.cells()[y * cols + x];
                if c.continuation {
                    x += 1;
                    continue;
                }
                let c_fg = if c.style.reverse {
                    c.style.bg
                } else {
                    c.style.fg
                };
                if c_fg == fg && c.style.bold == bold && c.style.dim == dim {
                    run_text.push(c.ch);
                    x += 1;
                } else {
                    break;
                }
            }
            let trimmed_end = run_text.trim_end();
            if trimmed_end.is_empty() {
                continue;
            }
            let px = pad_x + (start_x as f64) * char_w;
            let weight = if bold { r#" font-weight="bold""# } else { "" };
            let opacity = if dim { r#" opacity="0.72""# } else { "" };
            let _ = writeln!(
                svg,
                r#"<text x="{px:.1}" y="{baseline:.1}" class="t" fill="{}"{weight}{opacity} xml:space="preserve">{}</text>"#,
                fg.to_hex(),
                xml_escape(trimmed_end)
            );
        }
    }

    svg.push_str("</svg>\n");
    svg
}
