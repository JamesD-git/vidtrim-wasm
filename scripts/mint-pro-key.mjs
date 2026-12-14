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
  console.log(`Key: ${key}`);
  console.log(`URL: ${SITE_BASE_URL}?pro=${key}`);
  if (i < count - 1) console.log("---");
}
