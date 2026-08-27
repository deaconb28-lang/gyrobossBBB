# Gyro Boss — Marketing Website

Single-page marketing site for **Gyro Boss**, a Mediterranean/Middle Eastern
grill at 17171 Bothell Way NE, Lake Forest Park, WA 98155.

Built from the `design_handoff_gyro_boss_site` package. The handoff's HTML
prototype was a design reference only — none of its structure or its `support.js`
runtime is carried over. This is a fresh implementation in Astro.

## Goals, in the handoff's priority order

1. Push visitors to the third-party ordering page.
2. Let visitors read the full menu without leaving the page.
3. Surface phone, address, and hours (business + carryout).

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | [Astro](https://astro.build) 7, `output: 'static'` | One static page. No UI framework runtime is shipped. |
| Styling | Plain CSS with custom properties, scoped per component | Design tokens live in `src/styles/tokens.css`; components own their own rules. |
| Interactivity | ~3 KB of hand-written TypeScript | Tabs, cart counter and the floating button are the only moving parts. |
| Images | `astro:assets` (sharp) | Hashed, WebP, lazy below the fold. |
| Fonts | `@fontsource/*`, self-hosted | The handoff specifies self-hosting for production. |
| Tests | Vitest (data) + Playwright (behaviour, desktop and mobile) | |

## Getting started

```bash
npm install
npm run dev        # http://localhost:4321
```

| Script | Does |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Static build into `dist/` |
| `npm run serve` | Serve `dist/` on :4321 |
| `npm run check` | `astro check` — TypeScript across `.astro` and `.ts` |
| `npm run test` | Vitest unit tests (menu data validation) |
| `npm run test:e2e` | Playwright end-to-end tests (builds first) |
| `npm run verify` | check → unit → build → e2e. What CI runs. |

If your environment ships a Chromium instead of letting Playwright manage one:

```bash
PLAYWRIGHT_CHROMIUM_PATH=/path/to/chromium npm run test:e2e
```

## Editing content

Nothing below requires touching a component.

- **Menu** — `src/data/menu.json`. Categories render as tabs in file order; the
  first is the default tab. Prices are strings like `"9.99"`.
  `src/data/menu.ts` validates the file at build time, so a malformed edit
  fails the build with the exact path (`categories[2].items[1].name …`) rather
  than shipping a broken page.
- **Hours, address, phone, social links, ordering URL** — `src/data/site.ts`.
- **The three House Favorites cards** — `src/data/favorites.ts`.
- **Design tokens** (every colour, font and shadow from the handoff) —
  `src/styles/tokens.css`. Change values there, never in a component.

## Layout

```
src/
├── assets/images/      client photos + logo, optimized at build time
├── components/         one per section of the page
├── data/               menu.json, site.ts, favorites.ts, menu.ts (validator)
├── layouts/            BaseLayout.astro — head, SEO, JSON-LD, script wiring
├── pages/index.astro   section order
├── scripts/            cart, menu tabs, floating button, header offset
└── styles/             tokens.css, global.css
scripts/serve-dist.mjs  static server used by the Playwright suite
tests/{unit,e2e}/
```

## Notes on the implementation

Where this departs from a literal transcription of the prototype, and why:

- **The whole menu is server-rendered.** All 7 categories and 47 items are in
  the HTML; switching tabs only toggles the `hidden` attribute. The prototype
  rendered just the active category from JS. Rendering everything puts the full
  menu and its prices in front of search engines, which matters more than a few
  KB for a neighbourhood restaurant. The staggered row entrance still replays on
  every tab change, because leaving `display: none` restarts a CSS animation on
  its own.
- **Tabs use the ARIA tabs pattern** — `role="tablist"`/`tab`/`tabpanel`,
  roving `tabindex`, and arrow/Home/End keys, as the handoff's accessibility
  notes ask.
- **The `+` buttons name their item** (`Add Gyro Sandwich to cart`) and the new
  count is announced through a polite live region.
- **The floating button's reveal is an `IntersectionObserver`** on the hero, not
  a scroll listener. Its three nested elements exist because the reveal, the
  idle "dance" and the hover lift all animate `transform` and would otherwise
  fight — the handoff flags this.
- **`scroll-margin-top` is measured, not hardcoded.** The design's 80px assumes
  the 86px desktop header; the responsive header is taller, so
  `src/scripts/header-offset.ts` keeps `--gb-header-offset` equal to the
  header's real height.
- **Mobile** follows the handoff's intended adaptations: two-row header (logo +
  Order Online, then nav + phone), stacked hero, 2×2 photo strip, single-column
  favorites and menu, scrollable tab strip, 2-column gallery, stacked Come By.
  Verified free of horizontal overflow from 320px up.
- **Reduced motion** disables the marquee, the dance, the row stagger and smooth
  scrolling.
- **Without JavaScript** the tab bar is hidden and every category is shown at
  once, each under its own heading.

## Before launch

Carried over from the handoff's open questions, plus what came up building it:

1. **Confirm prices and hours with the owner.** Both were transcribed from
   client screenshots. Note the handoff README says "46 items"; the prototype
   data actually contains **47**, so at least one item was miscounted somewhere.
2. **Replace the photography.** Every food photo is a low-resolution screenshot
   grab — several are only ~150px tall and are being upscaled by CSS. They are
   emitted at native resolution deliberately, since requesting larger renditions
   would upscale rather than sharpen. Originals will visibly improve the page.
3. **Request a vector logo.** `logo.avif` is 300×300; the hero seal renders it
   at 138px, so it holds up for now, but an SVG would be better.
4. **Decide the fate of the `+` buttons.** They currently increment a demo
   counter, as designed. The handoff's recommendation stands: deep-link each one
   to that item on the ordering platform if the provider supports it, otherwise
   drop the `+` and both cart badges. `site.orderUrl` in `src/data/site.ts` is
   the single place the ordering link is configured.
5. **Set the real canonical domain** in `astro.config.mjs` (`site`). It is
   currently `https://www.gyrobosslfp.com`, which is where the ordering page
   lives; confirm this is also where the marketing site will be served.

## Deployment

`npm run build` emits a fully static `dist/` — deployable to any static host
(Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, plain nginx) with no
server-side runtime.
