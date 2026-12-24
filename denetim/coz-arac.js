// Araçlar'daki antrenmanların çözücüsü: aralık kademeleri ve Batı dikte aracı. Cevabı çalınan seslerden yeniden bulur.
'use strict';
const { onceKural: kural, ekTip, M, T } = require('./coz');
const B = require('./bilgi');
const ARALIK = { Bakiye: 4, 'Küçük mücenneb': 5, 'Büyük mücenneb': 8, Tanini: 9, 'Artık ikili': 12 };
const mod = (x, n) => ((x % n) + n) % n;
const midi = hz => Math.round(69 + 12 * Math.log2(hz / 440));
const parca = q => q.dinle.parcalar[q.dinle.parcalar.length - 1].olaylar;

kural('soru', /^👂 Hangi aralık\?/, (q, s) => {
  const [a, b] = q.dinle.parcalar[0].olaylar.map(e => e.k), [, yon, ad] = q.alt.match(/(Çıkıcı|İnici) · alt ses (.+)$/), [isim, k] = T(s).split(' · ');
  if ((b > a) !== (yon === 'Çıkıcı')) throw new Error('yön yazısı tutmuyor');
  if (Math.min(a, b) !== B.perde[ad].k) throw new Error('alt ses yazıldığı perde değil');
  if (ARALIK[isim] !== +k) throw new Error('aralık adı ve koması tutmuyor: ' + T(s));
  return Math.abs(b - a) === +k;
});
kural('soru', /^👂 Hangisi daha geniş/, (q, s) => {
  const L = q.dinle.parcalar.map(p => p.olaylar.map(e => e.k)), g = L.map(([a, b]) => b - a);
  if (L[0][0] !== L[1][0] || L[0][0] !== B.perde[q.alt.match(/\((.+?)\)/)[1]].k || Math.abs(g[0] - g[1]) !== 1) throw new Error('aynı sesten 1 koma farklı iki aralık değil');
  return g[+T(s)[0] - 1] === Math.max(...g);
});

// Do majörde Do = 60, La minörde La = 57; ’ işareti üst kararı gösterir
const YARIM = { Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 };
const ses = (ad, q) => {
  const r = ad.match(/^(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]?)(’?)$/); if (!r) throw new Error('nota okunamadı: ' + ad);
  const kr = /La minör/.test(q.alt) ? 57 : 60;
  return kr + mod(YARIM[r[1]] - kr, 12) + { '♯': 1, '♭': -1, '': 0 }[r[2]] + (r[3] ? 12 : 0);
};
kural('soru', /^👂 Bu ses hangisi/, (q, s) => { const L = parca(q); if (L.length !== 1) throw new Error('tek ses değil'); return ses(T(s), q) === midi(L[0].hz); });
kural('soru', /^👂 Ezginin çizgisi/, (q, s) => {
  const P = s.svg().querySelector('polyline').getAttribute('points').split(' ').map(x => -x.split(',')[1]), yon = L => L.slice(1).map((x, i) => Math.sign(x - L[i])).join();
  return yon(P) === yon(parca(q).map(e => midi(e.hz)));
});

// ---- İki ses ----
const DOGAL = [0, 2, 4, 5, 7, 9, 11];
const adim = m => { const i = DOGAL.indexOf(mod(m, 12)); if (i < 0) throw new Error('doğal olmayan ses ' + m); return Math.floor(m / 12) * 7 + i; };
const UYUM = { 2: 'Üçlü', 4: 'Beşli', 5: 'Altılı', 7: 'Sekizli (oktav)', 9: 'Onlu' };
kural('soru', /^👂 İki ses birlikte/, (q, s) => { const L = parca(q); if (L.length !== 2 || L[0].t !== L[1].t) throw new Error('birlikte çalmıyor'); const [a, b] = L.map(e => adim(midi(e.hz))).sort((x, y) => x - y); return UYUM[b - a] === T(s); });
const sutunlar = q => { const S = {}; parca(q).forEach(e => { (S[e.t] = S[e.t] || []).push(adim(midi(e.hz))); }); return Object.keys(S).sort((a, b) => a - b).map(t => S[t].sort((x, y) => y - x)); };
const ayni = (I, S) => I.ust.length === S.length && S.every(([u, a], i) => I.ust[i] + 7 === u && I.alt[i] + 7 === a);
kural('soru', /^👂 Duyduğun iki ses/, (q, s, m, sp) => { const S = sutunlar(q); if (S.length !== +q.alt.match(/(\d+) sütun/)[1]) throw new Error('sütun sayısı'); return ayni(sp(s).iki, S); });

