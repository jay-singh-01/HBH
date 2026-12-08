You are the creative director and lead developer of a mobile-first showcase website for **Hinglaj Bags**, a bag wholesaler in Durgad Bail, the old market quarter of Hubballi (Hubli), Karnataka. Build something that feels like an award-winning product site on a ₹12,000 Android phone over patchy 4G. Read this whole brief, then build the entire site yourself, start to finish.

## 0. How you work: fully autonomous

You are the creative director and lead developer. Nobody will answer questions or approve steps, so don't ask and don't wait. The owner started this session from a phone in Claude Code's cloud environment and will later continue on a laptop in VS Code.

1. **Save the brief first.** Write this entire prompt, word for word, to `docs/BRIEF.md` and commit it, so every future session (cloud or laptop) has it.
2. **Decide and keep moving.** When something is unclear, choose what best serves the goals in section 1, record it in `docs/DECISIONS.md`, and carry on. The defaults below are already decided.
3. **Plan on paper, then build.** Before coding, write:
   - `docs/STORYBOARD.md`: the home page scene by scene (section 6), with durations, easing, what the thumb does, and the tier B and C fallbacks
   - `docs/DECISIONS.md`: the defaults below, plus every choice you make along the way

   Then build every milestone in section 12, in order, until the definition of done in section 13 is met.

4. **Check, fix, commit, push, continue.** After each milestone:
   - run the build and that milestone's checks, and fix anything that fails
   - commit with a clear message and push the branch
   - go straight on to the next milestone

   Pushing often means the owner can follow progress from the phone.

5. **Hold an award-winning bar.** After each visual milestone:
   - capture Playwright screenshots of every scene and route at 390×844 and 360×800
   - review them critically against sections 2, 4 and 6, and refine until they look and move like award-winning work
   - profile scrolling with the CPU throttled, and remove any jank before moving on
6. **Dependencies.** Add a small, well-maintained package when it clearly beats writing the code yourself, and note why in `docs/DECISIONS.md`. Never add anything on the "Do not add" list.
7. **Keep the code simple.** One clear way of doing each thing; no clever abstractions.
8. **Finish with a pull request and a handover.** Open a pull request titled "Hinglaj Bags website v1", then print a short handover covering:
   - what was built
   - how to preview it (the Netlify deploy preview on the pull request)
   - how to add phone numbers, photos and brand catalogues
   - how to continue on a laptop: `git clone`, `npm install`, `npm run dev`, then open the folder in VS Code

### Cloud environment notes

- **Node:** the cloud VM has Node 22 on `PATH`. React Router v8 needs Node 22.22 or newer, so check `node -v` first. If it's older, install the latest Node 22 LTS from nodejs.org, which the default network allowlist permits.
- **Browser for screenshots:** Chrome is pre-installed, with its path in the `CHROME_PATH` environment variable. Run Playwright through `playwright-core` with `executablePath: process.env.CHROME_PATH`, so it never has to download a browser. On a laptop, fall back to Playwright's own Chromium.
- **Network:** the default environment reaches package registries, GitHub and Google Fonts, but probably not brand websites. If the catalogue import (section 11) can't reach a brand's site:
  - finish everything else and leave the import script ready
  - in the handover, explain the two options: allow those domains (or Full network access) in the environment settings at claude.ai/code, or run `npm run import:catalogue` on the laptop

### Defaults (already decided)

- **Brand name:** "Hinglaj Bags", set in `content/site.ts`.
- **House label:** unbranded and private-label stock is shown under "Hinglaj Select" (editable in `content/site.ts`).
- **Site URL:** read `SITE_URL` from the environment for canonical links, the sitemap and Open Graph tags; default to `http://localhost:5173`.
- **Tooling and hosting:** Node 22 LTS and npm. Deploy to Netlify with a `netlify.toml` that sets `NODE_VERSION = "22"`, the build command, the publish folder and the SPA fallback; the static build also works on any other host.
- **Missing data:** hide any button or line whose data is missing (phone, WhatsApp, minimum order quantities, payment modes).
- **"Ask on WhatsApp" fallback:** until a WhatsApp number exists, "Ask on WhatsApp" and "Send order list" buttons become Call, and then Directions.
- **Quiz budget bands (retail visitors):** under ₹500; ₹500–1,500; ₹1,500–4,000; ₹4,000 and above. They are editable in `content/quiz.ts`.
- **Bulk quantities:** quantity steppers move in 1s up to 10, 5s up to 50 and 10s beyond. Show minimum order quantity hints only where `content/categories.ts` sets them.
- **Images:** until real photos or catalogue files arrive, use the generated placeholders from section 11.
- **Language:** English UI with Kannada accents and one Hindi line for traders (section 4). Keep every string in one place so full Kannada and Hindi versions can be added later.
- **Analytics:** none.
- **References:** if `docs/REFERENCES.md` exists, study the motion of the sites it lists (timing, easing, choreography) and borrow patterns, never code, images, logos or text.

