// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const MANDATE_ORDER = [
  'betancur-1982',
  'barco-1986',
  'gaviria-1990',
  'samper-1994',
  'pastrana-1998',
  'uribe-2002',
  'uribe-2006',
  'santos-2010',
  'santos-2014',
  'duque-2018',
  'petro-2022',
  'espriella-2026',
];

/** @param {string} page */
function isCanonicalSitemapPage(page) {
  if (page.endsWith('/duelo/') || page.endsWith('/404/')) return false;
  const match = page.match(/\/duelo\/([^/]+)\/([^/]+)\/?$/);
  if (!match) return true;
  const blueIdx = MANDATE_ORDER.indexOf(match[1]);
  const redIdx = MANDATE_ORDER.indexOf(match[2]);
  return blueIdx !== -1 && redIdx !== -1 && blueIdx < redIdx;
}

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://duelopresidencial.co',
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: isCanonicalSitemapPage,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    ssr: {
      external: ['sharp'],
    },
  },
});