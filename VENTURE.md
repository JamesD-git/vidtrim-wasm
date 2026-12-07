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
- **Primary SEO Keywords / Clusters:** `compress video to 10mb`, `trim mp4 in browser no upload`, `convert screen recording to gif`, `remove audio from video offline`.
- **Monetization & Pricing Offer:** Free single-file 720p trim/compress → `$15` one-time Pro (4K/60fps, batch queue, exact-MB two-pass bitrate targeting, custom GIF palette presets).

---

## 3. Zero-COGS Architecture & Payment Rail

- **Hosting & Compute Stack:** Static/edge hosting + 100% client-side `FFmpeg.wasm` execution on user CPU — `$0` upfront, `$0` COGS (~90–96% gross margin after MoR fees).
- **Payment Rail (MoR / Processor):** `Stripe Payment Link (shared from AutoBidness A / ClipLocal: https://buy.stripe.com/8x25kC5YHemrgNLfIA9Zm1F — $0/mo fixed)`
- **Estimated Fee Structure:** `~6.4% + $0.30 per transaction (estimated)`

---

## 4. Pure-SEO & Review Gate Tracker

| Gate | Target Window | Status | Notes / Evidence |
| :--- | :--- | :--- | :--- |
| **Public Launch** | `Pending` | `Pending` | Banked in Stage 0; requires owner sign-off to resume & launch |
| **Technical SEO Check** | `Day 14–30 post-launch` | `Pending` | Indexing, crawlability, metadata, Core Web Vitals |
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
