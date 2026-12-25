#!/usr/bin/env python3
"""
Digitixx — crée les ZIP de vente : un pack par collection (4 impressions) et le bundle (12).
Chaque impression contient 5 PDF 300 dpi + 1 JPG 3000x3750 + LICENSE + README.
Le PNG maître 4000x5000 reste hors du ZIP (il sert à régénérer les PDF).
"""

from pathlib import Path
import zipfile

BASE = Path("/home/jhpy/orane-shop")
PRODUCTS = BASE / "products"
PACKS = BASE / "packs"
PACKS.mkdir(exist_ok=True)

COLLECTIONS = {
    "moon-mountain": {
        "title_en": "Moon & Mountain",
        "title_fr": "Lune sur la Montagne",
        "price_display": "9,99 €",
        "prints": [
            ("01", "Full Moon and Stars", "Pleine Lune et Étoiles"),
            ("02", "Lunar Surface", "Surface Lunaire"),
            ("03", "Moon Above a Mountain Landscape", "Lune au-dessus d'un Paysage Montagneux"),
            ("04", "Mountain Peak at Twilight", "Cime au Crépuscule"),
        ],
    },
    "violet-nebula": {
        "title_en": "Violet Nebula",
        "title_fr": "Nebuleuse Violette",
        "price_display": "9,99 €",
        "prints": [
            ("01", "Gas Giant with Rings", "Géante Gazeux avec Anneaux"),
            ("02", "Nebula Gas Clouds and Stars", "Nébuleuse de Gaz et d’Étoiles"),
            ("03", "Planet in Deep Space", "Planète dans l’Espace Profond"),
            ("04", "Deep Space", "Espace Profond"),
        ],
    },
    "wet-forest": {
        "title_en": "Wet Forest",
        "title_fr": "Forêt Humide",
        "price_display": "9,99 €",
        "prints": [
            ("01", "Boreal Forest in Autumn", "Forêt Boréale en Automne"),
            ("02", "Forest during Blue Hour", "Forêt à l’Heure Bleue"),
            ("03", "Spruce Forest at Dawn", "Forêt d’Épicéa à l’Aube"),
            ("04", "Sunlight Illuminating Ferns", "Soleil Illuminant les Fougères"),
        ],
    },
    "flowers": {
        "title_en": "Flowers",
        "title_fr": "Fleurs",
        "price_display": "9,99 €",
        "prints": [
            ("01", "Blooming Peony", "Péonie en fleur"),
            ("02", "Cherry Branch at Twilight", "Branche de cerisier au crépuscule"),
            ("03", "Red Tulips in Grass", "Tulipes rouges dans l’herbe"),
            ("04", "Sunflowers in a Field", "Tournesols dans un champ"),
        ],
    },
    "wedding-dress": {
        "title_en": "The Wedding Dress",
        "title_fr": "La Robe de Mariage",
        "price_display": "9,99 €",
        "prints": [
            ("01", "Gown I", "Robe I"),
            ("02", "Gown II", "Robe II"),
            ("03", "Gown III", "Robe III"),
            ("04", "Gown IV", "Robe IV"),
        ],
    },
}


def license_text(collection_title, print_title, price):
    return f"""DIGITIXx — PERSONAL USE LICENSE
Product: {collection_title} — {print_title}
Price: {price}

You may print and use these files for personal, non-commercial projects.
You may not resell, redistribute, sublicense, share, or upload these files
as your own work. Commercial use requires a separate license.

This is a digital product. No physical item is shipped.
If a file is corrupted or incomplete, contact the seller for a replacement.

Files:
- PDF 8x10, 11x14, 16x20, A4, A3 (300 dpi)
- JPG 3000x3750 (300 dpi)

Print at 100% / actual size. Do not use "fit to page" if you want the
exact printed size; check your printer margins.
"""


def readme_text(collection_title, print_title, collection_slug, index, total, price):
    return f"""{collection_title} — {print_title}
DIGITIXx — digital download

This is {index} of {total} prints in the {collection_slug} collection.

What you get:
- PDF 8x10, 11x14, 16x20, A4, A3 (300 dpi)
- JPG 3000x3750 (300 dpi)

License:
Personal, non-commercial use only. No resale, redistribution, or resale
of the files. See LICENSE.txt.

Print:
Print at 100% / actual size. A4/A3 PDFs include white margins so the
image keeps its 4:5 proportions. For an exact frame size, use the
8x10 / 11x14 / 16x20 PDFs.

Price: {price}
"""


