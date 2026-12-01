# Vape Shop Sky redesign

A responsive static storefront preview with a GSAP-animated Caliburn G5 Vision hero, a featured collection, product pages, search, category and price filters, and locally saved favourites.

## Run locally
Serve this directory with any static web server. For example:

```sh
python3 -m http.server 3000
```
Open http://localhost:3000/.

## Design and motion
- Dark editorial system: near-black `#080a09`, acid lime `#d7ff3f`, warm paper and violet accents. Syne for display, Instrument Serif italic for accents, DM Sans for body.
- GSAP 3.12.5 + ScrollTrigger drive the hero intro, scroll progress, reveals, parallax, marquees, counters, the theatre section and card interactions. All other UI (age gate, menu, search, cursor, tilt, saved items, quick view, toast) lives in `fx.js`.
- Visible vapour rises from the vape on the hero, the theatre section and product pages via a lightweight sprite canvas system in `smoke.js`. It pauses off-screen, respects `prefers-reduced-motion`, and tints per stage (`data-smoke="light|dark"`).
- On desktop (≥1025px) the product showcase is a pinned horizontal rail driven by ScrollTrigger; the same rail falls back to native swipe/snap scrolling with arrow buttons on smaller screens. Every card opens a quick-view modal.
- Product photos are shown as framed prints on a per-product `bg` colour sampled from each source image, so each photo blends into its tile. Category tiles use content-cropped WebP assets (`assets/cat-*-crop.webp`).
- Age gate once per session (`sessionStorage` key `vss-age-ok`); favourites persist in `localStorage` (`vss-saved`).

## Important before launch
- This is a frontend preview, not a connected replacement for the existing store. The 9 featured products and prices in `data.js` are a manually captured snapshot; they are not synced with inventory or pricing.
- Product order buttons open the corresponding product on the existing vapeshopsky.com site, where ordering remains handled. The catalogue links to the existing full inventory as well.
- Favourites are stored only in the visitor's browser; there is no account, backend, native cart or payment integration here.
- Before replacing the live site, connect the actual catalogue, stock, prices and checkout, test performance on target devices, and review local legal requirements, age verification and nicotine warnings with qualified counsel.
- GSAP and ScrollTrigger 3.12.5 are included locally. Images are sourced from the existing store, including the Caliburn G5 Vision product photo used for the hero cutout. Confirm licensing and usage rights before deployment.
