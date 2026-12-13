import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { root } from './metadata.mjs';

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
