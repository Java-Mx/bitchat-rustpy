//! Unified BitChat Button System & Dialog Spacing Tokens (Section 17).
//!
//! Provides ONE coherent button abstraction (`ButtonKind`, `ButtonState`,
//! `ButtonSpec`, `render_button_row`, `render_single_button`) and centralized
//! confirmation/dialog spacing constants consumed by every screen and modal so
//! zero screens invent ad-hoc button styles or cramped dialog layouts.

use ratatui::layout::{Alignment, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::Paragraph;
use ratatui::Frame;

use crate::ui::theme::ThemePalette;

/// Centralized vertical spacing between dialog title and body content.
pub const DIALOG_TITLE_GAP: u16 = 1;
/// Centralized vertical breathing room between confirmation/explanatory text and action buttons.
pub const DIALOG_CONTENT_TO_ACTIONS_GAP: u16 = 1;
/// Centralized vertical breathing room below action buttons inside dialogs.
pub const DIALOG_ACTIONS_BOTTOM_GAP: u16 = 1;
/// Centralized horizontal gap between adjacent buttons in a button group.
pub const BUTTON_GAP: u16 = 2;
/// Centralized horizontal padding (in cells on each side) inside a button label.
pub const BUTTON_H_PAD: usize = 2;

/// Semantic button category within the unified BitChat design system.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ButtonKind {
    /// Save, Apply, Connect, Confirm, Direct Message, Open Chat.
    Primary,
    /// Cancel, Back (Esc), Close (Esc), Keep Editing.
    Secondary,
    /// Quit, Discard Changes, Reset (when destructive), Block.
    Destructive,
    /// Edit, Settings, Peers, Commands, Help.
    Navigation,
    /// Refresh, Retry BLE, Retry LAN, Export JSON, Verify / Pin.
    Contextual,
}

/// Interactive visual state for any BitChat action button.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ButtonState {
    Normal,
    Focused,
    Selected,
    Hovered,
    Activated,
    Disabled,
}

/// Descriptor for one button in a unified button bar.
#[derive(Debug, Clone, Copy)]
pub struct ButtonSpec {
    pub id: &'static str,
    pub label: &'static str,
    pub kind: ButtonKind,
    pub state: ButtonState,
    /// Optional fixed width override (e.g. equal-width `Save | Cancel | Reset`).
    pub fixed_width: Option<u16>,
}

impl ButtonSpec {
    pub const fn new(id: &'static str, label: &'static str, kind: ButtonKind) -> Self {
        Self {
            id,
            label,
            kind,
            state: ButtonState::Normal,
            fixed_width: None,
        }
    }

    pub const fn with_state(mut self, state: ButtonState) -> Self {
        self.state = state;
        self
    }

    pub const fn with_width(mut self, width: u16) -> Self {
        self.fixed_width = Some(width);
        self
    }

    pub fn computed_width(&self) -> u16 {
        let natural = (self.label.chars().count() + BUTTON_H_PAD * 2) as u16;
        self.fixed_width.map(|w| w.max(natural)).unwrap_or(natural)
    }
}

/// Resolve the exact `(foreground, background, modifiers)` for a button from centralized theme tokens.
///
/// Preserves Python/Textual's clean white button typography on dark surfaces,
/// subtle dark-blue selection/focus (`p.selection` / `p.focus_surface`), restrained
/// hover surface (`p.button_hover`), and semantic destructive accent on `Quit`/`Discard`.
pub fn button_style(
    kind: ButtonKind,
    state: ButtonState,
    transparent_normal_bg: bool,
    p: &ThemePalette,
) -> Style {
    let normal_bg = if transparent_normal_bg {
        p.header_bg
    } else {
        p.button_bg
    };

    match state {
        ButtonState::Disabled => Style::default().fg(p.dim_text).bg(p.primary_surface),
        ButtonState::Activated => {
            let fg = match kind {
                ButtonKind::Destructive => p.error,
                _ => p.accent,
            };
            Style::default()
                .fg(fg)
                .bg(p.focus_surface)
                .add_modifier(Modifier::BOLD)
        }
        ButtonState::Focused | ButtonState::Selected => {
            let fg = match kind {
                ButtonKind::Destructive => p.error,
                _ => p.accent,
            };
            Style::default()
                .fg(fg)
                .bg(p.selection)
                .add_modifier(Modifier::BOLD)
        }
        ButtonState::Hovered => {
            let fg = match kind {
                ButtonKind::Destructive => p.error,
                ButtonKind::Primary | ButtonKind::Navigation => p.accent,
                _ => p.primary_text,
            };
            Style::default()
                .fg(fg)
                .bg(p.button_hover)
                .add_modifier(Modifier::BOLD)
        }
        ButtonState::Normal => {
            let fg = match kind {
                ButtonKind::Destructive if !transparent_normal_bg => p.primary_text,
                _ => p.primary_text,
            };
            Style::default()
                .fg(fg)
                .bg(normal_bg)
                .add_modifier(if transparent_normal_bg {
                    Modifier::empty()
                } else {
                    Modifier::BOLD
                })
        }
    }
}

