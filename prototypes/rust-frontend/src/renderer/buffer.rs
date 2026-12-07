//! Double-Buffered 2D Cell Grid & Differential ANSI Emitter.
//!
//! Renders to an off-screen `CellBuffer`, diffs it against the previous `front`
//! buffer, and emits ONLY changed cells with minimal cursor repositioning and
//! SGR color transitions in a single buffered write per frame.

use std::io::{self, BufWriter, Write};
use std::time::Instant;

use crossterm::cursor::MoveTo;
use crossterm::queue;
use crossterm::style::{
    Attribute, ResetColor, SetAttribute, SetBackgroundColor, SetForegroundColor,
};
use unicode_width::UnicodeWidthChar;

use crate::theme::Rgb;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Style {
    pub fg: Rgb,
    pub bg: Rgb,
    pub bold: bool,
    pub dim: bool,
    pub underline: bool,
    pub reverse: bool,
}

impl Style {
    pub const fn new(fg: Rgb, bg: Rgb) -> Self {
        Self {
            fg,
            bg,
            bold: false,
            dim: false,
            underline: false,
            reverse: false,
        }
    }

    pub const fn bold(mut self) -> Self {
        self.bold = true;
        self
    }

    pub const fn dim(mut self) -> Self {
        self.dim = true;
        self
    }

    pub const fn underline(mut self) -> Self {
        self.underline = true;
        self
    }