### Project structure

This mirrors the owner's other site builds, so both repos feel identical in VS Code.

```
.
├── app/
│   ├── root.tsx              # document layout, inline splash, <ViewTransition><Outlet /></ViewTransition>
│   ├── routes.ts             # route config
│   ├── routes/               # one file per page in section 5
│   ├── scenes/               # home scenes S0–S9
│   ├── components/           # Picture, BottomBar, StoreCard, StitchProgress, OrderList, QtyStepper, AskButton…
│   ├── motion/               # tokens, GSAP and Lenis setup, device tiers, reduced motion
│   ├── lib/                  # open-now (IST), link builders, order-list storage, WhatsApp message builder, SEO and JSON-LD
│   └── styles/app.css        # Tailwind v4 @theme tokens
├── content/                  # site.ts, store.ts, categories.ts, suppliers.ts, bulk.ts, seasons.ts, quiz.ts,
│                             # catalogue.csv, images.json, catalogues/, photos/
├── scripts/                  # images, import-catalogue, og-images, sitemap
├── public/                   # manifest, icons, robots.txt
├── docs/                     # BRIEF.md, STORYBOARD.md, DECISIONS.md, PHOTO_SHOT_LIST.md
├── tests/                    # Playwright smoke and screenshot tests
├── .vscode/                  # extensions.json (ESLint, Prettier, Tailwind CSS IntelliSense), settings.json (format on save)
├── .nvmrc                    # 22
├── .editorconfig
├── eslint.config.js
├── .prettierrc
├── react-router.config.ts
├── vite.config.ts
├── netlify.toml
└── README.md
```

**npm scripts:** `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test`, `images`, `import:catalogue`.

## 1. The business and the goal

- **Who:** Hinglaj Bags, a bag wholesaler with a retail counter.
  - Location: Belgaum Galli, Durgad Bail, New Hubli, Hubballi 580028, in the middle of Hubballi's busiest market streets.
  - One branch only.
  - Open 9 AM to 9 PM, closed Wednesdays.
  - Offers delivery as well as in-store shopping.
- **What they sell:** school bags, college and laptop backpacks, office bags, trolley bags and luggage sets, duffel and travel bags, ladies' handbags and purses, wallets, kids' bags, sports bags and travel accessories. The mix is branded plus unbranded/private label; exact stock is in `content/categories.ts` and the catalogue CSV.
- **Who the site serves:**
  1. **Shopkeepers and resellers** from Hubballi-Dharwad and North Karnataka towns (Gadag, Haveri, Belagavi, Bagalkot, Koppal, Karwar, Ballari and the villages around them) who buy in bulk.
  2. **Bulk buyers:** schools and coaching centres, companies, NGOs, event and wedding gifting.
  3. **Walk-in families and students:** school reopening, college, weddings, travel.
- **The problem today:** the shop has almost no online presence beyond a small Google listing.
- **The site's job:** make Hinglaj Bags look like the biggest, most organised bag destination in North Karnataka, and turn visits into:
  - WhatsApp enquiries with item lists and quantities
  - calls
  - trips to the shop
- **Success:** on every screen it should be effortless to:
  - build an order list and send it on WhatsApp
  - get today's wholesale price list
  - tap Call or Directions
- **Not e-commerce:** no cart, checkout or published prices. Wholesale rates are given on WhatsApp.
- **Audience devices:** in India about 88% of mobile browsing is on Chrome, almost all of it on Android and often on mid- or low-end phones. Many traders read Kannada or Hindi more comfortably than English.

## 2. Experience principles

1. **Cinematic but instant.** Motion is the hook, never the gate. Real content is in the HTML from the first byte, and animation layers on top.
2. **Thumb-first.** Design for one-handed use: a bottom action bar, large tap targets, steppers you can hit with a thumb, and gestures that feel native.
3. **Bags are the hero.** Every effect should feel like zips, stitching, buckles, wheels, luggage tags and airport carousels, never generic tech.
4. **Addictive means rewarding, not manipulative.**
   - Do use: discovery, satisfying micro-interactions, useful tools for traders, and lists worth sending.
   - Never use: fake timers, fake scarcity, fake reviews, autoplaying sound, pop-ups or interstitials.
5. **Built for traders, not just browsers.** Fast scanning, clear categories, quantities everywhere, and one tap to WhatsApp.
6. **Graceful degradation.** Three device tiers (section 8). Users who ask for reduced motion get a calm, complete site.

