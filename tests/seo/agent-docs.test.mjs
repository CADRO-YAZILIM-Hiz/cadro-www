import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(new URL('../..', import.meta.url).pathname.replace(/^\/[A-Z]:/, match => match.slice(1)));
const nginx = fs.readFileSync(path.join(root, 'nginx-rewrites.conf'), 'utf8');
const apache = fs.readFileSync(path.join(root, '.htaccess'), 'utf8');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
const organizationId = 'https://www.cadro.io/#organization';

function jsonLdNodes(file) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  return [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json));
}

test('llms.txt has the required H1, concise product summary and no unverified guarantees', () => {
  assert.match(llms, /^# CADRO\r?\n/);
  assert.ok(llms.includes('\n> CADRO is a cloud-based HR platform'));
  for (const localPath of [...llms.matchAll(/https:\/\/www\.cadro\.io\/([^\s`)]+)/g)].map(([, value]) => value)) {
    assert.ok(fs.existsSync(path.join(root, localPath)), `Missing llms.txt resource: ${localPath}`);
  }
  for (const claim of ['AES-256', 'KVKK-compliant', 'Average customer ROI', '3–6 months', '3–5 business days', '1,000+ enterprises', '10-person startups']) {
    assert.equal(llms.includes(claim), false, `Unsupported public claim in llms.txt: ${claim}`);
  }
});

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
  const organization = jsonLdNodes('index.html')
    .find(node => node['@type'] === 'Organization');

  assert.ok(organization);
  assert.equal(organization.telephone, '+90 542 884 21 06');
  assert.deepEqual(organization.address, {
    '@type': 'PostalAddress',
    addressLocality: 'Ankara',
    addressCountry: 'TR'
  });
});

test('localized homepages and about pages identify the same Organization entity', () => {
  for (const locale of ['', 'en/', 'de/', 'ar/']) {
    const homepage = jsonLdNodes(`${locale}index.html`)
      .find(node => node['@type'] === 'Organization');
    const aboutPage = jsonLdNodes(`${locale}about.html`)
      .find(node => node['@type'] === 'AboutPage');

    assert.ok(homepage, `${locale || 'tr/'} homepage Organization schema is missing`);
    assert.ok(aboutPage?.about, `${locale || 'tr/'} AboutPage Organization schema is missing`);

    for (const organization of [homepage, aboutPage.about]) {
      assert.equal(organization['@id'], organizationId);
      assert.equal(organization.url, 'https://www.cadro.io/');
    }
  }
});
