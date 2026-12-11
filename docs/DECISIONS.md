# Decisions

Every choice made while building, newest last within each section. Defaults from the brief are listed first.

## Defaults from the brief (already decided)

- Brand "Hinglaj Bags"; house label "Hinglaj Select" (`content/site.ts`).
- `SITE_URL` env for canonical / sitemap / OG; default `http://localhost:5173`. On Netlify, `URL` is used if `SITE_URL` isn't set.
- Node 22 LTS + npm; Netlify via `netlify.toml` (`NODE_VERSION = "22"`).
- Missing data hides its button or line (phone, WhatsApp, MOQs, payment modes).
- Ask on WhatsApp → Call → Directions fallback, with the button label changing to match.
- Quiz budget bands: under ₹500; ₹500–1,500; ₹1,500–4,000; ₹4,000+ (`content/quiz.ts`).
- Steppers: 1s to 10, 5s to 50, 10s beyond. MOQ chips only where `content/categories.ts` sets `moq`.
- Placeholder illustrations until real photos/catalogues arrive.
- English UI with Kannada accents and one Hindi line; all strings in `content/strings.ts`.
- No analytics.

## Stack

- **Versions (Dec 2026):** React 19.3.1, React Router 8.5.3 (framework mode, `ssr: false`, everything prerendered), Vite 8.4, Tailwind 4.3, GSAP 3.15, Lenis 1.3, Motion 15.0 (latest stable; the brief said v14, the API we use is unchanged), React Hook Form 7.92, Zod 4.6, sharp 0.35, TypeScript 6.0.
- **Route transitions:** React 19.3 `<ViewTransition>` around `<Outlet>`; RR wraps navigations in `startTransition` by default, so this works without RR's deprecated view-transition props. Category tags use `name="tag-<slug>"` for the shared-element morph into the category header.
- **Loaders at build time:** category/brand/home data comes from `loader`s that run during prerender (`app/lib/catalogue.server.ts`), so the CSV parser and the catalogue never ship to the browser; the client gets small `.data` files.
- **Resource routes** generate `/sitemap.xml`, `/robots.txt` and every OG image (`/og/*.png`) at build time via prerender: one build step, works on Netlify without a browser.
- **`@gsap/react` removed:** `useGSAP` imports `gsap` statically, which would put GSAP (+ plugins) into the initial route bundle. Instead `app/motion/useScene.ts` lazy-loads GSAP and the scene module after hydration and scopes everything to a `gsap.context()` that reverts on unmount. Same lifecycle guarantees, ~45 KB less initial JS.
- **Plugins registered:** ScrollTrigger, SplitText, MotionPathPlugin. DrawSVG is replaced by CSS scroll-driven `stroke-dashoffset` (off the main thread); Observer, Flip and MorphSVG weren't needed, so they aren't registered.
- **Motion:** `LazyMotion` + `domAnimation`, loaded asynchronously, `m.*` components only (strict). Used for spring press-scale and tag-swing; the quiz uses native scroll-snap instead of drag so `domMax` isn't needed.
- **No shadcn/ui:** the native `<dialog>` gives a focus trap, Esc, inert background and top-layer for the order-list sheet, menu and reels feed with zero JS. Animated with `@starting-style` + `transition-behavior: allow-discrete`.
- **Zod mini** (`zod/mini`) for the bulk builder: same validation, ~17 KB less JS, keeping `/bulk-order` inside the 180 KB budget.
- **Fonts:** Bricolage Grotesque (display) + Anek Latin (UI) via Fontsource; Anek Kannada and Anek Devanagari are **subset at build time** to just the characters the site uses (`scripts/fonts.mjs`, harfbuzz via `subset-font`): 19 KB and 5 KB instead of 114 KB and 258 KB. Initial fonts: 108 KB.
- **Dependencies added beyond the brief:** `subset-font` (font subsetting), `pdf-to-img` (PDF catalogue pages → images; MIT, wraps pdfjs), `@hookform/resolvers` (RHF ↔ Zod). All dev-only except the resolver.

## Device tiers