## 3. Tech stack (current as of December 2026; use the latest stable versions)

**Framework and build**

- **React 19.3+ with TypeScript** (strict mode).
- **Vite 8** (Rolldown-based).
- **React Router v8 in framework mode**, with `ssr: false` and `prerender` covering every route, including all dynamic category and brand paths.
  - This gives static HTML per page for SEO, hydrated on the client.
  - It needs Node 22.22+.
- **Route transitions:** use React 19.3's stable `<ViewTransition>` wrapped around `<Outlet>` in the root layout. Do not use React Router's `viewTransition` props or `useViewTransitionState`; they are deprecated as of 8.5.
- **Forms:** React Hook Form + Zod for the bulk-order builder. There is no backend: the form produces a WhatsApp message.

**Styling**

- **Tailwind CSS v4.3** via `@tailwindcss/vite`. Put design tokens in CSS with `@theme`; there is no `tailwind.config.js`.
- Use shadcn/ui only where an accessible primitive is genuinely needed (Drawer/Sheet, Dialog).

**Animation**

- **GSAP 3.13+** with `@gsap/react` (`useGSAP`) for scroll choreography: ScrollTrigger, SplitText, DrawSVG, MorphSVG, MotionPath, Flip and Observer.
  - The entire GSAP toolset, plugins included, is now free for commercial use.
  - Register only the plugins you use.
- **Lenis 1.3.x** for smooth wheel scrolling on desktop only.
  - On touch devices keep native scrolling; do not enable `syncTouch`. Native momentum feels right on phones and saves battery.
  - Drive Lenis from the GSAP ticker and call `ScrollTrigger.update` on scroll.
- **Motion** (`motion/react`, v14) with `LazyMotion` + `domAnimation`, for gestures, springs, layout and shared-element animation, and `AnimatePresence`.
- **CSS scroll-driven animations** (`animation-timeline: view()` / `scroll()`) for simple reveals and parallax.
  - They run off the main thread and are now Baseline: Chrome 115+, Safari 26+, Firefox 159+.
  - Guard them with `@supports` and fall back to a static state.
- **3D:** CSS 3D transforms only. No WebGL or three.js unless you justify it in `docs/DECISIONS.md`.

**Fonts** (self-hosted via Fontsource, subset, `font-display: swap`)

- A bold variable display face for headlines and supergraphics (suggest Bricolage Grotesque).
- Anek Latin for UI text.
- Anek Kannada (and Anek Devanagari for the Hindi line) for script accents.

**Images**

- A `sharp` build script that outputs AVIF + WebP (+ JPEG fallback) at 480, 768, 1080 and 1440 widths, plus a tiny blur placeholder.
- Render through a single `<Picture>` component that always sets `width`/`height`, so there is no layout shift.

**Do not add**

- jQuery or Bootstrap.
- Carousel or slider libraries (GSAP and Motion cover this).
- Lottie or Rive runtimes. Build loaders in SVG + CSS.
- Google Maps JavaScript API. Link out with Maps URLs instead.
- Cookie-setting analytics.

## 4. Brand, art direction and motion system

**Brand**

- Umbrella name: "Hinglaj Bags".
- House label for unbranded stock: "Hinglaj Select".
- Don't use religious imagery unless the owner adds it to `content/site.ts`.

**Mood:** a bustling bazaar meets an airport baggage hall. Bold, confident and organised, in the tactile language of bags: stitched seams, brass zip pulls, luggage tags, leather grain and canvas.

**Palette tokens** (tune them, but keep WCAG AA for all text):

| Token       | Hex     | Colour                                        |
| ----------- | ------- | --------------------------------------------- |
| `--ink`     | #101114 | near-black                                    |
| `--chalk`   | #F4F1EA | off-white                                     |
| `--leather` | #8B5A2B | dark leather                                  |
| `--tan`     | #C68A4E | tan                                           |
| `--brass`   | #D4A537 | zip brass                                     |
| `--tag`     | #FF5B24 | luggage-tag orange, the call-to-action colour |
| `--denim`   | #24406B | denim navy                                    |
| `--olive`   | #5B6B3A | backpack olive                                |

Never set body text on busy imagery.

**Typography**

- Huge, tight display headlines with calm UI text.
- Kannada words appear as decorative supergraphics: ಚೀಲ (cheela, bag), ಹುಬ್ಬಳ್ಳಿ (Hubballi), ಸ್ವಾಗತ (welcome).
- The Hindi line for traders: थोक दाम पर हर तरह के बैग (every kind of bag at wholesale rates).
- Mark every non-English string for review by a native speaker.