/// Render a single unified BitChat button inside `rect`.
pub fn render_single_button(
    f: &mut Frame<'_>,
    rect: Rect,
    spec: &ButtonSpec,
    transparent_normal_bg: bool,
    p: &ThemePalette,
) {
    if rect.width == 0 || rect.height == 0 {
        return;
    }
    let style = button_style(spec.kind, spec.state, transparent_normal_bg, p);
    let label = center_pad(spec.label, rect.width as usize);
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(label, style)))
            .alignment(Alignment::Center)
            .style(style),
        rect,
    );
}

/// Render a horizontal row of unified buttons with consistent spacing and alignment,
/// returning `(Rect, id)` hitboxes for mouse click/hover handling.
pub fn render_button_row(
    f: &mut Frame<'_>,
    area: Rect,
    buttons: &[ButtonSpec],
    alignment: Alignment,
    gap: u16,
    p: &ThemePalette,
) -> Vec<(Rect, &'static str)> {
    let mut hitboxes = Vec::with_capacity(buttons.len());
    if buttons.is_empty() || area.width == 0 || area.height == 0 {
        return hitboxes;
    }

    // Shrink button widths gracefully if terminal is narrow so buttons never clip
    let raw_widths: Vec<u16> = buttons.iter().map(ButtonSpec::computed_width).collect();
    let total_gaps = gap.saturating_mul(buttons.len().saturating_sub(1) as u16);
    let raw_total: u16 = raw_widths.iter().sum::<u16>().saturating_add(total_gaps);

    let (eff_gap, widths): (u16, Vec<u16>) = if raw_total <= area.width {
        (gap, raw_widths)
    } else {
        let tight_gap = gap.min(1);
        let avail = area
            .width
            .saturating_sub(tight_gap.saturating_mul(buttons.len().saturating_sub(1) as u16));
        let per = (avail / (buttons.len() as u16)).max(4);
        let adjusted = raw_widths.into_iter().map(|w| w.min(per)).collect();
        (tight_gap, adjusted)
    };

    let used_w: u16 = widths
        .iter()
        .sum::<u16>()
        .saturating_add(eff_gap.saturating_mul(buttons.len().saturating_sub(1) as u16));

    let mut x = match alignment {
        Alignment::Center => area.x + area.width.saturating_sub(used_w) / 2,
        Alignment::Right => area.x + area.width.saturating_sub(used_w),
        Alignment::Left => area.x,
    };

    for (spec, w) in buttons.iter().zip(widths) {
        let clamped_w = w.min(area.x.saturating_add(area.width).saturating_sub(x));
        if clamped_w == 0 {
            break;
        }
        let r = Rect::new(x, area.y, clamped_w, 1);
        render_single_button(f, r, spec, false, p);
        hitboxes.push((r, spec.id));
        x = x.saturating_add(clamped_w).saturating_add(eff_gap);
    }

    hitboxes
}

fn center_pad(label: &str, width: usize) -> String {
    let chars = label.chars().count();
    if chars >= width {
        return label.chars().take(width).collect();
    }
    let total_pad = width - chars;
    let left = total_pad / 2;
    let right = total_pad - left;
    format!("{}{}{}", " ".repeat(left), label, " ".repeat(right))
}
