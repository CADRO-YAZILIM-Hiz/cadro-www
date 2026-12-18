import assert from 'node:assert/strict';
import test from 'node:test';
import { auditUrl, inspectHtml, validateUrl } from './audit-gsc-urls.mjs';

test('extracts head metadata and main text without interpreting scripts as content', () => {
  const page = inspectHtml('<html><head><title>Title</title><link rel="canonical" href="/article"><meta name="googlebot" content="noindex"><meta name="description" content="Description"></head><body><main><h1>Heading</h1>Visible words<script>ignored</script></main></body></html>', 'https://www.cadro.io/article');
  assert.deepEqual(page.canonical, ['https://www.cadro.io/article']);
  assert.deepEqual(page.robots_meta, ['noindex']);
  assert.equal(page.main_word_count, 3);
});

test('reports redirect, final canonical and noindex header separately', async () => {
  const fetcher = async url => url.endsWith('/old')
    ? new Response(null, { status: 301, headers: { location: '/new' } })
    : new Response('<title>Title</title><meta name="description" content="Description"><link rel="canonical" href="/new"><main><h1>Heading</h1></main>', {
      headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' },
    });
  const result = await auditUrl('https://www.cadro.io/old', new Set(['https://www.cadro.io/new']), fetcher);
  assert.equal(result.final_url, 'https://www.cadro.io/new');
  assert.equal(result.final_in_live_sitemap, true);
  assert.deepEqual(result.flags, ['redirect', 'header_noindex_review_agent']);
});

test('reports request failures and refuses redirects to other hosts', async () => {
  assert.throws(() => validateUrl('https://other.example/'), /Unsupported URL/);
  const result = await auditUrl('https://www.cadro.io/old', new Set(), async () =>
    new Response(null, { status: 302, headers: { location: 'https://other.example/' } }));
  assert.match(result.error, /Unsupported URL/);
  assert.deepEqual(result.flags, ['request_error']);
});

test('reports non-HTML responses without treating them as article metadata', async () => {
  const result = await auditUrl('https://www.cadro.io/file.csv', new Set(), async () =>
    new Response('a,b', { status: 404, headers: { 'content-type': 'text/csv', 'x-robots-tag': 'noindex' } }));
  assert.equal(result.kind, 'non_html');
  assert.equal(result.html, null);
  assert.deepEqual(result.flags, ['http_404', 'header_noindex_review_agent']);
});