**Supergraphics** (all original, generated as SVG; no copied artwork)

- Running stitch lines (dashed strokes) that sew sections together.
- Oversized zipper-teeth bands as section dividers.
- Luggage tags as cards, carrying the code "HBX", Hubballi airport's code.
- Conveyor-belt rollers.
- Buckle and D-ring shapes.
- Oversized outline numerals.
- One continuous **stitch line** that runs down the whole page and ties the scenes together.

**Texture and icons**

- Subtle leather-grain and canvas-weave textures in CSS (noise and gradients), with no heavy background video.
- Thin-stroke custom icons: zip pull, tag, trolley, backpack, phone. For the chat button, use the official WhatsApp glyph as their brand guidelines allow.

**Motion tokens** (define once and reuse everywhere)

- Easing:
  - `zip` = `cubic-bezier(0.83, 0, 0.17, 1)` for zipper reveals and scene changes
  - `snap` = `cubic-bezier(0.22, 1, 0.36, 1)` for reveals
  - `belt` = linear, for conveyor loops
  - Motion springs: taps and tags `{ stiffness: 320, damping: 22 }` (a little bounce, like a tag on a string); sheets `{ stiffness: 140, damping: 22 }`
- Durations: micro 120–180 ms; UI 220–320 ms; reveals 500–800 ms. Scenes are scroll-linked.
- Stagger 40–70 ms, with at most 8 elements animating at once.
- Scroll:
  - Scrub 0.6–1.
  - Pin only one section at a time on mobile.
  - The home page's total pinned length must not exceed about 3 screen heights.
  - Never trap the user: a fast flick must always get them past a scene.
- Choreography: one hero motion per viewport. Secondary motion stays at or below about 30% of its amplitude.

## 5. Site map

| Route             | Page                       |
| ----------------- | -------------------------- |
| `/`               | Home                       |
| `/bags`           | All categories             |
| `/bags/:category` | One category               |
| `/brands`         | Brand wall                 |
| `/brands/:brand`  | One brand's catalogue      |
| `/wholesale`      | How buying wholesale works |
| `/bulk-order`     | Bulk-order builder         |
| `/visit`          | Visit the shop             |
| `/order-list`     | Saved items and quantities |
| `/about`          | Our story                  |
| `/offline`        | Offline fallback           |
| 404               | Not found                  |

## 6. Home page, scene by scene (the signature experience)

### S0 Splash: "the zip"

- Inline the splash in the root HTML (HTML + CSS only, at most about 3 KB) so it paints before any JavaScript.
- Sequence: a brass zipper runs down the middle of a leather-dark screen. Its pull slides down, the teeth part, and the screen opens to reveal the hero.
- Timing:
  - First visit in a session: 1.6 s or less in total, and a tap anywhere skips it.
  - Reload or return within the session: a 300–500 ms flick of the zip pull only.
  - `prefers-reduced-motion`: no splash at all.
- The splash is `position: fixed` over content that is already rendered, so it causes no layout shift.
- Never delay or hide the hero behind a JavaScript-triggered fade; that wrecks LCP.
  - The hero image is in the HTML, eager, with `fetchpriority="high"`.
  - Any entrance effect on it uses CSS `@keyframes` that start on first render.
- Navigation loading: while a route loads, a stitch line sews itself across the top (React Router navigation state).
- Installed-app pull-to-refresh: in standalone display mode only, the user pulls a zip tab down; on release it zips back up and the page refreshes. Leave the browser's native pull-to-refresh alone in normal tabs.

### S1 Hero: "unpack the market"

- A big, original illustrated bag (SVG, layered for depth).
  - As you scroll, it unzips and the categories burst out of it in an exploded view (backpack, trolley, handbag, wallet, duffel) and settle into a grid.
  - CSS 3D tilt follows the finger. Device tilt is used only after the user taps "Turn on tilt" (iOS requires a permission prompt).
- A SplitText headline: "Every bag. Wholesale rates. Durgad Bail, Hubballi."
- A cycling script word: ಚೀಲ → Bags → थैला.
- CTAs:
  - Primary: "Get today's price list", which opens WhatsApp with a prefilled request.
  - Secondary: "Visit the shop".

### S2 "The baggage carousel": categories

- Category cards ride a curved conveyor belt like an airport baggage carousel: a pinned scene using MotionPath along a curved SVG belt, scrubbed by scroll.
- Each card is a luggage tag with the category name, an "HBX" code, an item-count chip, and a minimum order quantity chip where set.
- Tapping a tag triggers a shared-element expansion (Motion `layoutId` or `<ViewTransition>`) into the category page.

