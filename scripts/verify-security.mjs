import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (/\.(ts|tsx|js|mjs|css|html)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const checks = [
  { dir: 'src', patterns: [/service_role/i, /SUPABASE_SERVICE_ROLE_KEY/, /dangerouslySetInnerHTML/] },
  { dir: 'dist', patterns: [/service_role/i, /SUPABASE_SERVICE_ROLE_KEY/] },
];

let violations = 0;

for (const { dir, patterns } of checks) {
  const dirPath = path.join(root, dir);
  try {
    await fs.access(dirPath);
  } catch {
    continue;
  }
  const files = await walk(dirPath);
  for (const file of files) {
    const text = await fs.readFile(file, 'utf8');
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        console.error(`Security check failed: matched ${pattern} in ${path.relative(root, file)}`);
        violations += 1;
      }
    }
  }
}

if (violations > 0) {
  process.exit(1);
}
console.log('Security scan passed: zero service_role references in src/ or dist/, and zero dangerouslySetInnerHTML in src/.');