def collection_readme(key, meta):
    lines = [
        f"{meta['title_en']} — 4 prints",
        "DIGITIXx — digital collection",
        "",
        "What you get:",
        "- 4 prints",
        "- Each print: PDF 8x10, 11x14, 16x20, A4, A3 (300 dpi)",
        "- Each print: JPG 3000x3750 (300 dpi)",
        "",
        "Prints:",
    ]
    for idx, en, fr in meta["prints"]:
        lines.append(f"- {idx}. {en} / {fr}")
    lines += [
        "",
        f"Price: {meta['price_display']}",
        "",
        "License: personal, non-commercial use only. No resale, redistribution,",
        "or sharing of the files. Commercial use requires a separate license.",
        "This is a digital product. No physical item is shipped.",
        "",
        "Print at 100% / actual size. A4/A3 PDFs include white margins.",
        "For an exact frame size, use the 8x10 / 11x14 / 16x20 PDFs.",
        "",
        "Folder structure:",
        "image-01 ... image-04, each with its PDFs, JPG, LICENSE.txt and README.txt.",
        "",
    ]
    return "\n".join(lines)


def bundle_readme():
    return """The Calm Wall — 12 prints
DIGITIXx — digital bundle

What you get:
- 3 collections: Moon & Mountain, Violet Nebula, Wet Forest
- 4 prints in each collection (12 total)
- Each print: PDF 8x10, 11x14, 16x20, A4, A3 (300 dpi)
- Each print: JPG 3000x3750 (300 dpi)

Price: 24,99 €

License: personal, non-commercial use only. No resale, redistribution,
or sharing of the files. Commercial use requires a separate license.
This is a digital product. No physical item is shipped.

Print at 100% / actual size. A4/A3 PDFs include white margins.
For an exact frame size, use the 8x10 / 11x14 / 16x20 PDFs.

Folder structure:
moon-mountain/, violet-nebula/, wet-forest/
Each collection folder contains image-01 ... image-04 and its own
COLLECTION-README.txt.
"""


def image_files(collection, idx):
    return [
        PRODUCTS / collection / f"image-{idx}" / f"{collection}-{idx}_8x10_300dpi.pdf",
        PRODUCTS / collection / f"image-{idx}" / f"{collection}-{idx}_11x14_300dpi.pdf",
        PRODUCTS / collection / f"image-{idx}" / f"{collection}-{idx}_16x20_300dpi.pdf",
        PRODUCTS / collection / f"image-{idx}" / f"{collection}-{idx}_A4_300dpi.pdf",
        PRODUCTS / collection / f"image-{idx}" / f"{collection}-{idx}_A3_300dpi.pdf",
        PRODUCTS / collection / f"image-{idx}" / f"{collection}-{idx}_3000x3750_300dpi.jpg",
    ]


def add_image_files(zf, collection, idx, title_en, title_fr, price, arc_prefix):
    folder = f"digitixx/{collection}/image-{idx}"
    for src in image_files(collection, idx):
        if not src.exists():
            raise FileNotFoundError(src)
        zf.write(src, arcname=f"{folder}/{src.name}")
    (PRODUCTS / collection / f"image-{idx}").mkdir(exist_ok=True)
    lics = PRODUCTS / collection / f"image-{idx}" / "LICENSE.txt"
    readm = PRODUCTS / collection / f"image-{idx}" / "README.txt"
    lics.write_text(license_text(COLLECTIONS[collection]["title_en"], title_en, price), encoding="utf-8")
    readm.write_text(
        readme_text(COLLECTIONS[collection]["title_en"], title_en, collection, idx, 4, price),
        encoding="utf-8",
    )
    zf.write(lics, arcname=f"{folder}/LICENSE.txt")
    zf.write(readm, arcname=f"{folder}/README.txt")


def build_collection_zip(key, meta):
    out = PACKS / f"digitixx-{key}-pack-v2.zip"
    if out.exists():
        out.unlink()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for idx, en, fr in meta["prints"]:
            add_image_files(zf, key, idx, en, fr, meta["price_display"], f"digitixx/{key}/image-{idx}")
        readme = PRODUCTS / key / "COLLECTION-README.txt"
        readme.write_text(collection_readme(key, meta), encoding="utf-8")
        zf.write(readme, arcname=f"digitixx/{key}/COLLECTION-README.txt")
    print(out, out.stat().st_size)


def build_bundle_zip():
    out = PACKS / "digitixx-calm-wall-bundle-v2.zip"
    if out.exists():
        out.unlink()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for key in ["moon-mountain", "violet-nebula", "wet-forest"]:
            meta = COLLECTIONS[key]
            for idx, en, fr in meta["prints"]:
                add_image_files(zf, key, idx, en, fr, meta["price_display"], f"digitixx/{key}/image-{idx}")
            readme = PRODUCTS / key / "COLLECTION-README.txt"
            if not readme.exists():
                readme.write_text(collection_readme(key, meta), encoding="utf-8")
            zf.write(readme, arcname=f"digitixx/{key}/COLLECTION-README.txt")
        zf.writestr("digitixx/CALMWALL-README.txt", bundle_readme())
    print(out, out.stat().st_size)


def main():
    for key, meta in COLLECTIONS.items():
        build_collection_zip(key, meta)
    build_bundle_zip()


if __name__ == "__main__":
    main()