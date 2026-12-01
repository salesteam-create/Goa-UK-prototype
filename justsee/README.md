# Justsee Eyewear: website prototype

Static prototype of the Justsee home page and product page, built from the reference designs
(home + product page PDFs) and screen recordings.

Run locally: `python3 -m http.server` in this folder, then open `index.html`.
Product pages: `product.html?id=<product-id>` (ids in `js/data.js`).

## Products (10, from gloryfy.com, all with images + video)
Lifestyle: Gi37 Valencia Dusk, Gi51 Siena Burgundy, Gi31 Amsterdam Green, Gi37 Valencia Rose Havana,
Gi36 Marseille Dark Green, Gi44 Porto Cervo Fusion Olive (limited).
Sport: G40 Flatline Infrared, G15 Blast Blue, G24 Iceberg, G42 Smoke Grey.

Note: Gloryfy's product videos are shared per category, not per frame (all lifestyle frames use
the same 2 clips, all sport frames another 2). `assets/video/hero.mp4` and `advanced.mp4` are
montages cut from those clips.

## Working features
Pinned hero with title reveal, scroll-reactive category marquee, word-by-word text reveal,
product carousels, live countdown, sticky media that follows the card in view, sections that
slide over the previous one, parallax, draggable testimonials with progress bar, lens tabs,
basket drawer, wishlist, search, side menu, quantity stepper, Try Online and 360° modals,
FAQ accordions. Basket and wishlist persist in localStorage.

## Placeholders
Logo (temporary wordmark), testimonial quotes, prices in £ (Gloryfy EUR figures), checkout.

## Single-file version
`python3 tools/build_single.py` writes `dist/justsee-single-file.html`: both pages, all images,
videos, fonts, CSS and JS in one offline file (~11 MB). Product pages open via `#product=<id>`.
Images are recompressed for the bundle only (products 1000px, lifestyle 1600px).
