#!/usr/bin/env node
// Usage: npm run task <build|lint|format|clean|images|analyze|brotli>
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const cmd = process.argv[2];
const run = (c, hint) => {
  try { console.log('▶', c); execSync(c, { stdio: 'inherit' }); }
  catch { console.log('\n⚠  Failed:', c); if (hint) console.log('   Hint:', hint); process.exitCode = 1; }
};

switch (cmd) {
  case 'build':   run('vite build', 'Install Vite: npm i -D vite'); break;
  case 'lint':    run('npx eslint "src/**/*.{js,jsx,ts,tsx}"', 'Install ESLint: npm i -D eslint eslint-plugin-react eslint-config-prettier'); break;
  case 'format':  run('npx prettier -w "src/**/*.{js,jsx,ts,tsx,css,md}"', 'Install Prettier: npm i -D prettier'); break;
  case 'clean':   run('npx rimraf dist .vite .parcel-cache', 'Install rimraf: npm i -D rimraf'); break;

  case 'images': {
    const hasSharp = existsSync('node_modules/sharp');
    const hasSvgo  = existsSync('node_modules/svgo');
    if (!hasSharp && !hasSvgo) { console.log('ℹ  Optional: npm i -D sharp svgo'); break; }

    const roots = ['public', 'src/assets'].filter(d => existsSync(d));
    if (!roots.length) { console.log('ℹ  No public/ or src/assets found'); break; }

    const fs = await import('node:fs'); const path = await import('node:path');
    const sharp = hasSharp ? (await import('sharp')).default : null;
    const { optimize } = hasSvgo ? await import('svgo') : { optimize: null };

    let optimized = 0, svgs = 0;
    const walk = function* (dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* walk(p); else yield p;
      }
    };

    for (const root of roots) {
      for (const f of walk(root)) {
        const ext = path.extname(f).toLowerCase();
        if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext) && sharp) {
          const buf = fs.readFileSync(f);
          let img = sharp(buf).rotate().resize({ width: 2000, withoutEnlargement: true });
          if (ext === '.png') img = img.png({ compressionLevel: 9, palette: true });
          if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 82, mozjpeg: true });
          if (ext === '.webp') img = img.webp({ quality: 82 });
          fs.writeFileSync(f, await img.toBuffer()); optimized++;
        } else if (ext === '.svg' && optimize) {
          const res = optimize(fs.readFileSync(f, 'utf8'), { multipass: true });
          fs.writeFileSync(f, res.data); svgs++;
        }
      }
    }
    console.log(`✔ Optimized images: ${optimized}, SVGs: ${svgs}`);
    break;
  }

  case 'analyze': {
    if (!existsSync('node_modules/vite-bundle-visualizer')) { console.log('ℹ  npm i -D vite-bundle-visualizer'); break; }
    process.env.VISUALIZER = 'true';
    run('vite build');
    console.log('➡  Open dist/stats.html');
    break;
  }

  case 'brotli': {
    if (!existsSync('dist')) { console.log('ℹ  Build first'); break; }
    const zlib = await import('node:zlib'); const fs = await import('node:fs'); const path = await import('node:path');
    const walk = function* (dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* walk(p); else yield p;
      }
    };
    let c = 0;
    for (const f of walk('dist')) {
      const br = zlib.brotliCompressSync(fs.readFileSync(f));
      fs.writeFileSync(f + '.br', br); c++;
    }
    console.log(`✔ Precompressed ${c} files`);
    break;
  }

  default:
    console.log('Usage: npm run task <build|lint|format|clean|images|analyze|brotli>');
}