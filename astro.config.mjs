import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://zhiganovsasha.github.io',
  vite: {
    // Vite 8 compiles CSS for the browsers on its 2025 baseline, which rewrites
    // every media query into the range form `(width<=640px)`. Safari only
    // accepts that from 16.4, so on an older phone the mobile rules would be
    // dropped entirely and the layout would fall apart. These targets are what
    // Astro 5 emitted before the upgrade, and the cost is about 4 KB of
    // uncompressed CSS across the whole site.
    build: {
      cssTarget: ['chrome87', 'firefox78', 'safari14'],
    },
  },
});