- Decided once by an inline boot script before first paint (`app/motion/tier.ts`): C if reduced motion, Save-Data, ≤2 GB memory or ≤2 cores; A if ≥6 cores and ≥6 GB (unknown memory counts as 8, so recent iPhones get A); B otherwise. A typical ₹12,000 phone (8 × A55, 4 GB) lands on B.
- `?tier=a|b|c` overrides for testing; `?nosplash` skips the splash.

## Design

- Hero: dark "ink" with a denim glow, so the leather-dark splash opens onto a contrasting stage; tag-orange CTAs; brass accents.
- The hero bag is a holdall (doctor-bag mouth) rather than a backpack, because its mouth can visibly _unzip and open_ in 2D.
- The baggage carousel is a perspective oval (far run + near run) rather than a flat arc: it reads instantly as an airport carousel on a phone.
- Brand names are set in type, not logos, until real logo files are supplied (`logo` in `content/suppliers.ts`).
- The page-long stitch line runs in the left gutter (10 px on phones) so it never crosses body text.
- Reels without real clips show an animated SVG poster and a "Clip coming soon" label rather than pretending to be video.
- Bulk-order output and the order list share one message builder (`app/lib/messages.ts`).

## Content and truthfulness

- **Starter catalogue:** brand sites aren't reachable from the build environment, so `content/catalogue.csv` is seeded with _representative item types_ per category (origin `starter`), under Hinglaj Select or under a brand only where the brief says that brand is known for that kind of bag. No model names, prices, MOQs or stock counts. Every item shows "Available to order". Replace or extend with `npm run import:catalogue`.
- Brand stories say only what the brief's supplier table says (company, known-for). No founding dates or claims.
- "Stitch by stitch" advice is general (zip sizes, stitch density, wheel types, denier, PC vs ABS), with no claims about this shop's stock.
- Delivery note: says delivery is offered (Google listing) and that area/charges/timing are confirmed on WhatsApp or by phone, nothing more.
- Trade terms on `/wholesale` are empty in `content/wholesale.ts` → hidden in production, visible as TODOs in development.
- `/about` is placeholder copy plus TODOs. No founders, dates or awards.
- No `Review`/`AggregateRating` markup; reviews link to the Google Maps listing.
- Every Kannada/Hindi string is marked `// REVIEW native speaker` in `content/strings.ts`.

## Seasons

- Ranges overlap in the brief (festive Oct–Nov vs wedding Nov–Feb; summer Apr–May vs school May–Jun), so they are split: festive 1 Oct–15 Nov, wedding 16 Nov–28 Feb, summer travel 1 Apr–10 May, school reopening 11 May–30 Jun, college 1 Jul–31 Aug; March and September use the default theme. First match wins; editable in `content/seasons.ts`.
- The prerendered HTML carries the build-day season; the client switches to today's season (IST) after hydration, so a stale deploy still shows the right theme.

## Hosting and offline

- Netlify: prerendered files are served as-is; unknown paths fall back to `__spa-fallback.html` (rendered as the 404 page by the router).
- Service worker (`build/client/sw.js`, generated): precaches JS/CSS, fonts and the shell pages (/, /offline, /order-list, /bulk-order, /visit, /bags, /wholesale); network-first for pages and route data, cache-first for hashed assets; `/offline` as the last resort. Order list, bulk builder and quiz work offline.
- Pull-to-refresh is custom only in standalone (installed) mode; browser tabs keep the native gesture.

## Images

- `npm run images` (also run automatically before `dev` and `build`): AVIF + WebP + JPEG at 480/768/1080/1440 (never upscaled) and a 16 px blur placeholder, into `public/img/` (gitignored; rebuilt from sources, cached by content hash).
- Clip slots: drop `content/photos/reel-N.mp4` (+ an optional `.jpg` poster).

## QA (M7)

- **Phone zoom-out bug:** `<fieldset>` defaults to `min-width: min-content`, so the bulk builder's preset rail widened home and `/bulk-order` to 972 px and phones zoomed out. Reset globally; every route is now checked for horizontal overflow in Playwright.
- **No layout shift:** metric-matched fallback faces (`size-adjust`, ascent/descent overrides measured from the real fonts against Arial) for Bricolage Grotesque and Anek Latin; the hero's big Kannada watermark is an SVG path generated from Anek Kannada at build time (`scripts/fonts.mjs` → `app/scenes/hero-script.generated.ts`), so it needs no font and is never the LCP element.
- **Lighthouse (mobile, simulated throttling), Dec 2026:** home 97 / 100 / 100 / 100 (CLS 0, TBT ≈ 40 ms); `/bags/school-bags` and `/bulk-order` 100 / 100 / 100 / 100.
- **Accessibility:** axe-core (WCAG 2.1 AA, serious + critical) runs on ten routes in `tests/a11y.spec.ts`; scroll rails without focusable children get `tabIndex={0}` and a label.
- **CI:** `.github/workflows/ci.yml` runs typecheck, lint, Prettier, build, budgets, unit tests and the Playwright smoke + a11y suites on every push to `main` and every pull request.

