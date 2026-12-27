const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "publish");
const BASE = "https://digitix-blue.vercel.app";
const LANGS = ["en", "fr", "es", "pt", "it"];
const NAMES = { en: "EN", fr: "FR", es: "ES", pt: "PT", it: "IT" };
const ORDER = ["moon-mountain", "violet-nebula", "wet-forest", "wild-life", "wedding-dress", "flowers"];
const COUNTS = {
  "moon-mountain": 4,
  "violet-nebula": 4,
  "wet-forest": 4,
  "wild-life": 5,
  "wedding-dress": 4,
  "flowers": 4
};

const UI = {
  en: {
    title: "Every print, all in one place.",
    lead: "Twenty-five prints from six collections. Click any image to open it large; use the filters to focus on one collection. The gallery is for viewing — purchase is on the collection page.",
    all: "All prints",
    view: "View collection",
    close: "Close",
    prev: "Previous image",
    next: "Next image",
    filterLabel: "Filter by collection",
    collections: "Collections",
    journal: "Journal",
    subscribe: "Get notified",
    cookies: "Cookies",
    home: "Home",
    notice: "Gallery for viewing only. Files are purchased on the collection pages."
  },
  fr: {
    title: "Toutes les impressions, à un seul endroit.",
    lead: "Vingt-cinq impressions de six collections. Cliquez sur une image pour l’agrandir ; utilisez les filtres pour ne garder qu’une collection. Cette galerie sert à l’affichage — l’achat se fait sur la page de la collection.",
    all: "Toutes les images",
    view: "Voir la collection",
    close: "Fermer",
    prev: "Image précédente",
    next: "Image suivante",
    filterLabel: "Filtrer par collection",
    collections: "Collections",
    journal: "Journal",
    subscribe: "Être informé",
    cookies: "Cookies",
    home: "Accueil",
    notice: "Galerie d’affichage uniquement. Les fichiers sont achetés sur les pages de collections."
  },
  es: {
    title: "Todas las impresiones en un solo lugar.",
    lead: "Veinticinco impresiones de seis colecciones. Haz clic en una imagen para abrirla grande; usa los filtros para enfocar una colección. La galería es para ver — la compra es en la página de la colección.",
    all: "Todas las imágenes",
    view: "Ver colección",
    close: "Cerrar",
    prev: "Imagen anterior",
    next: "Imagen siguiente",
    filterLabel: "Filtrar por colección",
    collections: "Colecciones",
    journal: "Journal",
    subscribe: "Avísame",
    cookies: "Cookies",
    home: "Inicio",
    notice: "Galería solo para ver. Los archivos se compran en las páginas de colección."
  },
  pt: {
    title: "Todas as impressões num só sítio.",
    lead: "Vinte e cinco impressões de seis coleções. Clique numa imagem para abrir grande; usa os filtros para focar uma coleção. A galeria é para visualizar — a compra é na página da coleção.",
    all: "Todas as imagens",
    view: "Ver coleção",
    close: "Fechar",
    prev: "Imagem anterior",
    next: "Imagem seguinte",
    filterLabel: "Filtrar por coleção",
    collections: "Coleções",
    journal: "Journal",
    subscribe: "Ser avisado",
    cookies: "Cookies",
    home: "Início",
    notice: "Galeria apenas para visualizar. Os ficheiros são comprados nas páginas de coleção."
  },
  it: {
    title: "Tutte le stampe in un solo posto.",
    lead: "Venticinque stampe di sei collezioni. Tocca un’immagine per aprirla grande; usa i filtri per concentrarti su una collezione. La galleria è per visualizzare — l’acquisto è sulla pagina della collezione.",
    all: "Tutte le immagini",
    view: "Vedi collezione",
    close: "Chiudi",
    prev: "Immagine precedente",
    next: "Immagine successiva",
    filterLabel: "Filtra per collezione",
    collections: "Collezioni",
    journal: "Journal",
    subscribe: "Avvisami",
    cookies: "Cookie",
    home: "Home",
    notice: "Galleria solo per visualizzare. I file si acquistano sulle pagine delle collezioni."
  }
};

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function productNames(lang) {
  const source = fs.readFileSync(path.join(ROOT, "i18n.js"), "utf8");
  const sandbox = { window: {} };
  // eslint-disable-next-line no-new-func
  new Function("window", source)(sandbox.window);
  const products = sandbox.window.I18N[lang].products;
  return ORDER.map((key) => {
    const value = products[key];
    return { key, name: typeof value === "string" ? value : value.name };
  });
}

