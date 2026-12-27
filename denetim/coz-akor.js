// Akor, derece ve kadans sorularının bağımsız çözücüsü: akoru notalarının harflerinden ve yarım seslerinden yeniden bulur
'use strict';
const { onceKural: kural, ekTip, M, T } = require('./coz');
const { TON, isaretler } = require('./coz-bati');
const { YARIM, HARF } = require('./bilgi');
const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b), mod = (x, n) => ((x % n) + n) % n;
const AR = { '#': 1, b: -1, n: 0 };
const pc = n => mod(YARIM[n.h] + (n.a ? AR[n.a] : 0), 12), yer = n => n.o * 7 + n.h, tam = n => ({ h: n.h, o: n.o, a: !n.a || n.a === 'n' ? null : n.a });
const ad = n => HARF[n.h] + ({ '#': ' diyez', b: ' bemol' }[n.a] || ''), kisa = n => HARF[n.h] + ({ '#': '♯', b: '♭' }[n.a] || '');
const YAPI = { '4,7': 'majör', '3,7': 'minör', '3,6': 'eksik', '4,8': 'artık', '4,7,10': 'dominant yedili', '4,7,11': 'majör yedili', '3,7,10': 'minör yedili', '3,6,10': 'yarım eksik yedili' };
// Sesler üçlülerle dizilir; kök, üstüne kalan harfler 3-5(-7) olan tek sestir. durum: en pesteki ses akorun kaçıncı sesi
function coz(L) {
  L = L.map(tam); const n = L.length, R = [];
  L.forEach(k => { const S = []; for (let i = 0; i < n; i++) { const x = L.find(y => y.h === mod(k.h + 2 * i, 7)); if (!x) return; S.push(x); } R.push(S); });
  if (R.length !== 1) throw new Error('akor çözülemedi: ' + L.map(ad).join(' '));
  const S = R[0], tur = YAPI[S.slice(1).map(x => mod(pc(x) - pc(S[0]), 12)).join()]; if (!tur) throw new Error('bilinmeyen akor: ' + L.map(ad).join(' '));
  const pes = L.slice().sort((a, b) => yer(a) - yer(b))[0];
  return { S, kok: S[0], tur, durum: S.indexOf(pes), ad: ad(S[0]) + ' ' + tur };
}
const DK = ['Kök durumu', 'Birinci çevrim', 'İkinci çevrim'];
// Porte: donanım sayılır, akorun önündeki işaret onu değiştirir
function akorlar(s) {
  const P = s.porte, d = {}; (P.donanim || []).forEach(n => { d[n.h] = n.a; });
  return P.notalar.map(x => x.akor.map(n => ({ h: n.h, o: n.o, a: n.a === 'n' ? null : n.a || d[n.h] || null })));
}
const tekAkor = s => { const L = akorlar(s); if (L.length !== 1) throw new Error('tek akor değil'); return L[0]; };
// Bir tonun derece akoru: dizinin sesleri, minörde V ve vii için yükseltilmiş 7. ses
const RAKAM = { 'majör': ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], 'minör': ['i', 'ii°', 'III', 'iv', 'V', 'VI', 'vii°'] };
function derece(tonAd, d, dogal) {
  const t = TON[tonAd]; if (!t) throw new Error('ton yok: ' + tonAd); const im = isaretler(t.s);
  return [0, 2, 4].map(k => { const h = mod(t.k.h + d + k, 7), n = { h, o: 4, a: im[h] || null }; if (t.minor && !dogal && (d === 4 || d === 6) && h === mod(t.k.h + 6, 7)) n.a = n.a === 'b' ? null : n.a === '#' ? 'x' : '#'; return n; });
}
const kume = L => L.map(n => n.h + (tam(n).a || '')).sort().join();
const dereceBul = (tonAd, L) => [0, 1, 2, 3, 4, 5, 6].find(d => kume(derece(tonAd, d)) === kume(L));
const donanimTutar = (s, tonAd) => { const d = {}; (s.porte.donanim || []).forEach(n => { d[n.h] = n.a; }); if (!esit(Object.entries(d).sort(), Object.entries(isaretler(TON[tonAd].s)).sort())) throw new Error('donanım tonun değil: ' + tonAd); };
const buyuk = x => x[0].toLocaleUpperCase('tr') + x.slice(1), kucuk = x => x.toLocaleLowerCase('tr');
const akorAdi = t => { const r = t.match(/^(.+?) (majör|minör|eksik|artık) akoru/); if (!r) throw new Error('akor adı: ' + t); return { kok: r[1], tur: r[2] }; };

