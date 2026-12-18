import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(new URL('../..', import.meta.url).pathname.replace(/^\/[A-Z]:/, match => match.slice(1)));
const widget = fs.readFileSync(path.join(root, 'sales-chat.js'), 'utf8');
const stylesheet = fs.readFileSync(path.join(root, 'sales-chat.css'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const consent = fs.readFileSync(path.join(root, 'consent.js'), 'utf8');
const demoPage = fs.readFileSync(path.join(root, 'demo.html'), 'utf8');

const htmlFiles = [];
function collectHtml(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['assets', 'md', 'tests'].includes(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) collectHtml(fullPath);
    else if (entry.name.endsWith('.html')) htmlFiles.push(fullPath);
  }
}
collectHtml(root);

test('every public HTML page loads the shared consent loader', () => {
  assert.equal(htmlFiles.length, 587);
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /consent\.js/, file);
  }
});

test('shared consent loader loads the sales chat widget', () => {
  assert.match(consent, /sales-chat\.js/);
});

for (const page of ['index.html', 'pricing.html', 'demo.html', 'faq.html', 'ik-yazilimi.html']) {
  test(`${page} keeps its direct widget reference during migration`, () => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.match(html, /sales-chat\.js/);
  });
}

test('widget uses the configured API base and has no credentials', () => {
  assert.match(widget, /CADRO_CONFIG\.api\.baseUrl/);
  assert.match(widget, /https:\/\/api\.cadro\.io/);
  assert.match(widget, /\/api\/v1\/public\/sales-chat/);
  assert.doesNotMatch(widget, /API_KEY|Bearer\s|clientToken/);
});

test('widget supports tr en de ar locale detection and payload', () => {
  assert.match(widget, /locale:\s*locale/);
  assert.match(widget, /document\.documentElement\.lang/);
  assert.match(widget, /['"]tr['"].*['"]en['"].*['"]de['"].*['"]ar['"]/);
});

test('widget uses demo CTA and privacy link instead of collecting contact fields', () => {
  assert.match(widget, /demo\.html/);
  assert.match(widget, /privacy\.html/);
  assert.doesNotMatch(widget, /name=["'](?:email|phone)|type=["'](?:email|tel)/);
});

test('demo form preserves sales-chat source attribution in source_page', () => {
  assert.match(demoPage, /data\.source_page\s*=\s*location\.pathname\s*\+\s*\(source\s*\?/);
  assert.match(demoPage, /searchParams\.get\(['"]source['"]\)/);
  assert.match(demoPage, /demo-attribution/);
});

test('demo form sends a stable idempotency key for retry-safe submission', () => {
  assert.match(demoPage, /function getDemoIdempotencyKey\(\)/);
  assert.match(demoPage, /sessionStorage\.getItem\(['"]cadro_demo_idempotency_key['"]\)/);
  assert.match(demoPage, /sessionStorage\.removeItem\(['"]cadro_demo_idempotency_key['"]\)/);
  assert.match(demoPage, /data\.idempotency_key\s*=\s*idempotencyKey/);
});

test('all four demo forms preserve attribution and reject honeypot submissions', () => {
  for (const file of ['demo.html', 'en/demo.html', 'de/demo.html', 'ar/demo.html']) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, /name=["']website["']/, `${file}: honeypot field`);
    assert.match(html, /utm_source/, `${file}: utm_source attribution`);
    assert.match(html, /utm_medium/, `${file}: utm_medium attribution`);
    assert.match(html, /utm_campaign/, `${file}: utm_campaign attribution`);
    assert.match(html, /gclid/, `${file}: gclid attribution`);
    assert.match(html, /source_page/, `${file}: source page attribution`);
  }
  for (const file of ['demo.html', 'en/demo.html', 'de/demo.html', 'ar/demo.html']) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, /idempotency_key/, `${file}: idempotency key`);
  }
});

test('widget stylesheet defines an accessible mobile dialog', () => {
  assert.match(stylesheet, /sales-chat-dialog/);
  assert.match(stylesheet, /@media\s*\(max-width:\s*640px\)/);
});

test('idle chat collapses to a compact launcher and resets its timer on activity', () => {
  assert.match(widget, /root\.className = 'sales-chat is-collapsed'/);
  assert.match(widget, /function scheduleIdleCollapse\(\)/);
  assert.match(widget, /closeChat\(dialog\.contains\(document\.activeElement\)\)/);
  assert.match(widget, /root\.addEventListener\('pointerdown', scheduleIdleCollapse\)/);
  assert.match(widget, /root\.addEventListener\('input', scheduleIdleCollapse\)/);
  assert.match(stylesheet, /\.sales-chat-launcher::before/);
  assert.match(stylesheet, /\.sales-chat-dialog\[hidden\]\s*\{\s*display:\s*none/);
});

test('service worker caches widget assets but never chat POST responses', () => {
  assert.match(serviceWorker, /['"]\/sales-chat\.js['"]/);
  assert.match(serviceWorker, /['"]\/sales-chat\.css['"]/);
  assert.match(widget, /cache:\s*['"]no-store['"]/);
});
