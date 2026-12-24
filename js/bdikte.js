// =====================================================
// 0.37: KULAK EĞİTİMİ → BATI MÜZİĞİ → DİKTE
// Araçlar → Kulak eğitimi → Batı müziği. Kademeli yol (17 kademe) ve serbest çalışma.
// İlerleyiş: ses ses oktava (Do–Re → Do–Do’), sıçramalı ve uzun ezgi, La minör, yarım sesler (önce yedenler, sonra
// diyezler, bemoller, karışık), iki ses (önce üst ses, sonra alt ses, sonra ikisi).
// Dayanaklar (kısa): dikte dört adımdır: duymak, kısa süreli bellek, anlamak, yazmak (Karpinski 1990, 2000);
// önce adım, sonra tonik üçlüsü sıçramaları, minör erken, kromatik sesler önce komşu ve geçiş sesi olarak (Baylor
// "Ear Training" açık ders kitabı sırası); ezgi uzadıkça ve not sayısı arttıkça bellek yükü artar (Pembrook 1986,
// Ding ve ark. 2018); tonalite dikte başarısını en çok belirleyen özelliktir (Pembrook 1986) → her ezgiden önce
// isteğe bağlı kadans; iki seste üst ses daha iyi kodlanır, alt ses zor duyulur (Trainor ve ark. 2014) → önce üst ses.
// Yanlışlar Tekrar'a girmez (öğesiz sorular). Kayıt: DURUM.kulak.bdikte { en, ust, zor } (Aralık sekmesindeki gibi ek alan).
// dikte.js ve kulak-aralik.js'ten sonra, motor.js'ten önce yüklenir.
// =====================================================
'use strict';

// ---------- TONLAR VE KADANS ----------
// Kadans akorları: [porte adımı, değiştirme]. Do majör I–IV–V–I, La minör i–iv–V–i (V'de Sol♯)
const BD_TONLAR = {
  major: { id: 'major', ad: 'Do majör', karar: 28, kararAd: 'Do', akor: [28, 30, 32, 35],
    kadans: [[[21], [28], [30], [32]], [[24], [28], [31], [33]], [[25], [27], [29], [32]], [[21], [28], [30], [32]]] },
  minor: { id: 'minor', ad: 'La minör', karar: 26, kararAd: 'La', akor: [26, 28, 30, 33],
    kadans: [[[19], [26], [28], [30]], [[22], [26], [29], [31]], [[23], [25, '#'], [27], [30]], [[19], [26], [28], [30]]] }
};
function bdKadansOlay(T) {
  const L = [];
  T.kadans.forEach(function (akor, k) {
    const t = k * 0.72, d = k === T.kadans.length - 1 ? 1.3 : 0.68;
    akor.forEach(function (x, j) { L.push({ hz: dkHz(x[0], x[1] || null), t: t, d: d, v: j === 0 ? 0.5 : 0.4 }); });
  });
  return L;
}
// Nota adı: La minörün oktavındaki üst karar da işaretli yazılır (La … La’); yoksa iki şık aynı görünür
function bdAd(T, s, a) { return dkAd(s, a) + (T && s === T.karar + 7 && s < 35 && !a ? '’' : ''); }
// Soru için ton bilgisi (dikte.js: M.ton)
function bdTon(id, kadans) {
  const T = BD_TONLAR[id] || BD_TONLAR.major;
  return { id: T.id, ad: T.ad, karar: T.karar, kararAd: T.kararAd, akor: T.akor, kadans: kadans ? bdKadansOlay(T) : null };
}

// ---------- SES ALANLARI ----------
// Yarım sesler harf sırasıyla (Do = 0): '#' bir üstteki sese, 'b' bir alttakine yarım sesle çözülür
const BD_KROMATIK = {
  y1: { major: { '#': [3] }, minor: { '#': [4] } },
  y2: { major: { '#': [0, 1, 3, 4] }, minor: { '#': [4, 3, 1, 0] } },
  y3: { major: { 'b': [2, 5, 6] }, minor: { 'b': [6, 2] } },
  y4: { major: { '#': [0, 1, 3, 4], 'b': [2, 5, 6] }, minor: { '#': [4, 3, 1], 'b': [6, 2] } }
};
const BD_ALANLAR = [
  { id: '2', ad: '2 ses', grup: 'sayi', n: 2 }, { id: '3', ad: '3 ses', grup: 'sayi', n: 3 }, { id: '4', ad: '4 ses', grup: 'sayi', n: 4 },
  { id: '5', ad: '5 ses', grup: 'sayi', n: 5 }, { id: '6', ad: '6 ses', grup: 'sayi', n: 6 }, { id: '7', ad: '7 ses', grup: 'sayi', n: 7 },
  { id: '8', ad: 'Oktav', grup: 'sayi', n: 8 }, { id: 'gen', ad: 'Oktav, sıçramalı', grup: 'sayi', n: 8, genis: true },
  { id: 'y1', ad: 'Yedenler', grup: 'yarim', n: 8 }, { id: 'y2', ad: 'Diyezler ♯', grup: 'yarim', n: 8 },
  { id: 'y3', ad: 'Bemoller ♭', grup: 'yarim', n: 8 }, { id: 'y4', ad: 'Karışık ♯ ♭', grup: 'yarim', n: 8 },
  { id: 'iki', ad: 'İki ses', grup: 'doku', n: 8 }
];
const BD_ALAN = {};
BD_ALANLAR.forEach(function (a) { BD_ALAN[a.id] = a; });
const BD_UZUN = { 2: [3, 4], 3: [4, 5], 4: [4, 5], 5: [5, 6], 6: [5, 6], 7: [6, 7], 8: [6, 8], gen: [7, 9], yarim: [6, 8], iki: [5, 6] };
const BD_UZUNLUK = [['oto', 'Uzunluk: otomatik'], ['kisa', 'Kısa (3–4 nota)', [3, 4], [4, 4]], ['orta', 'Orta (5–6 nota)', [5, 6], [5, 6]],
  ['uzun', 'Uzun (7–8 nota)', [7, 8], [7, 8]], ['cok', 'Çok uzun (9–10 nota)', [9, 10], [8, 9]]];
const BD_TARTIM = [['yok', 'Tartım yok (eşit süreler)'], ['basit', 'Tartım: ikilik ve dörtlük'], ['sekizlik', 'Tartım: sekizlik, noktalı']];

function bdHarf(s) { return ((s % 7) + 7) % 7; }
function bdKume(ton, n) { const b = BD_TONLAR[ton].karar; const L = []; for (let i = 0; i < n; i++) L.push(b + i); return L; }

// Yarım ses dönüşümü: ezginin iç notalarından 1–2'sini, bir sonraki notaya yarım sesle çözülecek biçimde değiştir.
// Önceki notadan gelen aralık artık ya da eksik olmamalı (adım, üçlü, tam dörtlü, tam beşli ya da aynı harften yarım ses).
function bdGelisUygun(s0, a0, s, a) {
  const ld = s - s0, sd = dkYarim(s, a) - dkYarim(s0, a0);
  const ald = Math.abs(ld), asd = Math.abs(sd);
  if (ld !== 0 && Math.sign(ld) !== Math.sign(sd)) return false;
  if (ald === 0) return asd === 1 && !a0;
  if (ald === 1) return asd === 1 || asd === 2;
  if (ald === 2) return asd === 3 || asd === 4;
  if (ald === 3) return asd === 5;
  if (ald === 4) return asd === 7;
  return false;
}
function bdKromAdaylar(M, K) {
  const L = M.notalar, A = [];
  for (let i = 1; i < L.length - 1; i++) {
    const n = L[i], son = L[i + 1], onc = L[i - 1];
    if (n.a || son.a || onc.a) continue;
    const hh = bdHarf(n.s);
    ['#', 'b'].forEach(function (k) {
      if (!K[k] || K[k].indexOf(hh) < 0) return;
      if (son.s !== n.s + (k === '#' ? 1 : -1)) return;
      if (!bdGelisUygun(onc.s, onc.a, n.s, k)) return;
      A.push({ i: i, a: k });
    });
  }
  return A;
}
function bdKromatikle(M, L) {
  const A = karistir(bdKromAdaylar(M, L.kromatik));
  if (!A.length) return false;
  const istek = L.kromatikSay ? L.kromatikSay[0] + Math.floor(Math.random() * (L.kromatikSay[1] - L.kromatikSay[0] + 1)) : 1;
  const kullanilan = {};
  let say = 0;
  for (let j = 0; j < A.length && say < istek; j++) {
    const x = A[j];
    if (kullanilan[x.i] || kullanilan[x.i - 1] || kullanilan[x.i + 1]) continue;
    if (M.notalar[x.i - 1].a || M.notalar[x.i + 1].a) continue;
    M.notalar[x.i].a = x.a;
    kullanilan[x.i] = true; say++;
  }
  return say > 0;
}
// Hatayı bul / hangi porte şıkları: yarım sesi doğal sese çevir ya da uygun bir doğal sesi yarım sese
function bdKromDegistir(M, L, yasak) {
  for (let d = 0; d < 20; d++) {
    const V = dkKopya(M);
    const krom = [];
    V.notalar.forEach(function (n, i) { if (n.a && i > 0) krom.push(i); });
    let i = -1;
    if (krom.length && Math.random() < 0.6) { i = rastgele(krom); delete V.notalar[i].a; }
    else {
      const A = bdKromAdaylar(V, L.kromatik);
      if (!A.length) return null;
      const x = rastgele(A); i = x.i; V.notalar[i].a = x.a;
    }
    const im = dkImza(V);
    if (yasak && yasak.indexOf(im) >= 0) continue;
    return { M: V, i: i, imza: im };
  }
  return null;
}