// ---- Üç sesli akorlar ----
kural('alt', /^Bu akorun adı nedir/, (q, s) => { const a = coz(tekAkor(q.soru)); if (a.durum) throw new Error('kök durumunda değil'); return a.ad === T(s); });
kural('alt', /^Bu akorun türü nedir/, (q, s) => buyuk(coz(tekAkor(q.soru)).tur) === T(s));
kural('alt', /^Dördünün de kökü (.+)\. Hangisi/, (q, s, m) => { const a = coz(tekAkor(s)); if (ad(a.kok) !== m[1] || a.durum) throw new Error('şıkkın kökü'); return a.tur === kucuk(M(q)).replace(/ akoru?$/, ''); });
kural('alt', /^Üst üste konan bu iki üçlü/, (q, s) => { const r = M(q).match(/^Altta (büyük|küçük) üçlü, üstte (büyük|küçük) üçlü$/), y = { büyük: 4, küçük: 3 }; return buyuk(YAPI[[y[r[1]], y[r[1]] + y[r[2]]].join()]) === T(s); });
function kurulu(kokAd, tur) {   // adından akor: harfler atlanır, işaret yarım sesi tamamlar
  const k = { h: HARF.indexOf(kokAd.split(' ')[0]), o: 4, a: / diyez/.test(kokAd) ? '#' : / bemol/.test(kokAd) ? 'b' : null }, f = Object.keys(YAPI).find(x => YAPI[x] === tur).split(',').map(Number);
  return [k].concat(f.map((y, i) => { const h = mod(k.h + 2 * (i + 1), 7), d = mod(pc(k) + y - YARIM[h] + 6, 12) - 6; if (Math.abs(d) > 1) throw new Error('çift işaret'); return { h, o: 4, a: { 1: '#', '-1': 'b', 0: null }[d] }; }));
}
kural('alt', /^(Üçlüsü|Beşlisi) hangi ses/, (q, s, m) => { const a = akorAdi(M(q)); return ad(kurulu(a.kok, a.tur)[m[1] === 'Üçlüsü' ? 1 : 2]) === T(s); });
// ---- Çevrimler ----
kural('alt', /^Bu akor hangi durumda/, (q, s) => DK[coz(tekAkor(q.soru)).durum] === T(s));
kural('alt', /^Bu akorun kökü hangi ses/, (q, s) => ad(coz(tekAkor(q.soru)).kok) === T(s));
kural('alt', /^(Kök durumu|Birinci çevrim|İkinci çevrim)i? hangisi/, (q, s, m) => { const a = coz(tekAkor(s)); return a.ad + ' akoru' === M(q) && DK[a.durum] === m[1]; });
kural('alt', /^En pesteki ses hangisi/, (q, s) => { const a = akorAdi(M(q)), i = DK.findIndex(x => M(q).endsWith(' · ' + kucuk(x))); return ad(kurulu(a.kok, a.tur)[i]) === T(s); });
// ---- Dereceler ----
const ORNEK = { 'Majör': 'Do majör', 'Minör': 'La minör' };
kural('alt', /^(Yeden yükseltilmiş\. Akorun türü|Türü) nedir/, (q, s, m) => {
  const r = M(q).match(/^(Majör|Minör) tonda (\d)\. derece akoru$/), d = +r[2] - 1, yd = r[1] === 'Minör' && (d === 4 || d === 6);
  if (yd !== /^Yeden/.test(m[1])) throw new Error('yeden notu'); if (r[1] === 'Minör' && d === 2) throw new Error('iki biçimi olan derece'); return buyuk(coz(derece(ORNEK[r[1]], d)).tur) === T(s);
});
kural('alt', /^(.+ (majör|minör)) tonunda bu akor hangi derece/, (q, s, m) => { donanimTutar(q.soru, m[1]); return RAKAM[m[2]][dereceBul(m[1], tekAkor(q.soru))] === T(s); });
kural('alt', /^Bu derecede hangi akor/, (q, s) => { const r = M(q).match(/^(.+ (majör|minör)) tonu · (.+)$/); return coz(derece(r[1], RAKAM[r[2]].indexOf(r[3]))).ad === T(s); });
// ---- Dominant yedili ----
const v7 = tonAd => { const L = derece(tonAd, 4), t = TON[tonAd], h = mod(t.k.h + 3, 7); return L.concat([{ h, o: 4, a: isaretler(t.s)[h] || null }]); };
kural('alt', /^Bu dominant yedili hangi majör tonun/, (q, s) => { const L = tekAkor(q.soru); if (coz(L).tur !== 'dominant yedili') throw new Error('V7 değil'); return kume(v7(T(s))) === kume(L); });
kural('alt', /^(.+ (?:majör|minör)) tonunda V7’nin yedeni ve yedilisi/, (q, s, m) => {
  const t = TON[m[1]], V = v7(m[1]), [y, z] = tekAkor(q.soru), [c, d] = tekAkor(s), im = isaretler(t.s);
  if (kume([y]) !== kume([V[1]]) || kume([z]) !== kume([V[3]])) throw new Error('yeden ve yedili');
  [c, d].forEach(n => { if ((tam(n).a || null) !== (im[n.h] || null)) throw new Error('şıkta tonun dışında ses'); });
  return yer(c) === yer(y) + 1 && yer(d) === yer(z) - 1 && c.h === t.k.h && d.h === mod(t.k.h + 2, 7);
});
// ---- Kadanslar: son iki derece ----
const kadans = (a, b) => b === 4 ? 'Yarım kadans' : a === 4 && b === 0 ? 'Tam (otantik) kadans' : a === 3 && b === 0 ? 'Plagal kadans' : a === 4 && b === 5 ? 'Kırık kadans' : null;
const porteKadans = (s, tonAd) => { donanimTutar(s, tonAd); const L = akorlar(s).map(x => dereceBul(tonAd, x)); if (L.length !== 2) throw new Error('iki akor değil'); const e = s.porte.etiketler; if (e && !esit(e, L.map(d => RAKAM[TON[tonAd].minor ? 'minör' : 'majör'][d]))) throw new Error('rakam yazısı'); return kadans(...L); };
kural('alt', /^(.+ (?:majör|minör)) tonunda bir cümle bu iki akorla/, (q, s, m) => porteKadans(q.soru, m[1]) === T(s));
kural('alt', /^Dört bitiş de (.+ (?:majör|minör)) tonunda/, (q, s, m) => porteKadans(s, m[1]) === M(q));
kural('alt', /^Bu akorlarla giden cümle/, (q, s) => {
  const L = M(q).split(' – '), t = Object.keys(RAKAM).find(x => L.every(r => RAKAM[x].includes(r))); if (!t || L.length < 3) throw new Error('rakamlar'); if (L.some((x, i) => i && x === L[i - 1])) throw new Error('aynı akor iki kez');
  const D = L.map(r => RAKAM[t].indexOf(r)); return kadans(...D.slice(-2)) === T(s);
});
kural('alt', /^Cümle hangi akorla biter/, (q, s) => { const r = M(q).match(/^(.+ (?:majör|minör)) tonu · (.+)$/), son = { 'tam (otantik) kadans': 0, 'yarım kadans': 4, 'plagal kadans': 0, 'kırık kadans': 5 }[r[2]]; return coz(derece(r[1], son)).ad === T(s); });

