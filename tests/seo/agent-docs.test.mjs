import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(new URL('../..', import.meta.url).pathname.replace(/^\/[A-Z]:/, match => match.slice(1)));
const nginx = fs.readFileSync(path.join(root, 'nginx-rewrites.conf'), 'utf8');
const apache = fs.readFileSync(path.join(root, '.htaccess'), 'utf8');

test('llms text endpoints are excluded from search indexes in both server configurations', () => {
  assert.match(nginx, /location ~\* \^\/llms\(\?:-full\)\?\\\.txt\$ \{\s*add_header X-Robots-Tag "noindex, nofollow" always;/);
  assert.match(apache, /<FilesMatch "\^llms\(\?:-full\)\?\\\.txt\$">\s*Header always set X-Robots-Tag "noindex, nofollow"/);
});