// ---------- SEVİYE AYARI (dikte.js'in beklediği L) ----------
// secim: { ton: 'major' | 'minor', alan, uzunluk, tartim, kadans, yavas }
function bdL(secim) {
  const alan = BD_ALAN[secim.alan] || BD_ALAN['5'];
  const tonId = alan.grup === 'doku' ? 'major' : (secim.ton === 'minor' ? 'minor' : 'major');
  const T = bdTon(tonId, secim.kadans !== false);
  const uz = BD_UZUNLUK.find(function (x) { return x[0] === secim.uzunluk; });
  if (alan.grup === 'doku') {
    return { iki: true, ton: T, alan: alan, ikiSay: uz && uz[3] ? uz[3] : BD_UZUN.iki, dortluk: secim.yavas ? 1.0 : 0.8 };
  }
  const yarim = alan.grup === 'yarim';
  const n = alan.n, kume = bdKume(tonId, n);
  const ses = { kume: kume, bas: T.karar, karar: T.karar, akorSet: T.akor };
  if (n <= 3) ses.adim = true;
  else if (n === 4) ses.enCokUclu = 1;
  else if (alan.genis) { ses.akor = true; ses.enCokUclu = 3; ses.doBit = 0.5; }
  else { ses.akor = true; ses.enCokUclu = n === 5 ? 1 : 2; ses.doBit = n === 5 ? 0.7 : n === 8 ? 0.5 : 0.6; }
  if (yarim) { ses.akor = true; ses.enCokUclu = 2; ses.doBit = 0.5; delete ses.adim; }
  const say = uz && uz[2] ? uz[2].slice() : (BD_UZUN[alan.genis ? 'gen' : yarim ? 'yarim' : n]).slice();
  if (yarim) { say[0] = Math.max(4, say[0]); say[1] = Math.max(5, say[1]); }   // yarım ses ezginin içinde gelir ve çözülür
  const L = {
    ton: T, alan: alan, ses: ses, say: say, porteSik: 3,
    dortluk: secim.yavas ? 0.95 : 0.72,
    sMin: Math.max(22, Math.min.apply(null, kume) - 3), sMax: Math.min(38, Math.max.apply(null, kume) + 3)
  };
  if (yarim) {
    L.kromatik = BD_KROMATIK[alan.id][tonId];
    L.kromatikSay = say[1] >= 8 ? [1, 2] : [1, 1];
    L.donustur = bdKromatikle;
    L.degistir = bdKromDegistir;
    L.isaret = true;
  }
  if (secim.tartim === 'basit' || secim.tartim === 'sekizlik') {
    const sekiz = secim.tartim === 'sekizlik';
    const olculer = [], olcuSayi = {};
    // ölçü başına nota sayısı aralığı (dikte.js dkRitim kurallarıyla)
    const ARALIK = sekiz ? { '2/4': [1, 4], '3/4': [2, 6], '4/4': [2, 8] } : { '2/4': [1, 2], '3/4': [2, 3], '4/4': [2, 4] };
    const orta = (say[0] + say[1]) / 2;
    ['2/4', '3/4', '4/4'].forEach(function (o) {
      const r = ARALIK[o];
      let k = Math.max(1, Math.min(4, Math.round(orta / ((r[0] + r[1]) / 2))));
      while (k > 1 && r[0] * k > say[1]) k--;
      while (k < 4 && r[1] * k < say[0]) k++;
      if (r[0] * k <= say[1] && r[1] * k >= say[0]) { olculer.push(o); olcuSayi[o] = k; }
    });
    L.ritim = { olculer: olculer.length ? olculer : ['4/4'], olcuSayi: olculer.length ? olcuSayi : { '4/4': 2 }, desen: sekiz ? ['q', 'h', 'ee', 'dqe', 'q'] : ['q', 'h', 'q'], notaSay: say.slice() };
    L.sureler = sekiz ? [1, 2, 3, 4] : [2, 4];
    L.dortluk = secim.yavas ? 0.85 : 0.66;
  }
  return L;
}

