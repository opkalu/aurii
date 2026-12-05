import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

interface ManifestEntry {
  id: string;
  path: string;
  sizes?: number[];
  formats?: string[];
  alt: string;
  status: 'final' | 'in-progress';
  source: 'generated' | 'authored-svg' | 'procedural';
}

describe('public/assets/manifest.json', () => {
  it('references only files that exist on disk and meet size budgets', async () => {
    const root = path.resolve(import.meta.dirname, '..');
    const raw = await fs.readFile(path.join(root, 'public', 'assets', 'manifest.json'), 'utf8');
    const entries = JSON.parse(raw) as ManifestEntry[];

    expect(entries.length).toBeGreaterThanOrEqual(8);

    for (const entry of entries) {
      expect(entry.alt.trim().length).toBeGreaterThan(5);
      expect(entry.status).toBe('final');

      const targets = [entry.path];
      if (entry.sizes && entry.formats) {
        const dir = path.posix.dirname(entry.path);
        const stem = path.posix.basename(entry.path).replace(/-\d+\.[^.]+$/, '');
        for (const s of entry.sizes) {
          for (const f of entry.formats) {
            targets.push(`${dir}/${stem}-${String(s)}.${f}`);
          }
        }
      }

      for (const urlPath of new Set(targets)) {
        const diskPath = path.join(root, 'public', urlPath.replace(/^\//, ''));
        const stat = await fs.stat(diskPath);
        expect(stat.size, `${urlPath} must be non-empty`).toBeGreaterThan(0);
        if (urlPath.includes('-640.')) {
          expect(stat.size, `${urlPath} must stay <= 120 KB`).toBeLessThanOrEqual(120 * 1024);
        }
      }
    }
  });
});
