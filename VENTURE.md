# Venture Charter & Operating State

> **Global Charter:** This venture operates under the global `auto-business-charter` skill (`~/.gemini/config/skills/auto-business-charter/SKILL.md`). All immutable defaults, Pure-SEO pre-validation rules, lifecycle gates, and Mandatory Human Checkpoints apply unless an explicit owner-approved override is recorded below.

---

## 1. Venture Metadata

| Field | Value |
| :--- | :--- |
| **Venture Name** | `VidTrim WASM` |
| **Domain / URL** | `https://jamesd-git.github.io/vidtrim-wasm/` |
| **Workspace Path** | `/Users/bdent/Downloads/AutoBidness C` |
| **Business Model** | `Client-Side WASM Micro-Utility (Freemium → $15 One-Time Pro)` |
| **Start Date (UTC)** | `2026-12-07` |
| **Current Stage** | `Stage 1 — Pure-SEO MVP` *(Stage 0: Discovery \| Stage 1: Pure-SEO MVP \| Stage 2: Validated \| Stage 3: Compounding)* |
| **Status** | `Active` |

---

## 2. Value Proposition & Target Search Intent

- **Problem Solved:** Users need to trim, crop, strip audio, convert MP4/WebM/GIF, and compress videos to exact target file sizes (8MB Discord, 10MB GitHub, 25MB Email) without uploading private or large video files to third-party servers.
- **Target Audience:** Developers, QA engineers, creators, and remote workers sharing screen recordings and clips under strict platform file-size limits.
- **Primary SEO Keywords / Clusters:** `compress video to 10mb`, `compress video for discord 8mb`, `compress video for email 25mb`, `compress video for whatsapp 16mb`, `trim mp4 in browser no upload`, `mov to mp4 in browser`, `webm to mp4 in browser`, `convert screen recording to gif`, `remove audio from video offline`, `extract mp3 from video in browser`.
- **Monetization & Pricing Offer:** Free single-file 720p trim/compress/convert/GIF/audio → `$15` one-time Pro (`VTP1-...` offline license key unlocking 1080p/4K/Original exports, sequential multi-file batch queue, two-pass exact-MB bitrate targeting, and high-FPS/Sierra/Floyd-Steinberg GIF dithering).

---

## 3. Zero-COGS Architecture & Payment Rail

- **Hosting & Compute Stack:** Static/edge hosting + 100% client-side `FFmpeg.wasm` execution on user CPU — `$0` upfront, `$0` COGS (~90–96% gross margin after MoR fees).
- **Payment Rail (MoR / Processor):** `Stripe Payment Link (shared from AutoBidness A / ClipLocal: https://buy.stripe.com/8x25kC5YHemrgNLfIA9Zm1F — $0/mo fixed)`
- **Estimated Fee Structure:** `~6.4% + $0.30 per transaction (estimated)`

---

## 4. Pure-SEO & Review Gate Tracker

| Gate | Target Window | Status | Notes / Evidence |
| :--- | :--- | :--- | :--- |
| **Public Launch** | `2026-12-07` | `Live` | Deployed to GitHub Pages (`https://jamesd-git.github.io/vidtrim-wasm/`) with owner-approved `$15` Stripe Payment Link |
| **Technical SEO Check** | `Day 14–30 post-launch` | `In Progress (Day 7)` | 11 tool pages + 2 legal pages, `SoftwareApplication`+`FAQPage`+`BreadcrumbList` JSON-LD, `og-image.png`, `favicon.svg`, `sitemap.xml`, `robots.txt` verified via CI `npm test` |
| **Search-Signal Check** | `Day 45–60 post-launch` | `Pending` | Organic impressions/clicks; pivot keywords if near-zero |
| **Validation Gate (First Dollar)** | `<= Day 90 post-launch` | `Pending` | First settled `$1.00+` payment logged in `LEDGER.md` |

---

## 5. Owner-Approved Charter Overrides

*Default: **None** — all global `auto-business-charter` defaults apply.*

| Date (UTC) | Rule Overridden | Approved Exception | Scope / Expiry | Owner Approval Reference |
| :---: | :--- | :--- | :--- | :--- |
| — | None | — | — | — |

---

## 6. Decision & Handoff Log

| Date (UTC) | Agent / Role | Decision / Milestone | Next Action / Blocker |
| :---: | :--- | :--- | :--- |
| `2026-12-07` | `Coordinator` | Banked `VidTrim WASM` in `AutoBidness C` (`VENTURE.md` & `LEDGER.md` initialized from charter templates) | Resume Stage 0 → Stage 1 when owner unpauses `AutoBidness C` |
| `2026-12-07` | `Builder` | Owner activated `VidTrim WASM` for Stage 1 buildout & GitHub Pages upload | Build Pure-SEO MVP in `site/`, verify locally, push to `JamesD-git/vidtrim-wasm` |
| `2026-12-07` | `Builder` | Built `site/` (5 SEO tool pages, `privacy/`, `terms/`, `sitemap.xml`, `robots.txt`), verified locally in Node & browser, pushed to `https://github.com/JamesD-git/vidtrim-wasm` & enabled GitHub Pages (`https://jamesd-git.github.io/vidtrim-wasm/`) | **Human Checkpoint #1:** Owner to add live Stripe/MoR Payment Link to `PRO_CHECKOUT_URL` in `site/app.js` and sign off on Public Launch |
| `2026-12-07` | `Owner + Builder` | Wired owner-approved `$15` Stripe Payment Link from AutoBidness A (`ClipLocal`) into `PRO_CHECKOUT_URL` in `site/app.js` and pushed to GitHub Pages | Monitor Day 14–30 Technical SEO gate & log first settled `$1.00+` payment in `LEDGER.md` |
| `2026-12-14` | `Autonomous Upgrade Agent` | Week 2 upgrade: built zero-dep static generator (`scripts/build.mjs`, `src/pages.mjs`), expanded Pure-SEO surface from 5 thin pages to 11 deep pages (added Discord 8MB, Email 20/25MB, WhatsApp 16MB, MOV→MP4, WebM→MP4, Extract MP3) with FAQ/Breadcrumb JSON-LD & `og-image.png`; extracted `site/core.js`, fixed WebM/MOV stream-copy trim & odd-dimension `libx264` bugs, added real `palettegen`/`paletteuse` GIF pipeline, output media preview + byte-savings badge, Pro `VTP1-...` offline license unlock + 2-pass + 4K/Original + sequential batch queue; added `npm test` (`9/9` passing) & CI build/test gates; staged Stripe confirmation instructions in `backlog/` | **Human Checkpoint (Optional 1-min):** Owner to paste a minted `VTP1-...` Pro Pass URL into the Stripe Payment Link confirmation message (`backlog/pro-fulfillment-setup.md`) & verify Google Search Console indexing for Day 14–30 gate |
