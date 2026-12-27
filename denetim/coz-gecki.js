// Geçki sorularının bağımsız çözücüsü: ezginin notalarını makam tablosuyla karşılaştırır, geçkinin yerini kendisi bulur
'use strict';
const { onceKural: kural, ekTip, M, T, mk } = require('./coz');
const { perde, koma, komadan } = require('./bilgi');
const mod = x => ((x % 53) + 53) % 53, es = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const K = m => m.komalar.map(mod), yeni = (a, b) => K(b).filter(x => !K(a).includes(x));
// “Uşşak’tan Karcığar’a …”: iki makam
const cift = t => { const r = String(t).match(/^(.+?)’(?:dan|den|tan|ten) (.+?)’y?[ae](?: |$)/); if (!r) throw new Error('makam çifti okunamadı: ' + t); return [mk(r[1]), mk(r[2])]; };
function oku(G) {   // ölçüleri doğrula, notaları komaya çevir
  if (!G || G.olculer.length !== 6 || G.olculer.some(o => o.reduce((t, e) => t + e.d, 0) !== 4)) throw new Error('ölçüler 4/4 değil');
  return G.olculer.map(o => o.map(e => ({ k: koma(e.n), d: e.d })));
}
const dizide = (m, L) => L.every(e => K(m).includes(mod(e.k)));
function ezgi(G, a, b) {
  const O = oku(G), Y = yeni(a, b), k = O.findIndex(o => o.some(e => Y.includes(mod(e.k)))), son = O[5][O[5].length - 1];
  if (son.k !== b.komalar[0] || son.d !== 2) throw new Error('ezgi yeni makamın kararında bitmiyor');
  if (O.flat().some((e, i, L) => i && Math.abs(e.k - L[i - 1].k) > 22)) throw new Error('dörtlüden geniş atlama');
  if (Y.length) { if (!dizide(a, O.slice(0, k).flat()) || !dizide(b, O.slice(k).flat())) throw new Error('makam dışı ses'); } else if (!dizide(a, O.flat())) throw new Error('makam dışı ses');
  return { O, k, ilk: Y.length ? O.flat().find(e => Y.includes(mod(e.k))).k : null };
}
const cizim = (q, sp) => { const G = sp(q.soru).gecki; if (!G) throw new Error('geçki notası yok'); return G; };

kural('alt', /^Geçkiyi hangi perde haber veriyor/, (q, s, m, sp) => { const [a, b] = cift(M(q)); return perde[T(s)].k === ezgi(cizim(q, sp), a, b).ilk; });
kural('alt', /^Yeni makamın sesi ilk kaçıncı ölçüde/, (q, s, m, sp) => { const [a, b] = cift(M(q)); return ezgi(cizim(q, sp), a, b).k + 1 + '. ölçü' === T(s); });
// Güçlü: ikilik notalar durulan sesleri gösterir; yeni güçlüde ilk durulan ölçü
kural('alt', /^Güçlü kaçıncı ölçüde değişiyor/, (q, s, m, sp) => {
  const [a, b] = cift(M(q)); if (a.guclu === b.guclu || yeni(a, b).length || a.karar !== b.karar) throw new Error('yalnız güçlüsü değişen çift değil');
  const O = ezgi(cizim(q, sp), a, b).O.slice(0, 5), dur = O.map(o => o.filter(e => e.d === 2).map(e => e.k)), A = perde[a.guclu].k, B = perde[b.guclu].k, k = dur.findIndex(L => L.includes(B));
  if (dur.flat().some(x => x !== A && x !== B) || dur.slice(k).flat().includes(A) || !dur.slice(0, k).flat().includes(A)) throw new Error('duruşlar belirsiz');
  return k + 1 + '. ölçü' === T(s);
});
// Hangi makama: şıktaki makam, ilk makamdan sonraki sesleri ve son sesi açıklıyor mu
kural('alt', /^Sonra hangi makama geçiyor/, (q, s, m, sp) => {
  const a = mk(M(q).replace(/ ile başlıyor$/, '')), c = mk(T(s)), O = oku(cizim(q, sp)), k = O.findIndex(o => !dizide(a, o)), son = O[5][O[5].length - 1].k;
  return c.komalar[0] === son && dizide(c, k < 0 ? O.flat() : O.slice(k).flat()) && !(c.karar === a.karar && k < 0);
});
kural('alt', /^Ne değişir/, (q, s) => {
  const [a, b] = cift(M(q)), t = T(s); let r;
  if ((r = t.match(/^(.+) gelir, (.+) gider$/))) return yeni(a, b).includes(mod(perde[r[1]].k)) && yeni(b, a).includes(mod(perde[r[2]].k));
  if (!(r = t.match(/^Sesler aynı, (güçlü|karar) (.+) olur$/))) throw new Error('cümle: ' + t);
  const alan = r[1] === 'karar' ? 'karar' : 'guclu'; return !yeni(a, b).length && a[alan] !== b[alan] && b[alan] === r[2];
});

ekTip.unshift(q => {
  const h = [];
  if (q.tip === 'ozel' && /^Geçkiyi haber veren ilk notaya dokun/.test(q.alt)) {
    const [a, b] = cift(M(q)), E = ezgi(q.gecki, a, b); if (q.dogruMetin !== komadan[E.ilk].ad + ', ' + (E.k + 1) + '. ölçü') h.push('doğru cevap metni: ' + q.dogruMetin); return h;
  }
  if (q.tip === 'sinif' && M(q) === 'Bu geçkide sesler değişir mi?') {
    q.sinif.ogeler.forEach(o => { const [a, b] = cift(o.metin); if ((yeni(a, b).length ? 'yeni' : 'ayni') !== o.dogru) h.push('sınıf: ' + o.metin); }); if (new Set(q.sinif.ogeler.map(o => o.key)).size !== 4) h.push('dört çift değil'); return h;
  }
  const r = q.tip === 'yer' && q.alt.match(/^(.+) ile ortak sesler verildi\. (.+?)’y?[ae] geçmek için değişen sesleri yaz$/); if (!r) return null;
  const a = mk(r[1]), b = mk(r[2]), Y = yeni(a, b); if (b.ad !== M(q)) h.push('makam adı');
  if (!es(q.yer.beklenen.map(koma), b.komalar)) h.push('dizi yanlış');
  q.yer.slotlar.forEach((s, i) => { if (!!s.sabit === Y.includes(mod(b.komalar[i])) || s.sabit && koma(s.sabit) !== b.komalar[i]) h.push('verilen ses: ' + (i + 1)); });
  return h;
});
