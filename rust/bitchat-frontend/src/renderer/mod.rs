//! Custom Double-Buffered Differential Terminal Renderer (ZERO Ratatui).

pub mod buffer;
pub mod svg;
pub mod widgets;

pub use buffer::{Cell, CellBuffer, DiffRenderer, FrameMetrics, Style};
pub use svg::render_buffer_to_svg;
pub use widgets::Rect;
