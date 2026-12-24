#!/usr/bin/env python3
"""Sinh biểu tượng app (icons/*.png). Chạy: python3 -I tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)
NAVY, GOLD, INK, WHITE = "#2C4A5E", "#F2C230", "#1A1A1A", "#FFFFFF"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def icon(size, maskable=False, rounded=True):
    s = size * 4  # vẽ lớn rồi thu nhỏ cho mịn
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable or not rounded:
        d.rectangle([0, 0, s, s], fill=NAVY)
    else:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.2), fill=NAVY)
    safe = 0.62 if maskable else 0.78           # vùng an toàn của icon maskable
    w = int(s * safe); h = int(w * 0.42)
    x0 = (s - w) // 2; y0 = int(s * 0.5 - h * 0.78)
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=int(h * 0.16), fill=GOLD)
    f = ImageFont.truetype(BOLD, int(h * 0.62))
    tw = d.textlength("MANI", font=f)
    d.text(((s - tw) / 2, y0 + h / 2), "MANI", font=f, fill=INK, anchor="lm")
    f2 = ImageFont.truetype(BOLD, int(h * 0.36))
    d.text((s / 2, y0 + h + h * 0.55), "HỌC", font=f2, fill=WHITE, anchor="mm")
    return im.resize((size, size), Image.LANCZOS)


icon(192).save(OUT / "icon-192.png")
icon(512).save(OUT / "icon-512.png")
icon(512, maskable=True).save(OUT / "maskable-512.png")
icon(180, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")
icon(32).save(OUT / "favicon-32.png")
print("Đã sinh icons/")
