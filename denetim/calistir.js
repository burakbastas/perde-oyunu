// Bütün denetimler: node denetim/calistir.js [tur]
//   veri   → kuram tabloları altın tabloyla, ortak dersler, sürüm numaraları
//   motor  → kilit, yıldız, tekrar, taşıma, ünvan, turlar
//   sorular→ her seviyeden üretilen her soruyu bağımsız çözücüyle yeniden çözer (tur: seviye başına kaç kez)
'use strict';
const { yukle } = require('./ortam'), { veriDenetle } = require('./veri'), { motorDenetle, sayi } = require('./motor'), { sorulariCoz } = require('./sorular');
const tur = +process.argv[2] || 20;
let kotu = 0;
const yaz = (ad, L, ek) => { console.log((L.length ? '✗ ' : '✓ ') + ad + (ek ? ' · ' + ek : '')); L.slice(0, 30).forEach(x => console.log('    ' + [].concat(x).join(': '))); kotu += L.length; };
yaz('veri', veriDenetle());
yaz('motor', motorDenetle(), sayi() + ' sınama');
const S = sorulariCoz(yukle({}, { tohum: 7, kanca: true }), tur);
yaz('sorular', S.hatalar, S.soru + ' soru çözüldü, ' + S.atla + ' ezgi sorusunun yalnız yapısına bakıldı, ' + Object.keys(S.kurallar).length + ' kural');
process.exit(kotu ? 1 : 0);