ekTip.unshift(q => {
  const r = q.tip === 'ozel' && M(q).match(/^👂 (Üst sesi|Alt sesi|İki sesi de) yaz · (\d+) nota/); if (!r) return null;
  const h = [], S = sutunlar(q), I = q.ikiI;
  if (!ayni(I, S)) h.push('çalınan iki ses beklenenle aynı değil');
  if (S.length !== +r[2]) h.push('nota sayısı');
  const ad = x => Object.keys(YARIM)[mod(x, 7)] + (x >= 42 ? '’' : ''), ilk = q.alt.match(/ilk notası (\S+)$/), sutun = q.alt.match(/verildi: (\S+) \/ (\S+?)\./);
  if (ilk && ilk[1] !== ad(S[0][r[1] === 'Üst sesi' ? 0 : 1])) h.push('verilen ilk nota');
  if (sutun ? sutun[1] !== ad(S[0][0]) || sutun[2] !== ad(S[0][1]) : !ilk) h.push('verilen ilk sütun');
  if (q.dogruMetin !== 'Üst: ' + S.map(x => ad(x[0])).join(' – ') + ' · Alt: ' + S.map(x => ad(x[1])).join(' – ')) h.push('doğru cevap metni');
  // Birinci tür kuralları: yalnız uyumlu aralık, koşut beşli ve oktav yok, sonu altılıdan oktava
  if (S.some(([u, a]) => !UYUM[u - a])) h.push('uyumsuz aralık');
  if (S.some(([u, a], i) => i && u !== S[i - 1][0] && [4, 7].includes(u - a) && u - a === S[i - 1][0] - S[i - 1][1])) h.push('koşut beşli ya da oktav');
  const [x, y] = S.slice(-2); if (x[0] - x[1] !== 5 || y[0] - y[1] !== 7) h.push('bitiş altılıdan oktava değil');
  if (q.ozel.karar !== (S.length - 1) * (sutun ? 2 : 1)) h.push('karar sayısı');
  return h;
});

// Batı dikte aracının ezgi kuralları: yarım ses komşusuna çözülür, ona artık ya da eksik aralıkla gelinmez; çözülüş kararda biter
const yarim = n => 12 * (Math.floor(n.s / 7) + 1) + DOGAL[mod(n.s, 7)] + ({ '#': 1, b: -1 }[n.a] || 0);
const GELIS = { 0: [1], 1: [1, 2], 2: [3, 4], 3: [5], 4: [7] };   // harf uzaklığı → izinli yarım ses
function ezgiKurali(q) {
  const h = [], E = q.melodi && q.melodi.M;
  if (E && E.ton) {
    const L = E.notalar, kr = E.ton.karar;
    if (L[0].s !== kr && !E.ton.akor.includes(L[0].s)) h.push('ezgi ton akorunun dışında başlıyor');
    if (L.some(n => n.s < kr || n.s > kr + 7)) h.push('ezgi kararla oktavı arasında değil');
    L.forEach((n, i) => {
      if (!n.a) return;
      const o = L[i - 1], x = L[i + 1];
      if (!o || !x || x.a || yarim(x) - yarim(n) !== (n.a === '#' ? 1 : -1) || x.s - n.s !== (n.a === '#' ? 1 : -1)) h.push('yarım ses çözülmüyor: ' + (i + 1) + '. nota');
      else if (!(GELIS[Math.abs(n.s - o.s)] || []).includes(Math.abs(yarim(n) - yarim(o)))) h.push('yarım sese artık ya da eksik aralıkla geliniyor');
    });
  }
  const c = /^👂 Bu ses hangisi/.test(M(q)) && q.aciklama.match(/Çözülüşü: (.+?)\.?$/);
  if (c) {
    const L = c[1].split(' → ').map(t => ses(t.replace(/<[^>]+>/g, ''), q)), kr = /La minör/.test(q.alt) ? 57 : 60;
    if (L[0] !== midi(parca(q)[0].hz)) h.push('çözülüş çalınan sesten başlamıyor');
    if (mod(L[L.length - 1] - kr, 12)) h.push('çözülüş kararda bitmiyor');
    if (L.slice(1).some((x, i) => Math.abs(x - L[i]) > 2 || x === L[i])) h.push('çözülüş adım adım değil: ' + c[1]);
    if (/[♯♭]/.test(q.dogruMetin) && Math.abs(L[1] - L[0]) !== 1) h.push('yarım ses komşusuna çözülmüyor');
    const y = L.slice(/[♯♭]/.test(q.dogruMetin) ? 2 : 1).map((x, i, D) => Math.sign(x - (i ? D[i - 1] : x))).filter(Boolean); if (new Set(y).size > 1) h.push('çözülüş yön değiştiriyor');
  }
  return h;
}
module.exports = { ezgiKurali };
