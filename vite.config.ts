import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import App from './src/App';
import { buildPlans } from './src/plans';

import { missingPage, pageMeta, siteOrigin, type Path } from './src/metadata';

function renderHead(template: string, path: Path | null) {
  const meta = path ? pageMeta[path] : missingPage;
  const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const tags = path
    ? `<meta name="robots" content="index,follow" />
    <link rel="canonical" href="${siteOrigin}${path}" />
    <meta property="og:url" content="${siteOrigin}${path}" />`
    : '<meta name="robots" content="noindex" />';
  return template.replaceAll('__TITLE__', escape(meta.title))
    .replaceAll('__DESCRIPTION__', escape(meta.description))
    .replaceAll('__ORIGIN__', siteOrigin)
    .replace('__ROUTE_TAGS__', tags);
}

function renderPage(template: string, path: Path | null) {
  const initialRoute = { path, selection: {}, picker: false };
  const initialYear = new Date().getFullYear();
  const content = renderToString(createElement(App, { initialRoute, initialYear }));
  return renderHead(template, path).replace('<div id="root"></div>',
    () => `<div id="root" data-page="${path ?? '404'}" data-year="${initialYear}">${content}</div>`);
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'route-metadata',
      enforce: 'post',
      transformIndexHtml(html, ctx) {
        const prices = buildPlans.map(plan => Number(plan.price));
        const template = html.replace('__BUILD_PRICE_RANGE__', `${Math.min(...prices)} € - ${Math.max(...prices)} €`);
        if (!ctx.server) return template;
        const path = (ctx.originalUrl ?? ctx.path).split('?')[0].replace(/\/+$/, '') || '/';
        return renderHead(template, Object.hasOwn(pageMeta, path) ? path as Path : null);
      },
      generateBundle(_, bundle) {
        const index = bundle['index.html'];
        if (index?.type !== 'asset' || typeof index.source !== 'string') this.error('Missing HTML template');
        const template = index.source;
        index.source = renderPage(template, '/');
        for (const route of Object.keys(pageMeta) as Path[]) {
          if (route === '/') continue;
          this.emitFile({ type: 'asset', fileName: route.slice(1) + '.html', source: renderPage(template, route) });
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: renderPage(template, null) });
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
