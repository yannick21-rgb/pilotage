# Digitixx — collections d'impressions numériques

Boutique d'art mural numérique : 5 collections, 4 impressions par collection, plus un set de 5 impressions de faune sauvage et un bundle des 12.

- Moon & Mountain — 8,99 € / 5 500 XOF
- Violet Nebula — 6,99 € / 4 500 XOF
- Wet Forest — 14,99 € / 9 000 XOF
- The Calm Wall (bundle) — 24,99 € / 15 000 XOF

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
  products/
    moon-mountain/
      image-01/ ... image-04/   # PDF, JPG, LICENSE, README
      zen_4000x5000_300dpi.png  # source/master
      ...
    violet-nebula/
    wet-forest/
  packs/
    digitixx-moon-mountain-pack-v2.zip
    digitixx-violet-nebula-pack-v2.zip
    digitixx-wet-forest-pack-v2.zip
    digitixx-calm-wall-bundle-v2.zip
  site/                         # miroir du site publié
  publish/                      # site déployé (GitHub Pages)
  build/
    build_digitix.py            # génère masters, JPG, PDF, web
    build_site_assets.py        # images du site + héros de collection/bundle
    build_packs.py              # crée les ZIP
  report/
```

## Régénérer

```bash
cd /home/jhpy/orane-shop

# 1. fichiers produits (maître, JPG, PDF, web)
python3 build/build_digitix.py

# 2. images du site + héros
python3 build/build_site_assets.py

# 3. ZIP de vente
python3 build/build_packs.py
```

`build_digitix.py` est reproductible : il saute les images déjà complètes.

## Site

Le site déployé est dans `publish/` (Vercel : `https://digitix-blue.vercel.app/`). GitHub Pages est désactivé : seuls les push sur `main` déploient Vercel.
`site/` est un miroir local.

Le site est une **page unique** avec i18n côté client : une seule source de contenu dans `publish/i18n.js`, rendue par `publish/app.js`. Changer de langue depuis le sélecteur EN / FR / ES / PT / IT remplace tout le texte en même temps (titres, descriptions, alt, tableaux, pied de page) sans rechargement et sans dupliquer les pages. L'URL garde le choix dans `?lang=xx`, et la sélection est mémorisée.

Langues : `en`, `fr`, `es`, `pt` (Portugal), `it`.

Collections : moon-mountain, violet-nebula, wet-forest, wild-life (5 impressions), wedding-dress (4 impressions), flowers (4 impressions), et le bundle The Calm Wall (12).

- Pour modifier une description : éditer `publish/i18n.js`, clé `products.<id>.description` dans la langue voulue.
- Pour ajouter une langue : dupliquer un bloc dans `i18n.js`, ajouter le code dans `LABELS` de `app.js`.
- Pour ajouter un produit : ajouter ses 4 images dans `images/<id>/01.jpg` à `04.jpg`, puis une entrée dans `products` de `i18n.js` et l'ajouter au `ORDER` de `app.js`.
- `publish/fr/` redirige vers `index.html?lang=fr` pour les anciens liens.

Tester en local :

```bash
cd /home/jhpy/orane-shop/publish
python3 -m http.server 8001
```

Puis ouvrir `http://localhost:8001/` et changer de langue dans le sélecteur.

Le site affiche 4 images par collection et le bundle des 12. Les liens d'achat sont dans `publish/links.js`.

## Whop

Quatre ZIP sont prêts à publier sur Whop :

1. `digitixx-moon-mountain-pack-v2.zip`
2. `digitixx-violet-nebula-pack-v2.zip`
3. `digitixx-wet-forest-pack-v2.zip`
4. `digitixx-calm-wall-bundle-v2.zip`

Le lien Whop de Moon & Mountain est déjà branché dans `publish/links.js` (`plan_5vbMsc7nlyasm`). Pour les trois autres, il faut créer les produits sur Whop, joindre le ZIP correspondant, puis coller les liens dans `publish/links.js` sous les clés `violet-nebula`, `wet-forest` et `calm-wall-collection`. Tant que le lien est vide, le bouton ouvre un email de contact.

## Note sur les visuels

Les visuels `01` de chaque collection sont les originales en 4000x5000.
Les visuels `02` à `04` ont été générés en 1024x1024, recadrés en 4:5 puis mis à l'échelle à 4000x5000. Ils sont nets pour le numérique et les petites impressions ; pour 11x14 et surtout 16x20 en 300 dpi, il faudra les régénérer en plus haute résolution. Les packs incluent bien les 5 tailles, mais la qualité du 11x14/16x20 dépend de cette mise à l'échelle.

## Anciens fichiers

Les fichiers plats `products/<collection>/<name>_...pdf` et `.jpg` sont les sources/masters des visuels `01`. Les packs utilisent les dossiers `image-01` à `image-04`.