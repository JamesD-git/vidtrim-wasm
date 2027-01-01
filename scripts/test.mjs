import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { PAGES } from "../src/pages.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");

const require = createRequire(import.meta.url);
const Core = require(path.join(SITE_DIR, "core.js"));

function collectHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "vendor") continue;
      collectHtmlFiles(full, out);
    } else if (entry.name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

function stripTagsToWords(html) {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ");
  return withoutScripts.trim().split(/\s+/).filter(Boolean);
}

test("JS files pass Node syntax check", () => {
  execFileSync(process.execPath, ["--check", path.join(SITE_DIR, "core.js")]);
  execFileSync(process.execPath, ["--check", path.join(SITE_DIR, "app.js")]);
});

test("calculateCompressionPlan handles presets, audio step-down, and advisories", () => {
  const discord = Core.calculateCompressionPlan({ targetMb: 8, durationSec: 20, includeAudio: true });
  assert.equal(discord.audioKbps, 96);
  assert.equal(discord.totalKbps, Math.floor((8 * 7600) / 20));
  assert.equal(discord.videoKbps, discord.totalKbps - 96);
  assert.equal(discord.advisory, "");

  const muted = Core.calculateCompressionPlan({ targetMb: 10, durationSec: 30, includeAudio: false });
  assert.equal(muted.audioKbps, 0);
  assert.equal(muted.videoKbps, muted.totalKbps);

  const tight = Core.calculateCompressionPlan({ targetMb: 8, durationSec: 260, includeAudio: true });
  assert.equal(tight.audioKbps, 48);
  assert.match(tight.advisory, /Tight bitrate/);

  const extreme = Core.calculateCompressionPlan({ targetMb: 0.1, durationSec: 1000, includeAudio: true });
  assert.equal(extreme.targetMb, 0.5);
  assert.ok(extreme.videoKbps >= 96);
});

test("buildScaleFilter guarantees even dimensions for odd inputs and respects caps", () => {
  assert.equal(Core.buildScaleFilter(0), "scale=trunc(iw/2)*2:trunc(ih/2)*2");
  assert.equal(
    Core.buildScaleFilter(720),
    "scale=-2:'min(720,ih)',scale=trunc(iw/2)*2:trunc(ih/2)*2"
  );
  assert.equal(
    Core.buildScaleFilter(480),
    "scale=-2:'min(480,ih)',scale=trunc(iw/2)*2:trunc(ih/2)*2"
  );
});

test("buildFfmpegJobs enforces Free caps, Pro unlocks, and fixes WebM/MOV trim", () => {
  // Free compress caps 4K/2-pass down to 720p single-pass
  const freeCompress = Core.buildFfmpegJobs({
    mode: "compress",
    inPath: "/input/demo.mov",
    durationSec: 15,
    targetMb: 10,
    maxHeight: 2160,
    twoPass: true,
    isPro: false,
  });
  assert.equal(freeCompress.steps.length, 1);
  assert.ok(freeCompress.steps[0].args.includes("scale=-2:'min(720,ih)',scale=trunc(iw/2)*2:trunc(ih/2)*2"));
  assert.ok(freeCompress.steps[0].args.includes("yuv420p"));
  assert.ok(freeCompress.steps[0].args.includes("+faststart"));

  // Pro compress unlocks 4K and 2-pass
  const proCompress = Core.buildFfmpegJobs({
    mode: "compress",
    inPath: "/input/demo.mov",
    durationSec: 15,
    targetMb: 10,
    maxHeight: 2160,
    twoPass: true,
    isPro: true,
  });
  assert.equal(proCompress.steps.length, 2);
  assert.ok(proCompress.steps[0].args.includes("-pass"));
  assert.ok(proCompress.steps[0].args.includes("null"));
  assert.ok(proCompress.steps[1].args.includes("2"));
  assert.ok(proCompress.cleanupFiles.includes("vt2p-0.log"));

  // WebM stream-copy trim preserves .webm container instead of crashing into .mp4
  const webmTrim = Core.buildFfmpegJobs({
    mode: "trim",
    inPath: "/input/clip.webm",
    trimStart: 1.5,
    trimEnd: 4.5,
    trimReencode: false,
  });
  assert.equal(webmTrim.outName, "vidtrim-trimmed.webm");
  assert.equal(webmTrim.outMime, "video/webm");
  assert.deepEqual(webmTrim.steps[0].args.slice(0, 7), ["-y", "-ss", "1.5", "-i", "/input/clip.webm", "-t", "3"]);

  // Frame-accurate trim outputs .mp4
  const exactTrim = Core.buildFfmpegJobs({
    mode: "trim",
    inPath: "/input/clip.webm",
    trimStart: 1,
    trimEnd: 3,
    trimReencode: true,
  });
  assert.equal(exactTrim.outName, "vidtrim-trimmed.mp4");
  assert.ok(exactTrim.steps[0].args.includes("libx264"));

  // Convert mode MOV -> MP4 and MP4 -> WebM
  const toMp4 = Core.buildFfmpegJobs({ mode: "convert", inPath: "/input/screen.mov", convertFormat: "mp4" });
  assert.equal(toMp4.outName, "vidtrim-converted.mp4");
  assert.ok(toMp4.steps[0].args.includes("libx264"));

  const toWebm = Core.buildFfmpegJobs({ mode: "convert", inPath: "/input/screen.mp4", convertFormat: "webm" });
  assert.equal(toWebm.outName, "vidtrim-converted.webm");
  assert.ok(toWebm.steps[0].args.includes("libvpx"));

  // GIF uses palettegen + paletteuse and enforces Free vs Pro caps
  const freeGif = Core.buildFfmpegJobs({
    mode: "gif",
    inPath: "/input/a.mp4",
    gifFps: 24,
    gifWidth: 960,
    gifDither: "sierra2_4a",
    isPro: false,
  });
  const freeGifFilter = freeGif.steps[0].args[freeGif.steps[0].args.indexOf("-vf") + 1];
  assert.match(freeGifFilter, /fps=15,scale=720:-1:flags=lanczos/);
  assert.match(freeGifFilter, /palettegen=stats_mode=diff/);
  assert.match(freeGifFilter, /paletteuse=dither=bayer:bayer_scale=3/);

  const proGif = Core.buildFfmpegJobs({
    mode: "gif",
    inPath: "/input/a.mp4",
    gifFps: 24,
    gifWidth: 960,
    gifDither: "sierra2_4a",
    gifPaletteMode: "full",
    isPro: true,
  });
  const proGifFilter = proGif.steps[0].args[proGif.steps[0].args.indexOf("-vf") + 1];
  assert.match(proGifFilter, /fps=24,scale=960:-1:flags=lanczos/);
  assert.match(proGifFilter, /palettegen=stats_mode=full/);
  assert.match(proGifFilter, /paletteuse=dither=sierra2_4a/);

  // Audio mute preserves container, MP3 extracts audio
  const muteMov = Core.buildFfmpegJobs({ mode: "audio", audioMode: "mute", inPath: "/input/cam.mov" });
  assert.equal(muteMov.outName, "vidtrim-muted.mov");
  assert.equal(muteMov.outMime, "video/quicktime");

  const mp3Job = Core.buildFfmpegJobs({ mode: "audio", audioMode: "mp3", inPath: "/input/cam.mp4" });
  assert.equal(mp3Job.outName, "vidtrim-audio.mp3");
  assert.equal(mp3Job.outMime, "audio/mpeg");
});

test("Pro license key checksum & validation work deterministically", () => {
  const payload = "ABCD2345";
  const check = Core.computeProChecksum(payload);
  const valid = Core.validateProKey(` vtp1-${payload.slice(0, 4)}-${payload.slice(4)}-${check} `.toLowerCase());
  assert.equal(valid.valid, true);
  assert.equal(valid.normalized, `VTP1-ABCD-2345-${check}`);

  const tampered = Core.validateProKey(`VTP1-ABCE-2345-${check}`);
  assert.equal(tampered.valid, false);
  assert.equal(Core.validateProKey("INVALID-KEY").valid, false);
});

test("summarizeFFmpegError returns actionable guidance", () => {
  assert.match(
    Core.summarizeFFmpegError(["Stream map '0:a' matches no streams."], 1),
    /no audio track/i
  );
  assert.match(
    Core.summarizeFFmpegError(["Cannot allocate memory"], 137),
    /out of memory/i
  );
});

test("real FFmpeg CLI validates generated compress & GIF filtergraphs if ffmpeg is installed", (t) => {
  const probe = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  if (probe.status !== 0) {
    t.skip("ffmpeg CLI not available on PATH");
    return;
  }

  const oddScale = Core.buildScaleFilter(720);
  const resOdd = spawnSync(
    "ffmpeg",
    ["-v", "error", "-f", "lavfi", "-i", "testsrc=size=481x271:duration=0.4", "-vf", oddScale, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-f", "null", "-"],
    { encoding: "utf8" }
  );
  assert.equal(resOdd.status, 0, resOdd.stderr);

  const gifJob = Core.buildFfmpegJobs({ mode: "gif", inPath: "in.mp4", gifFps: 12, gifWidth: 480 });
  const gifFilter = gifJob.steps[0].args[gifJob.steps[0].args.indexOf("-vf") + 1];
  const resGif = spawnSync(
    "ffmpeg",
    ["-v", "error", "-f", "lavfi", "-i", "testsrc=size=480x270:duration=0.4", "-vf", gifFilter, "-f", "gif", "-"],
    { encoding: "buffer" }
  );
  assert.equal(resGif.status, 0, resGif.stderr ? resGif.stderr.toString("utf8") : "");
});

test("Technical SEO, asset integrity, internal links, and Charter compliance audit", () => {
  assert.equal(
    Core.PRO_CHECKOUT_URL,
    "https://buy.stripe.com/fZu9ASaeX0vBapn8g89Zm1I",
    "Must preserve owner-approved Stripe Payment Link"
  );

  // Required assets
  assert.ok(fs.existsSync(path.join(SITE_DIR, "vendor/ffmpeg/ffmpeg.js")));
  assert.ok(fs.existsSync(path.join(SITE_DIR, "vendor/ffmpeg/814.ffmpeg.js")));
  assert.ok(fs.existsSync(path.join(SITE_DIR, ".nojekyll")));

  const svg = fs.readFileSync(path.join(SITE_DIR, "favicon.svg"), "utf8");
  assert.match(svg, /<svg/);

  const png = fs.readFileSync(path.join(SITE_DIR, "og-image.png"));
  assert.deepEqual(png.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);

  // Sitemap & robots
  const robots = fs.readFileSync(path.join(SITE_DIR, "robots.txt"), "utf8");
  assert.match(robots, /Sitemap: https:\/\/jamesd-git\.github\.io\/vidtrim-wasm\/sitemap\.xml/);

  const sitemap = fs.readFileSync(path.join(SITE_DIR, "sitemap.xml"), "utf8");
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, PAGES.length + 2);
  assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);

  for (const loc of locs) {
    const rel = loc.replace(Core.SITE_BASE_URL, "");
    const targetFile = path.join(SITE_DIR, rel, "index.html");
    assert.ok(fs.existsSync(targetFile), `Missing sitemap target: ${targetFile}`);
  }

  // HTML page audits
  const htmlFiles = collectHtmlFiles(SITE_DIR);
  const non404 = htmlFiles.filter((f) => path.basename(f) !== "404.html");
  assert.equal(non404.length, locs.length);

  const titles = new Set();
  const descriptions = new Set();

  for (const file of non404) {
    const html = fs.readFileSync(file, "utf8");
    const relFromSite = path.relative(SITE_DIR, path.dirname(file));
    const expectedCanonical = relFromSite ? `${Core.SITE_BASE_URL}${relFromSite}/` : Core.SITE_BASE_URL;

    const titleMatch = html.match(/<title>(.*?)<\/title>/);
    assert.ok(titleMatch, `Missing <title> in ${file}`);
    assert.ok(titleMatch[1].length <= 72, `Title too long (${titleMatch[1].length}): ${titleMatch[1]}`);
    assert.ok(!titles.has(titleMatch[1]), `Duplicate title: ${titleMatch[1]}`);
    titles.add(titleMatch[1]);

    const descMatch = html.match(/<meta name="description" content="([^"]+)">/);
    assert.ok(descMatch, `Missing meta description in ${file}`);
    assert.ok(
      descMatch[1].length >= 50 && descMatch[1].length <= 168,
      `Description length (${descMatch[1].length}) out of bounds in ${file}`
    );
    assert.ok(!descriptions.has(descMatch[1]), `Duplicate description in ${file}`);
    descriptions.add(descMatch[1]);

    assert.ok(html.includes(`<link rel="canonical" href="${expectedCanonical}">`), `Canonical mismatch in ${file}`);
    assert.ok(html.includes("og-image.png"), `Missing og:image in ${file}`);

    // Internal links & script src check
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const ref = m[1];
      if (!ref || ref === "#" || ref.startsWith("http://") || ref.startsWith("https://")) continue;
      let resolved;
      if (ref.startsWith("/vidtrim-wasm/")) {
        resolved = path.join(SITE_DIR, ref.slice("/vidtrim-wasm/".length));
      } else {
        resolved = path.resolve(path.dirname(file), ref);
      }
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        resolved = path.join(resolved, "index.html");
      }
      assert.ok(fs.existsSync(resolved), `Broken asset/link "${ref}" in ${file}`);
    }
  }

  // Tool-page specific SEO & accessibility checks
  for (const page of PAGES) {
    const file = path.join(SITE_DIR, page.slug ? `${page.slug}/index.html` : "index.html");
    const html = fs.readFileSync(file, "utf8");
    const words = stripTagsToWords(html);
    assert.ok(words.length >= 350, `Thin content on ${file}: only ${words.length} words`);

    const ldMatch = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
    assert.ok(ldMatch, `Missing JSON-LD on ${file}`);
    const ld = JSON.parse(ldMatch[1]);
    const types = ld["@graph"].map((n) => n["@type"]);
    assert.deepEqual(types, ["SoftwareApplication", "FAQPage", "BreadcrumbList"]);

    const faqCount = (html.match(/<details class="faq-item"/g) || []).length;
    assert.ok(faqCount >= 4, `Expected >=4 FAQ accordions on ${file}`);

    assert.ok(html.includes('role="tablist"'));
    assert.ok(html.includes('role="tab"'));
    assert.ok(html.includes('aria-modal="true"'));
  }

  // Charter draft legal guard
  assert.match(fs.readFileSync(path.join(SITE_DIR, "privacy/index.html"), "utf8"), /<h1>Privacy Policy<\/h1>/);
  assert.match(fs.readFileSync(path.join(SITE_DIR, "terms/index.html"), "utf8"), /14-Day Refunds/);
});

