process.env.NODE_ENV = 'production';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = path.resolve(ROOT_DIR, '.tmp-standalone');
const OUT_FILE = path.resolve(ROOT_DIR, 'public', 'Dashboard_SMACH_2027.html');

const INLINE_IMAGES = [
  '/assets/aistudio/file_00000000168c81f5a009958e88c4c69f_5e17e76b.jpg',
  '/assets/aistudio/IMG-20261203-WA0010_fe63e8ee.jpg',
  '/assets/aistudio/Lampiran_Pengesahan_Maklumat_Sekolah__7__3__6_2983c673.jpg',
  '/assets/school/gerbang-utama.jpg',
  '/assets/school/mercu-smach.jpg',
  '/assets/school/laman-pentadbiran.jpg',
  '/assets/school/dewan-ibn-khaldun.jpg',
];

function findFilesByExt(dir, ext) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findFilesByExt(full, ext));
    } else if (entry.name.endsWith(ext)) {
      results.push(full);
    }
  }
  return results;
}

async function run() {
  const env = loadEnv('production', ROOT_DIR, '');
  const mapsKey =
    env.VITE_GOOGLE_MAPS_API_KEY ||
    env.GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  if (fs.existsSync(TMP_DIR)) {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }

  await build({
    root: ROOT_DIR,
    mode: 'production',
    configFile: false,
    base: './',
    publicDir: false,
    logLevel: 'warn',
    define: {
      __GOOGLE_MAPS_FALLBACK_KEY__: JSON.stringify(mapsKey),
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': ROOT_DIR,
      },
    },
    build: {
      outDir: TMP_DIR,
      emptyOutDir: true,
      cssCodeSplit: false,
      sourcemap: false,
      assetsInlineLimit: 100_000_000,
      rollupOptions: {
        input: path.resolve(ROOT_DIR, 'index.html'),
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]',
        },
      },
    },
  });

  const jsFiles = findFilesByExt(TMP_DIR, '.js');
  const cssFiles = findFilesByExt(TMP_DIR, '.css');

  if (jsFiles.length === 0) {
    throw new Error('Standalone build produced no JavaScript bundle.');
  }

  let jsContent = jsFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const cssContent = cssFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

  // Inline key school images as base64 data URIs so offline file:// works cleanly
  for (const webPath of INLINE_IMAGES) {
    const diskPath = path.resolve(ROOT_DIR, 'public', webPath.replace(/^\//, ''));
    if (fs.existsSync(diskPath)) {
      const b64 = fs.readFileSync(diskPath).toString('base64');
      const dataUri = `data:image/jpeg;base64,${b64}`;
      jsContent = jsContent.split(webPath).join(dataUri);
    }
  }

  // Escape any closing script tags inside JS bundle safely
  const safeJs = jsContent.replace(/<\/script/gi, '<\\/script');
  const safeCss = cssContent.replace(/<\/style/gi, '<\\/style');

  const html = `<!doctype html>
<html lang="ms">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dashboard Pengurusan Sekolah — SM Sains Machang 2027</title>
    <meta name="description" content="Pusat rujukan rasmi pengurusan, pentadbiran, kurikulum, hal ehwal murid dan kokurikulum Sekolah Menengah Sains Machang (SMACH) bagi sesi 2027." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
    <style>${safeCss}</style>
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased selection:bg-blue-900 selection:text-white">
    <div id="root"></div>
    <script id="smach-embedded-state">
      window.__SMACH_STANDALONE__ = true;
      (function () {
        var snap = /*__SMACH_STATE_JSON__*/null/*__END_SMACH_STATE_JSON__*/;
        if (!snap || typeof snap !== 'object') return;
        try {
          Object.keys(snap).forEach(function (k) {
            if (window.localStorage.getItem(k) === null) {
              window.localStorage.setItem(k, snap[k]);
            }
          });
        } catch (e) {}
      })();
    </script>
    <script>${safeJs}</script>
  </body>
</html>
`;

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, html, 'utf8');
  fs.rmSync(TMP_DIR, { recursive: true, force: true });

  const sizeMb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
  console.log(`Standalone HTML generated: ${OUT_FILE} (${sizeMb} MB)`);
}

run().catch((err) => {
  console.error('Failed to build standalone HTML:', err);
  process.exit(1);
});
