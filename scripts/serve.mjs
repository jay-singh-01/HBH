/**
 * Static server for build/client that behaves like Netlify: real files first,
 * then /path/index.html, then the SPA fallback. Used by `npm run preview` and tests.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../build/client");
const port = Number(process.env.PORT || process.argv[2] || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".data": "text/x-script",
};

function resolve(urlPath) {
  const p = path.join(root, decodeURIComponent(urlPath));
  if (!p.startsWith(root)) return null;
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  const idx = path.join(p, "index.html");
  if (fs.existsSync(idx)) return idx;
  return null;
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    let file = resolve(url.pathname);
    let status = 200;
    if (!file) file = path.join(root, "__spa-fallback.html");
    if (!fs.existsSync(file)) {
      res.writeHead(404).end("Not found");
      return;
    }
    const ext = path.extname(file);
    res.writeHead(status, {
      "content-type": types[ext] ?? "application/octet-stream",
      "cache-control":
        ext === ".html" || file.endsWith("sw.js") ? "no-cache" : "public, max-age=3600",
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`serving build/client on http://localhost:${port}`));
