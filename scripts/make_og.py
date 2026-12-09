#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Sampler 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용."""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (243, 241, 234)
CARD = (255, 253, 248)
INK = (26, 34, 48)
MUT = (76, 85, 100)
FAINT = (92, 90, 76)
RULE = (213, 211, 198)
INDIGO = (59, 74, 107)
SIGNAL = (138, 90, 31)
OK = (47, 107, 87)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


sans = lambda s: _font(FONT_SANS, s)
sans_b = lambda s: _font(FONT_SANS_B, s)
serif_b = lambda s: _font(FONT_SERIF_B, s)
mono = lambda s: _font(FONT_MONO, s)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def icon(size, path):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    rounded(d, (0, 0, size - 1, size - 1), max(6, size // 7), INDIGO)
    cols, rows = 5, 5
    pad = size * 0.18
    gap = (size - pad * 2) / (cols - 1)
    r = max(1.5, size * 0.032)
    picks = {(0, 1), (1, 0), (1, 2), (2, 1), (2, 3), (3, 0), (3, 2), (4, 1), (4, 3), (0, 3), (2, 4)}
    for yy in range(rows):
        for xx in range(cols):
            cx = pad + xx * gap
            cy = pad + yy * gap
            col = (216, 160, 122) if (xx, yy) in picks else (232, 238, 245)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    img.save(path)
    return img


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Sampler">
  <rect width="64" height="64" rx="13" fill="#3b4a6b"/>
  <g fill="#e8eef8">
    <circle cx="18" cy="18" r="3"/><circle cx="32" cy="14" r="3"/><circle cx="46" cy="18" r="3"/>
    <circle cx="14" cy="32" r="3"/><circle cx="32" cy="30" r="3"/><circle cx="50" cy="32" r="3"/>
    <circle cx="18" cy="46" r="3"/><circle cx="32" cy="48" r="3"/><circle cx="46" cy="46" r="3"/>
  </g>
  <circle cx="32" cy="30" r="6.5" fill="#d8a07a"/>
  <circle cx="32" cy="30" r="11" fill="none" stroke="#d8a07a" stroke-width="2"/>
</svg>
"""
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(H):
        if y % 4 == 0:
            d.line((0, y, W, y), fill=(238, 235, 226), width=1)
    d.rectangle((0, 0, W, 78), fill=(249, 247, 240))
    d.line((0, 78, W, 78), fill=RULE, width=2)
    d.text((64, 26), "Sampler", font=serif_b(30), fill=INK)
    d.text((190, 34), "표본 설계 판정", font=sans(17), fill=FAINT)
    d.text((W - 64, 38), "changgi.github.io/sampler", font=mono(15), fill=FAINT, anchor="ra")

    d.text((64, 140), "표본은", font=serif_b(58), fill=INK)
    d.text((64, 210), "대표를 증명한다", font=serif_b(58), fill=INDIGO)
    d.text((66, 300), "신뢰수준과 허용오차로 필요한 표본을 다시 세고, 층마다 계획한 표본과", font=sans(22), fill=MUT)
    d.text((66, 336), "뽑힌 번호를 견주어 이 표본이 무엇을 말할 수 있는지 가립니다.", font=sans(22), fill=MUT)

    x0, y0, x1, y1 = 700, 130, 1136, 512
    rounded(d, (x0, y0, x1, y1), 18, CARD, RULE, 2)
    d.rectangle((x0, y0, x1, y0 + 46), fill=(238, 235, 226))
    d.text((x0 + 20, y0 + 15), "표본 · 한빛기록원 2026", font=sans_b(15), fill=INK)
    d.text((x0 + 20, y0 + 74), "C", font=serif_b(56), fill=INDIGO)
    d.text((x0 + 74, y0 + 88), "73.5", font=serif_b(44), fill=INDIGO)
    d.text((x0 + 178, y0 + 96), "/ 100", font=mono(18), fill=FAINT)
    rows = [("계획 / 필요", "250 / 345", SIGNAL), ("달성 오차", "±6.26%", SIGNAL), ("설계효과", "1.1", OK), ("계열", "5", OK)]
    for i, (k, v, col) in enumerate(rows):
        ry = y0 + 186 + i * 58
        d.text((x0 + 24, ry), k, font=sans(18), fill=MUT)
        d.text((x1 - 24, ry - 3), v, font=sans_b(21), fill=col, anchor="ra")
        d.line((x0 + 24, ry + 38, x1 - 24, ry + 38), fill=(231, 228, 216), width=1)

    d.text((64, 470), "95%", font=serif_b(40), fill=INDIGO)
    d.text((64, 520), "신뢰수준", font=sans(16), fill=MUT)
    d.text((196, 470), "±5%", font=serif_b(40), fill=INDIGO)
    d.text((196, 520), "허용오차", font=sans(16), fill=MUT)
    d.text((328, 470), "345", font=serif_b(40), fill=INDIGO)
    d.text((328, 520), "필요 표본", font=sans(16), fill=MUT)

    d.line((64, 580, W - 64, 580), fill=RULE, width=2)
    d.text((64, 594), "n₀ = z²·p(1−p)/e² · 유한모집단 보정 n = n₀ / (1 + (n₀−1)/N)", font=mono(14), fill=FAINT)
    img.save(ROOT / "og.png")
    print("icons + og.png")


if __name__ == "__main__":
    main()
