import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Inlines the small production stylesheet into index.html during Vite build
 * so first paint and Hero LCP avoid an extra render-blocking network round-trip.
 */
function inlineProductionCss(): Plugin {
  return {
    name: 'inline-production-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
        return;
      }

      let html = htmlAsset.source;
      const cssRegex = /<link\s+rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/gi;
      const toRemove: string[] = [];

      html = html.replace(cssRegex, (fullTag, href: string) => {
        const cleanFile = href.replace(/^\/+/, '');
        const cssAsset = bundle[cleanFile];
        if (cssAsset && cssAsset.type === 'asset') {
          const cssText =
            typeof cssAsset.source === 'string'
              ? cssAsset.source
              : Buffer.from(cssAsset.source).toString('utf8');
          toRemove.push(cleanFile);
          return `<style>${cssText}</style>`;
        }
        return fullTag;
      });

      for (const file of toRemove) {
        delete bundle[file];
      }
      htmlAsset.source = html;
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), inlineProductionCss()],
});
