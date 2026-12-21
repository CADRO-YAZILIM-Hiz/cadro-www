import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(new URL('../..', import.meta.url).pathname.replace(/^\/[A-Z]:/, match => match.slice(1)));
const nginx = fs.readFileSync(path.join(root, 'nginx-rewrites.conf'), 'utf8');
const apache = fs.readFileSync(path.join(root, '.htaccess'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');

test('llms text endpoints are excluded from search indexes in both server configurations', () => {
  assert.match(nginx, /location ~\* \^\/llms\(\?:-full\)\?\\\.txt\$ \{\s*add_header X-Robots-Tag "noindex, nofollow" always;/);
  assert.match(apache, /<FilesMatch "\^llms\(\?:-full\)\?\\\.txt\$">\s*Header always set X-Robots-Tag "noindex, nofollow"/);
});

test('homepage serves Markdown to agents and varies caches by Accept', () => {
  assert.match(apache, /RewriteCond %\{HTTP_ACCEPT\} text\/markdown \[NC\]\s*RewriteRule \^\$ \/md\/index\.md \[END\]/);
  assert.match(apache, /<FilesMatch "\^\(index\\\.html\|index\\\.md\)\$">\s*Header always merge Vary "Accept"/);
  assert.ok(nginx.includes('if ($http_accept ~* text/markdown) {'));
  assert.ok(nginx.includes('rewrite ^/$ /md/index.md last;'));
  assert.ok(nginx.includes('add_header Vary "Accept" always;'));
});

test('Apache responses advertise llms.txt with a Link header', () => {
  assert.ok(apache.includes(`Header always set Link '</llms.txt>; rel="describedby"; type="text/markdown"'`));
  assert.ok(nginx.includes(`add_header Link '</llms.txt>; rel="describedby"; type="text/markdown"' always;`));
});

test('robots.txt publishes the owner-approved AI search and training policy', () => {
  assert.match(robots, /^Content-Signal: search=yes, ai-train=yes$/m);
});

test('homepage Organization schema includes owner-confirmed telephone and locality', () => {
  const organization = [...indexHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json))
    .find(node => node['@type'] === 'Organization');

  assert.ok(organization);
  assert.equal(organization.telephone, '+90 542 884 21 06');
  assert.deepEqual(organization.address, {
    '@type': 'PostalAddress',
    addressLocality: 'Ankara',
    addressCountry: 'TR'
  });
});