function galleryPage(lang) {
  const ui = UI[lang];
  const products = productNames(lang);
  const images = products.flatMap((product) =>
    Array.from({ length: COUNTS[product.key] }, (_, index) => ({
      ...product,
      number: index + 1,
      file: String(index + 1).padStart(2, "0")
    }))
  );

  const filters = [
    `<button type="button" data-filter="all" aria-pressed="true">${esc(ui.all)}</button>`,
    ...products.map(
      (product) =>
        `<button type="button" data-filter="${esc(product.key)}" aria-pressed="false">${esc(product.name)}</button>`
    )
  ].join("");

  const cards = images
    .map((image) => {
      const caption = `${esc(image.name)} · ${String(image.number).padStart(2, "0")}`;
      const collectionUrl = `/${lang}/collections/${image.key}/`;
      return `
        <figure class="gallery-item" data-collection="${esc(image.key)}" data-caption="${esc(caption)}" data-link="${esc(collectionUrl)}">
          <img src="/images/${esc(image.key)}/${esc(image.file)}.jpg" alt="${esc(image.name)} — Print ${image.number}" loading="lazy">
          <figcaption>
            <span>${esc(image.name)}</span>
            <a class="collection-link" href="${esc(collectionUrl)}">${esc(ui.view)}</a>
          </figcaption>
        </figure>`;
    })
    .join("");

  const langLinks = LANGS.map(
    (code) =>
      `<a href="/${code}/gallery/" class="${code === lang ? "current" : ""}">${NAMES[code]}</a>`
  ).join("");

  const schemaImages = images
    .map(
      (image) =>
        `{"@type":"ImageObject","contentUrl":"${BASE}/images/${image.key}/${image.file}.jpg","name":"${esc(image.name)} — Print ${image.number}"}`
    )
    .join(",");

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(ui.title)} | Digitixx</title>
  <meta name="description" content="Twenty-five prints from six Digitixx collections in one gallery. Filter by collection and open any image large. For viewing; purchases are on the collection pages.">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${BASE}/${lang}/gallery/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(ui.title)} | Digitixx">
  <meta property="og:description" content="Twenty-five prints from six collections. Filter and view every Digitixx print in one gallery.">
  <meta property="og:url" content="${BASE}/${lang}/gallery/">
  <meta property="og:image" content="${BASE}/images/moon-mountain/01.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#f2ecdf">
  <link rel="icon" type="image/png" href="/brand/logo.png">
  <link rel="stylesheet" href="/gallery.css">
  <link rel="stylesheet" href="/extras.css">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "name": "Digitixx gallery",
    "description": "Twenty-five prints from six Digitixx collections.",
    "image": [${schemaImages}]
  }
  </script>
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/?lang=${lang}"><img src="/brand/logo.png" alt="Digitixx"><span><strong>Digitixx</strong><span>Digital wall art</span></span></a>
      <nav aria-label="Main">
        <a href="/?lang=${lang}#collection">${esc(ui.collections)}</a>
        <a href="/?lang=${lang}#sizes">Sizes</a>
        <a href="/?lang=${lang}#how">How it works</a>
        <a href="/en/journal/">${esc(ui.journal)}</a>
        <a href="/${lang}/gallery/" class="current" aria-current="page">Gallery</a>
      </nav>
      <div class="lang-switch" aria-label="Language">${langLinks}</div>
    </div>
  </header>

  <main>
    <section class="hero wrap">
      <p class="eyebrow">Gallery</p>
      <h1>${esc(ui.title)}</h1>
      <p class="lead">${esc(ui.lead)}</p>
      <p class="notice">${esc(ui.notice)}</p>
    </section>

    <section class="wrap">
      <div class="gallery-filter" role="group" aria-label="${esc(ui.filterLabel)}">
        ${filters}
      </div>
      <div class="gallery-grid">
        ${cards}
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <strong>Digitixx</strong> · Digital wall art · <a href="/?lang=${lang}#collection">${esc(ui.collections)}</a> · <a href="/en/journal/">${esc(ui.journal)}</a> · <a href="/?lang=${lang}#subscribe">${esc(ui.subscribe)}</a> · <a href="#" data-cookie-settings>${esc(ui.cookies)}</a><br>
      © 2026 Digitixx. Personal use license. No physical item is shipped.
    </div>
  </footer>

  <div class="lightbox" id="lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="${esc(ui.view)}">
    <button type="button" id="lightboxClose" aria-label="${esc(ui.close)}">×</button>
    <button type="button" id="lightboxPrev" aria-label="${esc(ui.prev)}">‹</button>
    <button type="button" id="lightboxNext" aria-label="${esc(ui.next)}">›</button>
    <img id="lightboxImage" src="" alt="">
    <p id="lightboxCaption" class="lightbox-caption"></p>
    <a id="lightboxLink" class="lightbox-link" href="#">${esc(ui.view)}</a>
  </div>

  <script src="/gallery.js"></script>
  <script src="/consent.js"></script>
</body>
</html>`;
}

LANGS.forEach((lang) => {
  const target = path.join(ROOT, lang, "gallery");
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, "index.html"), galleryPage(lang));
  console.log("wrote", path.join(lang, "gallery/index.html"));
});
