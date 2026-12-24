// Seviye zarfı: her seviyenin sorabileceği öğeler, soru biçimleri, şık sayıları ve çalınan ezginin uzunluk, ses alanı ve
// süreleri kayıtlıdır (zarf.json). Zarfın dışına çıkan soru, seviyenin zorluğu ya da kapsamı istemeden değişmiş demektir.
// Bilerek değişince: node denetim/zarf.js --yaz
'use strict';
const fs = require('fs'), yol = require('path');
const { yukle } = require('./ortam');
const DOSYA = yol.join(__dirname, 'zarf.json');
const bicim = q => q.tip + ' ' + String(q.alt || (q.soru && q.soru.metin) || '').replace(/[A-ZÇĞİÖŞÜÂÎÛ][A-Za-zçğıöşüâîûÇĞİÖŞÜ]*(’\S+)?|[\d♯♭+/.–-]+/g, 'X').replace(/(X[\s,·:“”"()]*)+/g, 'X ').trim();
// Bir sorudan ölçülenler: kümeler ve aralıklar
function olc(q, id) {
  const k = { bicim: [bicim(q)], sik: [], sure: [] }, a = {};
  k.oge = q.oge ? [q.oge] : [];
  if (q.siklar) k.sik.push(q.siklar.length);
  if (/^arac/.test(id) && q.siklar) k.cevap = q.siklar.map(x => x.metin).filter(x => x && x.length < 24);   // araçlarda öğe yoktur: şık yazıları sınırlar
  const E = (((q.dinle && q.dinle.parcalar) || [])[0] || {}).olaylar;
  if (E) {
    const L = E.filter(e => !e.tik && (e.k != null || e.hz != null)), ses = e => e.k != null ? e.k : Math.round(120 * Math.log2(e.hz / 440)) / 10;
    if (L.length) { a.nota = [L.length, L.length]; const s = L.map(ses); a.alan = [Math.min(...s), Math.max(...s)]; let at = 0; s.forEach((x, i) => { if (i) at = Math.max(at, Math.abs(x - s[i - 1])); }); a.atlama = [0, Math.round(at * 10) / 10]; }
  }
  const R = q.dinle && q.dinle.olaylar; if (R) k.sure = [...new Set(R.map(e => (e.s === false ? 'sus' : '') + e.u))];
  const M = q.melodi; if (M && M.sureler) k.sure = M.sureler.map(String);
  return { k, a };
}
function kat(Z, id, q) {
  const z = Z[id] = Z[id] || { k: {}, a: {} }, m = olc(q, id);
  Object.entries(m.k).forEach(([ad, L]) => { const s = z.k[ad] = z.k[ad] || []; L.forEach(x => { if (!s.includes(x)) s.push(x); }); });
  Object.entries(m.a).forEach(([ad, [x, y]]) => { const s = z.a[ad]; z.a[ad] = s ? [Math.min(s[0], x), Math.max(s[1], y)] : [x, y]; });
}
const PAY = { alan: 10, atlama: 5 };   // rastgele seçimin ucundaki seyrek ezgiler yanlış alarm vermesin (nota sayısı kesindir)
let kayit; const oku = () => kayit || (kayit = JSON.parse(fs.readFileSync(DOSYA, 'utf8')));
function zarfDenet(id, q) {
  const z = oku()[id]; if (!z) return ['zarfta olmayan seviye'];
  const m = olc(q, id), h = [];
  Object.entries(m.k).forEach(([ad, L]) => L.forEach(x => { if (!(z.k[ad] || []).includes(x)) h.push('seviye zarfının dışında ' + ad + ': ' + x); }));
  Object.entries(m.a).forEach(([ad, [x, y]]) => { const s = z.a[ad]; const p = PAY[ad] || 0; if (!s || x < s[0] - p || y > s[1] + p) h.push('seviye zarfının dışında ' + ad + ': ' + x + '–' + y + ' (olması gereken ' + (s || []).join('–') + ')'); });
  return h;
}
module.exports = { zarfDenet };
if (require.main === module && process.argv.includes('--yaz')) {
  const Z = {}, tur = +process.argv[3] || 400;
  (process.argv[4] || '1,2').split(',').forEach(t => { const o = yukle({}, { tohum: 900 + +t }); o.calistir('DAL_SIRA').forEach(d => o.calistir('gercekUniteler')(d).forEach(u => u.seviyeler.forEach(s => { if (s.soruSay) for (let i = 0; i < tur; i++) s.uret(s.soruSay).forEach(q => kat(Z, s.id, q)); }))); });
  { const o = yukle({}, { tohum: 903 }); o.calistir(require('./sorular').ARACLAR).forEach(s => { for (let i = 0; i < tur / 2; i++) s.uret(s.soruSay).forEach(q => kat(Z, s.id, q)); }); }
  Object.values(Z).forEach(z => Object.values(z.k).forEach(L => L.sort((a, b) => a < b ? -1 : 1)));
  fs.writeFileSync(DOSYA, JSON.stringify(Z)); console.log('zarf yazıldı: ' + Object.keys(Z).length + ' seviye, ' + Math.round(fs.statSync(DOSYA).size / 1024) + ' KB');
}
