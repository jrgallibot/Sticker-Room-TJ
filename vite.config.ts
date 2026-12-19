import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

function detectLocalLanIp(): string {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] ?? []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) {
        return net.address;
      }
    }
  }
  return '';
}

/**
 * Injects every built JS, CSS, HTML, manifest, and icon asset into dist/sw.js
 * so iOS Safari (iPad/iPhone) & Android PWAs work 100% offline once installed —
 * even after npm run dev or the server is turned off!
 */
function offlinePrecachePlugin(): Plugin {
  return {
    name: 'tj-sticktopia-offline-precache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const urls = new Set<string>(['/', '/?source=pwa', '/index.html', '/manifest.webmanifest']);
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            // Do not precache the 5MB Android APK inside browser offline cache
            if (entry.name === 'downloads') continue;
            walk(full);
          } else {
            const rel = '/' + path.relative(distDir, full).replace(/\\/g, '/');
            if (rel === '/sw.js' || rel === '/_headers' || rel.endsWith('.apk')) continue;
            urls.add(rel);
          }
        }
      };
      walk(distDir);

      const versionTag = `tj-sticktopia-${Date.now()}`;
      let swSource = fs.readFileSync(swPath, 'utf8');
      swSource = swSource
        .replace(/__CACHE_VERSION__/g, versionTag)
        .replace(/'__PRECACHE_URLS__'/g, JSON.stringify(Array.from(urls)));
      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlinePrecachePlugin()],
  define: {
    __DETECTED_LAN_IP__: JSON.stringify(detectLocalLanIp()),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'framer-motion', 'zustand'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
