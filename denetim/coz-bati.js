// Batı teorisi ve dikte soruları için bağımsız çözücü (coz.js'e kural ekler)
'use strict';
const { onceKural: kural, ekTip, cesniHata, oranEs, M, T, cAd, mk, uM } = require('./coz');
const B = require('./bilgi');
const { YARIM, HARF, koma } = B;
const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const AR = { '#': 1, b: -1, x: 2, bb: -2 };
const yarim = n => n.o * 12 + YARIM[n.h] + (n.a ? AR[n.a] : 0);
const mod = (x, n) => ((x % n) + n) % n;

// ---- Aralık: sayı (harf uzaklığı) ve nitelik (yarım ses) ----
const TEMIZ = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12 };
function aralikAdi(a, b) {
  const n = b.o * 7 + b.h - a.o * 7 - a.h + 1, f = yarim(b) - yarim(a) - TEMIZ[n];
  const nit = n === 4 || n === 5 ? { '-1': 'Eksik', 0: 'Tam', 1: 'Artık' } : { '-2': 'Eksik', '-1': 'Küçük', 0: 'Büyük', 1: 'Artık' };
  return { n, ad: nit[f] ? nit[f] + ' ' + SAYI[n] : '?', sayi: SAYI[n] };
}
const SAYI = { 2: 'İkili', 3: 'Üçlü', 4: 'Dörtlü', 5: 'Beşli', 6: 'Altılı', 7: 'Yedili' };
const TERS = { Eksik: 'Artık', Artık: 'Eksik', Küçük: 'Büyük', Büyük: 'Küçük', Tam: 'Tam' };
const cevrim = ad => { const [q, s] = ad.split(' '); const n = +Object.keys(SAYI).find(k => SAYI[k] === s); return TERS[q] + ' ' + SAYI[9 - n]; };
const N = s => (s.porte && s.porte.notalar) || [];
kural('alt', /^Kaçlı aralık/, (q, s) => aralikAdi(...N(q.soru)).sayi === T(s));
kural('alt', /^Bu aralığın adı nedir/, (q, s) => aralikAdi(...N(q.soru)).ad === T(s));
kural('alt', /^Çevrimi nedir/, (q, s) => cevrim(M(q)) === T(s));
kural('alt', /^Bu (.+) çevrilince kaçlı olur/, (q, s, m) => { const ad = aralikAdi(...N(q.soru)).ad.split(' ')[1]; return ad.toLocaleLowerCase('tr') === m[1] && cevrim(aralikAdi(...N(q.soru)).ad).split(' ')[1] === T(s); });
kural('alt', /^Bu (.+)\. Çevrimi (.+) olur; niteliği/, (q, s, m) => { const ad = aralikAdi(...N(q.soru)).ad, c = cevrim(ad).split(' '); if (ad !== m[1] || c[1].toLocaleLowerCase('tr') !== m[2]) throw new Error('soru metni yanlış aralığı söylüyor'); return c[0] === T(s); });
kural('alt', /^Bu aralığın çevrimi nedir/, (q, s) => cevrim(aralikAdi(...N(q.soru)).ad) === T(s));
kural('alt', /^Bu aralığın çevrimi hangisi/, (q, s) => {
  const [a, b] = N(q.soru), [c, d] = N(s); return esit([c.h, c.o, c.a || null], [b.h, b.o, b.a || null]) && d.h === a.h && d.o === a.o + 1 && (d.a || null) === (a.a || null);
});