## Real photos (after v1)

- **Hosting:** the owner won't use Netlify. `netlify.toml` stays as a harmless example config; the README now describes deploying `build/client/` to any static host.
- **Photos instead of illustrations:** product and category pictures are real photos, not drawings. 37 photos from **Unsplash** (Unsplash License: free for commercial use, no attribution required), each checked by eye; anything showing a recognisable brand or designer pattern (Gucci, Prada, Off-White, Valentino-style studs) was rejected. Sources are in `content/photos/stock/sources.json` and credited on `/credits`.
- **How they were found:** through official channels only: direct Unsplash image URLs and the Wikimedia Commons API (whose Unsplash imports give the original IDs). Search pages behind bot protection were not used.
- **Truthfulness:** every stock photo carries a quiet "Representative photo" label (one footnote per section for small tiles and tags). Stock photos are used only for general Hinglaj Select rows and category covers, **never for a branded row**: a photo of some other bag under "Lavie handbag" would misrepresent the brand. Branded rows show a typographic "Photo coming soon" tile until `npm run import:catalogue` brings their own images.
- **Pipeline:** `scripts/images.mjs` processes `content/photos/stock/` once; catalogue rows pointing at `photos/stock/…` reuse that output instead of re-encoding per item.
- **Reels hidden until clips exist** (superseded by photo stills, see "Video" below): without real clips the section showed cartoon posters, so in production it now renders only when at least one `reel-N.mp4` has been added.
- Lighthouse after the change: home 95 / 100 / 100 / 100, `/bags/ladies-handbags` 100 across the board, CLS 0.

## Video (brief revision)