### S3 "Stitch by stitch": how to judge a bag

- A scroll-scrubbed close-up inspection: macro art of a zip, a seam, a wheel, a handle and fabric.
- As the user scrolls, callouts draw themselves with what to check before buying: zip quality, stitching density, wheel type, handle mechanism and fabric strength.
- Write general, accurate buying advice only. Make no claims about this shop's stock that the content files don't state.

### S4 Brand wall

- An infinite logo marquee of the brands in `content/suppliers.ts`, with a "Hinglaj Select" tile for house-label stock.
- Below it, a grid of brand cards linking to each brand's catalogue page.

### S5 Reels: "unbox it"

- A full-screen vertical snap feed (CSS scroll-snap) of 6–10 short, muted, vertical clips: unboxing, a trolley spin, wheel tests, a school-bag fit check.
  - Each shows its poster first.
  - Clips play inline only when at least 60% is visible and pause otherwise.
  - Only metadata loads until a clip is near.
- Overlay on each clip:
  - the item name
  - "+ Add to order list"
  - "Ask on WhatsApp"

### S6 Bulk-order builder: the trader's tool

This is the signature feature (React Hook Form + Zod). The user picks:

- **Items:** categories or catalogue items, each with a quantity stepper and an optional colour or print note.
- **Their details:** shop or organisation name and town.
- **When they need it:** a need-by date.
- **Delivery or pickup.**

Preset starting mixes come from `content/bulk.ts` and are all editable: "Retailer starter mix", "School order", "Corporate gifting", "Wedding trolley sets".

The output is a clean, itemised WhatsApp message. Offer "Send on WhatsApp" and "Copy", and save the draft in `localStorage` (wrapped in try/catch).

### S7 "Find your bag" (for retail visitors)

- Three swipeable questions:
  - use: school, college, office, travel, gym or everyday
  - size or capacity
  - budget band (the bands in section 0)
- The result: three suggestions, each with "Add to order list", plus Directions and WhatsApp. This runs entirely client-side, with its logic in `content/quiz.ts`.

### S8 Season edit (config-driven)

- `content/seasons.ts` switches by date between seasons:
  - school reopening (May–June)
  - back to college (July–August)
  - festive gifting (October–November)
  - wedding season (November–February)
  - summer travel (April–May)
- Each season sets the accent colour, hero line and featured category. There is a default theme for the rest of the year.

### S9 Visit CTA and footer

- A "Find us in Durgad Bail" card:
  - an original stylised street illustration with the shop pin
  - the address and a hours table showing "Closed Wednesdays"
  - live "Open now · closes 9 PM" (computed in IST)
  - Directions, Call and WhatsApp buttons
  - a delivery note
  - a "Quieter times" tip: weekday mornings and Monday evenings, from the Google listing's busy times
- Show social icons only if real handles are configured.

### Persistent UI

- A bottom action bar on mobile: Price list · Call · WhatsApp · Directions.
  - It appears after the hero, hides on scroll down and returns on scroll up.
- An **order-list** button with a live item count. The list holds items and quantities, is saved in `localStorage` (try/catch), and has "Send order list on WhatsApp".
- The stitch-line scroll-progress indicator along the top.
- Tactile feedback:
  - a spring press-scale on every tappable element
  - a tag-swing wobble when an item is added to the order list
  - `navigator.vibrate(8)` on key taps where supported (Android Chrome), silently skipped elsewhere
- Something to discover: the next card always peeks at the screen edge, and when the stitch line reaches the bottom of the page it ties off with "That's the whole market. Come see it in person."

## 7. Other pages

### /bags/:category

- A category story and a size or capacity guide.
- A catalogue grid filterable by brand, colour and size.
- Each item has "+ Add to order list" with a quantity stepper, a minimum order quantity chip where set, and "Ask on WhatsApp".

### /brands and /brands/:brand

- The brand story (general, factual), that brand's catalogue grid and the categories it covers.

### /wholesale

- How buying works: visit, WhatsApp the list, get rates, then pay and collect or have it delivered.
- Placeholders marked `TODO` for every trade term the owner hasn't supplied:
  - minimum order quantities and mixed-carton rules
  - payment modes
  - GST invoice
  - delivery or transport to other towns
  - returns of damaged stock
- Hide anything still `TODO` from the live page.

### /bulk-order

- The full-page version of the builder from S6.

### /visit

- Address, map link, hours, open-now, quieter times, delivery note, and a landmark tip (`TODO`; e.g. a well-known nearby shop or junction in Durgad Bail).

### /about

- Placeholder copy only, clearly marked `TODO`. The owner will supply the story, years and photos.
- Never invent founders, dates, awards or milestones.

