import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { optimize } from 'svgo';

const root = path.resolve(import.meta.dirname, '..');

async function copyFonts() {
  const fontsDir = path.join(root, 'public', 'fonts');
  await fs.mkdir(fontsDir, { recursive: true });

  const copies = [
    [
      'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2',
      'fraunces-latin-wght-normal.woff2',
    ],
    [
      'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
      'instrument-sans-latin-wght-normal.woff2',
    ],
    [
      'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-italic.woff2',
      'instrument-sans-latin-wght-italic.woff2',
    ],
  ];

  let totalBytes = 0;
  for (const [srcRel, destName] of copies) {
    const src = path.join(root, srcRel);
    const dest = path.join(fontsDir, destName);
    await fs.copyFile(src, dest);
    const stat = await fs.stat(dest);
    totalBytes += stat.size;
  }
  console.log(`Copied self-hosted Latin fonts (${(totalBytes / 1024).toFixed(1)} KB total)`);
}

async function collectSvgs(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectSvgs(full)));
    } else if (entry.name.endsWith('.svg')) {
      results.push(full);
    }
  }
  return results;
}

async function optimizeSvgs() {
  const svgPaths = [
    path.join(root, 'public', 'favicon.svg'),
    ...(await collectSvgs(path.join(root, 'public', 'assets'))),
  ];

  for (const fullPath of svgPaths) {
    const rel = path.relative(root, fullPath);
    const raw = await fs.readFile(fullPath, 'utf8');
    const result = optimize(raw, {
      path: fullPath,
      multipass: true,
      plugins: [
        {
          name: 'preset-default',
          params: {
            overrides: {
              cleanupIds: false,
            },
          },
        },
      ],
    });
    await fs.writeFile(fullPath, result.data, 'utf8');
    console.log(`Optimized SVG ${rel} (${(Buffer.byteLength(result.data) / 1024).toFixed(1)} KB)`);
  }
}

async function renderDestinationScenes() {
  const scenes = [
    ['overview', 'everyday-overview-hero.svg'],
    ['rituals', 'everyday-rituals-hero.svg'],
    ['focus', 'everyday-focus-hero.svg'],
    ['journal', 'everyday-journal-hero.svg'],
    ['sleep', 'everyday-sleep-hero.svg'],
    ['planner', 'everyday-planner-hero.svg'],
    ['statistics', 'everyday-statistics-hero.svg'],
  ];

  for (const [subtool, svgName] of scenes) {
    const outDir = path.join(root, 'public', 'assets', 'everyday', subtool);
    await fs.mkdir(outDir, { recursive: true });
    const svgBuffer = await fs.readFile(path.join(root, 'assets-src', svgName));

    for (const width of [640, 1280]) {
      const height = Math.round((width * 9) / 16);
      const base = sharp(svgBuffer, { density: 144 }).resize(width, height);

      const avifPath = path.join(outDir, `hero-${width}.avif`);
      await base.clone().avif({ quality: 68, effort: 1 }).toFile(avifPath);

      const webpPath = path.join(outDir, `hero-${width}.webp`);
      await base.clone().webp({ quality: 82 }).toFile(webpPath);

      const avifSize = (await fs.stat(avifPath)).size;
      const webpSize = (await fs.stat(webpPath)).size;
      console.log(
        `Rendered everyday ${subtool} ${width}w: avif=${(avifSize / 1024).toFixed(1)} KB, webp=${(webpSize / 1024).toFixed(1)} KB`,
      );
    }
  }
}

async function renderAppIcons() {
  const sharedDir = path.join(root, 'public', 'assets', 'shared');
  const markBuf = await fs.readFile(path.join(sharedDir, 'auri-mark.svg'));

  const targets = [
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
    { name: 'apple-touch-icon.png', size: 180 },
  ];

  for (const { name, size } of targets) {
    const outPath = path.join(sharedDir, name);
    await sharp(markBuf, { density: 288 }).resize(size, size).png().toFile(outPath);
    console.log(`Rendered ${name} (${size}x${size})`);
  }
}

await copyFonts();
await optimizeSvgs();
await renderDestinationScenes();
await renderAppIcons();