// ---------- SORU TİPLERİ (tek ses) ----------
function bdSikPorte(M) { return function () { return dkCiz(M, { enAz: 160 }); }; }
// Yön: iki ses (dikte.js dqYon'un tonlu biçimi)
function bqYon(L) {
  const kume = L.ses.kume;
  const tur = rastgele(['c', 'i', 'a']);
  let a, b;
  for (let d = 0; d < 30; d++) {
    a = rastgele(kume);
    const ad = kume.filter(function (v) { return tur === 'c' ? v > a : tur === 'i' ? v < a : v === a; });
    if (ad.length) { b = rastgele(ad); break; }
  }
  if (b == null) throw new Error('yon');
  const M = { olcu: null, ton: L.ton, notalar: [{ s: a, d: 2 }, { s: b, d: 2 }] };
  const o = { dortluk: L.dortluk };
  return {
    oge: null, kulak: true, tip: 'secim',
    soru: { metin: '👂 İkinci ses nereye gitti?', kucuk: true }, alt: 'İki ses çalıyor · ' + L.ton.ad,
    dinle: dkDinle(M, o),
    siklar: [{ key: 'c', metin: '↗ Çıktı (daha tiz)' }, { key: 'i', metin: '↘ İndi (daha pest)' }, { key: 'a', metin: '→ Aynı kaldı' }], sirali: true,
    dogru: tur, dogruMetin: tur === 'c' ? 'Çıktı' : tur === 'i' ? 'İndi' : 'Aynı kaldı',
    aciklama: 'Çalınan: <b>' + bdAd(L.ton, a) + ' → ' + bdAd(L.ton, b) + '</b>.',
    geriEk: dkGeri(M, o)
  };
}
// Hangi nota? Kadanstan (ya da karar sesinden) sonra tek ses; derecesini bul. Cevaptan sonra karara çözülüşü dinlenir.
function bdDereceAdi(T, s, a) {
  const d = ((s - T.karar) % 7 + 7) % 7 + 1;
  return (a === '#' ? 'yükseltilmiş ' : a === 'b' ? 'alçaltılmış ' : '') + d + '. derece';
}
// Çözülüş: yarım ses önce komşusuna yarım sesle gider, sonra en yakın durağa adım adım. Değiştirilmiş sesin doğal hali
// (durak değilse) yolda duyulmasın diye o yönde geçiyorsa öbür yöne gidilir: Si♭ → La → Sol … Do, Fa♯ → Sol → La → Si → Do’.
function bdCozulus(T, s, a) {
  const L = [{ s: s, a: a }];
  let r = s;
  if (a) { r = s + (a === '#' ? 1 : -1); L.push({ s: r, a: null }); }
  const rel = r - T.karar;
  if (rel > 0 && rel < 7) {
    let yon = rel <= 4 ? -1 : 1;
    const hedefF = function (y) { return y < 0 ? T.karar : T.karar + 7; };
    const gecer = function (y) { for (let x = r + y; x !== hedefF(y) + y; x += y) if (x === s && x !== hedefF(y)) return true; return false; };
    if (a && gecer(yon)) yon = -yon;
    const hedef = hedefF(yon);
    while (r !== hedef) { r += yon; L.push({ s: r, a: null }); }
  }
  return L;
}
function bqDerece(L) {
  const T = L.ton;
  const dogal = L.ses.kume.map(function (s) { return { s: s, a: null }; });
  const krom = [];
  if (L.kromatik) {
    L.ses.kume.forEach(function (s) {
      const hh = bdHarf(s);
      ['#', 'b'].forEach(function (k) {
        if (L.kromatik[k] && L.kromatik[k].indexOf(hh) >= 0 && L.ses.kume.indexOf(s + (k === '#' ? 1 : -1)) >= 0) krom.push({ s: s, a: k });
      });
    });
  }
  const hedef = krom.length && Math.random() < 0.5 ? rastgele(krom) : rastgele(dogal.length > 2 ? dogal.filter(function (x) { return x.s !== T.karar; }).concat([dogal[0]]) : dogal);
  // Re♯ ile Mi♭ aynı duyulur: tek seste ikisi birden şık olmaz, cevabın yazımı (cevap değilse biri) kalır
  const yarim = function (x) { return dkYarim(x.s, x.a); };
  const hepsi = [hedef].concat(dogal, karistir(krom)).filter(function (x, i, L) { return L.findIndex(function (y) { return yarim(y) === yarim(x); }) === i; })
    .sort(function (x, y) { return yarim(x) - yarim(y); });
  const ad = bdAd(T, hedef.s, hedef.a);
  const notaOl = [{ hz: dkHz(hedef.s, hedef.a), t: 0, d: 1.5 }];
  const parcalar = T.kadans ? [{ etiket: 'Kadans', olaylar: T.kadans }, { etiket: 'Ses', olaylar: notaOl }] : [{ olaylar: notaOl }];
  const coz = bdCozulus(T, hedef.s, hedef.a);
  const cozOl = coz.map(function (x, i) { return { hz: dkHz(x.s, x.a), t: i * 0.42, d: i === coz.length - 1 ? 1.1 : 0.46 }; });
  const key = function (x) { return 'n' + x.s + (x.a || ''); };
  return {
    oge: null, kulak: true, tip: 'secim',
    soru: { metin: '👂 Bu ses hangisi?', kucuk: true },
    alt: (T.kadans ? 'Önce kadans, sonra tek ses' : 'Karar sesi ' + T.kararAd) + ' · ' + T.ad,
    dinle: kulakDinle(parcalar, { bati: true, kararOlay: [{ hz: dkHz(T.karar), t: 0, d: 1.2 }], kararAd: T.kararAd, ara: 0.6 }),
    siklar: hepsi.map(function (x) { return { key: key(x), metin: bdAd(T, x.s, x.a) }; }), sirali: true, sikSinif: hepsi.length > 4 ? 'notaAdlar' : null,
    dogru: key(hedef), dogruMetin: ad,
    aciklama: '<b>' + ad + '</b> (' + T.ad + ', ' + bdDereceAdi(T, hedef.s, hedef.a) + '). Çözülüşü: ' + coz.map(function (x) { return bdAd(T, x.s, x.a); }).join(' → ') + '.',
    geriEk: kulakGeri({ porte: { notalar: [adimdanNota(hedef.s, hedef.a)], enAz: 150 }, kaydir: 0, dogru: { etiket: 'Çözülüş', olaylar: cozOl }, ekler: [{ etiket: ad, olaylar: notaOl }] })
  };
}
// Ezginin çizgisi: ezgiyi dinle, üç çizgiden doğrusunu seç (kontur sesten önce akılda kalır: Dowling 1978)
function bdKonturImza(M) { return M.notalar.slice(1).map(function (n, i) { const p = M.notalar[i]; return Math.sign(dkYarim(n.s, n.a) - dkYarim(p.s, p.a)); }).join(','); }
function bdKonturOk(M) { return bdKonturImza(M).split(',').map(function (x) { return x === '1' ? '↗' : x === '-1' ? '↘' : '→'; }).join(''); }
function bdKonturSVG(M) {
  const W = 160, H = 70, n = M.notalar.length;
  const y = M.notalar.map(function (x) { return dkYarim(x.s, x.a); });
  const en = Math.min.apply(null, y), ust = Math.max.apply(null, y), ar = Math.max(4, ust - en);
  const svg = svgEl('svg', { class: 'bdKontur', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
  const P = y.map(function (v, i) { return [14 + i * (W - 28) / Math.max(1, n - 1), H - 12 - (v - en) / ar * (H - 24)]; });
  svg.appendChild(svgEl('polyline', { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  P.forEach(function (p, i) { svg.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: i === 0 ? 5 : 3.8, fill: i === 0 ? 'var(--vurgu)' : 'currentColor' })); });
  return svg;
}
function bqKontur(L) {
  const L2 = Object.assign({}, L, { ritim: null, say: [Math.max(4, L.say[0]), Math.max(4, L.say[1])] });
  const M = dkEzgi(L2);
  const n = M.notalar.length;
  const L3 = Object.assign({}, L2, { say: [n, n] });
  const sec = [{ key: 'd', M: M }], imz = [bdKonturImza(M)];
  for (let d = 0; d < 80 && sec.length < 3; d++) {
    let X = null;
    try { X = dkEzgi(L3); } catch (e) { continue; }
    const im = bdKonturImza(X);
    if (imz.indexOf(im) >= 0) continue;
    imz.push(im); sec.push({ key: 'y' + sec.length, M: X });
  }
  if (sec.length < 2) throw new Error('kontur: şık az');
  const o = { dortluk: L.dortluk };
  return {
    oge: null, kulak: true, tip: 'secim',
    soru: { metin: '👂 Ezginin çizgisi hangisi?', kucuk: true }, alt: n + ' nota · ilk ses ' + dkIlkAd(M) + ' · iniş-çıkışa odaklan',
    dinle: dkDinle(M, o),
    siklar: sec.map(function (x) { return svgSik(x.key, function () { return bdKonturSVG(x.M); }); }),
    dogru: 'd', dogruMetin: bdKonturOk(M),
    aciklama: 'Çalınan: <b>' + dkKisa(M) + '</b> (' + bdKonturOk(M) + ').',
    geriEk: dkGeri(M, o)
  };
}
function bqEksik(L) { const n = L.say[1]; return dqEksik(L, n <= 4 ? 1 : n <= 6 ? 2 : 3); }

// ---------- İKİ SES (birinci tür kontrpuan, Do majör, tek portede) ----------
// Üst ses Mi4–Do5, alt ses Sol3–Fa4; aralıklar üçlü, beşli, altılı, oktav, onlu; koşut ve gizli beşli/oktav yok;
// son: altılıdan oktava (Re–Si → Do–Do’). Üst ses sapı yukarı, alt ses sapı aşağı.
const BD_IKI = { ustMin: 30, ustMax: 35, altMin: 25, altMax: 31 };
const BD_IKI_UYUM = [2, 4, 5, 7, 9];
const BD_IKI_ORNEK = { ust: [35, 33, 32, 33, 34, 35], alt: [28, 29, 30, 28, 29, 28] };   // ders ve tanıtım örneği (üretici kurallarına uyar)
const BD_ARALIK_AD = { 2: 'Üçlü', 4: 'Beşli', 5: 'Altılı', 7: 'Sekizli (oktav)', 9: 'Onlu' };
function bdIkiUyumlu(u, a) {
  const d = u - a;
  if (BD_IKI_UYUM.indexOf(d) < 0) return false;
  return !(d === 4 && bdHarf(a) === 6);   // Si–Fa eksik beşli
}
function bdIkiGecis(pu, pa, u, a) {
  const du = u - pu, da = a - pa, d0 = pu - pa, d1 = u - a;
  if (du === 0 && da === 0) return false;
  if (Math.abs(du) > 2 || Math.abs(da) > 3) return false;
  if ((d1 === 4 || d1 === 7) && d0 === d1) return false;                          // koşut beşli / oktav
  if ((d1 === 4 || d1 === 7) && du * da > 0 && Math.abs(du) > 1) return false;    // gizli beşli / oktav
  if (pu === 34 && u !== 35 && u !== 33) return false;                            // üstte Si: Do’ya ya da La’ya
  if (pa === 27 && a !== 28) return false;                                        // altta Si: Do’ya
  if (u <= pa || a >= pu) return false;                                           // sesler birbirinin yerine geçmesin
  return true;
}
function bdIkiUret(n) {
  n = Math.max(4, n);
  for (let deneme = 0; deneme < 80; deneme++) {
    const bas = rastgele([[35, 28], [32, 28], [30, 28], [35, 28]]);
    const U = [bas[0]], A = [bas[1]];
    const ardisik = function (u, a) {   // aynı aralık üst üste en çok 3
      let k = 1;
      for (let j = U.length - 1; j >= 0 && U[j] - A[j] === u - a; j--) k++;
      return k <= 3;
    };
    const ara = n - 2;
    let adim = 0;
    const dfs = function (i) {
      if (++adim > 4000) return false;
      if (i === ara) return bdIkiGecis(U[i - 1], A[i - 1], 34, 29) && ardisik(34, 29);
      const ad = [];
      for (let u = BD_IKI.ustMin; u <= BD_IKI.ustMax; u++) {
        for (let a = BD_IKI.altMin; a <= BD_IKI.altMax; a++) {
          if (!bdIkiUyumlu(u, a) || !bdIkiGecis(U[i - 1], A[i - 1], u, a) || !ardisik(u, a)) continue;
          const du = u - U[i - 1], da = a - A[i - 1];
          const agirlik = du * da < 0 ? 3 : du * da === 0 ? 2 : 1;   // zıt hareket önde
          ad.push({ u: u, a: a, k: Math.random() * agirlik });
        }
      }
      ad.sort(function (x, y) { return y.k - x.k; });
      for (let j = 0; j < ad.length; j++) {
        U.push(ad[j].u); A.push(ad[j].a);
        if (dfs(i + 1)) return true;
        U.pop(); A.pop();
      }
      return false;
    };
    if (!dfs(1)) continue;
    U.push(34, 35); A.push(29, 28);
    // ezgi çeşitliliği: üst seste en az min(n-2, 4), alt seste en az min(n-2, 3) farklı ses
    const farkli = function (L) { return L.filter(function (x, i) { return L.indexOf(x) === i; }).length; };
    if (farkli(U) < Math.min(n - 2, 4) || farkli(A) < Math.min(n - 2, 3)) continue;
    return { ust: U, alt: A };
  }
  throw new Error('iki ses üretilemedi');
}
function bdIkiOlay(I, dortluk, sesler) {
  const L = [], n = I.ust.length;
  sesler = sesler || ['ust', 'alt'];
  for (let i = 0; i < n; i++) {
    const t = i * dortluk, d = i === n - 1 ? 1.4 : dortluk * 0.95;
    sesler.forEach(function (v) { if (I[v][i] != null) L.push({ hz: dkHz(I[v][i]), t: t, d: d, v: 0.62 }); });
  }
  return L;
}
function bdIkiDinle(I, L) {
  const T = L.ton, ol = bdIkiOlay(I, L.dortluk);
  return kulakDinle([{ olaylar: ol }], { bati: true, kararOlay: [{ hz: dkHz(T.karar), t: 0, d: 1.2 }], kararAd: T.kararAd, oto: kulakArdArda(T.kadans ? [T.kadans, ol, ol] : [ol, ol], 1.1), ara: 1.1 });
}
function bdIkiX(i) { return 76 + i * 44; }
function bdIkiAd(I, v) { return I[v].map(function (s) { return s == null ? '?' : dkAd(s); }).join(' – '); }
// o: { etkilesim, aktif: {ses, i}, renk: {ust: {i: renk}, alt: {}}, soluk: 'ust' | 'alt', bos: true, enAz }
function bdIkiCiz(I, o) {
  o = o || {};
  const n = I.ust.length;
  const W = Math.max(o.enAz || 220, bdIkiX(n - 1) + 40);
  const svg = svgEl('svg', { class: 'porte dikte iki' + (o.etkilesim ? ' etkilesim' : ''), viewBox: o.etkilesim ? '0 4 ' + W + ' 152' : '0 16 ' + W + ' 134', preserveAspectRatio: 'xMidYMid meet', role: 'img' });
  if (o.etkilesim && o.aktif && o.aktif.i >= 0) svg.appendChild(svgEl('rect', { x: bdIkiX(o.aktif.i) - 20, y: 8, width: 40, height: 144, rx: 10, class: 'yerAktif' }));
  for (let i = 0; i < 5; i++) svgCizgi(svg, 0, W, 50 + i * 10);
  svgGlif(svg, GLIF_SOL, 22, 80);
  for (let i = 0; i < n; i++) {
    const x = bdIkiX(i);
    ['ust', 'alt'].forEach(function (v) {
      const s = I[v][i], ust = v === 'ust';
      const g = svgEl('g', { class: 'dkNota' });
      const renk = o.renk && o.renk[v] && o.renk[v][i];
      if (renk) g.setAttribute('style', 'color:' + renk);
      if (o.soluk === v) g.setAttribute('opacity', '.5');
      if (s == null) {
        if (!o.bos) return;
        const ys = notaY(ust ? 34 : 26);
        g.setAttribute('opacity', '.55');
        g.appendChild(svgEl('ellipse', { cx: x, cy: ys, rx: 6.6, ry: 4.9, transform: 'rotate(-20 ' + x + ' ' + ys + ')', fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '3 2' }));
        const t = svgEl('text', { x: x, y: ust ? 28 : 140, 'font-size': 14, 'font-weight': 900, 'text-anchor': 'middle', fill: 'var(--vurgu)' });
        t.textContent = '?'; g.appendChild(t);
        svg.appendChild(g);
        return;
      }
      const y = notaY(s);
      ekCizgiler(g, x, y, null);
      g.appendChild(svgEl('ellipse', { cx: x, cy: y, rx: 6.6, ry: 4.9, transform: 'rotate(-20 ' + x + ' ' + y + ')', fill: 'currentColor', stroke: 'currentColor', 'stroke-width': 1 }));
      if (ust) g.appendChild(svgEl('line', { x1: x + 6, x2: x + 6, y1: y - 1, y2: y - 31, stroke: 'currentColor', 'stroke-width': 1.6 }));
      else g.appendChild(svgEl('line', { x1: x - 6, x2: x - 6, y1: y + 1, y2: y + 31, stroke: 'currentColor', 'stroke-width': 1.6 }));
      svg.appendChild(g);
    });
  }
  svg.appendChild(svgEl('line', { x1: W - 7, x2: W - 7, y1: 50, y2: 90, stroke: 'currentColor', 'stroke-width': 1.2 }));
  svg.appendChild(svgEl('line', { x1: W - 3, x2: W - 3, y1: 50, y2: 90, stroke: 'currentColor', 'stroke-width': 3 }));
  return svg;
}
// İki ses yazıcı. cfg: { I (beklenen), yaz: 'ust' | 'alt' | 'iki', degisince }. İlk sütun verilir.
function bdIkiYazici(cfg) {
  const I = cfg.I, n = I.ust.length;
  const yazilir = { ust: cfg.yaz !== 'alt', alt: cfg.yaz !== 'ust' };
  const N = { ust: I.ust.map(function (s, i) { return yazilir.ust && i > 0 ? null : s; }), alt: I.alt.map(function (s, i) { return yazilir.alt && i > 0 ? null : s; }) };
  const SINIR = { ust: [28, 37], alt: [22, 33] };
  let ses = cfg.yaz === 'alt' ? 'alt' : 'ust';
  const ilkBos = function (v) { return N[v].findIndex(function (x) { return x == null; }); };
  let aktif = ilkBos(ses), kilitli = false, renk = null, basili = false, svg = null;
  const kap = h('div', { class: 'yerlestir dkYazici bdIkiYaz' });
  let segDugme = null;
  if (cfg.yaz === 'iki') {
    segDugme = {};
    const seg = h('div', { class: 'segment bdSesSec' });
    [['ust', '▲ Üst ses'], ['alt', '▼ Alt ses']].forEach(function (x) {
      const b = h('button', { type: 'button' }, x[1]);
      b.onclick = function () { if (kilitli) return; ses = x[0]; const b2 = ilkBos(ses); aktif = b2 >= 0 ? b2 : aktif; ciz(); };
      segDugme[x[0]] = b; seg.appendChild(b);
    });
    kap.appendChild(seg);
  }
  const svgKap = h('div', { class: 'dkPorteKap' });
  const bilgi = h('div', { class: 'yerBilgi' });
  kap.appendChild(svgKap); kap.appendChild(bilgi);
  const sil = h('button', { class: 'dugme ince dkSil', type: 'button' }, '⌫ Sil');
  sil.onclick = function () {
    if (kilitli) return;
    let i = aktif >= 1 && N[ses][aktif] != null ? aktif : -1;
    if (i < 0) for (let j = n - 1; j >= 1; j--) if (N[ses][j] != null) { i = j; break; }
    if (i < 1) return;
    N[ses][i] = null; aktif = i; ciz();
  };
  kap.appendChild(h('div', { class: 'dkAraclar' }, sil));
  function ciz() {
    bosalt(svgKap);
    const R = { ust: {}, alt: {} };
    if (renk) { R.ust = renk.ust || {}; R.alt = renk.alt || {}; }
    else ['ust', 'alt'].forEach(function (v) { if (yazilir[v]) for (let i = 1; i < n; i++) if (N[v][i] != null) R[v][i] = v === ses ? 'var(--secim)' : 'var(--secim2, var(--secim))'; });
    svg = bdIkiCiz(N, { etkilesim: !kilitli, aktif: kilitli ? null : { ses: ses, i: aktif }, renk: R, soluk: kilitli ? null : (cfg.yaz === 'iki' ? (ses === 'ust' ? 'alt' : 'ust') : (cfg.yaz === 'ust' ? 'alt' : 'ust')), bos: !kilitli, enAz: 240 });
    svgKap.appendChild(svg);
    if (!kilitli) bagla();
    if (segDugme) { segDugme.ust.classList.toggle('aktif', ses === 'ust'); segDugme.alt.classList.toggle('aktif', ses === 'alt'); }
    sil.disabled = kilitli || !N[ses].some(function (x, i) { return i > 0 && x != null; });
    if (kilitli) bilgi.textContent = '';
    else {
      const ad = ses === 'ust' ? 'Üst ses' : 'Alt ses';
      const x = aktif >= 0 ? N[ses][aktif] : null;
      bilgi.textContent = aktif >= 1 ? ad + ' · ' + (aktif + 1) + '. nota: ' + (x == null ? 'porteye dokun' : dkAd(x) + ' (sürükleyerek düzelt)') : ad + ': bir sütuna dokun';
    }
    if (cfg.degisince) cfg.degisince();
  }
  function noktadan(e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : null; }
  function isle(e, ilk) {
    if (kilitli) return;
    const p = noktadan(e); if (!p) return;
    if (ilk) {
      let en = 0, ed = 1e9;
      for (let i = 0; i < n; i++) { const dd = Math.abs(p.x - bdIkiX(i)); if (dd < ed) { ed = dd; en = i; } }
      if (en === 0) { toast('İlk sesler verildi'); return; }
      aktif = en;
    }
    if (aktif < 1) return;
    const s = Math.max(SINIR[ses][0], Math.min(SINIR[ses][1], Math.round((ALT_CIZGI_Y - p.y) / 5) + 30));
    if (!ilk && N[ses][aktif] === s) return;
    N[ses][aktif] = s;
    ciz();
  }
  function bagla() {
    svg.addEventListener('pointerdown', function (e) { basili = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} isle(e, true); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (basili) isle(e, false); });
    const birak = function () { if (!basili) return; basili = false; const b = ilkBos(ses); if (b >= 0 && N[ses][aktif] != null) { aktif = b; ciz(); } };
    svg.addEventListener('pointerup', birak);
    svg.addEventListener('pointercancel', birak);
  }
  ciz();
  return {
    el: kap,
    tamamMi: function () { return ['ust', 'alt'].every(function (v) { return !yazilir[v] || N[v].every(function (x) { return x != null; }); }); },
    deger: function () { return { ust: N.ust.slice(), alt: N.alt.slice() }; },
    kilitle: function (r) { kilitli = true; renk = r || null; aktif = -1; ciz(); },
    kur: function (ust, alt) { if (kilitli) return; if (ust && yazilir.ust) ust.forEach(function (s, i) { if (i > 0) N.ust[i] = s; }); if (alt && yazilir.alt) alt.forEach(function (s, i) { if (i > 0) N.alt[i] = s; }); ciz(); }
  };
}
function bdIkiGeri(I, L, yazilanF) {
  return function (q) {
    const kap = h('div', { class: 'kulakGeri' });
    const satir = h('div', { class: 'kulakSatir' });
    const dugmeYap = function (etiket, olaylar) {
      const b = h('button', { class: 'cip kulakParca', type: 'button' }, '🔊 ' + etiket);
      b.onclick = function (e) {
        e.stopPropagation(); otoIptal();
        satir.querySelectorAll('.caliyor').forEach(function (x) { x.classList.remove('caliyor'); });
        b.classList.add('caliyor');
        kulakCal(olaylar, { bitince: function () { b.classList.remove('caliyor'); } });
      };
      satir.appendChild(b);
    };
    dugmeYap('Çalınan', bdIkiOlay(I, L.dortluk));
    const Y = yazilanF ? yazilanF(q) : null;
    if (Y) dugmeYap('Senin yazdığın', bdIkiOlay(Y, L.dortluk));
    dugmeYap('Yalnız üst', bdIkiOlay(I, L.dortluk, ['ust']));
    dugmeYap('Yalnız alt', bdIkiOlay(I, L.dortluk, ['alt']));
    kap.appendChild(satir);
    return kap;
  };
}
function bdIkiSay(L) { return L.ikiSay[0] + Math.floor(Math.random() * (L.ikiSay[1] - L.ikiSay[0] + 1)); }
function bdIkiAciklama(I) { return 'Üst ses: <b>' + bdIkiAd(I, 'ust') + '</b><br>Alt ses: <b>' + bdIkiAd(I, 'alt') + '</b><br><small>Aralıklar: ' + I.ust.map(function (u, i) { return (BD_ARALIK_AD[u - I.alt[i]] || '').replace(' (oktav)', ''); }).join(' · ') + '</small>'; }
// Aralık: iki ses birlikte (kadanstan sonra); üçlü, beşli, altılı ya da oktav
function bqIkiAralik(L) {
  const T = L.ton;
  let a, d;
  for (let k = 0; k < 40; k++) {
    a = 26 + Math.floor(Math.random() * 6); d = rastgele([2, 4, 5, 7]);
    if (bdIkiUyumlu(a + d, a) && a + d <= 36) break;
  }
  const u = a + d;
  const ol = [{ hz: dkHz(a), t: 0, d: 1.7, v: 0.66 }, { hz: dkHz(u), t: 0, d: 1.7, v: 0.66 }];
  const ard = [{ hz: dkHz(a), t: 0, d: 0.8 }, { hz: dkHz(u), t: 0.85, d: 1.2 }];
  return {
    oge: null, kulak: true, tip: 'secim',
    soru: { metin: '👂 İki ses birlikte: hangi aralık?', kucuk: true }, alt: T.ad + ' · iki ses aynı anda çalar',
    dinle: kulakDinle([{ olaylar: ol }], { bati: true, kararOlay: [{ hz: dkHz(T.karar), t: 0, d: 1.2 }], kararAd: T.kararAd, oto: kulakArdArda(T.kadans ? [T.kadans, ol, ol] : [ol, ol], 1.0), ara: 1.0 }),
    siklar: [2, 4, 5, 7].map(function (x) { return { key: 'a' + x, metin: BD_ARALIK_AD[x] }; }), sirali: true,
    dogru: 'a' + d, dogruMetin: BD_ARALIK_AD[d],
    aciklama: '<b>' + dkAd(a) + ' – ' + dkAd(u) + '</b>: ' + BD_ARALIK_AD[d].toLocaleLowerCase('tr') + '. Üçlü ve altılı yumuşak, beşli ve oktav boş (tam) tınlar.',
    geriEk: kulakGeri({ porte: { notalar: [adimdanNota(a), adimdanNota(u)], enAz: 170, etiketler: [dkAd(a), dkAd(u)] }, kaydir: 0, dogru: { etiket: 'Birlikte', olaylar: ol }, ekler: [{ etiket: 'Ardışık', olaylar: ard }] })
  };
}
function bdIkiDegistir(I, yasak) {
  for (let d = 0; d < 60; d++) {
    const v = rastgele(['ust', 'alt']), i = 1 + Math.floor(Math.random() * (I.ust.length - 3));
    const V = { ust: I.ust.slice(), alt: I.alt.slice() };
    V[v][i] += rastgele([-1, 1]);
    const u = V.ust[i], a = V.alt[i];
    if (u > BD_IKI.ustMax + 1 || u < BD_IKI.ustMin - 1 || a < BD_IKI.altMin - 1 || a > BD_IKI.altMax + 1 || u - a < 2) continue;
    if (d < 40 && !bdIkiUyumlu(u, a)) continue;   // önce yine uyumlu bir çeldirici ara
    const im = V.ust.join(',') + '|' + V.alt.join(',');
    if (yasak.indexOf(im) >= 0) continue;
    return { I: V, im: im };
  }
  return null;
}
function bqIkiPorte(L) {
  const I = bdIkiUret(bdIkiSay(L));
  const sec = [{ key: 'd', I: I }], imz = [I.ust.join(',') + '|' + I.alt.join(',')];
  for (let d = 0; d < 10 && sec.length < 3; d++) { const x = bdIkiDegistir(I, imz); if (x) { imz.push(x.im); sec.push({ key: 'y' + sec.length, I: x.I }); } }
  if (sec.length < 2) throw new Error('iki porte: şık az');
  return {
    oge: null, kulak: true, tip: 'secim', ikiI: I,
    soru: { metin: '👂 Duyduğun iki ses hangisi?', kucuk: true }, alt: 'Üst ses sapı yukarı, alt ses sapı aşağı · ' + I.ust.length + ' sütun',
    dinle: bdIkiDinle(I, L),
    siklar: sec.map(function (x) { return svgSik(x.key, function () { return bdIkiCiz(x.I, { enAz: 180 }); }); }),
    dogru: 'd', dogruMetin: 'Üst: ' + bdIkiAd(I, 'ust') + ' · Alt: ' + bdIkiAd(I, 'alt'),
    aciklama: bdIkiAciklama(I),
    geriEk: bdIkiGeri(I, L)
  };
}
function bqIkiYaz(L, yaz) {
  const I = bdIkiUret(bdIkiSay(L));
  const n = I.ust.length;
  const baslik = yaz === 'ust' ? 'Üst sesi yaz' : yaz === 'alt' ? 'Alt sesi yaz' : 'İki sesi de yaz';
  const alt = yaz === 'ust' ? 'Alt ses yazılı; üst sesin ilk notası ' + dkAd(I.ust[0]) : yaz === 'alt' ? 'Üst ses yazılı; alt sesin ilk notası ' + dkAd(I.alt[0]) : 'İlk sütun verildi: ' + dkAd(I.ust[0]) + ' / ' + dkAd(I.alt[0]) + '. Önce üst sesi yaz, sonra alt sesi';
  const q = {
    oge: null, kulak: true, tip: 'ozel', ikiI: I,
    soru: { metin: '👂 ' + baslik + ' · ' + n + ' nota', kucuk: true }, alt: alt,
    dinle: bdIkiDinle(I, L),
    dogruMetin: 'Üst: ' + bdIkiAd(I, 'ust') + ' · Alt: ' + bdIkiAd(I, 'alt'),
    aciklama: bdIkiAciklama(I),
    geriEk: bdIkiGeri(I, L, function (qq) { return qq.ikiDeger || null; })
  };
  q.ozel = {
    karar: (n - 1) * (yaz === 'iki' ? 2 : 1),
    ciz: function (alanEl, veri, qq, kontrol) {
      let bil = null;
      bil = bdIkiYazici({ I: I, yaz: yaz, degisince: function () { kontrol.disabled = !bil || !bil.tamamMi(); } });
      qq.ikiYazici = bil;   // denetim için
      alanEl.appendChild(bil.el);
      kontrol.hidden = false;
      kontrol.disabled = !bil.tamamMi();
      kontrol.textContent = 'Kontrol et';
      kontrol.onclick = function () {
        if (qq.cevaplandi || !bil.tamamMi()) return;
        const Y = bil.deger();
        qq.ikiDeger = Y;
        let dogru = 0, top = 0;
        const R = { ust: {}, alt: {} };
        ['ust', 'alt'].forEach(function (v) {
          if (yaz !== 'iki' && v !== yaz) return;
          for (let i = 1; i < n; i++) { top++; const ok = Y[v][i] === I[v][i]; if (ok) dogru++; R[v][i] = ok ? 'var(--dogru)' : 'var(--yanlis)'; }
        });
        bil.kilitle(R);
        kontrol.hidden = true;
        const oran = top ? dogru / top : 1;
        const sonuc = oran >= 0.999 ? true : (top >= 3 && oran >= 0.6 ? 'yarim' : false);
        const mesaj = sonuc === true ? null : sonuc === 'yarim' ? '≈ ' + dogru + '/' + top + ' nota doğru · yarım kalp' : dogru + '/' + top + ' nota doğru';
        cevapla(sonuc, mesaj, sonuc === true ? null : bdIkiCiz(I, { enAz: 200 }));
      };
    }
  };
  return q;
}

// ---------- SORU TİPLERİ LİSTESİ ----------
// tek: tek sesli alanlarda; iki: iki seste; en: en az ses sayısı; ritim: yalnız tartım seçiliyse
const BD_TIPLER = [
  { id: 'yon', ad: 'Yön', bilgi: 'ikinci ses çıktı mı, indi mi?', tek: true, f: bqYon },
  { id: 'kontur', ad: 'Ezginin çizgisi', bilgi: 'iniş-çıkış çizgisini seç', tek: true, en: 3, f: bqKontur },
  { id: 'derece', ad: 'Hangi nota?', bilgi: 'kadanstan sonra tek ses', tek: true, f: bqDerece },
  { id: 'porte', ad: 'Hangi porte?', bilgi: 'duyduğun ezgiyi seç', tek: true, f: dqPorte },
  { id: 'hata', ad: 'Hatayı bul', bilgi: 'yazılandan farklı nota', tek: true, en: 3, f: dqHata },
  { id: 'eksik', ad: 'Eksik notalar', bilgi: 'boşlukları porteye yaz', tek: true, f: bqEksik },
  { id: 'tam', ad: 'Tam dikte', bilgi: 'bütün ezgiyi porteye yaz', tek: true, f: dqTam },
  { id: 'tartim', ad: 'Tartım diktesi', bilgi: 'yalnız süreleri yaz', tek: true, ritim: true, f: dqTartim },
  { id: 'ikiAralik', ad: 'Aralık (birlikte)', bilgi: 'üçlü, beşli, altılı, oktav', iki: true, f: bqIkiAralik },
  { id: 'ikiPorte', ad: 'Hangi porte?', bilgi: 'iki sesli yazımı seç', iki: true, f: bqIkiPorte },
  { id: 'ikiUst', ad: 'Üst sesi yaz', bilgi: 'alt ses verilir', iki: true, f: function (L) { return bqIkiYaz(L, 'ust'); } },
  { id: 'ikiAlt', ad: 'Alt sesi yaz', bilgi: 'üst ses verilir', iki: true, f: function (L) { return bqIkiYaz(L, 'alt'); } },
  { id: 'ikiTam', ad: 'İkisini yaz', bilgi: 'iki ses birden', iki: true, f: function (L) { return bqIkiYaz(L, 'iki'); } }
];
const BD_TIP = {};
BD_TIPLER.forEach(function (t) { BD_TIP[t.id] = t; });
function bdTipUygun(t, L) {
  if (L.iki) return !!t.iki;
  if (!t.tek) return false;
  if (t.ritim && !L.ritim) return false;
  if (t.en && L.alan.n < t.en) return false;
  return true;
}
function bdSoruUret(L, tip) {
  const T = BD_TIP[tip];
  if (!T || !bdTipUygun(T, L)) return null;
  for (let d = 0; d < 10; d++) {
    try { const q = T.f(L); if (q) { q.bdTip = tip; q.bati = true; return q; } }   // bati: açıklamada Türk müziği sözlüğü bağlanmasın (beşli, aralık)
    catch (e) { if (d === 9) console.warn('Batı dikte sorusu üretilemedi: ' + tip, e); }
  }
  return null;
}
// plan: soru tiplerinin listesi (soru sayısı kadar); Ls: tek L ya da tonlara göre birkaç L. Aynı soru turda iki kez gelmez.
function bdSorular(Ls, plan) {
  const S = [], gorulen = {};
  plan.forEach(function (tip) {
    let q = null;
    for (let d = 0; d < 6; d++) {
      const L = Array.isArray(Ls) ? rastgele(Ls) : Ls;
      const x = bdSoruUret(L, tip);
      if (!x) continue;
      q = x;
      const im = soruImza(x);
      if (!gorulen[im]) { gorulen[im] = true; break; }
    }
    if (q) S.push(q);
  });
  return karistir(S);
}

// ---------- KADEMELİ YOL ----------
const BD_P_TEMEL = ['derece', 'derece', 'kontur', 'porte', 'hata', 'eksik', 'eksik', 'tam', 'tam', 'tam'];
const BD_P_YARIM = ['derece', 'derece', 'porte', 'porte', 'hata', 'hata', 'eksik', 'tam', 'tam', 'tam'];
const BD_KADEMELER = [
  { no: 1, grup: 'Do majör: ses ses oktava', ad: 'Do–Re', alt: 'iki ses, adım adım', ton: 'major', alan: '2', plan: ['derece', 'derece', 'yon', 'yon', 'porte', 'porte', 'eksik', 'tam', 'tam', 'tam'] },
  { no: 2, ad: 'Do–Re–Mi', alt: 'üç ses, adım adım', ton: 'major', alan: '3', plan: ['derece', 'derece', 'yon', 'porte', 'hata', 'eksik', 'eksik', 'tam', 'tam', 'tam'] },
  { no: 3, ad: 'Do–Fa', alt: 'dört ses, bir üçlü sıçrama', ton: 'major', alan: '4', plan: BD_P_TEMEL },
  { no: 4, ad: 'Do–Sol', alt: 'beş ses, Do–Mi–Sol sıçramaları', ton: 'major', alan: '5', plan: BD_P_TEMEL },
  { no: 5, ad: 'Do–La', alt: 'altı ses', ton: 'major', alan: '6', plan: BD_P_TEMEL },
  { no: 6, ad: 'Do–Si', alt: 'yedi ses', ton: 'major', alan: '7', plan: BD_P_TEMEL },
  { no: 7, ad: 'Oktav: Do–Do’', alt: 'sekiz ses', ton: 'major', alan: '8', plan: BD_P_TEMEL },
  { no: 8, ad: 'Oktav: sıçramalı, uzun', alt: 'tonik üçlüsü sıçramaları, 7–9 nota', ton: 'major', alan: 'gen', plan: ['derece', 'kontur', 'porte', 'hata', 'eksik', 'eksik', 'tam', 'tam', 'tam', 'tam'] },
  { no: 9, grup: 'La minör', ad: 'La–Mi', alt: 'minörde beş ses', ton: 'minor', alan: '5', plan: BD_P_TEMEL },
  { no: 10, ad: 'La–La’', alt: 'minörde oktav', ton: 'minor', alan: '8', plan: BD_P_TEMEL },
  { no: 11, grup: 'Yarım sesler', ad: 'Yedenler', alt: 'Fa♯ → Sol, Sol♯ → La', ton: 'karisik', alan: 'y1', plan: BD_P_YARIM },
  { no: 12, ad: 'Diyezler', alt: 'Do♯ Re♯ Fa♯ Sol♯ yukarı çözülür', ton: 'major', alan: 'y2', plan: BD_P_YARIM },
  { no: 13, ad: 'Bemoller', alt: 'Mi♭ La♭ Si♭ aşağı çözülür', ton: 'major', alan: 'y3', plan: BD_P_YARIM },
  { no: 14, ad: 'Karışık', alt: 'diyez ve bemol, iki tonda', ton: 'karisik', alan: 'y4', plan: BD_P_YARIM },
  { no: 15, grup: 'İki ses', ad: 'Üst sesi yaz', alt: 'alt ses verilir', ton: 'major', alan: 'iki', plan: ['ikiAralik', 'ikiAralik', 'ikiAralik', 'ikiPorte', 'ikiPorte', 'ikiUst', 'ikiUst', 'ikiUst', 'ikiUst', 'ikiUst'] },
  { no: 16, ad: 'Alt sesi yaz', alt: 'üst ses verilir; alt ses daha zor duyulur', ton: 'major', alan: 'iki', plan: ['ikiAralik', 'ikiAralik', 'ikiPorte', 'ikiPorte', 'ikiAlt', 'ikiAlt', 'ikiAlt', 'ikiAlt', 'ikiAlt', 'ikiAlt'] },
  { no: 17, ad: 'İkisini yaz', alt: 'iki ses birden', ton: 'major', alan: 'iki', plan: ['ikiPorte', 'ikiAralik', 'ikiUst', 'ikiAlt', 'ikiTam', 'ikiTam', 'ikiTam', 'ikiTam', 'ikiTam', 'ikiTam'] }
];
const BD_ESIK = 8;   // 10 sorudan 8 puan (yarım doğru yarım puan) sonraki kademeyi açar
function bdKayit() {
  const k = kaKayit();
  k.bdikte = k.bdikte || { en: {}, ust: 1, zor: 1 };
  k.bdikte.en = k.bdikte.en || {};
  if (!k.bdikte.ust) k.bdikte.ust = 1;
  return k.bdikte;
}
function bdAcik(no) { return no <= bdKayit().ust; }
function bdKademeL(kd, A) {
  const ortak = { alan: kd.alan, uzunluk: 'oto', tartim: 'yok', kadans: A.bd.kadans !== false, yavas: !!A.bd.yavas };
  if (kd.ton === 'karisik') return [bdL(Object.assign({ ton: 'major' }, ortak)), bdL(Object.assign({ ton: 'minor' }, ortak))];
  return bdL(Object.assign({ ton: kd.ton }, ortak));
}
function bdPuan(r) { return Math.round((r.dogru - 0.5 * (r.yarim || 0)) * 2) / 2; }
function bdPuanMetni(p) { return String(p).replace('.', ','); }

// ---------- TUR ----------
// kaynak: { kademe: no, oto } | { serbest: true }
function bdTur(kaynak) {
  const A = kaDurum();
  bdDurum(A);
  let sorular, etiket, baslik;
  if (kaynak.serbest) {
    const S = A.bd;
    const L = bdL(S);
    const tipler = BD_TIPLER.filter(function (t) { return S.tipler[t.id] && bdTipUygun(t, L); }).map(function (t) { return t.id; });
    if (!tipler.length) { toast('En az bir soru tipi işaretle'); return; }
    const plan = [];
    for (let i = 0; i < 10; i++) plan.push(tipler[i % tipler.length]);
    sorular = bdSorular(L, plan);
    etiket = '🎼 Dikte · serbest';
    baslik = (L.iki ? 'İki ses' : L.ton.ad + ' · ' + L.alan.ad);
  } else {
    const kd = BD_KADEMELER[kaynak.kademe - 1];
    sorular = bdSorular(bdKademeL(kd, A), kd.plan);
    etiket = '🎼 Dikte ' + kd.no;
    baslik = kd.ad;
  }
  modalKapat();
  turBaslat({
    tip: 'antrenman', sorular: sorular, kalp: 0, joker: false, kayit: false, etiket: etiket, ipucuAcik: false,
    bitince: function (r) { bdSonuc(kaynak, r, baslik); }
  });
}
function bdSonuc(kaynak, r, baslik) {
  const puan = bdPuan(r);
  const satirlar = [h('p', null, bdPuanMetni(puan) + ' / ' + r.toplam + ' puan' + (r.yarim ? ' · ' + r.yarim + ' yarım doğru' : ''))];
  const dugmeler = [];
  let mutlu = puan >= BD_ESIK;
  if (kaynak.serbest) {
    dugmeler.push(dugme('Bir tur daha', function () { modalKapat(); bdTur(kaynak); }));
  } else {
    const no = kaynak.kademe, K = bdKayit(), eskiUst = K.ust;
    K.en[no] = Math.max(K.en[no] || 0, puan);
    if (puan >= BD_ESIK && no < BD_KADEMELER.length) K.ust = Math.max(K.ust, no + 1);
    if (kaynak.oto) {
      let y = no;
      if (puan >= 9) y = Math.min(K.ust, no + 1); else if (puan <= 6) y = Math.max(1, no - 1);
      K.zor = y;
      satirlar.push(h('p', { class: 'kucukNot' }, y > no ? '⬆️ Otomatik antrenman bir üst kademeye geçti: ' + y + '.' : y < no ? '⬇️ Bir alt kademede devam: ' + y + '.' : 'Kademe ' + no + '’de devam.'));
    }
    kaydet();
    if (K.ust > eskiUst) satirlar.push(h('p', null, '🔓 Kademe ' + K.ust + ' açıldı: ' + BD_KADEMELER[K.ust - 1].ad));
    else if (puan < BD_ESIK && !bdAcik(no + 1) && no < BD_KADEMELER.length) satirlar.push(h('p', { class: 'kucukNot' }, 'Sonraki kademe için 10 sorudan ' + BD_ESIK + ' puan gerekiyor (yarım doğru yarım puan).'));
    if (kaynak.oto) dugmeler.push(dugme('Bir tur daha', function () { modalKapat(); bdTur({ kademe: bdKayit().zor, oto: true }); }));
    else if (puan >= BD_ESIK && no < BD_KADEMELER.length) {
      dugmeler.push(dugme('Kademe ' + (no + 1) + ' →', function () { modalKapat(); bdTur({ kademe: no + 1 }); }));
      dugmeler.push(dugme('Tekrar', function () { modalKapat(); bdTur(kaynak); }, 'ikincil'));
    } else dugmeler.push(dugme('Tekrar', function () { modalKapat(); bdTur(kaynak); }));
  }
  dugmeler.push(dugme('Kulak eğitimine dön', function () { modalKapat(); turdanCik(false); kulakAraci(); }, 'ikincil'));
  dugmeler.push(dugme('Kapat', function () { modalKapat(); turdanCik(false); }, 'gri'));
  modalAc(h('div', { class: 'sonuc' },
    h('div', { class: 'sonucMaskot', html: bulbulSVG(mutlu ? 'mutlu' : 'anlat') }),
    h('h2', null, '🎼 ' + baslik),
    satirlar, dugmeler), { kapatilamaz: true });
}

// ---------- ARAYÜZ: Araçlar → Kulak eğitimi → Batı müziği ----------
function bdDurum(A) {
  if (!A.bd) A.bd = { sekme: 'yol', ton: 'major', alan: '5', uzunluk: 'oto', tartim: 'yok', kadans: true, yavas: false, tipler: {} };
  BD_TIPLER.forEach(function (t) { if (A.bd.tipler[t.id] === undefined) A.bd.tipler[t.id] = t.id !== 'tartim'; });
  return A.bd;
}
function bdAracCiz(g, A) {
  const S = bdDurum(A);
  const kaydirYok = function () { return { kaydir: 0, ad: '' }; };
  g.appendChild(h('div', { class: 'kaKart bdGiris' },
    h('div', { class: 'kaBaslik' }, h('b', null, '🎼 Ezgi diktesi'), h('span', null, 'Do majör ve La minör')),
    h('p', { class: 'kucukNot' }, 'Do–Re ile başla, ses ses oktava çık; sonra minör, yarım sesler ve iki ses.'),
    h('div', { class: 'kulakSatir' },
      h('button', { type: 'button', class: 'cip', onclick: bdDersAc }, '📖 Nasıl çalışılır?'),
      kaDugme('▶ Kadans: Do', function () { return bdKadansOlay(BD_TONLAR.major); }, kaydirYok),
      kaDugme('▶ La', function () { return bdKadansOlay(BD_TONLAR.minor); }, kaydirYok))));
  const seg = h('div', { class: 'segment' });
  [['yol', 'Kademeli yol'], ['serbest', 'Serbest çalışma']].forEach(function (x) {
    seg.appendChild(h('button', { type: 'button', class: S.sekme === x[0] ? 'aktif' : '', onclick: function () { kulakDur(); S.sekme = x[0]; kulakAraci(); } }, x[1]));
  });
  g.appendChild(seg);
  if (S.sekme === 'serbest') bdSerbestCiz(g, A, S);
  else bdYolCiz(g, A, S);
}
function bdAnahtar(etiket, deger, degisince) {
  return h('label', { class: 'anahtar kaYavas' }, h('input', { type: 'checkbox', checked: !!deger, onchange: function (e) { degisince(e.target.checked); } }), h('span', null, etiket));
}
function bdYolCiz(g, A, S) {
  const K = bdKayit();
  const liste = h('div', { class: 'arKademeler' });
  BD_KADEMELER.forEach(function (kd) {
    if (kd.grup) liste.appendChild(h('div', { class: 'kaGrupAd' }, kd.grup));
    const acik = bdAcik(kd.no), en = K.en[kd.no];
    const gecti = (en != null && en >= BD_ESIK) || K.ust > kd.no;
    liste.appendChild(h('button', { type: 'button', class: 'arKademe' + (acik ? '' : ' kilitli') + (gecti ? ' bitti' : ''), disabled: !acik, onclick: function () { if (acik) bdTur({ kademe: kd.no }); } },
      h('i', null, gecti ? '✓' : acik ? String(kd.no) : '🔒'),
      h('span', null, h('b', null, kd.ad), h('small', null, kd.alt)),
      h('small', { class: 'arEn' }, en != null ? bdPuanMetni(en) + '/10' : '')));
  });
  const ust = K.ust, oto = Math.min(ust, K.zor || 1);
  g.appendChild(h('div', { class: 'kaAntrenman' }, h('h3', null, '🎯 Kademeler'),
    h('p', { class: 'kucukNot' }, 'Her kademe 10 soru; 8 puanla sonraki açılır (yarım doğru yarım puan). Açılan kademe bir daha kilitlenmez. Yanlışlar Tekrar listene girmez.'),
    liste,
    bdAnahtar('🎼 Her ezgiden önce kadans', S.kadans, function (v) { S.kadans = v; }),
    bdAnahtar('🐢 Yavaş çal', S.yavas, function (v) { S.yavas = v; }),
    dugme('▶ Otomatik antrenman (kademe ' + oto + ')', function () { bdTur({ kademe: Math.min(bdKayit().ust, bdKayit().zor || 1), oto: true }); }),
    h('p', { class: 'kucukNot' }, 'Otomatik antrenmanda 9 puanla açık kademeler içinde bir üste çıkarsın, 6 ya da daha azında bir alta inersin.')));
}
function bdSerbestCiz(g, A, S) {
  const alan = BD_ALAN[S.alan] || BD_ALAN['5'];
  const iki = alan.grup === 'doku';
  const L = bdL(S);
  const kutu = h('div', { class: 'kaAntrenman bdSerbest' }, h('h3', null, '🎛️ Serbest çalışma'));
  // Ton
  const tonSeg = h('div', { class: 'segment' });
  [['major', 'Do majör'], ['minor', 'La minör']].forEach(function (x) {
    tonSeg.appendChild(h('button', { type: 'button', class: (iki ? x[0] === 'major' : S.ton === x[0]) ? 'aktif' : '', disabled: iki, onclick: function () { S.ton = x[0]; kulakAraci(); } }, x[1]));
  });
  kutu.appendChild(tonSeg);
  // Ses alanı
  [['sayi', 'Kaç sese kadar?'], ['yarim', 'Yarım sesler (oktav içinde)'], ['doku', 'Doku']].forEach(function (gr) {
    kutu.appendChild(h('div', { class: 'kaGrupAd' }, gr[1]));
    const s = h('div', { class: 'pbIzgara bdAlanlar' });
    BD_ALANLAR.filter(function (a) { return a.grup === gr[0]; }).forEach(function (a) {
      s.appendChild(h('button', { type: 'button', class: 'cip' + (a.id === alan.id ? ' aktif' : ''), 'aria-pressed': a.id === alan.id ? 'true' : 'false', onclick: function () { kulakDur(); S.alan = a.id; kulakAraci(); } }, a.ad));
    });
    kutu.appendChild(s);
  });
  // Seçilen sesler portede
  kutu.appendChild(bdAlanKarti(L));
  // Soru tipleri
  kutu.appendChild(h('div', { class: 'kaGrupAd' }, 'Soru tipleri'));
  const izg = h('div', { class: 'bdTipler' });
  BD_TIPLER.forEach(function (t) {
    if (!bdTipUygun(t, L)) return;
    izg.appendChild(h('label', { class: 'bdTip' },
      h('input', { type: 'checkbox', checked: !!S.tipler[t.id], onchange: function (e) { S.tipler[t.id] = e.target.checked; basla.disabled = !secili(); } }),
      h('span', null, h('b', null, t.ad), h('small', null, t.bilgi))));
  });
  kutu.appendChild(izg);
  const secili = function () { return BD_TIPLER.some(function (t) { return S.tipler[t.id] && bdTipUygun(t, L); }); };
  // Uzunluk, tartım
  kutu.appendChild(h('div', { class: 'kaAyarlar' },
    kaSec(BD_UZUNLUK.map(function (x) { return [x[0], x[0] === 'oto' ? x[1] + ' (' + (iki ? L.ikiSay : L.say).join('–') + ' nota)' : x[1]]; }), S.uzunluk, function (v) { S.uzunluk = v; kulakAraci(); }, 'Uzunluk'),
    iki ? null : kaSec(BD_TARTIM, S.tartim, function (v) { S.tartim = v; if (v !== 'yok') S.tipler.tartim = true; kulakAraci(); }, 'Tartım')));
  kutu.appendChild(bdAnahtar('🎼 Her ezgiden önce kadans', S.kadans, function (v) { S.kadans = v; }));
  kutu.appendChild(bdAnahtar('🐢 Yavaş çal', S.yavas, function (v) { S.yavas = v; }));
  const basla = dugme('▶ 10 soruluk tur', function () { bdTur({ serbest: true }); });
  basla.disabled = !secili();
  kutu.appendChild(basla);
  kutu.appendChild(h('p', { class: 'kucukNot' }, 'Dinleme sınırsız. Serbest turların puanı kademelere sayılmaz.'));
  g.appendChild(kutu);
}
// Seçilen ses alanının portesi ve dinleme düğmeleri
function bdAlanKarti(L) {
  const T = L.ton;
  let notalar, olay;
  if (L.iki) {
    const I = BD_IKI_ORNEK;
    return h('div', { class: 'kaKart' },
      h('div', { class: 'kaBaslik' }, h('b', null, 'İki ses'), h('span', null, 'Do majör · üst sap yukarı, alt sap aşağı')),
      h('div', { class: 'kartPorte' }, bdIkiCiz(I, { enAz: 260 })),
      h('div', { class: 'kulakSatir' },
        kaDugme('▶ Örnek', function () { return bdIkiOlay(I, 0.8); }, function () { return { kaydir: 0, ad: '' }; }),
        kaDugme('▶ Yalnız üst', function () { return bdIkiOlay(I, 0.8, ['ust']); }, function () { return { kaydir: 0, ad: '' }; }),
        kaDugme('▶ Yalnız alt', function () { return bdIkiOlay(I, 0.8, ['alt']); }, function () { return { kaydir: 0, ad: '' }; })),
      h('p', { class: 'kucukNot' }, 'Aralıklar üçlü, beşli, altılı ve oktav; ezgi altılıdan oktava çözülerek biter.'));
  }
  const S = L.ses.kume.map(function (s) { return { s: s, a: null }; });
  const krom = [];
  if (L.kromatik) L.ses.kume.forEach(function (s) { ['#', 'b'].forEach(function (k) { if (L.kromatik[k] && L.kromatik[k].indexOf(bdHarf(s)) >= 0 && L.ses.kume.indexOf(s + (k === '#' ? 1 : -1)) >= 0) krom.push({ s: s, a: k }); }); });
  notalar = S.map(function (x) { return adimdanNota(x.s); });
  olay = S.map(function (x, i) { return { hz: dkHz(x.s), t: i * 0.42, d: i === S.length - 1 ? 1 : 0.46 }; });
  const kromOlay = function () {
    const L2 = [];
    krom.forEach(function (x, i) { const t = i * 1.3, r = x.s + (x.a === '#' ? 1 : -1); L2.push({ hz: dkHz(x.s, x.a), t: t, d: 0.55 }); L2.push({ hz: dkHz(r), t: t + 0.55, d: 0.7 }); });
    return L2;
  };
  return h('div', { class: 'kaKart' },
    h('div', { class: 'kaBaslik' }, h('b', null, T.ad + ' · ' + L.alan.ad), h('span', null, L.ses.kume.map(function (s) { return bdAd(T, s); }).join(' ') + (krom.length ? ' · ' + krom.map(function (x) { return dkAd(x.s, x.a); }).join(' ') : ''))),
    h('div', { class: 'kartPorte' }, porteSVG({ notalar: notalar.concat(krom.map(function (x) { return adimdanNota(x.s, x.a); })), aralik: 30, enAz: 240 })),
    h('div', { class: 'kulakSatir' },
      kaDugme('▶ Sesleri dinle', function () { return olay; }, function () { return { kaydir: 0, ad: '' }; }),
      krom.length ? kaDugme('▶ Yarım sesler ve çözülüşleri', kromOlay, function () { return { kaydir: 0, ad: '' }; }) : null,
      kaDugme('🎯 ' + T.kararAd, function () { return [{ hz: dkHz(T.karar), t: 0, d: 1.2 }]; }, function () { return { kaydir: 0, ad: '' }; })));
}

// ---------- DERS: Nasıl çalışılır? ----------
function bdDersAc() {
  kulakDur();
  modalKapat();
  const ornek = { olcu: null, ton: null, notalar: [{ s: 32, d: 2 }, { s: 31, d: 2, a: '#' }, { s: 32, d: 2 }, { s: 33, d: 2 }, { s: 34, d: 2, a: 'b' }, { s: 33, d: 2 }, { s: 32, d: 2 }] };
  const iki = BD_IKI_ORNEK;
  dersGoster('🎼 Batı dikte', [
    { baslik: 'Dikte dört adımdır', metin: '<p>Ezgiyi <b>duy</b>, <b>aklında tut</b>, <b>anla</b> (sesleri adlandır), <b>yaz</b>. Diktede zorlanmak çoğu zaman yetenek eksikliği değil; bu dört adımdan birinin henüz oturmamasıdır.</p><p><b>Kademeli yol</b> Do–Re ile başlar ve her kademede bir şey ekler: önce sesler, sonra minör, yarım sesler, iki ses. <b>Serbest çalışmada</b> ses alanını, uzunluğu ve soru tiplerini sen seçersin.</p>' },
    { baslik: 'Önce tonu yerleştir', metin: '<p>Her ezgiden önce <b>kadans</b> çalar (I–IV–V–I): tonun durağını kulağına yerleştirir. 🎯 düğmesi durak sesini istediğin an tekrar verir. İlk ses her zaman verilir.</p><p><b>Hangi nota?</b> sorularında kadanstan sonra tek ses çalar; sesi duraktan uzaklığıyla tanı. Cevaptan sonra sesin durağa nasıl çözüldüğünü dinle (Re → Do, Si → Do’).</p>' },
    { baslik: 'Bütünden parçaya', metin: '<p>İlk dinlemede yalnız <b>çizgiyi</b> izle: çıkıyor mu, iniyor mu, nerede sıçrıyor? Sonra ezgiyi 3–4 notalık <b>gruplara</b> böl ve her dinlemede bir grubu hedefle.</p><p>Gruplara ad koy: "Do–Re–Mi yürüyüşü", "Do–Mi–Sol sıçraması". Adı olan grup daha kolay akılda kalır. Dinleme sınırsız, ama önce iki dinlemede yazmayı dene.</p>' },
    { baslik: 'Yarım sesler', cizim: function () {
        return h('div', null, h('div', { class: 'kartPorte' }, dkCiz(ornek, { enAz: 260 })),
          dugme('🔊 Dinle', function () { kulakCal(dkOlaylar(ornek, { dortluk: 0.62 })); }, 'ince'));
      },
      metin: '<p>Yukarı çözülen yarım ses <b>diyezle</b> (Fa♯ → Sol), aşağı çözülen <b>bemolle</b> (Si♭ → La) yazılır. Minörde yeden Sol♯’tir (Sol♯ → La).</p><p>Bir işaret ölçünün sonuna kadar (ölçüsüz ezgide ezginin sonuna kadar) aynı notayı etkiler; doğal sese dönmek için <b>♮</b> yaz. Yazıcıda notayı koyduktan sonra ♯ ♭ ♮ düğmesine dokun.</p>' },
    { baslik: 'İki ses', cizim: function () {
        return h('div', null, h('div', { class: 'kartPorte' }, bdIkiCiz(iki, { enAz: 260 })),
          dugme('🔊 Dinle', function () { kulakCal(bdIkiOlay(iki, 0.8)); }, 'ince'));
      },
      metin: '<p>Üst ses kulağa daha kolay gelir; alt ses daha zor duyulur. Bu yüzden önce alt ses verilip üstü yazılır, sonra tersi, en sonda ikisi birden.</p><p>İki ses arasındaki aralıklar <b>üçlü, altılı</b> (yumuşak) ve <b>beşli, oktav</b> (boş) olur. Ezgi altılıdan oktava çözülerek biter: Re–Si → Do–Do’.</p>' }
  ], function () { ekranAc('ekranAna'); sekmeAc('ogren'); kulakAraci(); }, 'Kulak eğitimine dön', true);
}
// Araçlar'daki "Batı dikte" kutusu: Kulak eğitimini Batı müziği tarafında açar
function batiDikteAraci() { kaDurum().alan = 'bati'; kulakAraci(); }
