import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const SSR_ENTRY = path.join(SSR_DIR, 'entry-server.js');

const HEAD_BLOCK_REGEX = /<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/;
const APP_PLACEHOLDER = '<!--ssr-outlet-->';

function injectIntoTemplate(templateHtml, headTags, appHtml) {
  return templateHtml
    .replace(HEAD_BLOCK_REGEX, `<!--seo-head-start-->\n    ${headTags}\n    <!--seo-head-end-->`)
    .replace(APP_PLACEHOLDER, appHtml);
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf-8');

  if (!HEAD_BLOCK_REGEX.test(templateHtml) || !templateHtml.includes(APP_PLACEHOLDER)) {
    throw new Error('dist/index.html is missing <!--seo-head-start-->...<!--seo-head-end--> or <!--ssr-outlet--> markers.');
  }

  const serverModule = await import(pathToFileURL(SSR_ENTRY).href);
  const { renderRoute, PRERENDER_ROUTES, SITE_URL } = serverModule;

  const siteUrl = (process.env.SITE_URL || SITE_URL || 'https://bass-arena.vercel.app').replace(/\/+$/, '');
  const buildDate = new Date().toISOString().slice(0, 10);

  // 1. Preserve a clean SPA fallback 404.html for dynamic sub-routes (e.g. /program/fretboard/day/5)
  const fallbackResult = renderRoute('/', siteUrl);
  const fallbackHtml = injectIntoTemplate(templateHtml, fallbackResult.headTags, fallbackResult.html);
  await fs.writeFile(path.join(DIST_DIR, '404.html'), fallbackHtml, 'utf-8');

  // 2. Bake every configured route into static HTML files in dist/
  for (const route of PRERENDER_ROUTES) {
    const { html, headTags } = renderRoute(route.path, siteUrl);
    const finalHtml = injectIntoTemplate(templateHtml, headTags, html);

    if (route.path === '/') {
      await fs.writeFile(path.join(DIST_DIR, 'index.html'), finalHtml, 'utf-8');
    } else {
      const subPath = route.path.replace(/^\/+/, '');
      const outDir = path.join(DIST_DIR, subPath);
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, 'index.html'), finalHtml, 'utf-8');
    }
  }

  // 3. Generate sitemap.xml for all public indexable routes
  const indexableRoutes = PRERENDER_ROUTES.filter((r) => !r.noindex);
  const sitemapEntries = indexableRoutes
    .map((route) => {
      const loc = route.path === '/' ? `${siteUrl}/` : `${siteUrl}${route.path}`;
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${buildDate}</lastmod>`,
        `    <changefreq>${route.changefreq || 'weekly'}</changefreq>`,
        `    <priority>${route.priority || '0.7'}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    sitemapEntries,
    '</urlset>',
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  // 4. Generate robots.txt pointing to sitemap.xml
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /settings',
    'Disallow: /profile',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');

  // 5. Remove temporary SSR build output
  await fs.rm(SSR_DIR, { recursive: true, force: true });

  console.log(
    `[prerender] Baked ${PRERENDER_ROUTES.length} static routes (${indexableRoutes.length} in sitemap.xml) + 404.html + robots.txt`
  );
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