// ---- Tonlar: beşliler çemberinden ----
const HD = [3, 0, 4, 1, 5, 2, 6];   // diyez sırası; bemol sırası tersi
const nAd = n => HARF[n.h] + ({ '#': ' diyez', b: ' bemol' }[n.a] || '');
const majorKarar = s => { let h = 0, a = 0; for (let i = 0; i < Math.abs(s); i++) { h = mod(h + (s > 0 ? 4 : 3), 7); if (s > 0 && h === 3) a = 1; if (s < 0 && h === 6) a = -1; } const im = isaretler(s); return { h, a: im[h] || null }; };
const isaretler = s => { const r = {}; for (let i = 0; i < Math.abs(s); i++) r[s > 0 ? HD[i] : HD[6 - i]] = s > 0 ? '#' : 'b'; return r; };
const TON = {};
for (let s = -7; s <= 7; s++) { const k = majorKarar(s), im = isaretler(s), mh = mod(k.h - 2, 7); TON[nAd(k) + ' majör'] = { s, k, minor: false }; TON[nAd({ h: mh, a: im[mh] || null }) + ' minör'] = { s, k: { h: mh, a: im[mh] || null }, minor: true }; }
const tonBul = t => { const x = TON[t]; if (!x) throw new Error('ton yok: ' + t); return x; };
const donSay = L => { L = L || []; if (!L.length) return 0; const s = L[0].a === '#' ? L.length : -L.length; const im = isaretler(s); return L.every((n, i) => n.a === (s > 0 ? '#' : 'b') && n.h === (s > 0 ? HD[i] : HD[6 - i])) && Object.keys(im).length === L.length ? s : NaN; };
const pd = x => donSay(x.porte.donanim);
const sayiMetin = t => t === 'arızasız' ? 0 : +t.split(' ')[0] * (/diyez/.test(t) ? 1 : -1);
const diziS = (N_, minor) => {   // dizi hangi donanımın dizisi
  const im = {}; N_.forEach(n => { if (n.a) im[n.h] = n.a; });
  for (let s = -7; s <= 7; s++) { if (esit(Object.entries(isaretler(s)).sort(), Object.entries(im).sort())) { const t = Object.values(TON).find(x => x.s === s && x.minor === minor); return t.k.h === N_[0].h ? s : NaN; } }
  return NaN;
};
kural('alt', /^Bu donanım hangi (majör|minör) ton/, (q, s) => tonBul(T(s)).s === pd(q.soru) && T(s).endsWith(q.alt.match(/(majör|minör)/)[1]));
kural('alt', /^Bu (majör|doğal minör) dizinin donanımı hangisi/, (q, s, m) => diziS(N(q.soru), m[1] !== 'majör') === pd(s));
kural('soru', /^(?:Do|Re|Mi|Fa|Sol|La|Si)(?: diyez| bemol)? (?:majör|minör)$/, (q, s, m) => {
  const t = tonBul(M(q)), a = q.alt; let r;
  if (/^(Donanımı hangisi|Donanım hangisinde doğru)/.test(a)) return pd(s) === t.s;
  if (/^İlgili (minörü|majörü) hangisi/.test(a)) return tonBul(T(s)).s === t.s && tonBul(T(s)).minor !== t.minor;
  if ((r = a.match(/^Aynı adlı minörünün \((.+)\) donanımı/))) { if (r[1] !== M(q).replace('majör', 'minör')) throw new Error('ad'); return sayiMetin(T(s)) === tonBul(r[1]).s; }
  if ((r = a.match(/^(Dominant|Alt dominant) tonu/))) return tonBul(T(s)).s === t.s + (r[1] === 'Dominant' ? 1 : -1) && !tonBul(T(s)).minor;
  if ((r = a.match(/^(Armonik|Melodik) minörde/))) return T(s) === minorFark(M(q), r[1] === 'Armonik').map(kisa).join(' ve ');
  throw new Error('ton sorusu: ' + a);
});
kural('alt', /^Bu donanım hangi iki tonun/, (q, s) => { const [a, b] = T(s).split(' / ').map(tonBul); return a.s === pd(q.soru) && b.s === a.s && !a.minor && b.minor; });
kural('alt', /^Portedeki ses (majör|minör) tonun kararı/, (q, s, m) => {
  const S = pd(q.soru), iste = m[1] === 'majör', im = isaretler(S), sor = N(q.soru)[0], k = N(s)[0], ton = mn => Object.values(TON).find(x => x.s === S && x.minor === mn).k.h;
  if (sor.h !== ton(!iste)) throw new Error('verilen ses karar değil'); if (pd(s) !== S) throw new Error('şık donanımı'); return k.h === ton(iste) && im !== null;
});
kural('alt', /^(.+ majör) donanımı bu\. Aynı adlı minörün \((.+)\)/, (q, s, m) => { if (tonBul(m[1]).s !== pd(q.soru) || m[2] !== m[1].replace('majör', 'minör')) throw new Error('verilen donanım'); return pd(s) === tonBul(m[2]).s; });
// Minör diziler
function minorDizisi(ad, tur) {
  const t = tonBul(ad), im = isaretler(t.s), L = []; let o = 4, h = t.k.h; for (let i = 0; i < 8; i++) { L.push({ h, o, a: im[h] || null }); if (++h > 6) { h = 0; o++; } }
  const yukselt = n => ({ h: n.h, o: n.o, a: { b: null, null: '#', '#': 'x' }[String(n.a)] });
  if (tur !== 'dogal') L[6] = yukselt(L[6]); if (tur === 'melodik') L[5] = yukselt(L[5]);
  return L;
}
const minorFark = (ad, armonik) => { const L = minorDizisi(ad, armonik ? 'armonik' : 'melodik'); return armonik ? [L[6]] : [L[5], L[6]]; };
const kisa = n => HARF[n.h] + { null: '♮', '#': '♯', b: '♭', x: '𝄪' }[String(n.a)];
const nk = L => L.map(n => [n.h, n.a || null]);
kural('alt', /^(.+ minör): hangi minör türü/, (q, s, m) => { const L = N(q.soru), d = minorDizisi(m[1], s.key); return esit(nk(L), nk(d)) && L[1].o * 7 + L[1].h - L[0].o * 7 - L[0].h === 1; });

