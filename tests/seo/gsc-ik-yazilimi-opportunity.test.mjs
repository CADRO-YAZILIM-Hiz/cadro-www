import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { parse } from 'parse5';
import { attribute, elements, inspectHead, root } from './metadata.mjs';

function page(file) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const document = parse(html);
  const main = elements(document, n => n.tagName === 'main');
  assert.equal(main.length, 1);
  return { html, main: main[0] };
}
function links(main) {
  return elements(main, n => n.tagName === 'a').map(a => attribute(a, 'href'));
}
function visible(node) {
  if (['script', 'style', 'noscript', 'template'].includes(node?.tagName)) return '';
  return node?.nodeName === '#text' ? node.value : (node?.childNodes || []).map(visible).join(' ');
}

test('HR commercial page offers a useful selection and proof checklist', () => {
  const { html, main } = page('ik-yazilimi.html');
  assert.ok(elements(main, n => attribute(n, 'id') === 'secim-rehberi').length);
  const sectionList = visible(main).replace(/\s+/g, ' ');
  for (const phrase of ['5 adımlı kontrol listesi', 'Deneme işini tanımlayın', 'Geçiş ve sorumlulukları netleştirin', '12 aylık maliyeti']) {
    assert.ok(sectionList.includes(phrase), `Missing useful selection guidance: ${phrase}`);
  }
  assert.ok(links(main).includes('ucretsiz-sablonlar.html'));
  assert.ok(links(main).includes('dijital-ozluk-ve-izin.html'));
  assert.ok(sectionList.includes('entegrasyonun varlığını, kapsamını ve ek maliyetini'));
  assert.deepEqual(inspectHead(html), []);
});

test('leave software and free template explain the Excel versus product intent distinction', () => {
  const { html, main } = page('dijital-ozluk-ve-izin.html');
  assert.ok(visible(main).includes('rol'));
  assert.ok(visible(main).includes('onay'));
  assert.ok(links(main).some(link => link.endsWith('assets/templates/tr/izin-takip-tablosu.csv')));
  assert.ok(links(main).includes('ik-yazilimi.html#secim-rehberi'));
  assert.ok(visible(main).replace(/\s+/g, ' ').includes('otomatik onay akışı, yetki kontrolü veya belge yönetimi sağlamaz'));
  assert.deepEqual(inspectHead(html), []);
  const templates = page('ucretsiz-sablonlar.html');
  assert.ok(visible(templates.main).includes('Personel İzin Takip Programı ve Excel Tablosu'));
  assert.ok(visible(templates.main).includes('rol bazlı erişim'));
  assert.ok(links(templates.main).some(link => link.endsWith('assets/templates/tr/izin-takip-tablosu.csv')));
  assert.ok(links(templates.main).some(link => link.startsWith('dijital-ozluk-ve-izin.html')));
  assert.deepEqual(inspectHead(templates.html), []);
});

test('personnel and sector guides send commercial readers to the primary HR page', () => {
  for (const file of ['makale-personel-takip-programi-nedir.html', 'makale-sektorel-ik-yazilimi-uretim.html']) {
    const { html, main } = page(file);
    assert.ok(links(main).some(link => link.startsWith('ik-yazilimi.html')));
    assert.deepEqual(inspectHead(html), []);
  }
});

test('the GSC baseline records actual filters and the measured query', () => {
  const baseline = fs.readFileSync(path.join(root, 'SEO_PHASE3_GSC_OPPORTUNITIES.md'), 'utf8');
  for (const phrase of ['son 6 ay', 'Türkiye', '20 Haziran', '19 Aralık 2026', '35,81', '36,09', 'ik yazılımı']) {
    assert.ok(baseline.includes(phrase));
  }
  assert.ok(baseline.includes('Title, canonical, URL ve hreflang değiştirilmemiştir'));
});
