import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { PRO_KEY_ALPHABET, computeProChecksum, SITE_BASE_URL } = require("../site/core.js");

const countArg = parseInt(process.argv[2] || "1", 10);
const count = Number.isFinite(countArg) && countArg > 0 ? Math.min(25, countArg) : 1;

function mintOne() {
  const bytes = crypto.randomBytes(8);
  let payload8 = "";
  for (let i = 0; i < 8; i += 1) {
    payload8 += PRO_KEY_ALPHABET[bytes[i] % PRO_KEY_ALPHABET.length];
  }
  const check4 = computeProChecksum(payload8);
  return `VTP1-${payload8.slice(0, 4)}-${payload8.slice(4, 8)}-${check4}`;
}

for (let i = 0; i < count; i += 1) {
  const key = mintOne();
  const url = `${SITE_BASE_URL}?pro=${key}`;
  console.log(`Key: ${key}`);
  console.log(`URL: ${url}`);
  if (count === 1) {
    console.log("");
    console.log("Stripe After-Payment Custom Confirmation Message:");
    console.log(`Thanks for upgrading to VidTrim WASM Pro! Click to activate instantly: ${url} — or paste backup key ${key} in the Pro ($15) modal.`);
  }
  if (i < count - 1) console.log("---");
}