// ---- Tartım ----
const KALIP = {
  van: [12], izmir: [6, 6], gelibolu: [3, 3, 3, 3], ankara: [6, 3, 3], karaman: [3, 3, 6], terazi: [3, 6, 3], bursa: [9, 3], sahur: [3, 9], dsus: ['r12'], arka: ['r6', 6], onsus: [6, 'r6'], osus: ['r3', 3, 3, 3],
  ucleme: [4, 4, 4], ucsus: [4, 'r4', 4], ikilik: [24], ndortluk: [18, 6], senkop: [6, 12, 6], bagli: [6, 12, 6], bagdort: [18, 6], dortlukuc: [8, 8, 8], nikilik: [36], birlik: [48], isus: ['r24'], istanbul: [6, 6, 6],
  nd: [18], ds: [12, 6], sd: [6, 12], alti: [3, 3, 3, 3, 3, 3], sicilyana: [9, 3, 6], csus: ['r6', 6, 6], cikili: [6, 6, 3, 3]
};
const KAD = { Van: 'van', İzmir: 'izmir', Gelibolu: 'gelibolu', Ankara: 'ankara', Karaman: 'karaman', Terazi: 'terazi', Bursa: 'bursa', Sahur: 'sahur', İstanbul: 'istanbul' };
const OLCU_TIK = { '2/4': 24, '3/4': 36, '4/4': 48, '6/8': 36, '5/8': 30, '7/8': 42, '9/8': 54 };
const kUz = id => KALIP[id].reduce((t, x) => t + (typeof x === 'string' ? +x.slice(1) : x), 0);
// Vuruş sesi sabit uzunlukta: duyulan yalnız başlama anları ve toplam süredir
const imza = L => { let t = 0; const b = []; L.forEach(x => { if (typeof x !== 'string') b.push(t); t += typeof x === 'string' ? +x.slice(1) : x; }); return b.join() + '/' + t; };
const ritimI = R => { R.olcular.forEach(o => { const t = o.reduce((a, id) => a + kUz(id), 0); if (t !== OLCU_TIK[R.olcu]) throw new Error('ölçü dolmuyor: ' + R.olcu + ' ' + o); }); return imza(R.olcular.flat().flatMap(id => KALIP[id])); };
const dinI = d => imza(d.olaylar.map(e => e.s ? e.u : 'r' + e.u));
kural('alt', /^Bu tartımın adı ne/, (q, s, m, sp) => { const c = sp(q.soru), id = (c.kaliplar || c.tartim)[0]; return KAD[T(s)] === id; });
kural('alt', /^(Hangi tartım|Doğru tartım hangisi)/, (q, s, m, sp) => { const c = sp(s); return KAD[M(q)] === (c.kaliplar || c.tartim)[0]; });
kural('alt', /^Her vuruşta aynı kalıp çalıyor/, (q, s, m, sp) => { const k = sp(s).kaliplar[0]; return imza([...KALIP[k], ...KALIP[k]]) === dinI(q.dinle); });
kural('alt', /^Duyduğun ritim hangisi/, (q, s, m, sp) => ritimI(sp(s).ritim2) === dinI(q.dinle));
kural('alt', /^Yazılan ritimle çalınan bir ölçüde/, (q, s, m, sp) => {
  const R = sp(q.soru).ritim2; ritimI(R); const sinir = OLCU_TIK[R.olcu]; const parca = L => { const o = []; let t = 0; L.forEach(x => { const p = typeof x === 'string', d = p ? +x.slice(1) : x; const i = Math.floor(t / sinir); o[i] = o[i] || []; if (!p) o[i].push(t - i * sinir); t += d; }); return Array.from(o, x => (x || []).join()); };
  const a = parca(R.olcular.flat().flatMap(id => KALIP[id])), b = parca(q.dinle.olaylar.map(e => e.s ? e.u : 'r' + e.u)), i = +T(s).split('.')[0] - 1; return a[i] !== b[i];
});
kural('alt', /^Süreleri say: bu ölçüyü/, (q, s, m, sp) => { const c = sp(q.soru), R = c.ritim2, L = R.olcular[0]; if (R.olcular.length !== 1 || L.length < 2) throw new Error('tek ölçü değil'); return L.reduce((t, id, i) => t + (i === c.gizli ? kUz(sp(s).kaliplar[0]) : kUz(id)), 0) === OLCU_TIK[R.olcu]; });
kural('alt', /^Dinle: soru işaretli yerde/, (q, s, m, sp) => { const c = sp(q.soru), R = JSON.parse(JSON.stringify(c.ritim2)); let i = 0; const k = sp(s).kaliplar[0]; R.olcular = R.olcular.map(o => o.map(id => i++ === c.gizli ? k : id)); return ritimI(R) === dinI(q.dinle); });

