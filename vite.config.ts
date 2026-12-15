import { fileURLToPath, URL } from 'node:url';

import { defineConfig, type Plugin } from 'vite';
import type { AtRule, Plugin as PostcssPlugin, Rule } from 'postcss';
import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';

const previewMotion: Plugin = {
  name: 'solid-bits-preview-motion',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/src/content/') || !id.endsWith('.tsx')) return;
    if (!code.includes('prefers-reduced-motion')) return;
    const output = code.replace(/(['"])\(prefers-reduced-motion:\s*(reduce|no-preference)\)\1/g, (_, _quote, value) =>
      value === 'reduce' ? "(__sbReduced() ? 'all' : 'not all')" : "(__sbReduced() ? 'not all' : 'all')"
    );
    if (output === code) return;
    return `${output}\nimport { prefersReducedMotion as __sbReduced } from '@/utils/motionPreference';`;
  }
};

const siteMotionStyles: PostcssPlugin = {
  postcssPlugin: 'solid-bits-motion-styles',
  Once(root) {
    root.walkAtRules('media', (media: AtRule) => {
      const match = media.params.match(/^\(prefers-reduced-motion:\s*(reduce|no-preference)\)$/);
      if (!match) return;
      const mode = match[1] === 'reduce' ? 'reduced' : 'full';
      media.each(node => {
        if (node.type === 'rule') {
          const rule = node as Rule;
          rule.selectors = rule.selectors.map(selector => `:where([data-sb-motion="${mode}"]) ${selector}`);
        }
      });
      media.replaceWith(...(media.nodes ?? []));
    });
  }
};

export default defineConfig({
  plugins: [previewMotion, solid(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@content': fileURLToPath(new URL('./src/content', import.meta.url))
    }
  },
  css: {
    postcss: {
      plugins: [siteMotionStyles]
    }
  },
  server: {
    port: 5183
  }
});