## 8. Performance and device tiers (non-negotiable)

**Targets** (75th percentile, mobile)

- LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Lighthouse mobile on every route: Performance ≥ 90; Accessibility, SEO and Best Practices ≥ 95.

**Budgets**

- Initial-route JS ≤ 180 KB gzipped.
- Hero image or illustration ≤ 120 KB.
- Initial fonts ≤ 120 KB, subset.
- Every heavy module (reels, bulk builder, quiz, brand grids) is lazy-loaded.

**Device tiers:** decide once at startup and set `<html data-tier="a|b|c">`.

| Tier | Who                                                                                               | What they get                                                                |
| ---- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| A    | ≥ 6 logical cores, `deviceMemory` ≥ 6 where available, no Save-Data, no reduced-motion preference | Full scroll choreography and 3D tilt                                         |
| B    | Mid-range devices                                                                                 | At most one pinned scene active; lighter effects                             |
| C    | Low-end devices, Save-Data or `prefers-reduced-motion`                                            | No pinning or scrub; videos are tap-to-play; simple fades; identical content |

**Rules**

- Animate only `transform` and `opacity`, and use `filter` sparingly.
- Pause off-screen videos and ScrollTriggers.
- Use `content-visibility: auto` on below-the-fold sections.
- Keep third-party scripts out of the critical path.
- Preconnect only to what the page actually uses.

**Testing**

- Chrome DevTools at 4× CPU slowdown and Slow 4G.
- A real mid-range Android phone.
- iPhone Safari.
- A quick smoke test in Opera and UC Browser.

## 9. Accessibility

- WCAG 2.2 AA throughout.
- Semantic landmarks.
- Meaningful alt text for every image, sourced from the content files.
- Tap targets of at least 44×44 px, including the quantity steppers.
- Visible focus states.
- Labels on video controls and form fields.
- Reduced motion respected everywhere: `gsap.matchMedia()`, Motion's `useReducedMotion`, and CSS media queries.
- The splash and the reels can always be skipped.

## 10. SEO, local search and sharing

**Meta tags:** per-route title, description, canonical, Open Graph and Twitter tags via React Router `meta` exports. For example: "Hinglaj Bags | Bag wholesaler in Durgad Bail, Hubballi: school bags, trolleys, handbags". Generate a 1200×630 OG image per category and brand at build time.

**JSON-LD**

- `WholesaleStore` (a LocalBusiness subtype) on the home and visit pages, with:
  - `name`, `image`, `address` (PostalAddress), `geo`
  - `telephone` (only when present)
  - `openingHoursSpecification` (closed Wednesday), `url`
  - `hasMap`: the Google Maps URL with the place ID
  - `areaServed`: Hubballi-Dharwad and the North Karnataka districts listed in section 1
- BreadcrumbList on inner pages.
- No Review or AggregateRating markup about the shop.

**Local keywords:** use them naturally in English and Kannada, e.g. "bag wholesale Hubli", "school bags wholesale Hubballi", "trolley bags Hubli" and ಬ್ಯಾಗ್ ಹೋಲ್‌ಸೇಲ್ ಹುಬ್ಬಳ್ಳಿ.

**Crawl files:** generate `sitemap.xml` and `robots.txt` at build time.

**Link formats** (build them from `content/store.ts`; never hand-type them)

- Maps place: `https://www.google.com/maps/search/?api=1&query=<lat>%2C<lng>&query_place_id=<placeId>`
- Directions: `https://www.google.com/maps/dir/?api=1&destination=<lat>%2C<lng>&destination_place_id=<placeId>`
- WhatsApp: `https://wa.me/<country code + number, digits only>?text=<URL-encoded message>`
- Phone: `tel:+91XXXXXXXXXX`
- Share: the Web Share API, falling back to copy-link.

**WhatsApp message templates**

- Price list: "Namaste! Please send today's wholesale price list. — {name}, {town}"
- Item: "Namaste! I'd like rates for {item name} ({brand}, ref {item id}), qty {n}."
- Order list or bulk order: an itemised list with quantities and notes, then name, town, need-by date and delivery or pickup.

## 11. Content and data (editable without touching components)

**Files**

