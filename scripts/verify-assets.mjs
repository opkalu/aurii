import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const manifestPath = path.join(root, 'public', 'assets', 'manifest.json');

const raw = await fs.readFile(manifestPath, 'utf8');
const entries = JSON.parse(raw);

if (!Array.isArray(entries) || entries.length === 0) {
  throw new Error('Asset manifest must be a non-empty JSON array.');
}

const allowedStatuses = new Set(['final', 'in-progress']);
const allowedSources = new Set(['generated', 'authored-svg', 'procedural']);

let missing = 0;
for (const entry of entries) {
  if (!entry.id || !entry.path || !entry.alt || !allowedStatuses.has(entry.status) || !allowedSources.has(entry.source)) {
    throw new Error(`Invalid manifest entry: ${JSON.stringify(entry)}`);
  }

  const pathsToCheck = [entry.path];
  if (Array.isArray(entry.sizes) && Array.isArray(entry.formats)) {
    const dir = path.posix.dirname(entry.path);
    const stem = path.posix.basename(entry.path).replace(/-\d+\.[^.]+$/, '');
    for (const size of entry.sizes) {
      for (const fmt of entry.formats) {
        pathsToCheck.push(`${dir}/${stem}-${size}.${fmt}`);
      }
    }
  }

  for (const relUrl of new Set(pathsToCheck)) {
    const diskPath = path.join(root, 'public', relUrl.replace(/^\//, ''));
    try {
      const stat = await fs.stat(diskPath);
      if (stat.size === 0) {
        console.error(`Empty asset file: ${diskPath}`);
        missing += 1;
      }
      if (relUrl.includes('-640.') && stat.size > 120 * 1024) {
        console.error(`Mobile hero image exceeds 120 KB budget: ${relUrl} (${stat.size} bytes)`);
        missing += 1;
      }
    } catch {
      console.error(`Missing asset referenced in manifest (${entry.id}): ${diskPath}`);
      missing += 1;
    }
  }
}

if (missing > 0) {
  process.exit(1);
}
console.log(`Verified ${entries.length} manifest entries on disk.`);
