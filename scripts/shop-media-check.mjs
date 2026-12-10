import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-extless-loader.mjs", import.meta.url);
const { shopItems } = await import("../src/lib/shop/catalog.ts");
const { productMediaSlugs } = await import("../src/lib/shop/product-media.ts");

const directory = new URL("../public/media/shop/products/", import.meta.url);
const minimumBytes = 10_000;
const maximumBytes = 300_000;
const collectionLimit = 9_000_000;
const catalogueSlugs = new Set(shopItems.map(item => item.slug));
const expected = new Set(productMediaSlugs.map(slug => slug + ".webp"));
assert.equal(productMediaSlugs.length, 48, "launch artwork count");
assert.equal(expected.size, 48, "unique catalogue slugs");
for (const slug of productMediaSlugs) assert(catalogueSlugs.has(slug), "artwork slug remains in the catalogue: " + slug);
for (const name of expected) assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/);

const entries = readdirSync(directory, { withFileTypes: true });
const names = entries.filter(entry => entry.name !== "README.md").map(entry => entry.name);
const missing = [...expected].filter(name => !names.includes(name));
const unexpected = names.filter(name => !expected.has(name));
const errors = [];
if (missing.length) errors.push("Missing: " + missing.join(", "));
if (unexpected.length) errors.push("Unregistered: " + unexpected.join(", "));

function dimensions(bytes) {
  assert(bytes.length >= 30, "truncated WebP");
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF", "RIFF signature");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP", "WebP signature");
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, "RIFF size");
  let canvas;
  let frame;
  for (let offset = 12; offset < bytes.length;) {
    assert(offset + 8 <= bytes.length, "truncated chunk header");
    const kind = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + size;
    assert(end + (size % 2) <= bytes.length, "truncated chunk data");
    assert(kind !== "ANIM" && kind !== "ANMF", "animated media is not permitted");
    if (kind === "VP8X") {
      assert(size === 10 && !(bytes[start] & 0x02), "invalid or animated VP8X");
      assert(!canvas, "duplicate canvas");
      canvas = [bytes.readUIntLE(start + 4, 3) + 1, bytes.readUIntLE(start + 7, 3) + 1];
    } else if (kind === "VP8L") {
      assert(size >= 5 && bytes[start] === 0x2f && !frame, "invalid lossless frame");
      const packed = bytes.readUInt32LE(start + 1);
      frame = [(packed & 0x3fff) + 1, ((packed >>> 14) & 0x3fff) + 1];
    } else if (kind === "VP8 ") {
      assert(size >= 10 && !(bytes[start] & 1) && !frame, "invalid lossy frame");
      assert.equal(bytes.toString("hex", start + 3, start + 6), "9d012a", "VP8 keyframe signature");
      frame = [bytes.readUInt16LE(start + 6) & 0x3fff, bytes.readUInt16LE(start + 8) & 0x3fff];
    }
    offset = end + (size % 2);
  }
  assert(frame, "missing static image frame");
  if (canvas) assert.deepEqual(canvas, frame, "canvas/frame mismatch");
  return frame;
}

const hashes = new Map();
let total = 0;
for (const entry of entries) {
  if (!expected.has(entry.name)) continue;
  try {
    assert(entry.isFile(), "must be a regular file");
    const bytes = readFileSync(new URL(entry.name, directory));
    total += bytes.length;
    assert(bytes.length >= minimumBytes, "below minimum substance budget");
    assert(bytes.length <= maximumBytes, "exceeds per-image byte budget");
    assert.deepEqual(dimensions(bytes), [1600, 700], "expected exact 1600 x 700 crop");
    const hash = createHash("sha256").update(bytes).digest("hex");
    assert(!hashes.has(hash), "exact duplicate of " + hashes.get(hash));
    hashes.set(hash, entry.name);
  } catch (error) {
    errors.push(entry.name + ": " + error.message);
  }
}
if (total > collectionLimit) errors.push("Collection exceeds " + collectionLimit + " bytes");
console.log("Shop media: " + names.filter(name => expected.has(name)).length + "/" + expected.size + " files, " + total + "/" + collectionLimit + " bytes");
assert.equal(errors.length, 0, errors.join("\n"));
console.log("SHOP_MEDIA_PASS");
