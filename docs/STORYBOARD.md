# Home page storyboard

Phone first (390×844 and 360×800). One hero motion per viewport; secondary motion stays at or below ~30% of its amplitude. Total pinned length on tier A: **2.0 screens** (hero 0.7 + carousel 1.3), under the 3-screen cap. Tier B pins **only** the carousel. Tier C pins nothing.

Motion tokens (`app/motion/tokens.ts`, mirrored in `app/styles/app.css`):

| Token        | Value                                    | Used for                                 |
| ------------ | ---------------------------------------- | ---------------------------------------- |
| `zip`        | `cubic-bezier(0.83, 0, 0.17, 1)`         | splash, scene changes, route transitions |
| `snap`       | `cubic-bezier(0.22, 1, 0.36, 1)`         | reveals, sheets, the bottom bar          |
| `belt`       | `linear`                                 | brand marquee, conveyor slats            |
| tap spring   | `{ stiffness: 320, damping: 22 }`        | press-scale on every button, tag swing   |
| sheet spring | `{ stiffness: 140, damping: 22 }`        | sheets                                   |
| durations    | micro 150 ms · UI 260 ms · reveal 650 ms |                                          |
| scrub        | 0.8                                      | all scroll-linked scenes                 |

---

## S0 Splash: "the zip" (inline HTML + CSS, ~2.8 KB, no JS needed)

| Time        | What happens                                                                                                       | Easing |
| ----------- | ------------------------------------------------------------------------------------------------------------------ | ------ |
| 0 ms        | Leather-dark screen, a brass zipper down the middle, "Hinglaj Bags / HBX · HUBBALLI" stamped across both halves    | –      |
| 120–970 ms  | The zip pull slides from the top to the bottom of the screen                                                       | zip    |
| 210–900 ms  | The halves hinge open from the top (Λ shape) behind the pull: "the teeth part", tearing the wordmark along the zip | zip    |
| 900–1500 ms | Both halves slide fully off-screen, revealing the hero that was already rendered underneath                        | zip    |
| 1550 ms     | Splash becomes `visibility:hidden`                                                                                 | –      |

- **Return in the same session:** 0.5 s flick (pull 320 ms, halves 480 ms), no wordmark.
- **Reduced motion:** no splash at all (`display:none` from the first paint).
- **Thumb:** a tap anywhere (or Esc) skips it instantly.
- `position: fixed` over finished content: zero layout shift, and the hero is never hidden behind a JS fade (LCP is the hero headline, painted on first render).
- **Tier B/C:** identical (pure CSS, compositor only).

## S1 Hero: "unpack the market"