// ---- Dikte ----
const ses = (E, n) => {   // notanın yüksekliği: Batı ezgisinde yarım ses, makamda koma
  const h = mod(n.s, 7), o = Math.floor(n.s / 7);
  if (E.sis) return koma({ h, o, a: (E.sis.a && E.sis.a[h]) || null });
  return 12 * (o + 1) + YARIM[h] + (n.a ? AR[n.a] || 0 : 0);
};
const duy = p => p.olaylar.filter(e => !e.tik).map(e => ({ p: e.k != null ? e.k : Math.round(69 + 12 * Math.log2(e.hz / 440)), t: e.t }));
function calinanEs(p, E, yalnizSure) {
  const L = duy(p); if (L.length !== E.notalar.length) return false;
  if (!yalnizSure && !L.every((x, i) => x.p === ses(E, E.notalar[i]))) return false;
  if (yalnizSure && new Set(L.map(x => x.p)).size !== 1) return false;
  const or = L.slice(1).map((x, i) => (x.t - L[i].t) / E.notalar[i].d); return or.every(x => Math.abs(x - or[0]) < 1e-6);
}
// Yazılan ad bu yüksekliğin adı mı: perde adında koma, Batı nota adında yarım ses (oktavsız)
const uyar = (ad, p) => B.perde[ad] ? B.perde[ad].k === p : mod(YARIM[HARF.indexOf(ad.replace(/[^A-Za-z]/g, ''))] + (/♯|diyez/.test(ad) ? 1 : /♭|bemol/.test(ad) ? -1 : 0) - p, 12) === 0;
const ilkSes = (a, E) => { const m = a.match(/^İlk ses (.+?)(?: verildi)?(?:\.|$)/); return !m || uyar(m[1].trim(), ses(E, E.notalar[0])); };
const DK_OLCU = { '2/4': 4, '4/4': 8, '3/4': 6, '5/8': 5, '7/8': 7, '9/8': 9 };
kural('soru', /^👂 İkinci ses nereye/, (q, s) => { const [a, b] = duy(q.dinle.parcalar[0]); return s.key === (b.p > a.p ? 'c' : b.p < a.p ? 'i' : 'a'); });
kural('alt', /^İlk ses /, (q, s, m, sp) => { const E = sp(s).ezgi; if (E && calinanEs(q.dinle.parcalar[0], E)) { if (!ilkSes(q.alt, E)) throw new Error('ilk sesin adı yanlış'); return true; } return false; });
kural('alt', /^👂 .*çalınan bir notada farklı|^👂 Çalınan, yazılandan bir notada/, (q, s, m, sp) => { const E = sp(q.soru).ezgi; if (!E) return cesniHata(q, s); const L = duy(q.dinle.parcalar[0]), i = +T(s).split('.')[0] - 1;
  if (L[i].p === ses(E, E.notalar[i])) return false;
  // Doğru şıkta açıklama da aynı notayı, yazılan ve çalınan adıyla söylemeli
  const ac = q.aciklama.match(/^(\d+)\. nota yazıda <b>(.+?)<\/b>, çalınan <b>(.+?)<\/b>/); if (!ac || +ac[1] !== i + 1) return false;
  return uyar(ac[2], ses(E, E.notalar[i])) && uyar(ac[3], L[i].p); });