test("Pro fulfillment extracts keys from raw keys, URLs, hash links, and Stripe snippets, and no working key is committed", () => {
  const key = `VTP1-ABCD-2345-${Core.computeProChecksum("ABCD2345")}`;

  // This repo is public: a valid key in any doc would hand out Pro for free.
  for (const doc of ["backlog/pro-fulfillment-setup.md", "backlog/weekly-roadmap.md", "LEDGER.md", "VENTURE.md"]) {
    const found = fs.readFileSync(path.join(ROOT, doc), "utf8").match(/VTP1-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}/g) || [];
    for (const k of found) assert.equal(Core.validateProKey(k).valid, false, `Working Pro key committed in ${doc}`);
  }

  assert.equal(Core.validateProKey(key).valid, true);
  assert.equal(Core.validateProKey(`${Core.SITE_BASE_URL}?pro=${key}`).valid, true);
  assert.equal(Core.validateProKey(`${Core.SITE_BASE_URL}#pro=${key}`).valid, true);
  assert.equal(
    Core.validateProKey(`Thanks for upgrading! Click ${Core.SITE_BASE_URL}?pro=${key} or paste ${key}`).normalized,
    key
  );
  assert.equal(Core.validateProKey("VTP1-AAAA-BBBB-CCCC").valid, false);

  const homeHtml = fs.readFileSync(path.join(SITE_DIR, "index.html"), "utf8");
  assert.ok(homeHtml.includes('id="vtProCopyKeyBtn"'), "Missing Copy Backup Key button in Pro modal");
  assert.ok(homeHtml.includes('id="vtProCheckoutHint"'), "Missing post-checkout reassurance hint in Pro modal");
});