Layout: kicker, three-line headline ("Every bag. / Wholesale rates. / Durgad Bail, Hubballi."), the big layered SVG holdall with a luggage tag on its handle cycling ಚೀಲ → Bags → थैला, then the CTAs (Get today's price list · Visit the shop) and the Hindi trader line.

| Scroll        | What happens                                                                                                                            | Easing            |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| First render  | CSS keyframes: bag drops in with a small settle, kicker rises (delayed to match the splash)                                             | snap              |
| During splash | SplitText: headline words rise from masked lines, _only_ if GSAP is ready before the splash ends (text never vanishes after being seen) | expo.out          |
| 0–45%         | Zip pull rides the zip along its curved path (MotionPath) and swings                                                                    | linear (scrubbed) |
| 10–55%        | Back lid lifts, the dark lining opens, the handle tag swings                                                                            | power1.out        |
| 30–80%        | Four bags rise out of the opening, staggered 60 ms, each with a small rotation                                                          | power2.out        |
| 40–100%       | Headline drifts up and dims (secondary, ≤30%)                                                                                           | linear            |

- **Thumb:** finger drag tilts the bag in CSS 3D (tier A). "Turn on tilt" (touch devices, tier A) asks for device-orientation permission first.
- **Tier A:** pinned for 0.7 screens. **Tier B:** same timeline, scrubbed as the hero scrolls away, no pin. **Tier C:** static closed bag, CTAs, no scroll motion.

### S1b "Unpacked: the whole market"

Six tiles (five departments + "All 11 categories"). On tiers A/B, tiles fly in from where the bag is (above), scaled 0.3 → 1 with alternating rotations, scrubbed between "grid top at viewport bottom" and "grid top at 25%". Tier C: static grid.

## S2 The baggage carousel

Category luggage tags (HBX code, item-count chip, optional MOQ chip) ride a perspective oval belt: a top (far) run and a bottom (near) run. Near tags are bigger and in front; far ones are smaller and dimmed. Slats on the rubber belt move linearly with the scroll.

| Scroll (pinned 1.3 screens) | What happens                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 → 100%                    | Belt turns 0.82 of a revolution: every tag passes the front-centre position. Positions come from `MotionPathPlugin.getPositionOnPath` on the SVG belt path. |

- **Thumb:** tap any tag → the tag morphs into the category page header (`<ViewTransition name="tag-…">` shared element). A fast flick always gets past the pin (no snapping, no scroll-jacking).
- **Tier A/B:** pinned scene (on B it is the _only_ pinned scene). **Tier C / no JS:** the same tags as a native horizontal swipe row with the next tag peeking at the edge.

## S3 Stitch by stitch

Five macro illustrations (zip, seam, wheel, handle, fabric) with oversized outline numerals. As each panel enters, its callout lines draw themselves (`stroke-dashoffset` driven by `animation-timeline: view()`) and text rises in. Pure CSS scroll-driven animation: off the main thread, guarded by `@supports`; static on tier C and reduced motion.

## S4 Brand wall

Infinite marquee of brand names (linear `belt` easing, pauses on hover/focus; wraps statically on tier C), then brand cards (horizontal swipe rail on phones, grid on desktop) linking to each catalogue. Hinglaj Select gets its own leather tile.

## S5 Reels: "unbox it"

A swipeable rail of 9:16 clip cards with poster first; overlay: name, "+ Add to order list", "Ask on WhatsApp". Tap → full-screen vertical snap feed in a native `<dialog>` (lazy-loaded), always closable with ✕ or Esc. Clips play only at ≥60% visibility and pause otherwise; `preload="none"` until within 300 px, then `metadata`. Tier C: tap-to-play with native controls. Until real clips exist, each reel is a slow camera move across a real photo (pan, 1.02→1.16 zoom, a few degrees of turn, 16 s alternate, transform only; three different moves so neighbours differ), captioned with what the photo shows and labelled "Representative photo". Kicker switches from "Unbox it" to "Up close" while there are no clips. Tier C and reduced motion: static photo.

## S6 Bulk-order builder

Lazy-mounted 600 px before it scrolls into view (prerendered teaser with the preset tags in the HTML). Preset tags → item rows with thumb steppers → details → live message preview → Send on WhatsApp / Copy. Draft saved on every change.

## S7 Find your bag

Three questions on a native horizontal scroll-snap track (swipe or tap; a tap auto-advances after 180 ms), progress dashes above, then three suggestions with Add to order list, WhatsApp and Directions. Lazy-mounted.

## S8 Season edit

Accent colour, hero line and featured category from `content/seasons.ts` (IST date). A blurred accent glow drifts with CSS `view()` parallax; the featured tag rises in.

## S9 Visit + footer

"Find us in Durgad Bail": street illustration with the shop pin, live open-now badge (IST), hours with "Closed" Wednesday, Directions / Call / WhatsApp, delivery note and quieter times. The page-long stitch line (left gutter, revealed just ahead of the reader by a scroll-driven clip) ties off in a knot in the footer: "That's the whole market. Come see it in person."

## Persistent UI

- **Bottom action bar (phones):** Price list · Call · WhatsApp · Directions (missing numbers drop out; internal shortcuts fill the gaps). Appears once the hero is 40% scrolled, hides on scroll down, returns on scroll up; 320 ms `snap`.
- **Order-list button** in the header with a live count; the list icon does a tag swing on every add.
- **Stitch progress** along the top (CSS `scroll(root)` timeline); while a route loads, a stitch sews itself across.
- **Press-scale** spring on every tappable element; `navigator.vibrate(8)` on key taps where supported.
