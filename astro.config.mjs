// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// GitHub Pages'te alt dizine dağıtırken SITE ve BASE ortam değişkenlerini ayarlayın.
export default defineConfig({
  site: process.env.SITE || 'https://methehan.github.io',
  base: process.env.BASE || '/',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  markdown: {
    // Matematik ifadeleri ($...$ ve $$...$$) KaTeX ile derleme anında HTML'e çevrilir.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { strict: false }]],
    }),
  },
});
