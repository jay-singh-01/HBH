import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";

const script = path.resolve(import.meta.dirname, "../scripts/videos.mjs");

test("an 8 s 1080×1920 phone clip becomes ≤1.5 MB, ≤720×1280, silent, with a poster", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hbh-videos-"));
  const src = path.join(dir, "src");
  const out = path.join(dir, "out");
  fs.mkdirSync(src);
  // A busy, moving test pattern with grain and a stereo tone: harder to compress than most shop clips.
  execFileSync(ffmpeg, [
    "-hide_banner",
    "-loglevel",
    "error",
    "-f",
    "lavfi",
    "-i",
    "testsrc2=size=1080x1920:rate=60:duration=8",
    "-f",
    "lavfi",
    "-i",
    "sine=frequency=440:duration=8",
    "-vf",
    "noise=alls=12:allf=t",
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-crf",
    "18",
    "-c:a",
    "aac",
    path.join(src, "reel-test.mov"),
  ]);
  const manifest = path.join(dir, "videos.json");
  fs.writeFileSync(
    manifest,
    JSON.stringify({ clips: [{ id: "reel-test", caption: "Test", alt: "" }] }),
  );
  execFileSync("node", [
    script,
    `--src=${src}`,
    `--catalogues=${path.join(dir, "none")}`,
    `--out=${out}`,
    `--manifest=${manifest}`,
    "--quiet",
  ]);

  const clip = JSON.parse(fs.readFileSync(manifest, "utf8")).clips[0];
  assert.ok(clip.out, "manifest records the output");
  assert.ok(
    clip.out.bytes <= 1.5 * 1024 * 1024,
    `size ${(clip.out.bytes / 1048576).toFixed(2)} MB`,
  );
  assert.ok(
    clip.out.width <= 720 && clip.out.height <= 1280,
    `${clip.out.width}×${clip.out.height}`,
  );
  assert.equal(clip.out.height / clip.out.width > 1.7, true, "stays vertical");
  for (const ext of ["avif", "webp", "jpg"])
    assert.ok(fs.existsSync(path.join(out, `reel-test-poster.${ext}`)));

  let info = "";
  try {
    execFileSync(ffmpeg, ["-hide_banner", "-i", path.join(out, "reel-test.mp4")], {
      stdio: ["ignore", "ignore", "pipe"],
    });
  } catch (e) {
    info = String(e.stderr);
  }
  assert.doesNotMatch(info, /Audio:/, "no audio track");
  assert.match(info, /h264/);
  assert.match(info, /30 fps/);
  // +faststart: the moov atom comes before mdat.
  const head = fs
    .readFileSync(path.join(out, "reel-test.mp4"))
    .subarray(0, 4096)
    .toString("latin1");
  assert.ok(
    head.indexOf("moov") !== -1 &&
      (head.indexOf("mdat") === -1 || head.indexOf("moov") < head.indexOf("mdat")),
  );
  fs.rmSync(dir, { recursive: true, force: true });
});
