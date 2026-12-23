"""The web pages of every addon: what a phone on the box's network is sent.

Read as text, no browser: nothing may be fetched from outside the box, and the
colours of the shared look must stay readable (WCAG AA) on every surface.
"""
import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
UI = REPO / "shared" / "ui" / "gamecore-ui.css"
PAGES = sorted(REPO.glob("addons/*/web/index.html"))
SHARED = [UI, REPO / "shared/ui/gamecore-icons.js", *sorted((REPO / "shared/nav").iterdir())]


def _tokens() -> dict[str, str]:
    root = UI.read_text(encoding="utf-8").split(":root {", 1)[1].split("}", 1)[0]
    return dict(re.findall(r"--([\w-]+):\s*([^;]+);", root))


def _rgb(value: str, behind=(0, 0, 0)) -> tuple:
    if value.startswith("#"):
        value = value[1:] if len(value) == 7 else "".join(c * 2 for c in value[1:])
        return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))
    *colour, alpha = (float(x) for x in re.findall(r"[\d.]+", value))
    return tuple(c * alpha + b * (1 - alpha) for c, b in zip(colour, behind, strict=True))


def _luminance(rgb: tuple) -> float:
    parts = [c / 255 / 12.92 if c / 255 <= 0.03928 else ((c / 255 + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]


def _contrast(ink: str, ground: str) -> float:
    ground_rgb = _rgb(ground)
    light, dark = sorted((_luminance(_rgb(ink, ground_rgb)), _luminance(ground_rgb)), reverse=True)
    return (light + 0.05) / (dark + 0.05)


@pytest.mark.parametrize("page", [*PAGES, *SHARED], ids=lambda p: "/".join(p.parts[-3:]))
def test_a_page_asks_nothing_outside_the_box(page):
    text = page.read_text(encoding="utf-8")
    assert not re.search(r"""(?:src|href|url|import|fetch)\s*[=(]?\s*["'(]\s*(?:https?:)?//\w""", text)


@pytest.mark.parametrize("ink", ["ink", "ink-2", "ink-3", "danger", "ok", "warn", "accent-soft"])
@pytest.mark.parametrize("ground", ["bg", "surface", "raised", "hover"])
def test_every_ink_reads_on_every_surface(ink, ground):
    tokens = _tokens()
    assert _contrast(tokens[ink], tokens[ground]) >= 4.5


@pytest.mark.parametrize("ground", ["ink", "danger", "warn"])
def test_the_dark_ink_reads_on_the_light_fills(ground):
    tokens = _tokens()
    assert _contrast(tokens["ink-dark"], tokens[ground]) >= 4.5


def test_the_rom_page_counts_the_games_it_shows():
    """A delete used to leave the size read when the page opened: "0 games, 128 KiB"."""
    page = next(p for p in PAGES if p.parts[-3] == "rom-manager").read_text(encoding="utf-8")
    assert "totalSize" not in page