- **`npm run videos`** (`scripts/videos.mjs`, `ffmpeg-static` as a dev dependency so it works on any machine without installing ffmpeg): H.264 High, `scale` to fit 720×1280 (never upscaled), `fps=min(30,source)`, no audio, `-crf 28` capped at 1.2 Mbit/s (`-maxrate`), `+faststart`. A synthetic, deliberately hard 8 s 1080×1920 clip (60 fps, film grain, 300 MB) comes out at 0.87 MB; `tests/videos.test.mjs` checks size, dimensions, no audio, 30 fps, faststart and the poster on every run.
- Poster: a frame at 0.5 s as AVIF + WebP + JPEG, plus a blur placeholder. Outputs go to `public/media/` (generated, not committed, rebuilt by `npm run build`).
- **`content/videos.json`** is the clip manifest. The script only adds new entries and fills each clip's `out`; captions, alt text and links stay as you edit them. A clip whose source file is removed loses its `out` and falls back to its still.
- **Stills until clips exist:** the brief asks for reels built from catalogue images rather than an empty section, so each reel slot names a photo. The reel's caption then describes the photo ("Hard-shell trolleys"), never the missing clip ("Trolley set, unboxed"), and the kicker reads "Up close" instead of "Unbox it".
- **`<ReelVideo>`:** `muted`, `playsInline`, `loop`, poster first, `preload="none"` until within 300 px, then `metadata`; plays at ≥60% visibility, pauses below; tier C gets native controls and never autoplays. Verified with a real converted clip on tier B (playing after 2.5 s in view) and tier C (paused, controls shown).
- Catalogue clips (`content/catalogues/<brand>/*.mp4|mov`) are converted by `npm run import:catalogue` and linked to the brand (`supplier`); their reels ask about that brand.
- **Share:** a Share button on category and brand pages uses the Web Share API (the phone's share sheet, which includes WhatsApp), else copies the link ("Link copied"), else shows it in a prompt.
- **Generated images are no longer committed** (`public/img`, `public/media` in `.gitignore`); every build regenerates them from `content/`.

## Final QA (brief revision)

- **Lighthouse, all 28 routes (mobile, simulated throttling):** performance 95–100 on every route (single runs at 80–85 on three pages were noise: they re-ran at 100), accessibility, best practices and SEO 100, CLS 0 to 0.03. `/order-list` and `/offline` score SEO 66 **on purpose**: they are private, per-visitor pages marked `noindex`, which Lighthouse counts against SEO.
- **Accessibility fixes from the sweep:** heading levels follow the page outline (`StoreCard` and `CategoryTag` take a `level` prop, h2 on `/visit` and `/bags`), the decorative street map on the visit card is `aria-hidden`, and the "HB" monogram in the header logo is hidden so the link's name matches its visible text.
- **Rich Results:** WholesaleStore JSON-LD has every required field (no `telephone` until one is set; Wednesday closed), and inner pages carry a BreadcrumbList.
- **Scroll on a slow phone (4× CPU throttle, tier B):** the trace found React starting a **page-wide view transition mid-scroll**: the root `<ViewTransition>` animated any update inside it, including lazy sections appearing, and each one snapshotted the whole page (up to 150 ms). Now the root boundary is keyed by page with `update="none"`, so only navigations animate. Lazy sections (bulk builder, quiz) fetch their code while the browser is idle and mount as a time-sliced transition without Suspense, and the reels feed loads on the first tap. After this, scrolling the whole home page starts no view transitions; 4–5 tasks of 50–90 ms remain. They are the first render of each `content-visibility: auto` section as it arrives, plus the quiz mount. Removing `content-visibility` would move that work into the initial load (worse LCP and TBT), so it stays.

## Brand catalogue photos and videos

- **Source:** each brand's official online catalogue, through the public feeds their stores publish for exactly this kind of use: Shopify's `/products.json` and `/products/<handle>.js` (Safari, Lavie, American Tourister, VIP for VIP/Skybags/Caprese/Aristocrat) and Magento's storefront `/graphql` (Wildcraft). Marketplace listings (Amazon, Flipkart, AJIO, Nykaa) were not used: their photos aren't the brands' to share via a retailer, and their pages sit behind bot protection. robots.txt is honoured, one request at a time with a delay, and feeds are cached for a day.
- **What is copied:** the product's name, colours, sizes, main photo, product page link and (Shopify) product video. **Never prices, discounts, ratings or stock levels**: the site still never shows a price, and rows are marked "Available to order", not "In the shop".
- **Selection:** per brand and category, best-sellers and new arrivals first, one colour per model, only products on sale now (sold-out and discontinued tags skipped), plus a short skip list (perfume, belts, gift sets…). Categories come from product type and title rules in `classify()`; the brand's own type field decides where titles are bare model names ("American Tourister Alpine" is a duffle). Luggage brands' slings stay out of Ladies' handbags.
- **No new menus:** the brands' media goes into the site's existing categories, item cards, reels and brand cards; no brand-specific navigation was added.
- **Framing:** studio shots (near-white corners) have their backdrop normalised to pure white, are trimmed and centred on a 4:3 white card, so a grid from six brands reads as one catalogue; lifestyle shots are cropped to 4:3 instead.
- **Videos:** up to three per brand, from the products picked or, failing that, other products in our categories (that product is then added to the catalogue too, so the reel's "Add to list" names a real row). Clips are capped at 15 s, silent, ≤720 px, and linked to the exact item (ref) in the reel's WhatsApp message. Reels headed "In motion" say they're product videos from the brands' catalogues; "Short clips from the counter" is kept for the shop's own clips.
- **Order:** within a category, items with the brand's own photo come first, then representative photos, then "Photo coming soon"; featured items lead each group.
- **Starter rows:** branded starter rows without a photo (e.g. "Genie school backpack") are removed once that brand has real items.
- **Ownership:** photos and videos remain the brands'; `/credits` says so and lists each source. If a brand objects, set its `feed` aside and re-run.

## Link previews (WhatsApp first)

- Every page shares a 1200×630 **JPEG** (about 40–120 KB; WhatsApp drops previews it finds too heavy) built at build time: the shop's mark, name and locality, a kicker and the page title on a dark panel on the left, and real photos on the right. Category previews put the category photo behind three of the brand catalogue products in that category; brand previews show four of the brand's own products on white tiles with "Product photos: <brand> catalogue"; the default preview mixes brands.
- Representative photos carry a small "Representative photo" label on the image itself.
- The green "Wholesale rates on WhatsApp" pill appears only once a WhatsApp number is set in `content/store.ts`; until then the line reads "Wholesale and retail · open 6 days a week" (computed from the hours).
- Tags: `og:image` (absolute, from `SITE_URL`), `og:image:secure_url` on https, `og:image:type`, width, height and `og:image:alt`, plus the Twitter large-image card.

## Redesign: a real shop, products first (December 2026)

The owner's verdict on v1 was that it looked like a mock-up. They were right: the home page showed no products at all, only a cartoon bag, a "baggage carousel" of paper tags, five screens of illustrated buying tips, a quiz and a stock wedding photo. Category tiles used lifestyle stock photos, product cards were one per row with a small picture and repeated boilerplate, and a floating dark header sat over the content.

What changed:

- **Home page** is now a storefront: a short hero (what, where, open now, Directions, Browse) next to real product photos, the brands in plain type, categories with real product photos, popular products, the brands' product videos, a short wholesale block and the visit card.
- **Product cards**: two per row on phones (three on tablets, four on laptops), the whole bag on white, brand, name, colours and sizes, one "Add" button (each tap adds one; quantities are changed in the order list).
- **Category and brand pages** open with the products straight under a short title. Filters are brand and size (type and size on brand pages); the size guide moved below the grid.
- **Header** is a solid white bar; the mobile bottom bar is a plain white tab bar.
- **Removed**: splash screen, cartoon hero, carousel belt and paper tags, "Stitch by stitch" guide, quiz, season edit, stitch progress line, pull-to-refresh, zipper bands, textures, outlined numerals and the "HBX · code" labels. Pages with no shop photos yet (About) show no placeholder drawings.
- **Brand mixing**: within a category, products are dealt out brand by brand so a grid never opens with a run of one brand; the home page picks a different brand for each slot where it can.

Lighthouse (mobile): 100 / 100 / 100 / 100 on `/`, `/bags/trolley-bags`, `/brands/lavie` and `/bulk-order`.

## Warm storefront and motion (December 2026)

Design skills used as the bar: tasteskill (design-taste-frontend), Anthropic's frontend-design, Emil Kowalski's animate/choreograph/review-animations, and ibelick's baseline-ui and fixing-motion-performance.

- **Look:** brand photos sit on soft per-category colour panels (`app/lib/tints.ts`); `mix-blend-multiply` drops the photos' white backgrounds. Category tiles are tall colour tiles; product cards have no box, a brand label on the photo and a light pill "Add".
- **Splash:** a pure-CSS "unzip" (mark, zipper line, two panels parting) of about one second, first view per session only; skipped for `?nosplash`, reduced motion and no-JS. It never blocks content.
- **Hero entrance:** one wave timed to the splash (`--intro-delay`): headline (transform only, so it is never invisible and LCP is unaffected), then subtext and buttons, then the three bags with shrinking gaps, chips fading last. Repeat views start at 0 ms; reduced motion shows everything at once.
- **One scroll moment:** "Every brand, one wall", a strip of products that glides sideways with a CSS view timeline (`animation-timeline: view()`). The section uses `overflow-x: clip`, not `hidden`: `hidden` makes it a scroll container and the timeline would track it instead of the page. Without timeline support (or on phones) it is a swipe rail.
- **Micro-interactions:** linked cards lift 2px and photos zoom on pointer hover only; buttons press to 0.97; the Add icon pops on each add. The Add button no longer remounts per tap, so quick repeat taps all count.
- **Quick view:** tapping a product photo opens a sheet with a large photo, colours and sizes by name, quantity + add and Ask. It mounts only when opened (30 hidden dialogs per grid cost ~400 ms of blocking time).
- **Colours:** swatches match exact names, then the last colour word, and two-colour names render half and half.
- **Windows:** `scripts/videos.mjs` now runs on Windows (its run-directly check used a POSIX-only `file://` URL), and `package.json` allows ffmpeg-static's install script for npm 11. `PORT` sets the test server port, for machines where 4173 is taken.
