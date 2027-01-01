# Staged Owner Setup: VidTrim WASM Pro Pass Post-Checkout Fulfillment

> **Charter Status:** Staged locally without modifying live Stripe settings or pushing to GitHub Pages. All `$0` upfront / `$0` COGS rules remain intact.

## What Already Works Locally (Staged 2026-12-30 — Zero Server Backend Required)
- `site/core.js` validates `VTP1-XXXX-XXXX-CCCC` Pro Pass keys deterministically inside the user's browser (`localStorage`) with `$0` database or API cost.
- `Core.extractProKey()` + `Core.validateProKey()` accept **raw keys** (`VTP1-...`), **full activation URLs** (`https://jamesd-git.github.io/vidtrim-wasm/?pro=VTP1-...`), **hash URLs** (`#pro=VTP1-...`), or **pasted Stripe confirmation snippets** so buyers cannot fail activation by pasting the wrong substring.
- Landing on `?pro=<KEY>` or `#pro=<KEY>` automatically activates Pro, strips the key from the URL bar, opens the Pro modal with a clear **"Payment confirmed"** welcome message, and offers a one-click **Copy Backup Key** button.
- Before checkout, the Pro modal reassures buyers about instant offline activation + the 14-day refund guarantee.

## Owner Setup: Dedicated VidTrim $15 Payment Link

> **This repo is public. Never commit a working key here.** Mint one with `npm run mint-key` and keep it in the private go-live folder.

> **Do not edit `https://buy.stripe.com/8x25kC5YHemrgNLfIA9Zm1F`.** That is ClipLocal's live link. Changing its after-payment step would break ClipLocal's own fulfilment and hand its buyers a VidTrim key.

1. In Stripe, create a new one-time `$15.00 USD` Payment Link titled **VidTrim WASM Pro Pass**.
2. Under **After payment**, choose the redirect option and use `https://jamesd-git.github.io/vidtrim-wasm/?pro=<KEY>`, with the key from the private go-live folder.
3. Put the new link in `PRO_CHECKOUT_URL` in `site/core.js`, run `npm run build && npm test`, then push to `main`.
