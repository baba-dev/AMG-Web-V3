import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);

const { workProjects } = await import("../src/lib/work/projects.ts");
const requiredRoles = new Set([
  "landscape-cover", "gallery-cover", "list-thumbnail", "mobile-cover",
  "case-study-opening", "detail-study-a", "detail-study-b",
  "execution-showcase", "social-preview",
]);
const allowedProvenance = new Set([
  "authentic-client-work", "published-aiwa-archive",
  "verified-product-capture", "conceptual-editorial-art",
]);
const ids = new Set();
const registeredPaths = new Set();
let placements = 0;

function dimensions(bytes, path) {
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF", `Not RIFF WebP: ${path}`);
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP", `Not WebP: ${path}`);
  const kind = bytes.toString("ascii", 12, 16);
  if (kind === "VP8X") return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") {
    const packed = bytes.readUInt32LE(21);
    return [(packed & 0x3fff) + 1, ((packed >>> 14) & 0x3fff) + 1];
  }
  const signature = bytes.indexOf(Buffer.from([0x9d, 0x01, 0x2a]), 20);
  assert(signature >= 0, `Unsupported WebP encoding: ${path}`);
  return [bytes.readUInt16LE(signature + 3) & 0x3fff, bytes.readUInt16LE(signature + 5) & 0x3fff];
}

for (const project of workProjects) {
  assert(project.media.length >= 7, `${project.slug}: incomplete media collection`);
  const roles = new Set();
  for (const asset of project.media) {
    placements += asset.roles.length;
    assert(!ids.has(asset.id), `Duplicate media id: ${asset.id}`);
    ids.add(asset.id);
    assert(asset.alt.length >= 40 && !/\b(image|picture|artwork)\b$/i.test(asset.alt), `${asset.id}: weak alt text`);
    assert(allowedProvenance.has(asset.provenance), `${asset.id}: invalid provenance`);
    assert.equal(asset.publicationStatus, asset.provenance === "conceptual-editorial-art" ? "approved-conceptual" : "approved-publication", `${asset.id}: inconsistent provenance and approval`);
    assert(asset.sourceAttribution.trim().length > 15, `${asset.id}: missing attribution`);
    assert(["approved-publication", "approved-conceptual"].includes(asset.publicationStatus), `${asset.id}: unpublished media in public registry`);
    assert(asset.focalPoint.x >= 0 && asset.focalPoint.x <= 100 && asset.focalPoint.y >= 0 && asset.focalPoint.y <= 100, `${asset.id}: invalid focal point`);
    asset.roles.forEach(role => roles.add(role));
    const [ratioW, ratioH] = asset.aspectRatio.split(":").map(Number);
    assert(ratioW > 0 && ratioH > 0, `${asset.id}: invalid ratio`);
    for (const variant of asset.variants) {
      assert(variant.src.startsWith(`/media/work/${project.slug}/`), `${asset.id}: external or cross-project media`);
      assert(variant.src.endsWith(".webp"), `${asset.id}: unsupported format`);
      const diskPath = join("public", variant.src);
      assert(existsSync(diskPath), `${asset.id}: missing ${diskPath}`);
      const bytes = readFileSync(diskPath);
      const [width, height] = dimensions(bytes, diskPath);
      assert.equal(width, variant.width, `${diskPath}: width metadata`);
      assert.equal(height, variant.height, `${diskPath}: height metadata`);
      assert(Math.abs(width / height - ratioW / ratioH) < 0.02, `${diskPath}: aspect ratio metadata`);
      const size = statSync(diskPath).size;
      const limit = asset.roles.includes("list-thumbnail") && variant.width <= 320 ? 80_000
        : asset.roles.includes("mobile-cover") ? 180_000
        : asset.roles.includes("gallery-cover") ? 280_000
        : asset.roles.includes("detail-study-a") || asset.roles.includes("detail-study-b") ? 450_000
        : 400_000;
      assert(size <= limit, `${diskPath}: ${size} exceeds ${limit}`);
      registeredPaths.add(diskPath.replaceAll("\\", "/"));
    }
  }
  for (const role of requiredRoles) assert(roles.has(role), `${project.slug}: missing ${role}`);
}

const productionFiles = workProjects.flatMap(project => {
  const dir = `public/media/work/${project.slug}`;
  return readdirSync(dir).map(name => `${dir}/${name}`);
});
for (const path of productionFiles) assert(registeredPaths.has(path), `Unregistered Work asset: ${path}`);
assert(ids.size >= 40 && ids.size <= 50, `Unexpected asset record count: ${ids.size}`);
console.log(`AIWA_WORK_MEDIA_PASS projects=${workProjects.length} assets=${ids.size} placements=${placements} files=${registeredPaths.size}`);
