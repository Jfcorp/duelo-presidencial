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

const vercelSiteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

const resolvedSiteUrl = (
  process.env.PUBLIC_SITE_URL ||
  vercelSiteUrl ||
  'https://duelopresidencial.co'
).replace(/\/+$/, '');

// https://astro.build/config
export default defineConfig({
  site: resolvedSiteUrl,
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