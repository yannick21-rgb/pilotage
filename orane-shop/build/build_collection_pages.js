#!/usr/bin/env node
/*
 * Digitixx — genere les pages collections statiques (SEO) pour les 5 langues.
 * Une page par produit et langue : /<lang>/collections/<slug>/
 * Le contenu vient de publish/i18n.js (une seule source).
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PUBLISH = path.join(ROOT, "publish");
const BASE = "https://digitix-blue.vercel.app";
const LANGS = ["en", "fr", "es", "pt", "it"];
const NAMES = { en: "English", fr: "Français", es: "Español", pt: "Português", it: "Italiano" };
const HTML_LANG = { en: "en", fr: "fr", es: "es", pt: "pt-PT", it: "it" };
const UI = {
  en: {
    home: "Home",
    related: "Related collections",
    journal: "Journal",
    language: "Language",
    share: {
      title: "Share this collection",
      hint: "Share the link to this page — the images and the price are included.",
      copy: "Copy link",
      copied: "Link copied!"
    }
  },
  fr: {
    home: "Accueil",
    related: "Collections associées",
    language: "Langue",
    share: {
      title: "Partager cette collection",
      hint: "Partage le lien de cette page : les images et le prix y sont inclus.",
      copy: "Copier le lien",
      copied: "Lien copié !"
    }
  },
  es: {
    home: "Inicio",
    related: "Colecciones relacionadas",
    language: "Idioma",
    share: {
      title: "Compartir esta colección",
      hint: "Comparte el enlace de esta página: incluye las imágenes y el precio.",
      copy: "Copiar enlace",
      copied: "¡Enlace copiado!"
    }
  },
  pt: {
    home: "Início",
    related: "Coleções relacionadas",
    language: "Idioma",
    share: {
      title: "Partilhar esta coleção",
      hint: "Partilha o link desta página: as imagens e o preço estão incluídos.",
      copy: "Copiar link",
      copied: "Link copiado!"
    }
  },
  it: {
    home: "Home",
    related: "Collezioni correlate",
    language: "Lingua",
    share: {
      title: "Condividi questa collezione",
      hint: "Condividi il link di questa pagina: immagini e prezzo inclusi.",
      copy: "Copia link",
      copied: "Link copiato!"
    }
  }
};
const ORDER = [
  "moon-mountain",
  "violet-nebula",
  "wet-forest",
  "wild-life",
  "wedding-dress",
  "flowers",
];
const BUNDLE = "calm-wall-collection";
const LAST_MOD = "2026-12-27";
const CONTACT = "yannickhoundonou11@gmail.com";

global.window = {};
require(path.join(PUBLISH, "i18n.js"));
const I18N = window.I18N;

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const slugFor = (key) => (key === BUNDLE ? "calm-wall" : key);

const priceNumber = (product) =>
  product.price.usd.replace(/[^\d.,]/g, "").replace(",", ".");

const imagesFor = (key, t) => {
  if (key === BUNDLE) {
    return [
      { src: "/images/moon-mountain/01.jpg", alt: t.products["moon-mountain"].alts[0] },
      { src: "/images/violet-nebula/01.jpg", alt: t.products["violet-nebula"].alts[0] },
      { src: "/images/wet-forest/01.jpg", alt: t.products["wet-forest"].alts[0] }
    ];
  }
  return t.products[key].alts.map((alt, i) => ({
    src: `/images/${key}/${String(i + 1).padStart(2, "0")}.jpg`,
    alt
  }));
};

const page = (lang, key) => {
  const t = I18N[lang];
  const p = t.products[key];
  const isBundle = key === BUNDLE;
  const slug = slugFor(key);
  const url = `${BASE}/${lang}/collections/${slug}/`;
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${BASE}/${l}/collections/${slug}/">`
  ).join("\n  ");

  const images = imagesFor(key, t);
  const galleryClass = isBundle ? "bundle-images" : "product-images";
  const gallery = images
    .map(
      (img) =>
        '<figure class="print"><img src="' +
        img.src +
        '" alt="' +
        esc(img.alt) +
        '" loading="eager" decoding="async"><figcaption>' +
        esc(img.alt) +
        "</figcaption></figure>"
    )
    .join("");

  const related = ORDER.filter((k) => k !== key)
    .map((k) => {
      const rp = t.products[k];
      const rslug = slugFor(k);
      const rimg = k === BUNDLE ? "/images/moon-mountain/01.jpg" : `/images/${k}/01.jpg`;
      return `<a class="related" href="/${lang}/collections/${rslug}/"><img src="${rimg}" alt="${esc(rp.name)}" loading="eager"><span><strong>${esc(rp.name)}</strong><br>${esc(rp.price.usd)}</span></a>`;
    })
    .join("");

  const buyLabel = isBundle ? p.buyBundle : p.buy;
  const save = isBundle ? `<span class="save">${esc(p.save)}</span>` : "";
  const imageUrl = BASE + "/" + (isBundle ? "images/moon-mountain/01.jpg" : `images/${key}/01.jpg`);
  const shareText = `${p.name} — Digitixx`;
  const shareWhatsApp = `https://wa.me/?text=${encodeURIComponent(shareText + "\n" + url)}`;
  const shareFacebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const shareX = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`;
  const shareTelegram = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.name)}`;
  const sharePinterest = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(imageUrl)}&description=${encodeURIComponent(p.name)}`;
  const shareLinkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: [BASE + "/" + (isBundle ? "images/moon-mountain/01.jpg" : `images/${key}/01.jpg`)],
    brand: { "@type": "Brand", name: "Digitixx" },
    offers: {
      "@type": "Offer",
      url: url,
      priceCurrency: "USD",
      price: priceNumber(p),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition"
    }
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: UI[lang].home, item: BASE + "/" },
      { "@type": "ListItem", position: 2, name: t.nav.collections, item: BASE + "/" },
      { "@type": "ListItem", position: 3, name: p.name, item: url }
    ]
  };

  const sizeRows = t.sizes.rows
    .map((row) => `<tr><td>${esc(row[0])}</td><td>${esc(row[1])}</td><td>${esc(row[2])}</td></tr>`)
    .join("\n          ");

  return `<!doctype html>
<html lang="${HTML_LANG[lang]}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.name)} — ${esc(p.count)} | Digitixx</title>
  <meta name="description" content="${esc(p.description)} ${esc(t.how.intro)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${BASE}/en/collections/${slug}/">
  <meta property="og:type" content="product">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(p.name)} — ${esc(p.count)} | Digitixx">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:image" content="${BASE}/${(isBundle ? "images/moon-mountain/01.jpg" : `images/${key}/01.jpg`)}">
  <meta property="og:image:alt" content="${esc(p.name)}">
  <meta property="og:locale" content="${lang === "pt" ? "pt_PT" : lang === "en" ? "en_US" : lang}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(p.name)} | Digitixx">
  <meta name="twitter:description" content="${esc(p.description)}">
  <meta name="theme-color" content="#f2ecdf">
  <link rel="icon" type="image/png" href="/brand/logo.png">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/collection.css">
  <link rel="stylesheet" href="/extras.css">
  <script type="application/ld+json">${JSON.stringify(productLd)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
  <script src="/lang-auto.js"></script>
</head>
<body>
  <header>
    <div class="wrap header-inner">
      <a class="brand" href="/?lang=${lang}">
        <img src="/brand/logo.png" alt="Digitixx">
        <span>
          <strong>Digitixx</strong>
          <span>${esc(t.brandTagline)}</span>
        </span>
      </a>
      <nav class="nav" aria-label="Main">
        <a href="/?lang=${lang}#collection">${esc(t.nav.collections)}</a>
        <a href="/?lang=${lang}#sizes">${esc(t.nav.sizes)}</a>
        <a href="/?lang=${lang}#how">${esc(t.nav.how)}</a>
        <a href="/${lang}/gallery/">Gallery</a>
        ${lang === "en" ? '<a href="/en/journal/">Journal</a>' : ""}
        <a href="/?lang=${lang}#subscribe">Get notified</a>
        <div class="lang">
          <select aria-label="${esc(UI[lang].language)}" onchange="try{localStorage.setItem('digitixx-lang', this.value)}catch(e){} if (this.value) window.location.href='/' + this.value + '/collections/${slug}/'">
            ${LANGS.map((l) => `<option value="${l}"${l === lang ? " selected" : ""}>${NAMES[l]}</option>`).join("")}
          </select>
        </div>
      </nav>
    </div>
  </header>

  <main>
    <section class="collection-hero wrap">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/?lang=${lang}">${esc(UI[lang].home)}</a> <span>/</span>
        <a href="/?lang=${lang}#collection">${esc(t.nav.collections)}</a> <span>/</span>
        <span>${esc(p.name)}</span>
      </nav>
      <p class="eyebrow">${esc(t.nav.collections)}</p>
      <h1>${esc(p.name)}</h1>
      <p class="lead">${esc(p.description)}</p>
      <div class="collection-buy">
        <span class="price"><strong>${esc(p.price.usd)}</strong><span>${esc(p.count)}</span></span>
        ${save}
        <button class="button" type="button" onclick="buy('${key}')">${esc(buyLabel)}</button>
      </div>
      <p class="small-note">${esc(t.how.intro)}</p>
      <p class="small-note">New collection? <a href="/?lang=${lang}#subscribe">Get an email</a>.</p>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="${galleryClass}">${gallery}</div>
      </div>
    </section>

    <section class="section share-section">
      <div class="wrap">
        <div class="share-head">
          <h2>${esc(UI[lang].share.title)}</h2>
          <p>${esc(UI[lang].share.hint)}</p>
        </div>
        <div class="share-buttons">
          <a class="share-btn" href="${shareWhatsApp}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="share-btn" href="${shareFacebook}" target="_blank" rel="noopener">Facebook</a>
          <a class="share-btn" href="${shareX}" target="_blank" rel="noopener">X</a>
          <a class="share-btn" href="${shareTelegram}" target="_blank" rel="noopener">Telegram</a>
          <a class="share-btn" href="${sharePinterest}" target="_blank" rel="noopener">Pinterest</a>
          <a class="share-btn" href="${shareLinkedIn}" target="_blank" rel="noopener">LinkedIn</a>
          <button class="share-btn share-copy" type="button" data-copy-url="${url}" data-copied="${esc(UI[lang].share.copied)}">${esc(UI[lang].share.copy)}</button>
        </div>
        <input class="share-url" type="text" value="${url}" readonly aria-label="${esc(UI[lang].share.copy)}">
        <p class="share-status" data-share-status role="status" aria-live="polite"></p>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="note"><strong>${esc(t.how.noteTitle)}</strong> ${esc(t.how.note)}</div>
      </div>
    </section>

    <section class="section">
      <div class="wrap two-col">
        <div>
          <p class="eyebrow">${esc(t.sizes.eyebrow)}</p>
          <h2 style="font-family: Georgia, 'Times New Roman', serif; font-size: 38px; font-weight: 400; margin: 0 0 16px;">${esc(t.sizes.title)}</h2>
          <p>${esc(t.sizes.intro)}</p>
        </div>
        <div>
          <table class="sizes">
            <thead>
              <tr><th>${esc(t.sizes.th.size)}</th><th>${esc(t.sizes.th.use)}</th><th>${esc(t.sizes.th.aspect)}</th></tr>
            </thead>
            <tbody>
          ${sizeRows}
            </tbody>
          </table>
          <p class="small-note">${esc(t.sizes.note)}</p>
        </div>
      </div>
    </section>

    ${lang === "en" ? `
    <section class="section">
      <div class="wrap">
        <div class="note"><strong>Planning your print?</strong> Read the guide to sizes, paper, printer settings and framing. <a href="/en/journal/how-to-print-wall-art-at-home/">How to print wall art at home →</a></div>
      </div>
    </section>` : ""}

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <h2>${esc(UI[lang].related)}</h2>
        </div>
        <div class="related-grid">${related}</div>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap footer-inner">
      <div>
        <strong>Digitixx</strong><br>
        ${esc(t.footer.tagline)}
      </div>
      <div>
        <a href="/?lang=${lang}#collection">${esc(t.footer.collections)}</a> ·
        <a href="/?lang=${lang}#sizes">${esc(t.footer.sizes)}</a><br>
        <a href="/?lang=${lang}#subscribe">Get notified</a> ·
        <a href="#" data-cookie-settings>Cookies</a> ·
        <a href="/${lang}/gallery/">Gallery</a><br>
        ${lang === "en" ? '<a href="/en/collections/">All collections</a><br><a href="/en/journal/">Journal</a><br>' : ""}
        ${esc(t.footer.license)} ${esc(t.footer.contact)} <a href="mailto:${CONTACT}">${CONTACT}</a>
      </div>
    </div>
  </footer>

  <script src="/i18n.js"></script>
  <script src="/links.js"></script>
  <script src="/share-v5.js"></script>
  <script src="/consent.js"></script>
  <script src="/newsletter.js"></script>
</body>
</html>`;
};

const sitemapUrls = [
  `  <url>
    <loc>${BASE}/</loc>
    <lastmod>${LAST_MOD}</lastmod>
  </url>`
];

ORDER.forEach((key) => {
  const slug = slugFor(key);
  LANGS.forEach((l) => {
    let xml = `  <url>
    <loc>${BASE}/${l}/collections/${slug}/</loc>
    <lastmod>${LAST_MOD}</lastmod>`;
    LANGS.forEach((ll) => {
      xml += `\n    <xhtml:link rel="alternate" hreflang="${ll}" href="${BASE}/${ll}/collections/${slug}/"/>`;
    });
    xml += `\n  </url>`;
    sitemapUrls.push(xml);
  });
});

sitemapUrls.push(`  <url>
    <loc>${BASE}/en/collections/</loc>
    <lastmod>${LAST_MOD}</lastmod>
  </url>`);

sitemapUrls.push(`  <url>
    <loc>${BASE}/en/cookies/</loc>
    <lastmod>${LAST_MOD}</lastmod>
  </url>`);

const journalUrls = [
  `${BASE}/en/journal/`,
  `${BASE}/en/journal/minimalist-wall-art-ideas/`,
  `${BASE}/en/journal/how-to-print-wall-art-at-home/`,
  `${BASE}/en/journal/neutral-bedroom-decor/`,
  `${BASE}/en/journal/japandi-wall-art/`,
  `${BASE}/en/journal/us-wall-art-prints/`,
  `${BASE}/en/journal/us-wall-art-size-guide/`,
  `${BASE}/en/journal/how-to-hang-wall-art/`
];
journalUrls.forEach((loc) => {
  sitemapUrls.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${LAST_MOD}</lastmod>
  </url>`);
});

const galleryUrls = LANGS.map((l) => `${BASE}/${l}/gallery/`);
galleryUrls.forEach((loc) => {
  sitemapUrls.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${LAST_MOD}</lastmod>
  </url>`);
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls.join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${BASE}/sitemap.xml
`;

LANGS.forEach((lang) => {
  ORDER.forEach((key) => {
    const dir = path.join(PUBLISH, lang, "collections", slugFor(key));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), page(lang, key), "utf8");
  });
});

fs.writeFileSync(path.join(PUBLISH, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(PUBLISH, "robots.txt"), robots, "utf8");

const total = LANGS.length * ORDER.length;
console.log(`generated ${total} collection pages + sitemap.xml + robots.txt`);