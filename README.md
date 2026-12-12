# Hinglaj Bags website

The website for Hinglaj Bags, a bag wholesaler in Durgad Bail, Hubballi. It lists the
bags the shop stocks, the brands it carries, how wholesale buying works, and how to reach
or visit the shop. There is no backend: orders and questions go to the shop on WhatsApp
or by phone.

Built with React, React Router (every page prerendered to static HTML), Vite and
Tailwind CSS. Hosted on Vercel.

## Run it locally

You need Node.js 22 and Git.

```bash
git clone https://github.com/jay-singh-01/HBH.git
cd HBH
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). To check the site on a phone
on the same Wi-Fi, run `npm run dev -- --host` and open the Network address.

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Development server with live reload              |
| `npm run build`     | Production build into `build/client`             |
| `npm run preview`   | Serves the production build at localhost:4173    |
| `npm run images`    | Resizes photos into `public/img` (WebP, 400/800) |
| `npm run typecheck` | Type check                                       |
| `npm run lint`      | Lint                                             |
| `npm run format`    | Format all files with Prettier                   |

## Editing content

All text and data lives in `content/`. Change a file, save, and the page updates.

- `content/store.ts`: address, phone, WhatsApp number, opening hours, map location.
  Leave phone or WhatsApp empty to hide the buttons that use them.
- `content/categories.ts`: bag categories and their descriptions.
- `content/catalogue.csv`: one row per product (name, brand, category, colours, sizes,
  stock, image). Open it in Excel or Google Sheets and save as CSV.
- `content/suppliers.ts`: the brands the shop carries.
- `content/wholesale.ts`: how wholesale buying works and the trade terms.
- `content/strings.ts`: other words used across the site.

## Adding photos

1. Put the photo in `content/photos/` (shop photos, named after a slot in
   `content/images.json`, for example `shopfront.jpg`) or in
   `content/catalogues/<brand>/img/` (product photos).
2. For a product photo, put its path in the `image` column of `content/catalogue.csv`,
   relative to `content/`, for example `catalogues/vip/img/vip-ba97cd.jpg`.
3. Run `npm run images`. It writes resized WebP files to `public/img/` and updates
   `app/generated/*.json`. Only new or changed photos are processed.
4. Commit the new files in `public/img/` and `app/generated/` along with your change.

The build does not resize images, so step 3 has to happen before you push.

## Deploying

Pushing to `main` deploys the site on Vercel. Every pull request gets its own preview
link. The settings are in `vercel.json` (build command, cache headers, redirects for old
addresses). GitHub Actions runs the type check, lint and build on every push and pull
request (`.github/workflows/ci.yml`).

To set the site address used in the sitemap and share links, set `SITE_URL` (for example
`https://www.example.com`) in the Vercel project's environment variables. Without it, the
Vercel production domain is used.
