import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';

const livePages = [
  ['https://www.cadro.io/', 'tr'],
  ['https://www.cadro.io/en/', 'en'],
  ['https://www.cadro.io/de/', 'de'],
  ['https://www.cadro.io/ar/', 'ar'],
];

test('live public sites and API health respond', { skip: process.env.LIVE_SMOKE !== '1' }, async () => {
  for (const [url, lang] of livePages) {
    const response = await fetch(url, { headers: { 'user-agent': 'CADRO live acceptance test' }, signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, url);
    const html = await response.text();
    assert.match(html, new RegExp(`<html[^>]+lang="${lang}"`), `${url} must publish ${lang} HTML lang`);
  }

  const app = await fetch('https://app.cadro.io/', { signal: AbortSignal.timeout(15000) });
  assert.equal(app.status, 200);
  const health = await fetch('https://api.cadro.io/health', { signal: AbortSignal.timeout(15000) });
  assert.equal(health.status, 200);
});

test('live marketing CSP retains API, Clarity and Paddle origins', { skip: process.env.LIVE_SMOKE !== '1' }, async () => {
  const response = await fetch('https://www.cadro.io/', { signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200);
  const csp = response.headers.get('content-security-policy') || '';
  assert.match(csp, /https:\/\/api\.cadro\.io/);
  assert.match(csp, /https:\/\/www\.clarity\.ms/);
  assert.match(csp, /https:\/\/scripts\.clarity\.ms/);
  assert.match(csp, /https:\/\/cdn\.paddle\.com/);
  assert.doesNotMatch(csp, /script-src[^;]*https?:\/\/\*/);
});

test('four demo pages preserve source and localized language payload', { skip: process.env.LIVE_SMOKE !== '1' }, async () => {
  for (const [url, lang] of [
    ['https://www.cadro.io/demo.html?source=sales-chat&utm_source=live&utm_medium=smoke&utm_campaign=acceptance&gclid=smoke-gclid', 'tr'],
    ['https://www.cadro.io/en/demo.html?source=sales-chat&utm_source=live&utm_medium=smoke&utm_campaign=acceptance&gclid=smoke-gclid', 'en'],
    ['https://www.cadro.io/de/demo.html?source=sales-chat&utm_source=live&utm_medium=smoke&utm_campaign=acceptance&gclid=smoke-gclid', 'de'],
    ['https://www.cadro.io/ar/demo.html?source=sales-chat&utm_source=live&utm_medium=smoke&utm_campaign=acceptance&gclid=smoke-gclid', 'ar'],
  ]) {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<html[^>]+lang="${lang}"`));
    assert.match(html, /utm_source/);
    assert.match(html, /utm_medium/);
    assert.match(html, /utm_campaign/);
    assert.match(html, /gclid/);
    assert.match(html, /source_page/);
    assert.match(html, /idempotency_key/);
    assert.match(html, /name="website"/);
  }
});

test('live demo contact accepts reserved test data and repeated idempotency key', { skip: process.env.LIVE_ACCEPTANCE !== '1' }, async () => {
  const email = process.env.LIVE_ACCEPTANCE_EMAIL || 'copilot-live-smoke@example.com';
  const phone = process.env.LIVE_ACCEPTANCE_PHONE || '+900000000000';
  assert.equal(email, 'copilot-live-smoke@example.com');
  assert.equal(phone, '+900000000000');

  const idempotencyKey = `live-acceptance-${Date.now()}-${randomUUID()}`;
  const payload = {
    name: 'Reserved Live Smoke',
    email,
    phone,
    company: 'Reserved Test Company',
    employee_count: '1-10',
    interest: 'General HR management',
    consent: 'on',
    website: '',
    language: 'tr',
    source_page: '/demo.html?source=sales-chat&utm_source=live&utm_medium=smoke&utm_campaign=acceptance&gclid=smoke-gclid',
    utm_source: 'live',
    utm_medium: 'smoke',
    utm_campaign: 'acceptance',
    gclid: 'smoke-gclid',
    idempotency_key: idempotencyKey,
    message: '[Reserved automated live acceptance] No real sales contact.',
  };

  const first = await fetch('https://api.cadro.io/api/v1/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(first.status, 201);

  const repeat = await fetch('https://api.cadro.io/api/v1/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
  assert.ok([200, 201].includes(repeat.status), `repeat idempotency status: ${repeat.status}`);
});
