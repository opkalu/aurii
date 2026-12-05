import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('SQL migrations security invariants', () => {
  it('enables RLS on every public table and sets search_path on SECURITY DEFINER functions', async () => {
    const root = path.resolve(import.meta.dirname, '..');
    const migDir = path.join(root, 'supabase', 'migrations');
    const files = (await fs.readdir(migDir)).filter((f) => f.endsWith('.sql')).sort();

    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const sql = await fs.readFile(path.join(migDir, file), 'utf8');
      const createdTables = [...sql.matchAll(/create table\s+public\.([a-z0-9_]+)/gi)].map(
        (m) => m[1],
      );

      for (const table of createdTables) {
        const rlsRegex = new RegExp(
          `alter table\\s+public\\.${table}\\s+enable row level security`,
          'i',
        );
        expect(sql, `${file}: public.${table} must enable RLS`).toMatch(rlsRegex);
      }

      // Every SECURITY DEFINER function must set search_path = ''
      const fnBlocks = sql.split(/create(?:\s+or\s+replace)?\s+function/i).slice(1);
      for (const block of fnBlocks) {
        if (/security\s+definer/i.test(block)) {
          expect(block, `${file}: SECURITY DEFINER function must set search_path = ''`).toMatch(
            /set\s+search_path\s*=\s*''/i,
          );
        }
      }

      // Never allow using (true) on public tables
      expect(sql, `${file} must not contain permissive using (true)`).not.toMatch(
        /using\s*\(\s*true\s*\)/i,
      );
    }
  });
});
