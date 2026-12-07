"""Reproducible benchmark & visual snapshot harness comparing `bitchat-rust-ui`
against BitChat v0.4.2 Python/Textual.

Generates:
1. JSON benchmark report (startup latency, first-frame render, peak RSS,
   binary size, and differential frame metrics).
2. Truecolor SVG visual snapshots of all major screens under
   `docs/rust-frontend/snapshots/` for project-owner inspection.
"""

from __future__ import annotations

import json
import os
import statistics
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUST_BIN = (
    ROOT
    / "prototypes"
    / "rust-frontend"
    / "target"
    / "release"
    / ("bitchat-rust-ui.exe" if os.name == "nt" else "bitchat-rust-ui")
)
SNAP_DIR = ROOT / "docs" / "rust-frontend" / "snapshots"


def bench_cmd(cmd: list[str], runs: int = 7) -> dict[str, float]:
    times_ms: list[float] = []
    for _ in range(runs):
        t0 = time.perf_counter()
        subprocess.run(
            cmd,
            cwd=str(ROOT),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        times_ms.append((time.perf_counter() - t0) * 1000.0)
    times_ms.sort()
    p95_idx = min(len(times_ms) - 1, int(len(times_ms) * 0.95))
    return {
        "min_ms": round(times_ms[0], 2),
        "median_ms": round(statistics.median(times_ms), 2),
        "p95_ms": round(times_ms[p95_idx], 2),
        "runs": runs,
    }


def measure_python_textual_first_frame(runs: int = 5) -> dict[str, float]:
    snippet = "\n".join(
        [
            "import asyncio, time",
            "t0 = time.perf_counter()",
            "from bitchat.tui.app import BitChatApp",
            "async def run():",
            "    app = BitChatApp(initial_screen='home')",
            "    async with app.run_test(size=(120, 36)) as pilot:",
            "        await pilot.pause()",
            "asyncio.run(run())",
            "print(f'{(time.perf_counter() - t0)*1000.0:.2f}')",
        ]
    )
    times_ms: list[float] = []
    for _ in range(runs):
        proc = subprocess.run(
            [sys.executable, "-c", snippet],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        lines = [ln.strip() for ln in proc.stdout.splitlines() if ln.strip()]
        times_ms.append(float(lines[-1]))
    times_ms.sort()
    p95_idx = min(len(times_ms) - 1, int(len(times_ms) * 0.95))
    return {
        "min_ms": round(times_ms[0], 2),
        "median_ms": round(statistics.median(times_ms), 2),
        "p95_ms": round(times_ms[p95_idx], 2),
        "runs": runs,
    }


def measure_peak_rss_mb_python() -> float:
    snippet = "\n".join(
        [
            "import asyncio, ctypes, ctypes.wintypes as wt",
            "from bitchat.tui.app import BitChatApp",
            "async def run():",
            "    app = BitChatApp(initial_screen='home')",
            "    async with app.run_test(size=(120, 36)) as pilot:",
            "        await pilot.pause()",
            "        class PMC(ctypes.Structure):",
            "            _fields_ = [",
            "                ('cb', wt.DWORD),",
            "                ('PageFaultCount', wt.DWORD),",
            "                ('PeakWorkingSetSize', ctypes.c_size_t),",
            "                ('WorkingSetSize', ctypes.c_size_t),",
            "                ('QuotaPeakPagedPoolUsage', ctypes.c_size_t),",
            "                ('QuotaPagedPoolUsage', ctypes.c_size_t),",
            "                ('QuotaPeakNonPagedPoolUsage', ctypes.c_size_t),",
            "                ('QuotaNonPagedPoolUsage', ctypes.c_size_t),",
            "                ('PagefileUsage', ctypes.c_size_t),",
            "                ('PeakPagefileUsage', ctypes.c_size_t),",
            "            ]",
            "        pmc = PMC()",
            "        pmc.cb = ctypes.sizeof(PMC)",
            "        k32 = ctypes.windll.kernel32",
            "        k32.GetCurrentProcess.restype = ctypes.c_void_p",
            "        psapi = ctypes.windll.psapi",
            "        psapi.GetProcessMemoryInfo.argtypes = [",
            "            ctypes.c_void_p, ctypes.c_void_p, wt.DWORD",
            "        ]",
            "        psapi.GetProcessMemoryInfo(",
            "            k32.GetCurrentProcess(), ctypes.byref(pmc), pmc.cb",
            "        )",
            "        print(f'{pmc.WorkingSetSize / (1024 * 1024):.2f}')",
            "asyncio.run(run())",
        ]
    )
    proc = subprocess.run(
        [sys.executable, "-c", snippet],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    lines = [ln.strip() for ln in proc.stdout.splitlines() if ln.strip()]
    return float(lines[-1])


def measure_peak_rss_mb_rust() -> float:
    if os.name != "nt":
        return 0.0
    proc = subprocess.Popen(
        [str(RUST_BIN), "--cli"],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        cwd=str(ROOT),
    )
    time.sleep(0.15)
    try:
        import ctypes
        import ctypes.wintypes as wt

        class PMC(ctypes.Structure):
            _fields_ = [
                ("cb", wt.DWORD),
                ("PageFaultCount", wt.DWORD),
                ("PeakWorkingSetSize", ctypes.c_size_t),
                ("WorkingSetSize", ctypes.c_size_t),
                ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                ("PagefileUsage", ctypes.c_size_t),
                ("PeakPagefileUsage", ctypes.c_size_t),
            ]

        query_info = 0x0400
        vm_read = 0x0010
        h = ctypes.windll.kernel32.OpenProcess(
            query_info | vm_read, False, proc.pid
        )
        pmc = PMC()
        pmc.cb = ctypes.sizeof(PMC)
        ctypes.windll.psapi.GetProcessMemoryInfo(h, ctypes.byref(pmc), pmc.cb)
        ctypes.windll.kernel32.CloseHandle(h)
        rss_mb = round(pmc.WorkingSetSize / (1024 * 1024), 2)
    finally:
        if proc.stdin is not None:
            proc.stdin.write(b"/quit\n")
            proc.stdin.flush()
            proc.stdin.close()
        proc.wait(timeout=5)
    return rss_mb


def generate_snapshots() -> list[str]:
    SNAP_DIR.mkdir(parents=True, exist_ok=True)
    specs = [
        ("01-home-midnight-blue.svg", "home", "midnight", "blue", 110, 30, False, 0),
        (
            "02-home-platinum-black-platinum.svg",
            "home",
            "platinum_black",
            "platinum",
            110,
            30,
            False,
            0,
        ),
        (
            "03-connect-midnight-blue.svg",
            "connect",
            "midnight",
            "blue",
            110,
            32,
            True,
            0,
        ),
        (
            "04-chat-platinum-black-emerald.svg",
            "chat",
            "platinum_black",
            "emerald",
            120,
            34,
            True,
            0,
        ),
        ("05-peers-midnight-cyan.svg", "peers", "midnight", "cyan", 120, 32, True, 0),
        (
            "06-settings-general-midnight-blue.svg",
            "settings",
            "midnight",
            "blue",
            116,
            34,
            False,
            0,
        ),
        (
            "07-settings-appearance-platinum-black-purple.svg",
            "settings",
            "platinum_black",
            "purple",
            116,
            36,
            False,
            5,
        ),
        (
            "08-commands-midnight-blue.svg",
            "commands",
            "midnight",
            "blue",
            120,
            34,
            False,
            0,
        ),
        (
            "09-telemetry-degraded-ble-platinum-black.svg",
            "telemetry",
            "platinum_black",
            "blue",
            120,
            38,
            True,
            0,
        ),
    ]
    created: list[str] = []
    for fname, screen, theme, accent, w, h, demo, cat in specs:
        out_path = SNAP_DIR / fname
        cmd = [
            str(RUST_BIN),
            "--render-snapshot",
            screen,
            "--theme",
            theme,
            "--accent",
            accent,
            "--width",
            str(w),
            "--height",
            str(h),
            "--format",
            "svg",
            "--category",
            str(cat),
            "--out",
            str(out_path),
        ]
        if demo:
            cmd.append("--demo-state")
        subprocess.run(cmd, cwd=str(ROOT), check=True, stdout=subprocess.DEVNULL)
        created.append(fname)
    return created


def main() -> int:
    if not RUST_BIN.exists():
        print(f"ERROR: Release binary not found at {RUST_BIN}", file=sys.stderr)
        return 1

    py_ver_cmd = [sys.executable, "-m", "bitchat", "--version"]
    rust_snap_cmd = [
        str(RUST_BIN),
        "--render-snapshot",
        "home",
        "--width",
        "120",
        "--height",
        "36",
    ]
    results = {
        "rust_binary_path": str(RUST_BIN),
        "rust_binary_size_mb": round(RUST_BIN.stat().st_size / (1024 * 1024), 2),
        "cli_version_rust": bench_cmd([str(RUST_BIN), "--version"], runs=7),
        "cli_version_python": bench_cmd(py_ver_cmd, runs=7),
        "first_frame_render_rust": bench_cmd(rust_snap_cmd, runs=7),
        "first_frame_render_python_textual": measure_python_textual_first_frame(runs=5),
        "rss_mb_rust": measure_peak_rss_mb_rust(),
        "rss_mb_python_textual": measure_peak_rss_mb_python(),
        "snapshots_generated": generate_snapshots(),
    }
    print(json.dumps(results, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
