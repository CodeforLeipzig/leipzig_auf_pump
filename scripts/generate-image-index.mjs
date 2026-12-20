// Generates docs/images/index.json: a manifest mapping each pump id (image
// directory name, equal to the pump's "numberAnke" property) to its photos.
// Each photo entry contains the image path and its credit/caption HTML, so the
// web app knows exactly which images exist without probing the file system.
// Re-run after adding, removing or renumbering images or editing credit files:
//   node scripts/generate-image-index.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const imagesDir = join(repoRoot, 'docs', 'images');

const byNumber = (a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0) || a.localeCompare(b);

const index = {};
for (const entry of readdirSync(imagesDir).sort()) {
  const dir = join(imagesDir, entry);
  if (!statSync(dir).isDirectory()) continue;
  const jpgs = readdirSync(dir).filter(f => f.endsWith('.jpg')).sort(byNumber);
  if (jpgs.length === 0) continue;
  index[entry] = jpgs.map(jpg => {
    let caption = '';
    try {
      caption = readFileSync(join(dir, jpg.replace(/\.jpg$/, '.html')), 'utf8').trim();
    } catch {
      // no credit file for this image
    }
    return { src: `images/${entry}/${jpg}`, caption };
  });
}

const outFile = join(imagesDir, 'index.json');
writeFileSync(outFile, JSON.stringify(index, null, 1) + '\n');
const photoCount = Object.values(index).reduce((sum, photos) => sum + photos.length, 0);
console.log(`Wrote ${outFile}: ${Object.keys(index).length} pumps, ${photoCount} photos.`);