| File                    | Contents                                                                                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content/site.ts`       | brandName, houseLabel, domain (`TODO`), default language, social handles (empty), `authorisedDealerFor` (empty list; show an "Authorised dealer" badge only for brands listed here) |
| `content/store.ts`      | the shop                                                                                                                                                                            |
| `content/categories.ts` | categories, size guides, optional minimum order quantities                                                                                                                          |
| `content/suppliers.ts`  | the brands we stock: name, logo (optional), parent company, catalogue pages                                                                                                         |
| `content/catalogue.csv` | one row per catalogue item: name, brand, category, colours, sizes, in stock or on order, featured                                                                                   |
| `content/bulk.ts`       | preset order mixes                                                                                                                                                                  |
| `content/seasons.ts`    | season themes                                                                                                                                                                       |
| `content/quiz.ts`       | quiz logic                                                                                                                                                                          |
| `content/images.json`   | image manifest: slot id, file, alt text, credit, aspect ratio                                                                                                                       |

### Store

Hours, coordinates and services come from the shop's current Google listing.

| Field           | Value                                                                    |
| --------------- | ------------------------------------------------------------------------ |
| Name            | Hinglaj Bags                                                             |
| Address         | Belgaum Galli, Durgad Bail, New Hubli, Hubballi, Karnataka 580028        |
| Phone           | TODO                                                                     |
| WhatsApp        | TODO (see the fallback in section 0)                                     |
| Hours           | Mon, Tue, Thu–Sun 9:00–21:00; Wednesday closed                           |
| Lat, Lng        | 15.3435794, 75.1415888                                                   |
| Google place ID | ChIJYVGNv2jXuDsRQzqJ-4GF9d0                                              |
| Services        | In-store shopping, delivery                                              |
| Quieter times   | Weekday mornings, Monday evenings (busiest Thursday–Saturday afternoons) |
| Greeting        | Kannada                                                                  |

### Categories

A starter list; edit it in `content/categories.ts`.

- School bags
- College & laptop backpacks
- Office & laptop bags
- Trolley bags & luggage sets
- Duffel & travel bags
- Ladies' handbags, slings & clutches
- Wallets & pouches
- Kids' bags
- Gym, sports & trekking bags
- Travel accessories (locks, tags, rain covers, neck pillows)
- Corporate & promotional bags (show logo printing only if `content/site.ts` says it's offered)

### Suppliers (seed list)

Well-known Indian bag brands. Seed `content/suppliers.ts` with them and run the catalogue import against their catalogue pages. The list can be edited at any time.

| id                 | Brand(s)                          | Company                     | Known for                                                     | Catalogue page                         |
| ------------------ | --------------------------------- | --------------------------- | ------------------------------------------------------------- | -------------------------------------- |
| vip                | VIP, Aristocrat, Carlton, Caprese | VIP Industries              | Luggage, backpacks; Caprese handbags                          | https://vipindustries.co.in/our-brands |
| skybags            | Skybags                           | VIP Industries              | Youth backpacks, school bags, trolleys                        | https://skybags.co.in                  |
| safari             | Safari, Genie, Magnum, Genius     | Safari Industries           | Luggage; Genie and Genius school bags and backpacks           | https://www.safaribags.com             |
| american-tourister | American Tourister, Kamiliant     | Samsonite India             | Mass-premium luggage and backpacks; Kamiliant budget trolleys | https://www.americantourister.in       |
| wildcraft          | Wildcraft                         | Wildcraft India (Bengaluru) | Backpacks, rucksacks, travel gear                             | https://wildcraft.com                  |
| lavie              | Lavie                             | Bagzone Lifestyles          | Women's handbags, slings, wallets                             | https://www.lavieworld.com             |

### Images: brand catalogues, our own photos, placeholders

**Brand catalogues**

These are the main product images. They feed the category and brand grids, the carousel tags, the reels' still frames and the quiz results.

- Sources:
  1. Catalogue files from brands and distributors (images or PDFs, such as the catalogues sent on WhatsApp), placed in `content/catalogues/<supplier-id>/`.
  2. The catalogue pages listed for each supplier in `content/suppliers.ts`, plus any image or page URLs in `content/catalogues/<supplier-id>/sources.txt`.
- Build `npm run import:catalogue`, which:
  - extracts page images from PDF catalogues
  - downloads images from the listed pages and URLs, one request at a time with a short delay and honouring robots.txt, and keeps each source URL
  - drops duplicates (perceptual hash) and runs every image through the sharp pipeline
  - reads dominant colours for the colour filters
  - guesses each item's name, category and size from file names, page titles and alt text
  - writes rows to `content/catalogue.csv`, never overwriting rows that have been edited by hand
- Show catalogue images with the brand's own marks intact. Caption each one "{Brand} · colours may vary, see it in store".
- Every catalogue item defaults to "Available to order". Items marked as in stock in the CSV get an "In the shop now" chip.

**Our own photos**

These show the shop, the stacks of stock, the staff and the street.

- Write `docs/PHOTO_SHOT_LIST.md`, listing every non-catalogue image slot with:
  - aspect ratio and minimum resolution
  - what to shoot: the shopfront and street at golden hour, walls of stacked bags, trolley lineups, close-ups of zips, wheels and stitching, staff demonstrating a bag, a school-bag lineup, and 6–10 s vertical clips (unboxing, trolley spin)
  - file naming, so the owner can drop files into `content/photos/<slot>.jpg` and rebuild

**Placeholders**

These fill any slot until real images arrive.

- Draw an original set of SVG bag illustrations in the brand palette, with stitched details: backpack, school bag, trolley, duffel, handbag, sling, wallet, laptop bag and kids' bag.
- Use them as placeholders for every empty slot. In development mode, label each one subtly with its slot id.
- Product images come from the brands in `suppliers.ts` and our own photos, never from other retailers' websites.

### Truthfulness rules

- No invented testimonials, ratings, founding years, awards, prices, discounts, minimum order quantities or stock counts. Use clearly marked `TODO` placeholders instead.
- Use brand names and logos only on genuine branded stock. Show unbranded and private-label bags under "Hinglaj Select".
- For reviews, link to the shop's Google Maps listing.

## 12. Milestones and acceptance checks

### M1 Foundation

Build:

- `docs/BRIEF.md`, `docs/STORYBOARD.md` and `docs/DECISIONS.md`
- the React Router v8 framework scaffold with prerendering
- Tailwind v4 tokens and fonts
- the VS Code, lint and format setup
- the content files, the `<Picture>` image pipeline and `npm run import:catalogue`
- `netlify.toml`
- the layout shell, all routes, the bottom action bar and the order-list button

Check:

- every route prerenders to real HTML
- the blank shell scores Lighthouse mobile ≥ 95
- `npm run typecheck` and `npm run lint` pass
- re-running the catalogue import never overwrites rows that have been edited by hand
- the branch is pushed

### M2 Splash and hero

Build:

- the inline zip splash, including the first-visit, return and reduced-motion variants
- the unzipping hero with tiered effects
- the SplitText headline and the stitch progress line

Check:

- the LCP element is the hero illustration or headline, and LCP ≤ 2.5 s on 4× CPU + Slow 4G
- the splash is skippable and causes zero CLS

### M3 Categories and brands

Build:

- the baggage-carousel scene
- category and brand pages with catalogue grids and filters
- shared-element transitions

Check:

- no long tasks over 50 ms during scroll on tier B
- the tier C layout is static and complete

### M4 Order list and bulk-order builder

Build:

- the order list with quantities
- the bulk-order builder with presets
- WhatsApp message generation, with the Call and Directions fallbacks

Check:

- messages are correctly encoded and itemised
- drafts survive a reload
- everything works offline

### M5 Reels, "stitch by stitch", quiz and seasons

Check:

- videos never autoplay on tier C
- the quiz works offline
- season themes switch correctly by date

### M6 Visit, SEO and PWA

Build:

- the visit page and footer, with open-now logic (closed Wednesdays) and quieter times
- `WholesaleStore` JSON-LD, the sitemap and OG images
- the manifest: name, short_name, theme and background colours, and icons including a maskable icon. Android builds its launch splash from this.
- for iOS: `apple-touch-icon` plus `apple-touch-startup-image` for common iPhone sizes. Without them iOS shows a white screen at launch. Since iOS 26, sites added to the Home Screen open as web apps by default.
- a service worker for the offline shell, with the `/offline` page
- the custom pull-to-refresh, in standalone mode only

Check:

- Google's Rich Results Test passes on the home page
- the site is installable
- the offline page works

### M7 QA and handover

Build:

- the accessibility audit
- a cross-browser pass
- performance budgets enforced in CI
- Playwright smoke tests: every route renders, CTA `href`s are correct, no console errors
- a `README.md` covering:
  - running locally in VS Code (clone, `npm install`, `npm run dev`)
  - editing content and adding photos and catalogues
  - connecting the repo to Netlify, so every pull request gets a deploy preview and merging to `main` publishes the site

Then open the pull request "Hinglaj Bags website v1".

Check:

- the tests and the CI budgets pass

## 13. Definition of done

- On a mid-range Android phone, a shopkeeper from Gadag:
  1. sees the zip splash
  2. watches a bag unzip into the categories
  3. rides the baggage carousel to school bags
  4. adds three items with quantities to the order list
  5. sends it on WhatsApp
  6. taps Directions to the shop

  All of this happens without a stutter, inside the performance budgets.

- With reduced motion turned on, the same journey works calmly with nothing missing.
- Every fact on the site comes from the content files, and every unknown fact is a visible `TODO` in development, never a guess.
- The repository opens cleanly in VS Code on a laptop: `npm install && npm run dev` just works.
