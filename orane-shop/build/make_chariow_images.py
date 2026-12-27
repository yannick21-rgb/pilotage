#!/usr/bin/env python3
"""Digitixx — régénère les visuels Chariow (thumb 1200x1200, bandeau 1600x600)
avec les nouvelles estampes. Pas d'objet physique, pas de fausse pièce à charger."""

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE = Path("/home/jhpy/orane-shop")
OUT = BASE / "assets" / "chariow"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

PRODUCTS = {
    "moon": ("Moon & Mountain", "$9.99", "moon-mountain", "01"),
    "violet": ("Violet Nebula", "$9.99", "violet-nebula", "01"),
    "wet": ("Wet Forest", "$9.99", "wet-forest", "01"),
    "wild": ("Wild Life", "$11.99", "wild-life", "01"),
    "wedding": ("The Wedding Dress", "$9.99", "wedding-dress", "01"),
    "flowers": ("Flowers", "$9.99", "flowers", "01"),
    "calm": ("The Calm Wall", "$24.99", None, None),
}


def grain(w, h, base, amp=4, seed=5):
    rng = np.random.default_rng(seed)
    arr = np.array(base, dtype=np.int16)
    noise = rng.integers(-amp, amp + 1, (h, w, 1), dtype=np.int16)
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8))


def fit(img, w, h):
    return ImageOps_fit(img, w, h)


def ImageOps_fit(img, w, h):
    # cover crop to w x h
    s = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
    x = (img.width - w) // 2
    y = (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


def shadow(canvas, img, x, y, blur=12):
    sh = Image.new("L", (img.width + 60, img.height + 60), 0)
    ImageDraw.Draw(sh).ellipse([30, 30, img.width + 30, img.height + 30], fill=110)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.paste(Image.new("RGB", (img.width + 60, img.height + 60), (25, 22, 20)),
                 (x - 30, y - 30), sh)


def thumb(img, out):
    w = h = 1200
    canvas = grain(w, h, (238, 231, 218))
    iw, ih = 980, 1220
    s = min(iw / img.width, ih / img.height)
    img = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
    x = (w - img.width) // 2
    y = (h - img.height) // 2 - 10
    shadow(canvas, img, x, y)
    canvas.paste(img, (x, y))
    canvas.save(out, "JPEG", quality=92, optimize=True)


def banner(title, price, img, out):
    w, h = 1600, 600
    canvas = grain(w, h, (236, 228, 214))
    # image block à gauche
    iw, ih = 620, 540
    s = min(iw / img.width, ih / img.height)
    img = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
    x, y = 70, (h - img.height) // 2
    shadow(canvas, img, x, y)
    canvas.paste(img, (x, y))
    # texte à droite
    d = ImageDraw.Draw(canvas)
    tx = 760
    f_t = ImageFont.truetype(FB, 68)
    f_p = ImageFont.truetype(FB, 42)
    f_s = ImageFont.truetype(FR, 34)
    d.text((tx, 150), title, font=f_t, fill=(28, 36, 36))
    d.text((tx, 250), price, font=f_p, fill=(96, 74, 52))
    d.text((tx, 330), "5 formats · 300 dpi · téléchargement immédiat", font=f_s, fill=(80, 90, 86))
    d.text((tx, 380), "Usage personnel uniquement", font=f_s, fill=(110, 118, 112))
    canvas.save(out, "JPEG", quality=92, optimize=True)


from PIL import ImageOps  # noqa: E402  (utilisé par fit)

if __name__ == "__main__":
    for key, (title, price, coll, idx) in PRODUCTS.items():
        if key == "calm":
            art = Image.open(BASE / "assets/mockups/calm-wall-hero.jpg").convert("RGB")
            thumb(art, OUT / f"calm-thumb.jpg")
            banner(title, price, art, OUT / f"calm-banner.jpg")
        else:
            art = Image.open(BASE / "publish/images" / coll / f"{idx}.jpg").convert("RGB")
            thumb(art, OUT / f"{key}-thumb.jpg")
            banner(title, price, art, OUT / f"{key}-banner.jpg")
    print("chariow images regenerated")