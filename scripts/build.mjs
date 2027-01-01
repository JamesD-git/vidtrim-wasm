import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { PAGES } from "../src/pages.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const BUILD_DATE = "2026-12-14";

const require = createRequire(import.meta.url);
const { SITE_BASE_URL } = require(path.join(SITE_DIR, "core.js"));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pageUrl(slug) {
  return slug ? `${SITE_BASE_URL}${slug}/` : SITE_BASE_URL;
}

function assetPrefix(slug) {
  return slug ? "../" : "./";
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  const crcVal = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(crcVal, 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function generateOgPng() {
  const width = 1200;
  const height = 630;
  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter None
    const isTopStripe = y >= 54 && y < 62;
    const isBottomStripe = y >= height - 62 && y < height - 54;
    const inCard = y >= 95 && y <= height - 95;
    const isCardBorderY = inCard && (y < 98 || y > height - 98);

    for (let x = 0; x < width; x += 1) {
      let r = 9;
      let g = 14;
      let b = 26;

      const inCardX = x >= 90 && x <= width - 90;
      const isCardBorderX = inCard && inCardX && (x < 93 || x > width - 93);

      if (isTopStripe || isBottomStripe) {
        const t = x / width;
        r = Math.round(16 + (6 - 16) * t);
        g = Math.round(185 + (182 - 185) * t);
        b = Math.round(129 + (212 - 129) * t);
      } else if (isCardBorderY && inCardX) {
        r = 37; g = 52; b = 77;
      } else if (isCardBorderX) {
        r = 37; g = 52; b = 77;
      } else if (inCard && inCardX) {
        // Subtle inner panel
        r = 17; g = 24; b = 39;
        // Center play/trim geometric emblem
        const cx = 600;
        const cy = 315;
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist >= 86 && dist <= 94) {
          r = 6; g = 182; b = 212;
        } else if (dist < 86) {
          r = 14; g = 28; b = 46;
          // Emerald play triangle inside circle
          if (dx >= -24 && dx <= 38 && Math.abs(dy) <= (38 - dx) * 0.62) {
            r = 16; g = 185; b = 129;
          }
        }
        // Decorative timeline bars left/right
        if (Math.abs(dy) <= 10 && ((x >= 180 && x <= 440) || (x >= 760 && x <= 1020))) {
          r = 30; g = 41; b = 59;
          if ((x >= 210 && x <= 360) || (x >= 800 && x <= 930)) {
            r = 16; g = 185; b = 129;
          }
        }
      }

      const px = rowStart + 1 + x * 3;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function generateFaviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs>
    <linearGradient id="vtg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#06b6d4"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="#090e1a"/>
  <rect x="3" y="3" width="58" height="58" rx="12" fill="none" stroke="url(#vtg)" stroke-width="3"/>
  <polygon points="24,18 48,32 24,46" fill="url(#vtg)"/>
</svg>
`;
}

function renderHeader(prefix, activeNavGroup) {
  const navItems = [
    { href: `${prefix}`, label: "Compress", group: "compress" },
    { href: `${prefix}compress-video-to-10mb/`, label: "10MB Preset", group: "10mb" },
    { href: `${prefix}trim-mp4-in-browser/`, label: "Trim MP4", group: "trim" },
    { href: `${prefix}mov-to-mp4-in-browser/`, label: "MOV → MP4", group: "convert" },
    { href: `${prefix}video-to-gif/`, label: "Video to GIF", group: "gif" },
    { href: `${prefix}remove-audio-from-video/`, label: "Mute / MP3", group: "audio" },
  ];
  const linksHtml = navItems
    .map((item) => {
      const cls = item.group === activeNavGroup ? ' class="active"' : "";
      return `        <a href="${item.href}"${cls}>${escapeHtml(item.label)}</a>`;
    })
    .join("\n");

  return `  <header class="site-header">
    <div class="container nav-row">
      <a href="${prefix}" class="brand"><span class="brand-dot"></span>VidTrim WASM</a>
      <nav class="nav-links" aria-label="Primary">
${linksHtml}
        <button class="btn btn-pro nav-pro-btn" type="button" data-open-pro>Pro ($15)</button>
      </nav>
    </div>
  </header>`;
}

function renderFooter(prefix) {
  return `  <footer class="site-footer">
    <div class="container footer-row">
      <span>VidTrim WASM · 100% Client-Side FFmpeg.wasm · Zero Server Uploads</span>
      <span>
        <a href="${prefix}compress-video-for-discord/">Discord 8MB</a> ·
        <a href="${prefix}compress-video-for-email/">Email 20MB</a> ·
        <a href="${prefix}privacy/">Privacy</a> ·
        <a href="${prefix}terms/">Terms</a>
      </span>
    </div>
  </footer>`;
}

function renderProModal() {
  return `  <div class="modal-backdrop" id="vtProModal" role="dialog" aria-modal="true" aria-labelledby="vtProTitle">
    <div class="modal-card">
      <h2 id="vtProTitle">VidTrim WASM Pro — $15 One-Time</h2>
      <p>Upgrade once for local power workflows with zero recurring subscription:</p>
      <ul>
        <li>1080p, 4K &amp; Original-resolution exports (Free supports up to 720p)</li>
        <li>Multi-file sequential batch processing queue</li>
        <li>Two-pass exact-MB bitrate targeting for tight ceilings</li>
        <li>High-FPS (20–24 fps), 960px &amp; Sierra/Floyd-Steinberg GIF dithering</li>
      </ul>
      <div class="pro-active-banner" id="vtProActiveBanner"></div>
      <div class="modal-note" id="vtProNote">
        Live checkout is pending owner payment-rail activation. All free 720p single-file tools work immediately with zero signup.
      </div>
      <div class="btn-row" style="justify-content:flex-start;">
        <a class="btn btn-primary" id="vtProCheckoutBtn" href="#" target="_blank" rel="noopener" style="display:none;">Get Pro Pass ($15 One-Time)</a>
        <button class="btn" type="button" id="vtProCopyKeyBtn" style="display:none;">Copy Backup Key</button>
        <button class="btn" type="button" id="vtProDeactivateBtn" style="display:none;">Remove Key</button>
      </div>
      <p id="vtProCheckoutHint" style="display:none;margin-top:8px;font-size:12px;color:var(--muted);">
        Instant offline unlock: after Stripe Checkout, click your confirmation link (or paste your <code>VTP1-...</code> key or link below) to unlock forever in this browser. 14-day refund guarantee.
      </p>
      <form class="key-form" id="vtProKeyForm">
        <label for="vtProKeyInput">Already purchased? Enter your Pro Pass key (saved locally in this browser):</label>
        <div class="key-input-row">
          <input id="vtProKeyInput" type="text" placeholder="VTP1-XXXX-XXXX-CCCC" autocomplete="off" spellcheck="false">
          <button class="btn" type="submit">Activate</button>
        </div>
        <div class="key-feedback" id="vtProKeyFeedback" aria-live="polite"></div>
      </form>
      <div class="btn-row" style="justify-content:flex-end;">
        <button class="btn" type="button" id="vtCloseProBtn">Close</button>
      </div>
    </div>
  </div>`;
}

function renderStructuredData(page) {
  const canonical = pageUrl(page.slug);
  const crumbs = [
    { "@type": "ListItem", position: 1, name: "VidTrim WASM", item: SITE_BASE_URL },
  ];
  if (page.slug) {
    crumbs.push({ "@type": "ListItem", position: 2, name: page.shortName, item: canonical });
  }

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "VidTrim WASM",
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Web Browser",
        url: canonical,
        image: `${SITE_BASE_URL}og-image.png`,
        description: page.description,
        featureList: [
          "100% client-side FFmpeg.wasm processing with zero uploads",
          "Compress MP4/MOV/WebM to 8MB, 10MB, 16MB, or 25MB",
          "Instant stream-copy trimming and audio removal",
          "Convert MOV and WebM to H.264 MP4 locally",
          "Two-stage palettegen/paletteuse GIF export",
          "Extract audio track to VBR MP3",
        ],
        offers: [
          { "@type": "Offer", name: "Free Browser Studio (720p single-file)", price: "0", priceCurrency: "USD" },
          { "@type": "Offer", name: "VidTrim WASM Pro Pass (4K, 2-Pass, Batch)", price: "15", priceCurrency: "USD" },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs,
      },
    ],
  };

  return JSON.stringify(graph);
}

function renderToolPage(page) {
  const prefix = assetPrefix(page.slug);
  const canonical = pageUrl(page.slug);
  const ogImg = `${SITE_BASE_URL}og-image.png`;
  const chipsHtml = (page.presetChips || [])
    .map((c) => `<button class="preset-chip" type="button" data-mb="${c.mb}">${escapeHtml(c.label)}</button>`)
    .join("\n              ");

  const cardsHtml = page.cards
    .map((c) => `      <article class="info-card"><h2>${escapeHtml(c.h2)}</h2><p>${escapeHtml(c.p)}</p></article>`)
    .join("\n");

  const headersHtml = page.specHeaders.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const rowsHtml = page.specRows
    .map((row) => `            <tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("\n");

  const stepsHtml = page.steps
    .map(
      (s, i) => `        <div class="step-card">
          <span class="step-num">Step ${i + 1}</span>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.desc)}</p>
        </div>`
    )
    .join("\n");

  const faqsHtml = page.faqs
    .map(
      (f, i) => `        <details class="faq-item"${i === 0 ? " open" : ""}>
          <summary>${escapeHtml(f.q)}</summary>
          <p>${escapeHtml(f.a)}</p>
        </details>`
    )
    .join("\n");

  const hubLinksHtml = PAGES.map((p) => {
    const href = `${prefix}${p.slug ? p.slug + "/" : ""}`;
    const cls = p.slug === page.slug ? "tool-link-card current" : "tool-link-card";
    return `        <a class="${cls}" href="${href}">
          <strong>${escapeHtml(p.shortName)}</strong>
          <span>${escapeHtml(p.shortDesc)}</span>
        </a>`;
  }).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <link rel="icon" type="image/svg+xml" href="${prefix}favicon.svg">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImg}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${ogImg}">
  <link rel="stylesheet" href="${prefix}styles.css">
  <script type="application/ld+json">${renderStructuredData(page)}</script>
</head>
<body>
${renderHeader(prefix, page.navGroup)}

  <main class="container">
    <section class="hero">
      <div class="eyebrow">${escapeHtml(page.eyebrow)}</div>
      <h1>${escapeHtml(page.h1)}</h1>
      <p class="hero-sub">${escapeHtml(page.heroSub)}</p>
    </section>

    <section class="studio-card" id="vidtrim-app" data-default-mode="${escapeHtml(page.defaultMode)}" data-default-mb="${page.defaultMb}" data-default-audio="${escapeHtml(page.defaultAudio || "mute")}" data-default-convert="${escapeHtml(page.defaultConvert || "mp4")}" aria-label="VidTrim Browser Studio">
      <div class="mode-tabs" role="tablist" aria-label="Processing modes">
        <button class="mode-tab" type="button" role="tab" aria-selected="false" data-mode="compress">Compress to MB</button>
        <button class="mode-tab" type="button" role="tab" aria-selected="false" data-mode="trim">Trim Clip</button>
        <button class="mode-tab" type="button" role="tab" aria-selected="false" data-mode="convert">Convert MP4 / WebM</button>
        <button class="mode-tab" type="button" role="tab" aria-selected="false" data-mode="gif">Video → GIF</button>
        <button class="mode-tab" type="button" role="tab" aria-selected="false" data-mode="audio">Mute / Extract MP3</button>
      </div>

      <div class="studio-grid">
        <div>
          <div class="dropzone" id="vtDropzone">
            <p>Drop MP4, WebM, MOV, or MKV files here — processed 100% locally in your browser.</p>
            <div class="btn-row">
              <label class="btn btn-primary" for="vtFileInput">Choose Video File</label>
              <input id="vtFileInput" type="file" accept="video/*" multiple hidden>
              <button class="btn" type="button" id="vtSampleBtn">Load 3s Sample Video</button>
            </div>
          </div>

          <div class="preview-box" id="vtPreviewBox">
            <video id="vtPreviewVideo" controls playsinline muted></video>
            <div class="file-meta" id="vtFileMeta"></div>
          </div>

          <div class="batch-wrap" id="vtBatchWrap" style="display:none;">
            <div class="batch-title">Pro Batch Queue</div>
            <ul class="batch-list" id="vtBatchList"></ul>
          </div>

          <div class="output-box" id="vtOutputBox">
            <div class="file-meta" id="vtOutputMeta" style="margin-top:0; margin-bottom:8px; color:#a7f3d0;"></div>
            <div class="savings-badge ok" id="vtOutputSavings"></div>
            <div class="output-preview" id="vtOutputPreview"></div>
            <a class="btn btn-primary" id="vtDownloadBtn" download>Download Processed File</a>
            <div class="batch-downloads" id="vtBatchDownloads"></div>
          </div>
        </div>

        <div class="panel">
          <h2>Export Settings</h2>

          <div class="field" data-panel="compress">
            <label for="vtTargetMb">Target File Size (MB)</label>
            <div class="preset-row">
              ${chipsHtml}
            </div>
            <input id="vtTargetMb" type="number" min="0.5" max="500" step="0.5" value="${page.defaultMb}">
            <div class="two-col">
              <div class="field">
                <label for="vtMaxHeight">Max Resolution</label>
                <select id="vtMaxHeight">
                  <option value="720" selected>720p (Free Max)</option>
                  <option value="480">480p (Compact)</option>
                  <option value="360">360p (Long Clips)</option>
                  <option value="1080" data-pro-option>1080p HD (Pro)</option>
                  <option value="2160" data-pro-option>4K UHD (Pro)</option>
                  <option value="0" data-pro-option>Original Size (Pro)</option>
                </select>
              </div>
              <div class="field" style="justify-content:flex-end;">
                <label class="checkbox-row" for="vtIncludeAudio">
                  <input id="vtIncludeAudio" type="checkbox" checked>
                  Include audio
                </label>
                <label class="checkbox-row" for="vtTwoPass">
                  <input id="vtTwoPass" type="checkbox">
                  2-Pass Exact MB <span class="pro-tag">PRO</span>
                </label>
              </div>
            </div>
          </div>

          <div class="field" data-panel="trim" style="display:none;">
            <div class="two-col">
              <div class="field">
                <label for="vtTrimStart">Start (sec)</label>
                <input id="vtTrimStart" type="number" min="0" step="0.1" value="0">
              </div>
              <div class="field">
                <label for="vtTrimEnd">End (sec)</label>
                <input id="vtTrimEnd" type="number" min="0.2" step="0.1" value="3">
              </div>
            </div>
            <div class="trim-actions">
              <button class="btn btn-sm" type="button" id="vtSetStartBtn">Set Start from Playhead</button>
              <button class="btn btn-sm" type="button" id="vtSetEndBtn">Set End from Playhead</button>
            </div>
            <label class="checkbox-row" for="vtTrimReencode">
              <input id="vtTrimReencode" type="checkbox">
              Frame-accurate MP4 re-encode (slower than stream copy)
            </label>
          </div>

          <div class="field two-col" data-panel="convert" style="display:none;">
            <div class="field">
              <label for="vtConvertFormat">Output Format</label>
              <select id="vtConvertFormat">
                <option value="mp4" selected>MP4 (H.264 + AAC)</option>
                <option value="webm">WebM (VP8 + Vorbis)</option>
              </select>
            </div>
            <div class="field">
              <label for="vtConvertQuality">Quality Preset</label>
              <select id="vtConvertQuality">
                <option value="balanced" selected>Balanced (Recommended)</option>
                <option value="high">High Clarity</option>
                <option value="small">Compact File</option>
              </select>
            </div>
          </div>

          <div class="field" data-panel="gif" style="display:none;">
            <div class="two-col">
              <div class="field">
                <label for="vtGifFps">Frame Rate</label>
                <select id="vtGifFps">
                  <option value="10">10 fps (Smallest)</option>
                  <option value="12" selected>12 fps (Balanced)</option>
                  <option value="15">15 fps (Smooth)</option>
                  <option value="20" data-pro-option>20 fps (Pro)</option>
                  <option value="24" data-pro-option>24 fps (Pro)</option>
                </select>
              </div>
              <div class="field">
                <label for="vtGifWidth">Width (px)</label>
                <select id="vtGifWidth">
                  <option value="480" selected>480 px</option>
                  <option value="640">640 px</option>
                  <option value="720">720 px</option>
                  <option value="960" data-pro-option>960 px HD (Pro)</option>
                </select>
              </div>
            </div>
            <div class="two-col">
              <div class="field">
                <label for="vtGifDither">Dithering <span class="pro-tag">PRO</span></label>
                <select id="vtGifDither">
                  <option value="bayer" selected>Bayer (Free Default)</option>
                  <option value="sierra2_4a" data-pro-option>Sierra2_4a (Pro)</option>
                  <option value="floyd_steinberg" data-pro-option>Floyd-Steinberg (Pro)</option>
                  <option value="none" data-pro-option>Sharp UI / None (Pro)</option>
                </select>
              </div>
              <div class="field">
                <label for="vtGifPaletteMode">Palette Mode <span class="pro-tag">PRO</span></label>
                <select id="vtGifPaletteMode">
                  <option value="diff" selected>Diff Motion (Free)</option>
                  <option value="full" data-pro-option>Full Frame (Pro)</option>
                </select>
              </div>
            </div>
          </div>

          <div class="field" data-panel="audio" style="display:none;">
            <label for="vtAudioMode">Audio Action</label>
            <select id="vtAudioMode">
              <option value="mute" selected>Remove Audio Track (Instant Stream Copy)</option>
              <option value="mp3">Extract Audio as MP3 (VBR)</option>
            </select>
          </div>

          <div class="estimate-box" id="vtEstimateBox">
            Load a video or click 'Load 3s Sample Video' to preview bitrate &amp; size estimates.
          </div>

          <div class="pro-hint" id="vtProHint" role="status"></div>

          <div class="progress-wrap" id="vtProgressWrap">
            <div class="progress-bar-bg"><div class="progress-bar-fill" id="vtProgressFill"></div></div>
            <div class="status-text" id="vtStatusText">Ready</div>
          </div>

          <button class="btn btn-primary" type="button" id="vtRunBtn" disabled>Process Video Locally</button>
          <button class="btn btn-pro" type="button" data-open-pro>Unlock 4K, Batch &amp; 2-Pass Exact MB ($15 Pro)</button>
        </div>
      </div>
    </section>

    <section class="seo-section" aria-label="Core Benefits">
${cardsHtml}
    </section>

    <section class="guide-section" aria-label="${escapeHtml(page.specTitle)}">
      <h2>${escapeHtml(page.specTitle)}</h2>
      <p class="guide-intro">${escapeHtml(page.specIntro)}</p>
      <div class="spec-table-wrap">
        <table class="spec-table">
          <thead><tr>${headersHtml}</tr></thead>
          <tbody>
${rowsHtml}
          </tbody>
        </table>
      </div>
      <div class="steps-grid">
${stepsHtml}
      </div>
    </section>

    <section class="guide-section faq-section" aria-label="Frequently Asked Questions">
      <h2>Frequently Asked Questions</h2>
      <div class="faq-list">
${faqsHtml}
      </div>
    </section>

    <section class="guide-section tools-hub" aria-label="All Zero-Upload Browser Tools">
      <h2>All Zero-Upload Browser Tools</h2>
      <p class="guide-intro">Switch directly to the preset or converter matching your target platform—every tool runs 100% client-side with zero uploads.</p>
      <div class="tools-grid">
${hubLinksHtml}
      </div>
    </section>
  </main>

${renderFooter(prefix)}

${renderProModal()}

  <script src="${prefix}core.js"></script>
  <script src="${prefix}app.js"></script>
</body>
</html>
`;
}

function renderLegalPage({ slug, title, description, h1, subtitle, sections }) {
  const canonical = pageUrl(slug);
  const ogImg = `${SITE_BASE_URL}og-image.png`;
  const cardsHtml = sections
    .map(
      (sec) => `    <div class="info-card" style="margin-bottom:16px;">
      <h2>${escapeHtml(sec.h2)}</h2>
      <p>${escapeHtml(sec.p)}</p>
    </div>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" type="image/svg+xml" href="../favicon.svg">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImg}">
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
  <header class="site-header">
    <div class="container nav-row">
      <a href="../" class="brand"><span class="brand-dot"></span>VidTrim WASM</a>
      <nav class="nav-links" aria-label="Primary">
        <a href="../">Back to Studio</a>
      </nav>
    </div>
  </header>
  <main class="container" style="padding:36px 20px;">
    <h1>${escapeHtml(h1)}</h1>
    <p class="hero-sub" style="margin-bottom:20px;">${escapeHtml(subtitle)}</p>
${cardsHtml}
  </main>
${renderFooter("../")}
</body>
</html>
`;
}

function render404Page() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>404 — Page Not Found | VidTrim WASM</title>
  <link rel="icon" type="image/svg+xml" href="/vidtrim-wasm/favicon.svg">
  <link rel="stylesheet" href="/vidtrim-wasm/styles.css">
</head>
<body>
  <main class="container" style="padding:80px 20px; text-align:center;">
    <h1>404 — Page Not Found</h1>
    <p class="hero-sub" style="margin:12px auto 24px;">That tool page doesn't exist. Jump back to the VidTrim WASM studio or pick a direct preset below.</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="/vidtrim-wasm/">Open VidTrim WASM Studio</a>
      <a class="btn" href="/vidtrim-wasm/compress-video-to-10mb/">10MB Compressor</a>
      <a class="btn" href="/vidtrim-wasm/compress-video-for-discord/">Discord 8MB</a>
      <a class="btn" href="/vidtrim-wasm/trim-mp4-in-browser/">Trim MP4</a>
    </div>
  </main>
</body>
</html>
`;
}

function writeOut(relPath, content) {
  const fullPath = path.join(SITE_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}

function build() {
  writeOut("favicon.svg", generateFaviconSvg());
  writeOut("og-image.png", generateOgPng());

  for (const page of PAGES) {
    const outPath = page.slug ? path.join(page.slug, "index.html") : "index.html";
    writeOut(outPath, renderToolPage(page));
  }

  writeOut(
    "privacy/index.html",
    renderLegalPage({
      slug: "privacy",
      title: "Privacy Policy — VidTrim WASM",
      description: "VidTrim WASM processes all video and audio files 100% locally in your browser with zero server uploads.",
      h1: "Privacy Policy",
      subtitle: "VidTrim WASM is designed around zero-upload local execution.",
      sections: [
        {
          h2: "1. Zero Media Uploads",
          p: "All video trimming, compression, GIF conversion, and audio removal run locally inside your browser using WebAssembly (FFmpeg.wasm). Your media files are never uploaded to or stored on our servers.",
        },
        {
          h2: "2. Static Hosting & Payments",
          p: "This site is served as static HTML/CSS/JS. Pro Pass payments are processed by Stripe; we never see your card details. Your Pro key is stored only in your browser.",
        },
        {
          h2: "3. Contact",
          p: "Privacy questions: support@seamlessoutcomes.com. The operator is Seamless Outcomes.",
        },
      ],
    })
  );

  writeOut(
    "terms/index.html",
    renderLegalPage({
      slug: "terms",
      title: "Terms of Use — VidTrim WASM",
      description: "Terms of Use for VidTrim WASM client-side video and audio utility.",
      h1: "Terms of Use",
      subtitle: "Plain-English terms for using VidTrim WASM.",
      sections: [
        {
          h2: "1. Local Processing Responsibility",
          p: "You retain full ownership and responsibility for all media files processed locally in your browser. Always keep backups of original media before overwriting files.",
        },
        {
          h2: "2. Software Provided As-Is",
          p: "VidTrim WASM is provided \"as-is\" without warranty of any kind. Pro Pass purchases grant a single-user lifetime license for unlocked local browser features.",
        },
        {
          h2: "3. 14-Day Refunds",
          p: "Email support@seamlessoutcomes.com within 14 days of purchase for a full refund.",
        },
        {
          h2: "4. Your Consumer Rights Come First",
          p: "Nothing in these Terms excludes, restricts or modifies any consumer guarantee, right or remedy you have under the Australian Consumer Law or any other law that cannot be excluded. The 14-day refund is in addition to those rights. The seller is Seamless Outcomes, and these Terms are governed by the laws of Queensland, Australia.",
        },
      ],
    })
  );

  writeOut("404.html", render404Page());

  const sitemapUrls = [
    ...PAGES.map((p) => pageUrl(p.slug)),
    pageUrl("privacy"),
    pageUrl("terms"),
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${u}</loc><lastmod>${BUILD_DATE}</lastmod></url>`).join("\n")}
</urlset>
`;
  writeOut("sitemap.xml", sitemapXml);

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_BASE_URL}sitemap.xml
`;
  writeOut("robots.txt", robotsTxt);

  console.log(`Built ${PAGES.length} tool pages, 2 legal pages, 404.html, favicon.svg, og-image.png, sitemap.xml, and robots.txt into site/.`);
}

build();