    pub const fn reverse(mut self) -> Self {
        self.reverse = true;
        self
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Cell {
    pub ch: char,
    pub style: Style,
    /// True if this cell is the trailing half of a double-width Unicode character.
    pub continuation: bool,
}

impl Cell {
    pub const fn blank(bg: Rgb, fg: Rgb) -> Self {
        Self {
            ch: ' ',
            style: Style::new(fg, bg),
            continuation: false,
        }
    }
}

/// 2D terminal cell grid with clipping, Unicode width handling, and plain-text export.
#[derive(Debug, Clone)]
pub struct CellBuffer {
    width: u16,
    height: u16,
    cells: Vec<Cell>,
}

impl CellBuffer {
    pub fn new(width: u16, height: u16, bg: Rgb, fg: Rgb) -> Self {
        let len = (width as usize) * (height as usize);
        Self {
            width,
            height,
            cells: vec![Cell::blank(bg, fg); len],
        }
    }

    pub fn width(&self) -> u16 {
        self.width
    }

    pub fn height(&self) -> u16 {
        self.height
    }

    pub fn clear(&mut self, bg: Rgb, fg: Rgb) {
        self.cells.fill(Cell::blank(bg, fg));
    }

    pub fn resize(&mut self, width: u16, height: u16, bg: Rgb, fg: Rgb) {
        self.width = width;
        self.height = height;
        self.cells
            .resize((width as usize) * (height as usize), Cell::blank(bg, fg));
        self.cells.fill(Cell::blank(bg, fg));
    }

    #[inline]
    pub fn get(&self, x: u16, y: u16) -> Option<&Cell> {
        if x < self.width && y < self.height {
            Some(&self.cells[(y as usize) * (self.width as usize) + (x as usize)])
        } else {
            None
        }
    }

    #[inline]
    pub fn set_cell(&mut self, x: u16, y: u16, ch: char, style: Style) {
        if x < self.width && y < self.height {
            let idx = (y as usize) * (self.width as usize) + (x as usize);
            self.cells[idx] = Cell {
                ch,
                style,
                continuation: false,
            };
        }
    }

    pub fn fill_rect(&mut self, x: u16, y: u16, w: u16, h: u16, bg: Rgb, fg: Rgb) {
        let x_end = x.saturating_add(w).min(self.width);
        let y_end = y.saturating_add(h).min(self.height);
        let blank = Cell::blank(bg, fg);
        for row in y..y_end {
            let row_start = (row as usize) * (self.width as usize);
            for col in x..x_end {
                self.cells[row_start + (col as usize)] = blank;
            }
        }
    }

    /// Draw a single-line string clipped to `[x, x + max_width)`.
    /// Returns the number of terminal columns advanced.
    pub fn draw_str(&mut self, x: u16, y: u16, max_width: u16, text: &str, style: Style) -> u16 {
        if y >= self.height || x >= self.width || max_width == 0 {
            return 0;
        }
        let limit = x.saturating_add(max_width).min(self.width);
        let mut cursor = x;

        for ch in text.chars() {
            if ch == '\n' || ch == '\r' || ch.is_control() {
                continue;
            }
            let cw = UnicodeWidthChar::width(ch).unwrap_or(0) as u16;
            if cw == 0 {
                continue;
            }
            if cursor.saturating_add(cw) > limit {
                break;
            }
            let idx = (y as usize) * (self.width as usize) + (cursor as usize);
            self.cells[idx] = Cell {
                ch,
                style,
                continuation: false,
            };
            if cw == 2 && cursor + 1 < limit {
                self.cells[idx + 1] = Cell {
                    ch: ' ',
                    style,
                    continuation: true,
                };
            }
            cursor = cursor.saturating_add(cw);
        }
        cursor.saturating_sub(x)
    }

    /// Draw a string centered horizontally inside `[x, x + width)`.
    pub fn draw_centered(&mut self, x: u16, y: u16, width: u16, text: &str, style: Style) {
        let display_w = display_width(text).min(width as usize) as u16;
        let offset = width.saturating_sub(display_w) / 2;
        self.draw_str(
            x.saturating_add(offset),
            y,
            width.saturating_sub(offset),
            text,
            style,
        );
    }

    /// Draw a horizontal divider line across `[x, x + width)`.
    pub fn draw_hline(&mut self, x: u16, y: u16, width: u16, ch: char, style: Style) {
        if y >= self.height {
            return;
        }
        let x_end = x.saturating_add(width).min(self.width);
        for col in x..x_end {
            self.set_cell(col, y, ch, style);
        }
    }

    /// Draw a vertical divider line down `[y, y + height)`.
    pub fn draw_vline(&mut self, x: u16, y: u16, height: u16, ch: char, style: Style) {
        if x >= self.width {
            return;
        }
        let y_end = y.saturating_add(height).min(self.height);
        for row in y..y_end {
            self.set_cell(x, row, ch, style);
        }
    }

    /// Export the buffer to plain UTF-8 lines (ideal for deterministic tests & CLI snapshots).
    pub fn to_plain_text(&self) -> String {
        let mut out = String::with_capacity((self.width as usize + 1) * self.height as usize);
        for row in 0..self.height {
            let mut line = String::with_capacity(self.width as usize);
            let row_start = (row as usize) * (self.width as usize);
            for col in 0..self.width {
                let cell = &self.cells[row_start + (col as usize)];
                if !cell.continuation {
                    line.push(cell.ch);
                }
            }
            out.push_str(line.trim_end());
            out.push('\n');
        }
        out
    }

    pub fn cells(&self) -> &[Cell] {
        &self.cells
    }
}

pub fn display_width(s: &str) -> usize {
    s.chars()
        .filter(|c| !c.is_control())
        .map(|c| UnicodeWidthChar::width(c).unwrap_or(0))
        .sum()
}

/// Truncate a string to fit within `max_cols` terminal columns, appending `…` if clipped.
pub fn truncate_to_width(s: &str, max_cols: usize) -> String {
    if max_cols == 0 {
        return String::new();
    }
    if display_width(s) <= max_cols {
        return s.to_string();
    }
    let mut out = String::new();
    let mut cols = 0usize;
    let target = max_cols.saturating_sub(1);
    for ch in s.chars() {
        if ch.is_control() {
            continue;
        }
        let w = UnicodeWidthChar::width(ch).unwrap_or(0);
        if cols + w > target {
            break;
        }
        out.push(ch);
        cols += w;
    }
    if max_cols >= 1 {
        out.push('…');
    }
    out
}

/// Word-wrap text into lines fitting within `max_cols` terminal columns.
pub fn wrap_text(text: &str, max_cols: usize) -> Vec<String> {
    if max_cols == 0 {
        return Vec::new();
    }
    let mut lines = Vec::new();
    for raw_line in text.split('\n') {
        if raw_line.is_empty() {
            lines.push(String::new());
            continue;
        }
        let mut current = String::new();
        let mut current_w = 0usize;
        for word in raw_line.split_whitespace() {
            let word_w = display_width(word);
            if current_w == 0 {
                if word_w <= max_cols {
                    current.push_str(word);
                    current_w = word_w;
                } else {
                    // Break oversized unbroken tokens cleanly
                    for ch in word.chars() {
                        let cw = UnicodeWidthChar::width(ch).unwrap_or(0);
                        if current_w + cw > max_cols && !current.is_empty() {
                            lines.push(std::mem::take(&mut current));
                            current_w = 0;
                        }
                        current.push(ch);
                        current_w += cw;
                    }
                }
            } else if current_w + 1 + word_w <= max_cols {
                current.push(' ');
                current.push_str(word);
                current_w += 1 + word_w;
            } else {
                lines.push(std::mem::take(&mut current));
                current_w = 0;
                if word_w <= max_cols {
                    current.push_str(word);
                    current_w = word_w;
                } else {
                    for ch in word.chars() {
                        let cw = UnicodeWidthChar::width(ch).unwrap_or(0);
                        if current_w + cw > max_cols && !current.is_empty() {
                            lines.push(std::mem::take(&mut current));
                            current_w = 0;
                        }
                        current.push(ch);
                        current_w += cw;
                    }
                }
            }
        }
        lines.push(current);
    }
    if lines.is_empty() {
        lines.push(String::new());
    }
    lines
}

#[derive(Debug, Clone, Copy, Default)]
pub struct FrameMetrics {
    pub diff_cells: usize,
    pub total_cells: usize,
    pub bytes_emitted: usize,
    pub flush_micros: u64,
}

/// Double-buffered differential renderer emitting minimal ANSI updates to any `Write` sink.
pub struct DiffRenderer {
    front: Option<CellBuffer>,
    pub last_metrics: FrameMetrics,
}

impl Default for DiffRenderer {
    fn default() -> Self {
        Self::new()
    }
}

impl DiffRenderer {
    pub fn new() -> Self {
        Self {
            front: None,
            last_metrics: FrameMetrics::default(),
        }
    }

    pub fn invalidate(&mut self) {
        self.front = None;
    }

    /// Diff `back` against the previously presented `front` buffer and flush ONLY changed cells.
    pub fn flush<W: Write>(&mut self, out: &mut W, back: &CellBuffer) -> io::Result<FrameMetrics> {
        let start = Instant::now();
        let w = back.width();
        let h = back.height();
        let full_redraw = match self.front.as_ref() {
            Some(prev) => prev.width() != w || prev.height() != h,
            None => true,
        };

        let mut staging: Vec<u8> = Vec::with_capacity(4096);
        let mut diff_cells = 0usize;
        let mut active_style: Option<Style> = None;
        let mut last_cursor: Option<(u16, u16)> = None;

        for y in 0..h {
            let row_off = (y as usize) * (w as usize);
            for x in 0..w {
                let idx = row_off + (x as usize);
                let cell = back.cells[idx];
                if cell.continuation {
                    continue;
                }
                let changed = if full_redraw {
                    true
                } else {
                    self.front
                        .as_ref()
                        .map(|f| f.cells[idx] != cell)
                        .unwrap_or(true)
                };
                if !changed {
                    continue;
                }
                diff_cells += 1;

                // Only emit MoveTo when cursor isn't already at (x, y)
                if last_cursor != Some((x, y)) {
                    queue!(staging, MoveTo(x, y))?;
                }

                // Emit minimal SGR deltas when style changes
                if active_style != Some(cell.style) {
                    apply_style_delta(&mut staging, active_style, cell.style)?;
                    active_style = Some(cell.style);
                }

                let mut utf8_buf = [0u8; 4];
                staging.extend_from_slice(cell.ch.encode_utf8(&mut utf8_buf).as_bytes());

                let cw = UnicodeWidthChar::width(cell.ch).unwrap_or(1) as u16;
                last_cursor = Some((x.saturating_add(cw.max(1)), y));
            }
        }

        if diff_cells > 0 {
            queue!(staging, SetAttribute(Attribute::Reset), ResetColor)?;
            let mut writer = BufWriter::new(out);
            writer.write_all(&staging)?;
            writer.flush()?;
        }

        self.front = Some(back.clone());

        let metrics = FrameMetrics {
            diff_cells,
            total_cells: (w as usize) * (h as usize),
            bytes_emitted: staging.len(),
            flush_micros: start.elapsed().as_micros() as u64,
        };
        self.last_metrics = metrics;
        Ok(metrics)
    }
}

fn apply_style_delta(out: &mut Vec<u8>, prev: Option<Style>, next: Style) -> io::Result<()> {
    let need_attr_reset = prev.is_some_and(|p| {
        (p.bold && !next.bold)
            || (p.dim && !next.dim)
            || (p.underline && !next.underline)
            || (p.reverse && !next.reverse)
    });

    if need_attr_reset || prev.is_none() {
        queue!(
            out,
            SetAttribute(Attribute::Reset),
            SetForegroundColor(next.fg.to_crossterm()),
            SetBackgroundColor(next.bg.to_crossterm())
        )?;
        if next.bold {
            queue!(out, SetAttribute(Attribute::Bold))?;
        }
        if next.dim {
            queue!(out, SetAttribute(Attribute::Dim))?;
        }
        if next.underline {
            queue!(out, SetAttribute(Attribute::Underlined))?;
        }
        if next.reverse {
            queue!(out, SetAttribute(Attribute::Reverse))?;
        }
        return Ok(());
    }

    let p = prev.unwrap();
    if p.fg != next.fg {
        queue!(out, SetForegroundColor(next.fg.to_crossterm()))?;
    }
    if p.bg != next.bg {
        queue!(out, SetBackgroundColor(next.bg.to_crossterm()))?;
    }
    if !p.bold && next.bold {
        queue!(out, SetAttribute(Attribute::Bold))?;
    }
    if !p.dim && next.dim {
        queue!(out, SetAttribute(Attribute::Dim))?;
    }
    if !p.underline && next.underline {
        queue!(out, SetAttribute(Attribute::Underlined))?;
    }
    if !p.reverse && next.reverse {
        queue!(out, SetAttribute(Attribute::Reverse))?;
    }
    Ok(())
}
