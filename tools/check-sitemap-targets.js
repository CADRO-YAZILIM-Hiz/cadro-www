const fs = require('fs');
const path = require('path');

const root = '.';
const allFiles = [];

function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, f.name);
    if (f.isDirectory() && !f.name.startsWith('.') && f.name !== 'node_modules' && f.name !== 'tests' && f.name !== 'editorial-inventory') {
      walk(fp);
    } else if (f.isFile() && f.name.endsWith('.html')) {
      allFiles.push(fp.replace(/\\/g, '/'));
    }
  }
}

walk(root);
const existingFiles = new Set(allFiles);

// Check sitemap.xml
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const locRe = /<loc>([^<]+)<\/loc>/g;
const urls = [];
let m;
while ((m = locRe.exec(sitemap)) !== null) urls.push(m[1]);

let missingCount = 0;
const missingUrls = [];
for (const url of urls) {
  const rel = url.replace('https://www.cadro.io/', '');
  const localPath = rel.endsWith('/') ? rel + 'index.html' : rel;
  if (!existingFiles.has(localPath)) {
    missingUrls.push(localPath);
    missingCount++;
  }
}
console.log('Total sitemap URLs:', urls.length, '| Missing targets:', missingCount);
if (missingCount > 0) {
  console.log('\nFirst 20 missing:');
  missingUrls.slice(0, 20).forEach(u => console.log('  ', u));
}

// Check blog-sitemap.xml
const blogSitemap = fs.readFileSync('blog-sitemap.xml', 'utf8');
const blogUrls = [];
let bm;
while ((bm = locRe.exec(blogSitemap)) !== null) blogUrls.push(bm[1]);

let blogMissing = 0;
const blogMissingUrls = [];
for (const url of blogUrls) {
  const rel = url.replace('https://www.cadro.io/', '');
  const localPath = rel.endsWith('/') ? rel + 'index.html' : rel;
  if (!existingFiles.has(localPath)) {
    blogMissingUrls.push(localPath);
    blogMissing++;
  }
}
console.log('\nBlog sitemap URLs:', blogUrls.length, '| Missing targets:', blogMissing);
if (blogMissing > 0) {
  console.log('\nFirst 10 missing:');
  blogMissingUrls.slice(0, 10).forEach(u => console.log('  ', u));
}