// ---- Yazma ve dokunma ----
ekTip.push(q => {
  const h = [], a = q.alt || '', m = M(q); let r;
  if (q.tip === 'yer' && /yazılı\. Üst|yazılı\. Üç/.test(a)) {
    const b = q.yer.beklenen, c = coz(b); let L, d = 0;
    if ((r = m.match(/^(.+ (majör|minör)) tonu · (.+)$/))) L = r[3] === 'V7' ? v7(r[1]) : derece(r[1], RAKAM[r[2]].indexOf(r[3]));
    else { const x = akorAdi(m); L = kurulu(x.kok, x.tur); d = Math.max(0, DK.findIndex(y => m.endsWith(' · ' + kucuk(y)))); }
    if (kume(L) !== kume(b)) h.push('akorun sesleri');
    if (c.durum !== d) h.push('durum');
    if (b.some((n, i) => i && (yer(n) <= yer(b[i - 1]) || yer(n) - yer(b[0]) > 6))) h.push('dar ve sıralı değil');
    if (!q.yer.slotlar[0].sabit || kume([q.yer.slotlar[0].sabit]) !== kume([b[0]]) || q.yer.slotlar.slice(1).some(x => x.sabit) || q.yer.slotlar.length !== b.length) h.push('slotlar');
    if (b.some(n => n.a && n.a !== '#' && n.a !== 'b')) h.push('palette olmayan işaret'); if (q.yer.smax < yer(b[b.length - 1])) h.push('porteye sığmıyor');
    return h;
  }
  if (q.tip === 'ozel' && q.dokun && /dokun$/.test(a)) {
    const L = q.dokun.notalar, i = q.dokun.hedef; let n;
    if (/^(Üçlülerle dizilince|Akorun köküne)/.test(a)) n = coz(L).kok;
    else if (/^Yeden olması/.test(a) && (r = m.match(/^(.+ minör) tonu · (\d)\. derece akoru$/))) { const D = derece(r[1], +r[2] - 1, true); if (kume(D) !== kume(L)) h.push('doğal minör akoru değil'); n = { h: mod(TON[r[1]].k.h + 6, 7) }; }
    else if (/^(Yedene|Akorun yedilisine)/.test(a) && (r = m.match(/^(.+) tonu · V7$/))) { if (kume(v7(r[1])) !== kume(L)) h.push('V7 değil'); n = v7(r[1])[/^Yedene/.test(a) ? 1 : 3]; }
    else return null;
    if (i.length !== 1 || L[i[0]].h !== n.h) h.push('hedef nota'); if (HARF[n.h] !== q.dogruMetin.split(' ')[0]) h.push('doğru cevap yazısı');
    return h;
  }
  return null;
});
module.exports = { coz, kurulu, kisa };
