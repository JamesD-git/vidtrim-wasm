# VidTrim WASM — Weekly Roadmap & Constraint Tracker

## Current State (2026-12-14 — Day 7 Post-Launch)
- **Lifecycle Stage:** `Stage 1 — Pure-SEO MVP` (`$0.00` revenue, `$0.00` spend, `$0` COGS).
- **Success Loop Position:** `product -> customer` (organic search discovery + first-visit tool completion → Pro conversion readiness).

## Week 2 Upgrade Shipped (2026-12-14)
- **Pure-SEO Surface Expansion (5 → 11 deep tool pages + 2 legal pages):**
  - Added `/compress-video-for-discord/` (`8 MB`), `/compress-video-for-email/` (`20 MB` / `25 MB`), `/compress-video-for-whatsapp/` (`16 MB`), `/mov-to-mp4-in-browser/`, `/webm-to-mp4-in-browser/`, and `/extract-audio-from-video/`.
  - Generated `favicon.svg`, `1200x630` `og-image.png`, OpenGraph/Twitter tags, `SoftwareApplication` + `FAQPage` + `BreadcrumbList` JSON-LD, platform spec tables, visible `<details>` FAQs, and full cross-tool hub links.
- **Core Engine Reliability & Pro Fulfillment (`site/core.js`, `site/app.js`):**
  - Fixed WebM/MOV stream-copy trim crashes (now preserves compatible container extension instead of forcing `.mp4`).
  - Fixed odd-dimension screen recording `libx264` crashes (`trunc(iw/2)*2:trunc(ih/2)*2`) and checked `ffmpeg.exec()` non-zero exit codes with actionable error diagnosis.
  - Upgraded GIF pipeline to genuine `lanczos` + `split` + `palettegen` + `paletteuse`.
  - Implemented offline `VTP1-XXXX-XXXX-CCCC` Pro license verification, `?pro=` auto-unlock, 1080p/4K/Original resolution, 2-pass exact-MB compression, sequential batch queue, and Pro GIF dithering/fps controls.
  - Added local output preview player (video/GIF/audio), byte-savings badge, audio mute toggle in Compress mode, and frame-accurate re-encode option in Trim mode.
- **Automated Verification & CI:**
  - Zero-dependency `package.json`, `npm run build`, `npm test` (`9/9` unit, real FFmpeg CLI filtergraph, SEO/link/asset audit, and local HTTP smoke tests), plus CI gating in `.github/workflows/deploy-pages.yml`.

## Next Week's Likely Constraint (Day 14–30 Technical SEO Gate)
- **Search Engine Discovery & Indexing Lag:** GitHub Pages sites with no inbound backlinks or Search Console sitemap submission often stay unindexed past Day 14–30.
- **Next Autonomous / Owner Priorities:**
  1. Owner: Submit `https://jamesd-git.github.io/vidtrim-wasm/sitemap.xml` in Google Search Console & Bing Webmaster Tools (and verify dedicated Stripe Payment Link + post-checkout `VTP1-` delivery per `backlog/pro-fulfillment-setup.md`).
  2. Next autonomous session: Audit Core Web Vitals / local `ffmpeg-core` first-run caching UX (e.g., browser Cache API / progressive engine pre-warm + zero-CORS local mirror fallback if CDN stalls) and expand long-tail Pure-SEO format converters (`mkv-to-mp4`, `mp4-to-webm`, `compress-video-for-slack`) once Day 14–30 indexing signals appear.
