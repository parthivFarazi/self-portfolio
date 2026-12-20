import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { visualizer } from 'rollup-plugin-visualizer';

// Several project demos are separate static sites copied into public/: the
// read-only ScoutPro app and the archived Qard page (Next.js exports), the
// Pong Baseball web app (an Expo export) and the Game Boy game page. A static host serves <dir>/index.html for their directory
// URLs, but Vite's dev and preview servers would fall back to the portfolio's
// own index.html. This serves their files as a static host does.
const STATIC_APPS = ['scoutpro-app', 'pong-baseball', 'qard', 'gba-game'];
const SCOUTPRO_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.gba': 'application/octet-stream',
  '.data': 'application/octet-stream',
  '.ttf': 'font/ttf',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.map': 'application/json; charset=utf-8',
};

function staticApps(): Plugin {
  const serveFrom = (SCOUTPRO_BASE: string, root: string): Connect.NextHandleFunction => (req, res, next) => {
    const url = (req.url ?? '').split('?')[0];
    if (url !== SCOUTPRO_BASE && !url.startsWith(`${SCOUTPRO_BASE}/`)) return next();
    if (url === SCOUTPRO_BASE) {
      res.statusCode = 308;
      res.setHeader('Location', `${SCOUTPRO_BASE}/`);
      res.end();
      return;
    }
    let rel: string;
    try {
      rel = decodeURIComponent(url.slice(SCOUTPRO_BASE.length));
    } catch {
      return next();
    }
    let file = path.join(root, rel);
    if (!file.startsWith(root)) return next();
    if (rel.endsWith('/') || !path.extname(rel)) file = path.join(file, 'index.html');
    fs.readFile(file, (err, body) => {
      if (!err) {
        res.setHeader('Content-Type', SCOUTPRO_TYPES[path.extname(file)] ?? 'application/octet-stream');
        // The Game Boy emulator uses threads, which browsers only allow on a cross-origin isolated page.
        if (SCOUTPRO_BASE === '/gba-game') {
          res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
          res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
        }
        res.end(body);
        return;
      }
      // Unknown demo path: the demo's own 404 page, not the portfolio's index.
      fs.readFile(path.join(root, '404.html'), (missing, notFound) => {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(missing ? 'Not found' : notFound);
      });
    });
  };
  return {
    name: 'static-project-apps',
    configureServer(server) {
      STATIC_APPS.forEach((app) =>
        server.middlewares.use(serveFrom(`/${app}`, fileURLToPath(new URL(`./public/${app}`, import.meta.url)))),
      );
    },
    configurePreviewServer(server) {
      STATIC_APPS.forEach((app) =>
        server.middlewares.use(serveFrom(`/${app}`, fileURLToPath(new URL(`./dist/${app}`, import.meta.url)))),
      );
    },
  };
}

// In production /api/spotify is a Vercel function. While developing, this runs
// the same code, with the Spotify keys read from .env.local on this machine.
function spotifyDevApi(): Plugin {
  const root = path.dirname(fileURLToPath(import.meta.url));
  return {
    name: 'spotify-dev-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, root, 'SPOTIFY_');
      for (const [key, value] of Object.entries(env)) process.env[key] ??= value;
      server.middlewares.use('/api/spotify', async (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        try {
          const file = path.join(root, 'api/spotify.js');
          // The file's edit time in the address makes an edited copy load without restarting.
          const api = await import(`${pathToFileURL(file).href}?v=${fs.statSync(file).mtimeMs}`);
          res.end(JSON.stringify(await api.loadMusic()));
        } catch (error) {
          // Only on this machine: say why, so setup problems are easy to find. No key values are included.
          res.statusCode = 503;
          res.end(JSON.stringify({ error: 'unavailable', reason: error instanceof Error ? error.message : 'unknown' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    staticApps(),
    spotifyDevApi(),
    react(),
    ...(process.env.ANALYZE
      ? [
          visualizer({
            filename: 'dist/stats.html',
            gzipSize: true,
            brotliSize: true,
            open: false,
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
    // Force a single three.js instance. Without this, `postprocessing` resolves
    // its own copy and the EffectComposer's bloom/vignette render against a
    // different THREE.Scene class than R3F's scene — composer silently no-ops.
    dedupe: ['three'],
  },
  optimizeDeps: {
    include: ['three', 'postprocessing', '@react-three/postprocessing'],
  },
  build: {
    rollupOptions: {
      output: {
        // Isolate the three.js / R3F stack into its own vendor chunk. Only the
        // Exploration route pulls it in, and it's the bulk of that ~1 MB chunk,
        // so splitting it out lets the browser fetch it in PARALLEL with the
        // small route chunk and keep it cached across deploys when only app
        // code changes. dedupe:['three'] above still guarantees one instance —
        // chunking never duplicates a module — so the EffectComposer is fine.
        manualChunks(id) {
          if (
            id.includes('node_modules') &&
            /[\\/](three|three-stdlib|three-mesh-bvh|postprocessing|@react-three|@react-spring|maath|troika[\w-]*)[\\/]/.test(id)
          ) {
            return 'r3f-vendor';
          }
        },
      },
    },
  },
  // 5273 because 5173 is owned by another local project (job-search dashboard).
  // strictPort so vite fails loudly if 5273 is also taken — surfaces conflicts.
  // The ScoutPro demo is about 2,000 pre-built files; watching them only costs
  // file handles and reload noise, and the plugin above reads them from disk.
  server: { host: true, port: 5273, strictPort: true, watch: { ignored: ['**/public/scoutpro-app/**', '**/public/pong-baseball/**', '**/public/qard/**', '**/public/gba-game/**'] } },
});
