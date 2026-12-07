import React from 'react';
import { renderToString } from 'react-dom/server';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import * as ReactRouterDOM from 'react-router-dom';

import { AppContent } from './App';
import {
  PRERENDER_ROUTES,
  SITE_NAME,
  SITE_URL,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_ALT,
  getOgImageUrl,
  resolveRouteSeo,
  getCanonicalUrl,
  buildJsonLd,
} from './seo/routeMetadata';

const { StaticRouter } = ReactRouterDOM as any;

export { PRERENDER_ROUTES, SITE_URL };

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderRoute(urlPath: string, siteUrl: string = SITE_URL) {
  const cache = createCache({ key: 'mui', prepend: true });
  const seo = resolveRouteSeo(urlPath);
  const canonical = getCanonicalUrl(seo.path, siteUrl);
  const ogImageUrl = getOgImageUrl(siteUrl);
  const jsonLdList = buildJsonLd(seo, siteUrl);

  const html = renderToString(
    <CacheProvider value={cache}>
      <StaticRouter location={urlPath}>
        <AppContent />
      </StaticRouter>
    </CacheProvider>
  );

  // Extract Emotion styles collected into cache.inserted so SSR CSS sits cleanly in <head>
  let emotionCss = '';
  const insertedKeys: string[] = [];
  for (const [key, value] of Object.entries(cache.inserted)) {
    if (typeof value === 'string') {
      insertedKeys.push(key);
      emotionCss += value;
    }
  }
  const styleTag =
    insertedKeys.length > 0
      ? `<style data-emotion="${cache.key} ${insertedKeys.join(' ')}">${emotionCss}</style>`
      : '';

  const robotsContent = seo.noindex ? 'noindex, follow' : 'index, follow';

  const headLines = [
    `<title>${escapeHtmlAttr(seo.title)}</title>`,
    `<meta name="title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
    seo.keywords ? `<meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />` : '',
    `<meta name="robots" content="${robotsContent}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`,
    `<meta property="og:type" content="${seo.schemaKind === 'article' ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(OG_IMAGE_ALT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escapeHtmlAttr(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(OG_IMAGE_ALT)}" />`,
    jsonLdList.length > 0
      ? `<script id="bassarena-jsonld" type="application/ld+json">${JSON.stringify(
          jsonLdList.length === 1 ? jsonLdList[0] : jsonLdList
        )}</script>`
      : '',
    styleTag,
  ].filter(Boolean);

  return {
    html,
    headTags: headLines.join('\n    '),
    seo,
  };
}