test("local HTTP server serves built pages and assets with HTTP 200", async () => {
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".xml": "application/xml",
    ".txt": "text/plain",
  };
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || "/").split("?")[0];
    let target = path.join(SITE_DIR, cleanUrl.replace(/^\/+/, ""));
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, "index.html");
    }
    if (!fs.existsSync(target)) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(target);
    res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
    fs.createReadStream(target).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const addr = server.address();
    const base = `http://127.0.0.1:${addr.port}`;
    const checks = [
      ["/", "VidTrim WASM"],
      ["/compress-video-for-discord/", "Discord"],
      ["/mov-to-mp4-in-browser/", "Convert MOV to MP4"],
      ["/extract-audio-from-video/", "Extract MP3"],
      ["/core.js", "VidTrimCore"],
      ["/app.js", "PRO_STORAGE_KEY"],
      ["/og-image.png", ""],
      ["/sitemap.xml", "compress-video-for-whatsapp"],
      ["/robots.txt", "Sitemap:"],
    ];
    for (const [route, needle] of checks) {
      const r = await fetch(base + route);
      assert.equal(r.status, 200, `Unexpected status for ${route}`);
      if (needle) {
        const body = await r.text();
        assert.ok(body.includes(needle), `Missing "${needle}" in ${route}`);
      }
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
