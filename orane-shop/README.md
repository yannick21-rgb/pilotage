# Digitixx — collections d'impressions numériques

Boutique d'art mural numérique : 6 collections — 4 impressions chacune, sauf la faune sauvage à 5 — plus un bundle des 12.

- Moon & Mountain — 9,99 €
- Violet Nebula — 9,99 €
- Wet Forest — 9,99 €
- The Calm Wall (bundle) — 24,99 €

## Contenu d'un pack

Chaque impression comprend :

- PDF 8x10, 11x14, 16x20, A4 et A3 en 300 dpi
- JPG 3000x3750 en 300 dpi
- `LICENSE.txt` (usage personnel, non commercial)
- `README.txt` (tailles, impression, prix)

Un pack de collection contient 4 impressions, chacune dans son sous-dossier `image-01` à `image-04`, plus un `COLLECTION-README.txt`.
Le bundle contient les 3 collections et un `CALMWALL-README.txt`.

Le PNG maître 4000x5000 reste hors du ZIP : il sert à régénérer les PDF. Le ZIP contient les fichiers livrables au client.

## Dossier

```
orane-shop/
  products/                   # livrables : image-01/ ... PDF, JPG, LICENSE, README
    moon-mountain/
    violet-nebula/
    wet-forest/
    wild-life/
    wedding-dress/
    flowers/
  packs/                      # ZIP de vente
  publish/                    # site déployé (dépôt Git, Vercel)
  sources/                    # images sources (brutes par collection)
    moon-mountain/
    violet-nebula/
    wet-forest/
    wild-life/
    wedding-dress/
    flowers/
    generated/                # étapes de génération / staging du pipeline
  build/                      # scripts de génération
    build_digitix.py          # génère masters, JPG, PDF, web
    build_site_assets.py      # images du site + héros de collection/bundle
    build_rooms.py            # photos des 3 pièces du hero interactif + image de partage
    build_packs.py            # crée les ZIP
  assets/                     # visuels marketing
    brand/                    # logo source
    mockups/                  # mockups et héros
    rooms/                    # photos sources des pièces (Pexels, licence libre)
    chariow/                  # visuels produits Chariow
    pins/                     # épingles Pinterest
    previews/                 # planches de prévisualisation
  docs/                       # documentation
    report/                   # business plan, lancement, checklists
    plan/                     # plans de collections
    listings/                 # fiches produit EN/FR
  archive/                    # éléments obsolètes conservés
    old-packs-2026-12-22/     # anciens ZIP
    site-lune-foret/          # ancien miroir du site (autre dépôt)
    build_assets.py           # ancien script monolithique
```

## Régénérer

```bash
cd /home/jhpy/orane-shop

# 1. fichiers produits (maître, JPG, PDF, web)
python3 build/build_digitix.py

# 2. images du site + héros
python3 build/build_site_assets.py

# 2 bis. photos des pièces du hero interactif + image de partage
python3 build/build_rooms.py

# 3. ZIP de vente
python3 build/build_packs.py
```

`build_digitix.py` est reproductible : il saute les images déjà complètes.

## Site

Le site déployé est dans `publish/` (dépôt Git dédié, Vercel : `https://digitix-blue.vercel.app/`). Un push sur `main` déploie automatiquement.

Le site est une **page unique** avec i18n côté client : une seule source de contenu dans `publish/i18n.js`, rendue par `publish/app.js`. Changer de langue depuis le sélecteur EN / FR / ES / PT / IT remplace tout le texte en même temps (titres, descriptions, alt, tableaux, pied de page) sans rechargement et sans dupliquer les pages. L'URL garde le choix dans `?lang=xx`, et la sélection est mémorisée.

Langues : `en`, `fr`, `es`, `pt` (Portugal), `it`.

Collections : moon-mountain, violet-nebula, wet-forest, wild-life (5 impressions), wedding-dress (4 impressions), flowers (4 impressions), et le bundle The Calm Wall (12).

- Pour modifier une description : éditer `publish/i18n.js`, clé `products.<id>.description` dans la langue voulue.
- Pour ajouter une langue : dupliquer un bloc dans `i18n.js`, ajouter le code dans `LABELS` de `app.js`.
- Pour ajouter une collection : déposer ses livrables dans `products/<id>/image-01`, `image-02` … (avec les JPG `_web.jpg`), ajouter une entrée dans `products` de `i18n.js` (dans les 5 langues), l'ajouter à `ORDER` dans `app.js`, puis renseigner son lien dans `links.js`. Lancer ensuite `python3 build/build_site_assets.py` : il copie les images web dans `publish/images/<id>/` et régénère le héros de la collection. La nouvelle collection apparaît aussi automatiquement dans le sélecteur du hero d'accueil (liste des collections et vignettes des impressions).
- Le héros d'accueil est un aperçu interactif en situation : trois pièces photos (`publish/mockups/rooms/salon.jpg`, `chambre.jpg`, `cuisine.jpg`) et un seul tableau encadré superposé au mur. Le client choisit la pièce (Salon / Chambre / Cuisine) et l'impression (collection + vignette) pour voir le rendu. Les positions du cadre par pièce sont dans `publish/style.css` (`#roomStage[data-room=…] .art-frame`).
- Les photos des pièces viennent de Pexels (licence Pexels, usage libre) et sont dans `assets/rooms/` : salon par Rachel Claire (photo 4846459), chambre par Aljona Ovtšinnikova (28536695), cuisine par Alex Tyson (19966759). `build_rooms.py` les recadre en 4:5 et retire le petit cadre d'origine de la cuisine.
- `publish/fr/` redirige vers `index.html?lang=fr` pour les anciens liens.

Tester en local :

```bash
cd /home/jhpy/orane-shop/publish
python3 -m http.server 8001
```

Puis ouvrir `http://localhost:8001/` et changer de langue dans le sélecteur.

Le site affiche les impressions de chaque collection avec leur nom sous l’image (4, ou 5 pour la faune sauvage), plus le bundle. Le lien d’achat est dans `publish/links.js`.

## Paiement

Un seul lien de checkout par produit dans `publish/links.js` (clé `url`). Tant qu’il est vide, le bouton ouvre un email de contact. Le site affiche un seul bouton « Acheter » / « Buy » et une seule phrase de paiement, sans distinction internationale/locale.

## Note sur les visuels

Les visuels `01` de chaque collection sont les originales en 4000x5000.
Les visuels `02` à `04` ont été générés en 1024x1024, recadrés en 4:5 puis mis à l'échelle à 4000x5000. Ils sont nets pour le numérique et les petites impressions ; pour 11x14 et surtout 16x20 en 300 dpi, il faudra les régénérer en plus haute résolution. Les packs incluent bien les 5 tailles, mais la qualité du 11x14/16x20 dépend de cette mise à l'échelle.

## Sources

Les images sources sont dans `sources/<collection>/` ; les fichiers de travail du pipeline (étapes intermédiaires, recadrages, anciens masters) sont dans `sources/generated/`. Les livrables dans `products/<collection>/image-01` à `image-05` sont autonomes : les packs sont construits uniquement à partir d'eux.

L'ancien dossier `site/` (miroir d'un autre dépôt) et les anciens packs du 22/12 sont conservés dans `archive/`.