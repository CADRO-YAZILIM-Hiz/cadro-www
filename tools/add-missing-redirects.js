const fs = require('fs');

const htaccess = fs.readFileSync('.htaccess', 'utf8');

// GSC 404 örneklerinden tespit edilen eksik redirect'ler
const fixes = [
  ['/ar/mqal-mshrat-ada-msar-twzyf.html', '/ar/mqal-mshrat-ada-msar-altwzyf.html'],
  ['/ar/makale-ik-roi-Calculatema-formulu.html', '/ar/mqal-madt-hsab-ayd-hr.html'],
  ['/Artikel-pdks-ve-uzaktan-calisma-yonetimi.html', '/makale-pdks-ve-uzaktan-calisma-yonetimi.html'],
  ['/en/makale-ik-roi-Calculatema-formulu.html', '/en/article-hr-roi-calculation-formula.html'],
  ['/makale-pdks-ile-Lohnabrechnung-Integration.html', '/makale-pdks-ile-bordro-entegrasyonu.html'],
  ['/ar/makale-ik-roi-Calculatema-ornek-senaryolar.html', '/ar/mqal-synarywhat-ayd-hr.html'],
  ['/de/makale-ik-roi-Calculatema-ornek-senaryolar.html', '/de/artikel-hr-roi-szenarien.html'],
  ['/en/makale-ik-roi-Calculatema-ornek-senaryolar.html', '/en/article-hr-roi-calculation-scenarios.html'],
];

let existing = 0;
const toAdd = [];
fixes.forEach(([source, target]) => {
  if (htaccess.includes(source.replace(/^\//, ''))) {
    existing++;
  } else {
    toAdd.push(`Redirect 301 ${source} ${target}`);
  }
});

console.log(`Already exist: ${existing} / To add: ${toAdd.length}`);
if (toAdd.length > 0) {
  console.log('\nAdd these to .htaccess:');
  toAdd.forEach(l => console.log(l));
}
