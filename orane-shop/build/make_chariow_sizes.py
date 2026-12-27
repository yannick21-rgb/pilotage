#!/usr/bin/env python3
"""
Digitixx — génère les visuels Chariow aux formats demandés :
  - vigette 600x600 px
  - bannière 702x260 px
Pour les 7 produits (6 collections + bundle).
"""

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

BASE = Path("/home/jhpy/orane-shop")
OUT = BASE / "assets" / "chariow"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

PRODUCTS = {
    "moon": (
        "Moon & Mountain",
        "$9.99",
        "4 prints · 5 formats · 300 dpi",
        BASE / "publish/images/moon-mountain/01.jpg",
    ),
    "violet": (
        "Violet Nebula",
        "$9.99",
        "4 prints · 5 formats · 300 dpi",
        BASE / "publish/images/violet-nebula/01.jpg",
    ),
    "wet": (
        "Wet Forest",
        "$9.99",
        "4 prints · 5 formats · 300 dpi",
        BASE / "publish/images/wet-forest/01.jpg",
    ),
    "wild": (
        "Wild Life",
        "$11.99",
        "5 prints · 5 formats · 300 dpi",
        BASE / "publish/images/wild-life/01.jpg",
    ),
    "wedding": (
        "The Wedding Dress",
        "$9.99",
        "4 prints · 5 formats · 300 dpi",
        BASE / "publish/images/wedding-dress/01.jpg",
    ),
    "flowers": (
        "Flowers",
        "$9.99",
        "4 prints · 5 formats · 300 dpi",
        BASE / "publish/images/flowers/01.jpg",
    ),
    "calm": (
        "The Calm Wall",
        "$24.99",
        "12 prints · 3 collections · 300 dpi",
        BASE / "assets/mockups/calm-wall-hero.jpg",
    ),
}


def cover(img, w, h):
    """Recadrage cover exact w x h."""
    s = max(w / img.width, h / img.height)
    img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
    x = (img.width - w) // 2
    y = (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


def grain(w, h, base, amp=4, seed=5):
    rng = np.random.default_rng(seed)
    arr = np.array(base, dtype=np.int16)
    noise = rng.integers(-amp, amp + 1, (h, w, 1), dtype=np.int16)
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8))


def fit_font(text, path, max_width, start, minimum=14):
    size = start
    while size > minimum:
        font = ImageFont.truetype(path, size)
        if font.getlength(text) <= max_width:
            return font
        size -= 1
    return ImageFont.truetype(path, minimum)


def make_thumb(key, art, seed):
    src = OUT / f"{key}-thumb.jpg"
    im = Image.open(src).convert("RGB") if src.exists() else Image.open(art).convert("RGB")
    im = im.resize((600, 600), Image.LANCZOS)
    out = OUT / f"{key}-vigette-600.jpg"
    im.save(out, "JPEG", quality=92, optimize=True)
    return out


def make_banner(key, title, price, subtitle, art, seed):
    w, h = 702, 260
    canvas = grain(w, h, (238, 231, 218), seed=seed)

    img = cover(Image.open(art).convert("RGB"), 170, 212)
    x, y = 12, 24

    shadow = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(shadow).rounded_rectangle(
        [x + 4, y + 4, x + img.width + 4, y + img.height + 4],
        radius=6,
        fill=130,
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(7))
    canvas.paste(Image.new("RGB", canvas.size, (35, 28, 22)), (0, 0), shadow)
    canvas.paste(img, (x, y))

    d = ImageDraw.Draw(canvas)
    tx = 198
    f_title = fit_font(title, FB, 490, 26)
    f_price = ImageFont.truetype(FB, 18)
    f_sub = ImageFont.truetype(FR, 12)
    f_small = ImageFont.truetype(FB, 11)

    d.text((tx, 40), title, font=f_title, fill=(28, 36, 36))
    d.text((tx, 84), price, font=f_price, fill=(96, 74, 52))
    d.text((tx, 118), subtitle, font=f_sub, fill=(80, 90, 86))
    d.text((tx, 142), "Usage personnel", font=f_sub, fill=(110, 118, 110))
    d.line([(tx, 172), (w - 18, 172)], fill=(190, 175, 150), width=1)
    d.text((tx, 180), "DIGITIXx", font=f_small, fill=(140, 120, 90))

    out = OUT / f"{key}-banner-702x260.jpg"
    canvas.save(out, "JPEG", quality=92, optimize=True)
    return out


def main():
    for seed, (key, values) in enumerate(PRODUCTS.items(), start=1):
        title, price, subtitle, art = values
        t = make_thumb(key, art, seed)
        b = make_banner(key, title, price, subtitle, art, seed)
        print(f"{key:8} {t.name:32} {t.stat().st_size // 1024:4} Ko  |  {b.name:34} {b.stat().st_size // 1024:4} Ko")


if __name__ == "__main__":
    main()