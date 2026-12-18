import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { root } from './metadata.mjs';

test('deployment keeps only the approved Paddle external script origin', () => {
  const htmlFiles = [];
  function collect(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(full);
      else if (entry.name.endsWith('.html')) htmlFiles.push(full);
    }
  }
  collect(root);
  const externalScripts = htmlFiles.flatMap((file) => {
    const html = fs.readFileSync(file, 'utf8');
    return [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((match) => match[1]);
  }).filter((src) => /^https?:\/\//.test(src));
  assert.ok(externalScripts.length > 0);
  assert.equal(new Set(externalScripts).size, 1);
  assert.equal(externalScripts[0], 'https://cdn.paddle.com/paddle/v2/paddle.js');

  const script = fs.readFileSync(path.join(root, 'tests', 'seo', 'apply-nginx-redirects.sh'), 'utf8');
  assert.match(script, /script-src/);
  const scriptSrcBlock = script.match(/text\s*=\s*extend_csp_directive\(\s*text,\s*'script-src',\s*\[([\s\S]*?)\]\s*,?\s*\)/);
  assert.ok(scriptSrcBlock, 'script-src allowlist block must be explicit');
  assert.doesNotMatch(scriptSrcBlock[1], /https:\/\/\*/);
  assert.match(scriptSrcBlock[1], /https:\/\/cdn\.paddle\.com/);
});

test('deployment limits external scripts and requires explicit third-party policy', () => {
  const script = fs.readFileSync(
    path.join(root, 'tests', 'seo', 'apply-nginx-redirects.sh'),
    'utf8',
  );
  assert.match(script, /script-src/);
  assert.match(script, /https:\/\/scripts\.clarity\.ms/);
  assert.doesNotMatch(script, /\*\.js/);
  assert.doesNotMatch(script, /https?:\/\/[^\n]*\s+https?:\/\//, 'Each external script origin must be explicit');
});

test('deployment allows the marketing site to call the public demo-contact API through CSP', () => {
  const script = fs.readFileSync(
    path.join(root, 'tests', 'seo', 'apply-nginx-redirects.sh'),
    'utf8',
  );
  const connectSrcUpdate = script.match(
    /text\s*=\s*extend_csp_directive\(\s*text,\s*'connect-src',\s*\[([\s\S]*?)\]\s*,?\s*\)/,
  );

  assert.ok(connectSrcUpdate, 'Deployment must update the connect-src directive');
  assert.match(
    connectSrcUpdate[0],
    /["']https:\/\/api\.cadro\.io["']/,
    'The api.cadro.io origin must remain after each deployment',
  );
});
