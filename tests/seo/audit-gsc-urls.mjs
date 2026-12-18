import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import { attribute, elements } from './metadata.mjs';
import { text } from './sitemap-url-audit.mjs';

const allowedHosts = new Set(['cadro.io', 'www.cadro.io']);
const sitemapPaths = ['/sitemap.xml', '/blog-sitemap.xml', '/ai-sitemap.xml', '/video-sitemap.xml'];

function visibleText(node) {
  if (!node || ['script', 'style', 'template', 'noscript'].includes(node.tagName)) return '';
  return node.nodeName === '#text' ? node.value : (node.childNodes || []).map(visibleText).join(' ');
}

export function validateUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || !allowedHosts.has(url.hostname) || url.username || url.password || url.port) {
    throw new Error(`Unsupported URL: ${value}`);
  }
  return url.href;
}

export function inspectHtml(html, finalUrl) {
  const doc = parse(html.replace(/^\uFEFF/, ''));
  const head = elements(doc, node => node.tagName === 'head')[0];
  const all = elements(doc, () => true);
  const headNodes = elements(head, () => true);
  const links = headNodes.filter(node => node.tagName === 'link'
    && (attribute(node, 'rel') || '').toLowerCase().split(/\s+/).includes('canonical'));
  const canonical = links.map(node => {
    const href = attribute(node, 'href');
    if (!href) return '';
    try { return new URL(href, finalUrl).href; } catch { return ''; }
  });
  const meta = name => headNodes.filter(node => node.tagName === 'meta'
    && (attribute(node, 'name') || '').toLowerCase() === name)
    .map(node => attribute(node, 'content') || '');
  const title = text(headNodes.find(node => node.tagName === 'title')).trim();
  const h1 = all.filter(node => node.tagName === 'h1').map(node => text(node).trim());
  const mainText = visibleText(all.find(node => node.tagName === 'main')).trim();
  return {
    title,
    description: meta('description').join(' | '),
    canonical,
    robots_meta: [...meta('robots'), ...meta('googlebot')],
    h1,
    main_word_count: mainText ? mainText.split(/\s+/u).length : 0,
  };
}

export async function auditUrl(input, sitemapUrls, fetcher = fetch) {
  const original = validateUrl(input);
  const redirects = [];
  let url = original;
  try {
    for (let hop = 0; hop <= 5; hop++) {
      const response = await fetcher(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location');
        if (!location) throw new Error(`HTTP ${response.status} without Location`);
        const next = validateUrl(new URL(location, url).href);
        redirects.push({ status: response.status, from: url, to: next });
        await response.body?.cancel();
        url = next;
        continue;
      }
      const type = response.headers.get('content-type') || '';
      const robots = response.headers.get('x-robots-tag') || '';
      const isHtml = /^text\/html(?:;|$)/i.test(type);
      const html = isHtml ? inspectHtml(await response.text(), url) : null;
      if (!isHtml) await response.body?.cancel();
      const flags = [];
      if (!response.ok) flags.push(`http_${response.status}`);
      if (redirects.length) flags.push('redirect');
      if (/\bnoindex\b/i.test(robots)) flags.push('header_noindex_review_agent');
      if (html) {
        if (html.robots_meta.some(value => /\bnoindex\b/i.test(value))) flags.push('meta_noindex');
        if (!html.title) flags.push('missing_title');
        if (!html.description) flags.push('missing_description');
        if (html.canonical.length !== 1 || !html.canonical[0]) flags.push('canonical_missing_or_multiple');
        else if (html.canonical[0] !== url) flags.push('canonical_differs_from_final_url');
        if (!html.h1.length) flags.push('missing_h1');
      }
      return {
        url: original, final_url: url, status: response.status, redirects,
        content_type: type, x_robots_tag: robots,
        in_live_sitemap: sitemapUrls.has(original),
        final_in_live_sitemap: sitemapUrls.has(url),
        kind: isHtml ? (/\/(?:makale-|article-|artikel-|mqal-)/i.test(new URL(url).pathname) ? 'article' : 'other_html') : 'non_html',
        html, flags,
      };
    }
    throw new Error('More than five redirects');
  } catch (error) {
    return { url: original, final_url: url, redirects, error: error.message, flags: ['request_error'] };
  }
}

async function loadSitemaps() {
  const urls = new Set();
  for (const pathname of sitemapPaths) {
    const url = `https://www.cadro.io${pathname}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Sitemap ${url}: HTTP ${response.status}`);
    const xml = await response.text();
    for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)) {
      urls.add(match[1].replaceAll('&amp;', '&'));
    }
  }
  return urls;
}

async function main() {
  const [, , inputPath, outputPath] = process.argv;
  if (!inputPath || !outputPath) throw new Error('Usage: node audit-gsc-urls.mjs <urls.txt> <report.json>');
  const lines = (await fs.readFile(inputPath, 'utf8')).replace(/^\uFEFF/, '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!lines.length) throw new Error('Input URL list is empty');
  const urls = lines.map(validateUrl);
  if (new Set(urls).size !== urls.length) throw new Error('Input contains duplicate URLs');
  const sitemapUrls = await loadSitemaps();
  const results = [];
  for (let i = 0; i < urls.length; i += 3) {
    results.push(...await Promise.all(urls.slice(i, i + 3).map(url => auditUrl(url, sitemapUrls))));
  }
  const summary = {
    checked: results.length,
    article: results.filter(row => row.kind === 'article').length,
    other_html: results.filter(row => row.kind === 'other_html').length,
    non_html: results.filter(row => row.kind === 'non_html').length,
    request_errors: results.filter(row => row.error).length,
    flagged: results.filter(row => row.flags.length).length,
  };
  await fs.writeFile(outputPath, JSON.stringify({
    generated_at: new Date().toISOString(),
    note: 'Live checks only; does not determine Google indexing, crawlability, content quality or the reason for exclusion. Article classification is based on the final URL path.',
    sitemap_sources: sitemapPaths.map(item => `https://www.cadro.io${item}`),
    summary, results,
  }, null, 2) + '\n');
  console.log(JSON.stringify({ output: path.resolve(outputPath), ...summary }, null, 2));
  if (summary.request_errors) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
