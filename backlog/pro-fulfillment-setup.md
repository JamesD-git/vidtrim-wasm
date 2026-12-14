# Staged Owner Setup: VidTrim WASM Pro Pass Post-Checkout Fulfillment

> **Charter Status:** Staged locally without modifying live Stripe settings or crossing Mandatory Human Checkpoint #1. All `$0` upfront / `$0` COGS rules remain intact.

## What Already Works Live (Zero Server Backend Required)
- `site/core.js` validates `VTP1-XXXX-XXXX-CCCC` Pro Pass keys deterministically inside the user's browser (`localStorage`) with `$0` database or API cost.
- Opening `https://jamesd-git.github.io/vidtrim-wasm/?pro=<KEY>` automatically activates Pro (4K/Original resolution, 2-pass exact-MB compression, sequential batch queue, 20–24fps / 960px / Sierra & Floyd-Steinberg GIF dithering) and strips `?pro=` cleanly from the URL bar.
- Users can also paste a `VTP1-...` key directly into the **Pro ($15)** modal on any page.

## 1-Minute Owner Action in Stripe Dashboard (Optional)
1. Run locally to mint a Pro Pass key + direct activation URL:
   ```bash
   npm run mint-key
   ```
   *(Or pass a count like `npm run mint-key -- 5`.)*
2. Open your shared Stripe Payment Link (`https://buy.stripe.com/8x25kC5YHemrgNLfIA9Zm1F`) → **After payment** settings.
3. Either:
   - Set **Custom confirmation message** (recommended while shared with AutoBidness A, or create a dedicated VidTrim Payment Link so buyers don't see ClipLocal copy), OR
   - Create a dedicated `$15` VidTrim WASM Stripe Payment Link (`$0/mo` fixed) whose **After payment → Redirect to your website** points to `https://jamesd-git.github.io/vidtrim-wasm/?pro=<MINTED_KEY>` (or displays the key in the confirmation message).
4. Whenever a dedicated Payment Link URL is ready, update `PRO_CHECKOUT_URL` in `site/core.js` and re-run `npm run build && npm test`.
