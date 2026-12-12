# Hinglaj Bags website

The showcase site for **Hinglaj Bags**, a bag wholesaler in Durgad Bail, Hubballi. It is built for phones first and fully prerendered, works offline, and has no backend: every order goes out as a WhatsApp message (or falls back to a call or directions).

- **Stack:** React 19 · React Router 8 (framework mode, prerendered) · Vite 8 · Tailwind CSS 4 · GSAP 3 + Lenis · Motion · React Hook Form + Zod
- **Docs:** [`docs/BRIEF.md`](docs/BRIEF.md) (the brief) · [`docs/STORYBOARD.md`](docs/STORYBOARD.md) (every scene and animation) · [`docs/DECISIONS.md`](docs/DECISIONS.md) (every choice made) · [`docs/PHOTO_SHOT_LIST.md`](docs/PHOTO_SHOT_LIST.md) (what to photograph)

---

## Run it on your laptop

You need **Node.js 22** ([nodejs.org](https://nodejs.org), "LTS") and **Git**. Recommended editor: **VS Code**, which offers the project's extensions (Tailwind, ESLint, Prettier) when you open the folder.

```bash
git clone https://github.com/jay-singh-01/HBH.git
cd HBH
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). Pages reload as you edit. To see the site on your phone, connect it to the same Wi-Fi and run `npm run dev -- --host`, then open the "Network" address it shows.

| Command                                                 | What it does                                                                                                |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                           | Development server with live reload                                                                         |
| `npm run build`                                         | Production build into `build/client` (fonts, images, prerendered pages, OG images, sitemap, service worker) |
| `npm run preview`                                       | Serves the production build at http://localhost:4173                                                        |
| `npm run typecheck` / `npm run lint` / `npm run format` | Checks and formatting                                                                                       |
| `npm test`                                              | Unit tests + Playwright smoke tests on a phone viewport (run `npm run build` first)                         |
| `npm run budgets`                                       | Checks JS, font and hero sizes against the performance budgets (after a build)                              |
| `npm run screenshots`                                   | Phone screenshots of every page into `screenshots/` (with `npm run preview` running)                        |
| `npm run images`                                        | Re-processes photos in `content/photos/`                                                                    |
| `npm run import:catalogue`                              | Turns catalogue files into catalogue rows (see below)                                                       |
| `npm run catalogue:brands`                              | Refreshes branded items, photos and videos from the brands' own online catalogues (see below)               |
| `npm run icons`                                         | Regenerates app icons and splash screens                                                                    |

**Test switches** (add them to any URL): `?nosplash` skips the opening zip; `?tier=a`, `?tier=b` or `?tier=c` forces the full, lighter or static motion level.

---

## Edit the content

Everything a shop owner would change lives in **`content/`**. You never need to touch `app/` for content.

| File                    | What's in it                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `content/store.ts`      | **Phone, WhatsApp**, hours, address, map location, delivery note, landmark          |
| `content/categories.ts` | The 11 categories: names, descriptions, size guides, optional minimum order (`moq`) |
| `content/suppliers.ts`  | Brands and their story lines, optional logo files                                   |
| `content/catalogue.csv` | Every item shown on the site (open it in Excel or Google Sheets)                    |
| `content/bulk.ts`       | The bulk-order presets ("School order", etc.)                                       |
| `content/seasons.ts`    | Seasonal themes and their dates                                                     |
| `content/quiz.ts`       | The "Find your bag" questions and budget bands                                      |
| `content/wholesale.ts`  | How wholesale works, and trade terms (payment modes etc.)                           |
| `content/strings.ts`    | Every sentence on the site, including the Kannada and Hindi lines                   |
| `content/images.json`   | Photo slots: alt text and credits                                                   |

### Add the phone and WhatsApp numbers (do this first)

In `content/store.ts`, fill in the international format without spaces:

```ts
phone: "+919876543210",
whatsapp: "+919876543210",
```

Until these are filled in, Call buttons stay hidden and every "Ask on WhatsApp" button falls back to Call, then to Directions. Once the numbers are in, the buttons appear across the whole site: the hero, bottom bar, order list, bulk builder, reels and the visit card.

### Photos on the site now

Branded items use their brand's own catalogue photos (see below). Category covers and general Hinglaj Select items currently use photos from **Unsplash** (free for commercial use), stored in `content/photos/stock/` with their sources in `content/photos/stock/sources.json` and listed on the `/credits` page. Every one is labelled "Representative photo". They are only used for general Hinglaj Select items and category covers, never for a branded item: those show a clean "Photo coming soon" tile until the brand's own catalogue images are imported.

To use a different photo for a category, change `photo` in `content/categories.ts`; for an item, change its `image` column in `content/catalogue.csv`. Swap them for real shop photos as soon as you have them.

### Add photos and clips

Follow [`docs/PHOTO_SHOT_LIST.md`](docs/PHOTO_SHOT_LIST.md): drop photos with the exact names (e.g. `shopfront.jpg`) into `content/photos/` and clips (e.g. `reel-1.mp4`, any phone format) into `content/videos/`, then push. The build makes AVIF/WebP/JPEG sizes and blur placeholders for photos, and converts each clip to a small, silent, phone-friendly MP4 (about 1.5 MB) with a poster. Clip captions and links (category or brand) are in `content/videos.json`; until a clip exists, its reel shows a slow camera move across a photo.

Video files you put in a brand's catalogue folder (`content/catalogues/<brand-id>/`) are converted by `npm run import:catalogue` and appear as that brand's reels.

### Branded items from the brands' own catalogues

`npm run catalogue:brands` reads the official online catalogues of the brands in `content/suppliers.ts` (each brand's `feed`): Safari, Lavie, American Tourister, VIP (with Skybags, Caprese and Aristocrat) and Wildcraft. For each brand it picks a varied handful per category (best-sellers and new arrivals first, one colour per model, only products on sale now) and saves:

- **rows** in `content/catalogue.csv` (origin `brand-site`, marked "Available to order"), with the brand's own product name, colours and sizes, and the product page in `source_url`. Prices and stock levels are never copied.
- **photos** in `content/catalogues/<brand>/img/`: the brand's main product photo, set on white for the site's cards.
- **product videos** (up to 3 per brand) in `content/catalogues/<brand>/`, converted to small silent clips and added to `content/videos.json` as reels.

Run it again now and then: items that sold out or were delisted are replaced; rows you edited by hand are kept. Change how many items per category with `per` in a brand's `feed`. The photos and videos belong to the brands and are credited on `/credits`.

### Add brand catalogues

1. Put catalogue images or PDFs (e.g. the ones received on WhatsApp) in `content/catalogues/<brand-id>/`, e.g. `content/catalogues/skybags/`. Brand ids are in `content/suppliers.ts`.
2. Run `npm run import:catalogue`. Each image or PDF page becomes a row in `content/catalogue.csv`, marked "Available to order".
3. Open `content/catalogue.csv` and fix names, categories, colours and sizes. Set `stock` to `in-stock` for "In the shop now" and `featured` to `yes` to feature an item. Re-running the import never overwrites a row you've edited.

`import:catalogue` can also fetch product images from the brands' websites when your computer can reach them. The starter rows (origin `starter`) are general item types with no model names or prices; delete them as real items arrive.

### Things marked TODO

Search the project for `TODO` to see what still needs real information: phone and WhatsApp, landmark, trade terms (payment modes, credit, minimum order), the About page story, and native-speaker review of every Kannada and Hindi line (`REVIEW native speaker` in `content/strings.ts`). The site never invents prices, stock counts, reviews or dates; anything missing is simply not shown.

---

## Put it online

`npm run build` writes a complete static site to `build/client/`: every page is a ready HTML file, so any static host works (your own server, cPanel hosting, Cloudflare Pages, GitHub Pages, Vercel…). Upload the **contents** of `build/client/` and set two things on the host:

- **Unknown addresses** should serve `__spa-fallback.html` with status 200 (it shows the site's own "not found" page).
- **Site address:** build with `SITE_URL=https://your-domain.in npm run build`, so canonical links, the sitemap and share images use your domain.

Files under `assets/`, `fonts/` and `img/` have content hashes in their names and can be cached for a year.

---

## Project layout

```
app/
  routes/       one file per page (+ og images, sitemap, robots)
  scenes/       the home page scenes (hero, carousel, reels, quiz, …) and their GSAP timelines
  components/   shared UI (header, bottom bar, order list, bulk builder, bag illustrations, …)
  motion/       device tiers, motion tokens, lazy GSAP loader
  lib/          links, hours, order list store, messages, SEO, catalogue loading
  styles/       app.css (Tailwind theme, textures, scroll-driven animations)
content/        everything editable (see above)
scripts/        build helpers: fonts, images, catalogue import, icons, service worker, budgets
tests/          unit + Playwright smoke tests
docs/           brief, storyboard, decisions, photo shot list
```
