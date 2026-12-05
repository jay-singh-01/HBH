# Photo and clip shot list

Real shop photos always beat the representative stock photos in `content/photos/stock/` (see the README): replace them as soon as you can. Drop each file into `content/photos/` using the exact file name below, then run `npm run images` (or just push: the build runs it). Until a file exists, an original illustration fills the slot. Alt text and credits live in `content/images.json`.

**General:** shoot on a phone in good daylight, rear camera, highest resolution, no digital zoom, no filters. Keep the horizon level. Avoid people's faces unless they've agreed. JPG for photos, MP4 (H.264) for clips. Vertical clips: 1080×1920, 6–10 s, steady, no music needed (clips play muted).

| File                                 | Aspect         | Min. resolution | What to shoot                                                                                                            |
| ------------------------------------ | -------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `shopfront.jpg`                      | 4:5 (portrait) | 1440×1800       | The shopfront from across Belgaum Galli at golden hour (about 5:30–6:15 PM), sign readable, bags visible in the doorway. |
| `street.jpg`                         | 16:9           | 1920×1080       | The street scene in Durgad Bail outside the shop, wide, at golden hour. Signs of other shops are fine in the background. |
| `stock-wall.jpg`                     | 4:5            | 1440×1800       | A full wall of stacked bags inside the shop: straight on, lights on, no clutter on the floor.                            |
| `trolley-lineup.jpg`                 | 4:3            | 1600×1200       | Trolleys lined up cabin → medium → large, same colour, on a clean floor, camera at trolley-handle height.                |
| `school-lineup.jpg`                  | 4:3            | 1600×1200       | School bags in a row by size (nursery → class 12), front pockets facing the camera.                                      |
| `staff-demo.jpg`                     | 4:5            | 1440×1800       | A staff member opening a backpack's compartments towards the camera (hands and bag in focus; face optional).             |
| `zip-closeup.jpg`                    | 1:1            | 1400×1400       | Macro of a zip and its pull on a good bag. Tap to focus on the teeth.                                                    |
| `wheel-closeup.jpg`                  | 1:1            | 1400×1400       | Macro of a trolley's spinner wheels from low down.                                                                       |
| `stitch-closeup.jpg`                 | 1:1            | 1400×1400       | Macro of tight stitching where a strap joins the body.                                                                   |
| `reel-1.mp4` (+ `reel-1.jpg` poster) | 9:16           | 1080×1920       | Unboxing a trolley set: lift the lid of the box, pull the cabin trolley out, extend the handle.                          |
| `reel-2.mp4` (+ `.jpg`)              | 9:16           | 1080×1920       | A trolley spinning on its four wheels on the shop floor (one gentle push).                                               |
| `reel-3.mp4` (+ `.jpg`)              | 9:16           | 1080×1920       | School-bag fit check: the bag on a student's back, straps adjusted, from behind (no face needed).                        |
| `reel-4.mp4` (+ `.jpg`)              | 9:16           | 1080×1920       | Wheel test: rolling a trolley over a rough step or the shop's threshold.                                                 |
| `reel-5.mp4` (+ `.jpg`)              | 9:16           | 1080×1920       | Opening every compartment of a laptop backpack, laptop sliding into the sleeve.                                          |
| `reel-6.mp4` (+ `.jpg`)              | 9:16           | 1080×1920       | A handbag turned slowly to show every side, clasp and inside.                                                            |

## Catalogue images (brands)

These aren't slots: put brand or distributor catalogue files (images or PDFs, such as catalogues received on WhatsApp) into `content/catalogues/<supplier-id>/` (e.g. `content/catalogues/skybags/`), then run:

```bash
npm run import:catalogue
npm run images
```

Each image becomes a row in `content/catalogue.csv` ("Available to order" by default). Edit any row by hand (name, category, colours, sizes, `stock` = `in-stock` to show "In the shop now", `featured` = `yes`); re-running the import never overwrites a row you've edited.