kural('alt', /^👂 Duyduğun usul kaç zamanlı/, (q, s) => Object.values(B.usul).some(u => oranEs(q.dinle.olaylar, u) && u.zaman + ' zamanlı' === T(s)));
kural('alt', /^👂 Duyduğun hangi usul/, (q, s) => oranEs(q.dinle.olaylar, uM(T(s))));
const GRUP = { 'Nim Sofyan': [2, [2, 2]], Semai: [3, [2, 2, 2]], Sofyan: [4, [2, 2, 2, 2]], 'Türk Aksağı': [5, [2, 3]], 'Devr-i Hindî': [7, [3, 2, 2]], 'Devr-i Turan': [7, [2, 2, 3]], Aksak: [9, [2, 2, 2, 3]] };
function ezgiGrup(q) {   // çalınan tek sesli ezginin vurgularından usulün gruplarını çıkar: her ölçü başında ve grup başlarında kuvvetli ses
  const L = q.dinle.parcalar[0].olaylar.filter(e => !e.tik); const son = L[L.length - 1];
  const v = L.map(e => e.v == null ? 1 : e.v), t = L.map(e => e.t); return { v, t, son };
}
kural('soru', /^👂 Hangi usul\?$/, (q, s) => { const [z] = GRUP[T(s)]; const m = q.dogruMetin.match(/^(.+) \((\d+)\/(\d+)\)$/); return T(s) === m[1] && z === +m[2] && !!ezgiGrup(q); });
kural('soru', /^👂 Bir ölçüde kaç sekizlik/, (q, s) => { const m = q.dogruMetin.match(/^(\d+) \((.+), (\d+)\/8\)$/); return GRUP[m[2]][0] === +T(s) && +m[3] === +T(s); });

