#!/usr/bin/env python3
"""La vie sauvage / Wild Life — 5 wildlife prints, one pack."""

from pathlib import Path
import zipfile
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_digitix import BASE, TMP, process_image, image_files

COLLECTION = "wild-life"
TITLE_EN = "Wild Life"
TITLE_FR = "La vie sauvage"
PRICE = "$11.99"

PRINTS = [
    (1, "bird", "src-wild-01.jpg", "Bird in the Evening Sky", "Oiseau au couchant"),
    (2, "deer", "src-wild-02.jpg", "Deer in the Forest", "Cerf en forêt"),
    (3, "elephant", "src-wild-03.jpg", "Elephant in the Savanna", "Éléphant en savane"),
    (4, "lion", "src-wild-04.jpg", "Lion Portrait", "Lion (portrait)"),
    (5, "turtle", "src-wild-05.jpg", "Sea Turtle", "Tortue marine"),
]


def license_text(title_en, title_fr):
    return f"""DIGITIXx — PERSONAL USE LICENSE
Product: {TITLE_EN} — {title_en} / {title_fr}
Price: {PRICE}

You may print and use these files for personal, non-commercial projects.
You may not resell, redistribute, sublicense, share, or upload these files
as your own work. Commercial use requires a separate license.

This is a digital product. No physical item is shipped.
If a file is corrupted or incomplete, contact the seller for a replacement.

Files:
- PDF 8x10, 11x14, 16x20, A4, A3 (300 dpi)
- JPG 3000x3750 (300 dpi)

Print at 100% / actual size. Do not use "fit to page" if you need the
exact printed size; check your printer margins.
"""


def readme_text(idx, total, title_en, title_fr):
    return f"""{TITLE_FR} — {title_fr} ({title_en})
DIGITIXx — digital download

This is {idx} of {total} prints in the {TITLE_FR} / {TITLE_EN} set.

What you get:
- PDF 8x10, 11x14, 16x20, A4, A3 (300 dpi)
- JPG 3000x3750 (300 dpi)

License:
Personal, non-commercial use only. No resale, redistribution, or sharing
of the files. See LICENSE.txt.

Print:
Print at 100% / actual size. A4/A3 PDFs include white margins so the
image keeps its 4:5 proportions. For an exact frame size, use the
8x10 / 11x14 / 16x20 PDFs.

Price: {PRICE}
"""


def collection_readme():
    lines = [
        f"{TITLE_EN} — {TITLE_FR}",
        "DIGITIXx — digital collection",
        "",
        f"Prints: {len(PRINTS)}",
        "",
        "What you get:",
        "- 5 PDF sizes per print: 8x10, 11x14, 16x20, A4, A3 (300 dpi)",
        "- 1 JPG 3000x3750 (300 dpi) per print",
        "- LICENSE.txt and README.txt in each print folder",
        "",
        "Prints:",
    ]
    for idx, slug, src, title_en, title_fr in PRINTS:
        lines.append(f"- {idx:02d}. {title_en} / {title_fr}")
    lines += [
        "",
        f"Price: {PRICE}",
        "",
        "License: personal, non-commercial use only. No resale, redistribution,",
        "or sharing of the files. Commercial use requires a separate license.",
        "This is a digital product. No physical item is shipped.",
        "",
        "Print at 100% / actual size. A4/A3 PDFs include white margins.",
        "For an exact frame size, use the 8x10 / 11x14 / 16x20 PDFs.",
        "",
        "Note: source images are 1752 px wide; files are upscaled to the",
        "delivery sizes. Digital use and prints up to 11x14 are sharpest.",
        "",
        "Folder structure:",
        "image-01 ... image-05, each with its PDFs, JPG, LICENSE.txt and README.txt.",
        "",
    ]
    return "\n".join(lines)


def add_print(zf, idx, slug, src_name, title_en, title_fr):
    idx = f"{idx:02d}" if isinstance(idx, int) else str(idx)
    folder = f"digitixx/{COLLECTION}/image-{idx}"
    src = TMP / src_name
    process_image(COLLECTION, idx, slug, src, title_en)
    img_dir = BASE / "products" / COLLECTION / f"image-{idx}"
    for path in image_files(img_dir, COLLECTION, idx):
        if path.name.endswith(".pdf") or path.name.endswith("_3000x3750_300dpi.jpg"):
            zf.write(path, arcname=f"{folder}/{path.name}")
    lics = img_dir / "LICENSE.txt"
    readm = img_dir / "README.txt"
    lics.write_text(license_text(title_en, title_fr), encoding="utf-8")
    readm.write_text(readme_text(idx, len(PRINTS), title_en, title_fr), encoding="utf-8")
    zf.write(lics, arcname=f"{folder}/LICENSE.txt")
    zf.write(readm, arcname=f"{folder}/README.txt")


def main():
    pack = BASE / "packs" / "digitixx-wild-life-pack-v1.zip"
    pack.parent.mkdir(exist_ok=True)
    if pack.exists():
        pack.unlink()
    with zipfile.ZipFile(pack, "w", zipfile.ZIP_DEFLATED) as zf:
        for idx, slug, src, title_en, title_fr in PRINTS:
            add_print(zf, idx, slug, src, title_en, title_fr)
        readme = BASE / "products" / COLLECTION / "COLLECTION-README.txt"
        readme.write_text(collection_readme(), encoding="utf-8")
        zf.write(readme, arcname=f"digitixx/{COLLECTION}/COLLECTION-README.txt")
    print(pack, pack.stat().st_size)


if __name__ == "__main__":
    main()