ekTip.push((q, sp) => {
  const h = [], a = q.alt || '', m = M(q);
  if (q.tip === 'melodi') {
    const E = q.melodi.M;
    if (!calinanEs(q.dinle.parcalar[0], E, q.melodi.mod === 'tartim')) h.push('çalınan ezgi beklenenle aynı değil');
    if (!ilkSes(a, E)) h.push('ilk sesin adı yanlış: ' + a);
    if (E.olcu && E.notalar.reduce((t, n) => t + n.d, 0) % DK_OLCU[E.olcu]) h.push('ölçü dolmuyor');
    if (E.sureler && q.melodi.mod !== 'eksik' && E.notalar.some(n => !q.melodi.sureler.includes(n.d))) h.push('süre düğmesi yok');
    if (q.melodi.sureler && E.notalar.some(n => !q.melodi.sureler.includes(n.d))) h.push('süre düğmesi yok');
    if (q.melodi.mod === 'eksik') { const b = q.melodi.bos; if (!b.length || b.includes(0) || b.some(i => !E.notalar[i])) h.push('boş yer'); const r = m.match(/(\d+) (eksik nota|notayı)/); if ((r ? +r[1] : 1) !== b.length) h.push('eksik sayısı yazıyla tutmuyor'); }
    if (q.melodi.mod !== 'tartim' && E.notalar.some(n => n.s < q.melodi.sMin || n.s > q.melodi.sMax)) h.push('nota yazma aralığının dışında');
    if (E.sis && E.sis.ad) {   // kullanılan perdeler bu çeşni/makamın dizisinde mi
      const ad = E.sis.ad, c = Object.values(B.cesni).find(x => x.ad === ad), K = c ? c.aralik.reduce((L, x) => L.concat(L[L.length - 1] + x), [B.perde[c.yer].k]) : mk(ad.replace(/ makamı$/, '')).komalar;
      E.notalar.forEach(n => { const k = ses(E, n); if (!K.some(x => mod(x - k, 53) === 0)) h.push('dizide olmayan ses ' + k); });
    }
    return h;
  }
  if (q.tip === 'yer') {
    const y = q.yer, b = y.beklenen; let r;
    if ((r = m.match(/^(.+?)’\S+ yukarı (?:bir )?(.+)$/))) {
      const alt = b[0], x = aralikAdi(b[0], b[1]);
      if (nAd(alt) !== r[1]) h.push('verilen nota');
      if (y.sadeceAdim ? x.sayi.toLocaleLowerCase('tr') !== r[2].toLocaleLowerCase('tr') : x.ad !== r[2]) h.push('aralık ' + x.ad + ' ≠ ' + r[2]);
      if (!y.slotlar[0].sabit || y.slotlar[1].sabit) h.push('slotlar');
      return h;
    }
    if (/^Çevrimini yaz/.test(a)) { const [u, v] = N(q.soru); if (!(b[0].h === v.h && b[0].o === v.o && (b[0].a || null) === (v.a || null) && b[1].h === u.h && b[1].o === u.o + 1 && (b[1].a || null) === (u.a || null))) h.push('çevrim'); return h; }
    if ((r = m.match(/^(.+ majör) dizisi$/))) { const t = tonBul(r[1]), im = isaretler(t.s); b.forEach((n, i) => { if (n.h !== mod(t.k.h + i, 7) || (n.a || null) !== (im[n.h] || null)) h.push('dizi notası ' + (i + 1)); }); return b.length === 8 ? h : ['uzunluk']; }
    if ((r = m.match(/^(.+ minör) · (Doğal|Armonik|Melodik)/))) { const d = minorDizisi(r[1], { Doğal: 'dogal', Armonik: 'armonik', Melodik: 'melodik' }[r[2]]); if (!esit(nk(b), nk(d))) h.push('minör dizi'); return h; }
    return null;
  }
  if (q.tip === 'dizi') {
    let r;
    if (/kalıpları sırayla diz/.test(a)) {
      const d = q.dizi, R = { olcu: m.split(' · ')[0], olcular: [] }, uz = OLCU_TIK[R.olcu]; let o = [], t = 0; d.beklenen.forEach(id => { o.push(id); t += kUz(id); if (t === uz) { R.olcular.push(o); o = []; t = 0; } });
      if (o.length) return ['ölçü dolmuyor']; if (ritimI(R) !== dinI(q.dinle)) h.push('çalınan ritim beklenenle aynı değil');
      if (!d.dogruMu(d.beklenen)) h.push('doğru dizim kabul edilmiyor');
      const hav = d.havuz.map(x => x.key); d.beklenen.forEach(x => { if (!hav.includes(x)) h.push('kart yok ' + x); });
      const yan = hav.find(x => imza(KALIP[x]) !== imza(KALIP[d.beklenen[0]]) && kUz(x) === kUz(d.beklenen[0])); if (yan && d.dogruMu([yan].concat(d.beklenen.slice(1)))) h.push('yanlış dizim kabul ediliyor');
      return h;
    }
    if (/dört vuruşu sırayla/.test(a)) { const L = q.dizi.beklenen.flatMap(id => KALIP[id]); if (imza(L) !== imza(q.dinle.olaylar.map(e => e.u * 3))) h.push('çalınan tartım'); q.dizi.beklenen.forEach(x => { if (!q.dizi.havuz.some(y => y.key === x && KAD[y.metin] === x)) h.push('taş'); }); return h; }
    if (/Donanımdaki işaretleri/.test(a)) return null;
    return null;
  }
  if (q.tip === 'vur' && /^Notayı oku/.test(a)) { const c = sp({ svg: () => q.vur.gorsel() }).ritim2; if (ritimI(c) !== dinI(q.vur)) h.push('vurulacak ritim notadan farklı'); if (c.olcu !== m.split(' · ')[0] || c.olcular.length !== +m.match(/· (\d+) ölçü/)[1]) h.push('başlık'); return h; }
  if (q.tip === 'vur' && /^Tartımı kendi/.test(a)) { if (imza(m.split(' + ').flatMap(x => KALIP[KAD[x]])) !== imza(q.vur.olaylar.map(e => e.u * 3))) h.push('tartım'); return h; }
  if (q.tip === 'ozel') {
    let r;
    if (q.donanim) { const t = tonBul(m); if (donSay(q.donanim.beklenen) !== t.s) h.push('donanım'); return h; }
    if (q.cember) { const t = tonBul(m).s; if (q.cember.verilen !== t || q.cember.hedef !== t + (/alt dominant/.test(a) ? -1 : 1)) h.push('çember'); return h; }
    if (q.klavye && (r = a.match(/^Bu donanımın (majör|minör) tonunun/))) { const t = Object.values(TON).find(x => x.s === pd(q.soru) && x.minor === (r[1] === 'minör')); if (q.klavye.hedefPc !== mod(YARIM[t.k.h] + (AR[t.k.a] || 0), 12)) h.push('tuş'); if (mod(q.klavye.hedefY, 12) !== q.klavye.hedefPc) h.push('tuş yeri'); return h; }
    if (q.klavye && (r = a.match(/^İlgili (minörünün|majörünün)/))) { const t = tonBul(m), u = Object.values(TON).find(x => x.s === t.s && x.minor !== t.minor); if (q.klavye.hedefPc !== mod(YARIM[u.k.h] + (AR[u.k.a] || 0), 12)) h.push('tuş'); if (mod(q.klavye.verilen[0].y, 12) !== mod(YARIM[t.k.h] + (AR[t.k.a] || 0), 12)) h.push('verilen tuş'); return h; }
    if (q.dokun && (r = a.match(/^Doğal minör dizi yazılı\. (Armonik|Melodik)/))) { if (!esit(nk(q.dokun.notalar), nk(minorDizisi(m, 'dogal')))) h.push('dizi'); if (!esit(q.dokun.hedef.slice().sort(), r[1] === 'Armonik' ? [6] : [5, 6])) h.push('hedef'); return h; }
  }
  return null;
});
// ---- Yarım ses ünitesi ----
const cift = L => yarim(L[1]) - yarim(L[0]);
const notaOku = t => { const r = String(t).match(/^(Do|Re|Mi|Fa|Sol|La|Si)( diyez| bemol|♯|♭)?$/); if (!r) throw new Error('nota okunamadı: ' + t); return { h: HARF.indexOf(r[1]), o: 4, a: r[2] ? (/diyez|♯/.test(r[2]) ? '#' : 'b') : null }; };
const YAPI = [0, 2, 4, 5, 7, 9, 11, 12];   // majör dizi: kararın kaç yarım ses üstü
const CIFT_METIN = t => mod(cift(t.split(' – ').map(notaOku)), 12);
const tusYeri = r => +r.getAttribute('x') + (+r.getAttribute('width')) / 2;
kural('alt', /^İki sarı tuş arasında/, (q, s) => {
  const R = q.soru.svg().querySelectorAll('rect').sort((a, b) => tusYeri(a) - tusYeri(b)), i = R.map((r, j) => /verilen/.test(r.getAttribute('class')) ? j : -1).filter(j => j >= 0);
  return R.length === 17 && i.length === 2 && i[1] - i[0] === +T(s).split(' ')[0];
});
kural('alt', /^Hangi iki notanın arası/, (q, s) => cift(N(s)) === { 'Yarım ses': 1, 'Tam ses': 2 }[M(q)]);
kural('alt', /^Klavyede aynı tuşun öteki adı/, (q, s) => mod(yarim(notaOku(T(s))) - yarim(notaOku(M(q))), 12) === 0 && T(s) !== M(q));
kural('alt', / majör dizisi\. Hangi iki sesin arası yarım ses/, (q, s) => { const L = N(q.soru), i = +T(s)[0]; return YAPI.every((y, j) => yarim(L[j]) - yarim(L[0]) === y) && nAd(L[0]) === q.alt.split(' majör')[0] && +T(s).match(/ile (\d)/)[1] === i + 1 && cift(L.slice(i - 1, i + 1)) === 1; });
kural('alt', / majör dizisinde boş yere/, (q, s) => {
  const L = M(q).split(' '), i = L.indexOf('?'), k = notaOku(L[0]), n = notaOku(T(s)); if (L.length !== 8 || nAd(k) !== q.alt.split(' majör')[0]) return false; if (!q.ipucu.includes(YAPI[i] - YAPI[i - 1] === 1 ? 'yarım ses yukarı' : 'tam ses yukarı')) return false;
  return L.every((x, j) => { const y = j === i ? n : notaOku(x); return y.h === mod(k.h + j, 7) && mod(yarim(y) - yarim(k), 12) === YAPI[j] % 12; });
});
ekTip.push(q => {
  const h = [], a = q.alt || '', m = M(q);
  if (q.tip === 'sinif' && m === 'Her çiftin arası ne kadar?') {
    const O = q.sinif.ogeler; O.forEach(o => { if (o.dogru !== { 1: 'yarım ses', 2: 'tam ses' }[CIFT_METIN(o.metin)]) h.push(o.metin + ' → ' + o.dogru); });
    if (O.length !== 4 || new Set(O.map(o => o.metin)).size !== 4 || O.filter(o => o.dogru === 'yarım ses').length !== 2) h.push('dağılım'); if (q.sinif.kutular.map(k => k.key).join() !== 'yarım ses,tam ses') h.push('kutular');
    return h;
  }
  if (q.tip !== 'ozel' || !q.klavye) return null;
  let y; const k = q.klavye;
  if (a === 'O tuşa dokun') {
    const r = m.match(/^(\S+)’\S+ (yarım|tam) ses (yukarı|aşağı)$/), b = yarim(notaOku(r[1])) - 48; y = b + (r[2] === 'tam' ? 2 : 1) * (r[3] === 'yukarı' ? 1 : -1);
    if (!k.tam || k.verilen.length !== 1 || k.verilen[0].y !== b || k.verilen[0].etiket !== r[1]) h.push('verilen tuş');
  } else if (a === 'Bu notanın tuşuna dokun') { const n = N(q.soru); if (n.length !== 1) h.push('tek nota değil'); y = yarim(n[0]) - 48; if (nAd(n[0]) !== q.dogruMetin) h.push('ad'); }
  else return null;
  if (k.hedefY !== y || k.hedefPc !== mod(y, 12) || y < 0 || y > 16) h.push('tuş ' + k.hedefY + ' ≠ ' + y);
  if (mod(yarim(notaOku(k.hedefEtiket)) - y, 12) !== 0) h.push('etiket');
  return h;
});
module.exports = { TON, isaretler, KALIP };
