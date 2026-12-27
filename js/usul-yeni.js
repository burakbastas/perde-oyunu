// =====================================================
// USUL DALI, 0.50: on iki ile on beş zamanlılar (u8) ve büyük usuller (u9)
// Büyük usuller vuruş vuruş değil, küçük usullerden kurulan parçalar olarak öğretilir. Sesli soru yoktur.
// adim.js'ten sonra, motor.js'ten önce yüklenir.
// =====================================================
'use strict';

// p: parçaların zamanları (4 Sofyan, 6 Yürük Semai, 8 Düyek)
const BUYUK_HAM = [
  ['ciftduyek',  'Çifte Düyek',   [8, 8], 'İki Düyek art arda. 16/4 yazımı daha yaygındır. Zencir’in ilk halkasıdır.'],
  ['fahte',      'Fahte',         [4, 6, 6, 4], 'Ortada iki Yürük Semai, iki yanda birer Sofyan. Daha çok peşrev ve bestelerde kullanılır.'],
  ['cember',     'Çember',        [4, 4, 6, 6, 4], 'Fahte’nin başına bir Sofyan daha eklenmiş gibidir: 4 + 20.'],
  ['devrikebir', 'Devr-i Kebîr',  [6, 4, 4, 6, 4, 4], 'Aynı 14 zamanlık parça iki kez: 6 + 4 + 4. Başta peşrevler olmak üzere kâr ve bestelerde çok kullanılır.'],
  ['muhammes',   'Muhammes',      [4, 4, 4, 4, 4, 4, 4, 4], 'Sekiz Sofyan. Peşrev, kâr ve bestelerde kullanılır.'],
  ['hafif',      'Hafif',         [4, 4, 4, 4, 4, 4, 4, 4], 'O da sekiz Sofyan. Muhammes’ten vuruşlarının dizilişiyle ayrılır; parçaları aynıdır.'],
  ['berefsan',   'Berefşan',      [6, 6, 4, 4, 4, 4, 4], 'İki Yürük Semai ve beş Sofyan. Zencir’in son halkasıdır.']
];
const BUYUK = {};
BUYUK_HAM.forEach(function (r) { BUYUK[r[0]] = { id: r[0], ad: r[1], p: r[2], not: r[3], zaman: r[2].reduce(function (t, x) { return t + x; }, 0) }; });
const BUYUK_ILK = ['ciftduyek', 'fahte', 'cember'], BUYUK_SON = ['devrikebir', 'muhammes', 'hafif', 'berefsan'], BUYUK_TUM = BUYUK_ILK.concat(BUYUK_SON);
const BUYUK_FARKLI = ['fahte', 'cember', 'devrikebir', 'berefsan'];   // parçaları sırasıyla ayırt edilenler
const ZENCIR = ['ciftduyek', 'fahte', 'cember', 'devrikebir', 'berefsan'];
const PARCA_AD = { 2: 'Nim Sofyan', 3: 'Semai', 4: 'Sofyan', 5: 'Türk Aksağı', 6: 'Yürük Semai', 8: 'Düyek' };
const PARCA_RENK = { 2: 'var(--gulkurusu)', 3: 'var(--mercan)', 4: 'var(--turkuaz)', 5: 'var(--mor)', 6: 'var(--safran)', 8: 'var(--kobalt)' };
// “Nim” yarım demektir: [nim adı, zamanı, bütünü]
const NIM_USUL = [['Nim Çember', 12, 'Çember'], ['Nim Evsat', 13, 'Evsat'], ['Nim Hafif', 16, 'Hafif'], ['Nim Berefşan', 16, 'Berefşan'], ['Nim Sakil', 24, 'Sakil'], ['Nim Zencir', 60, 'Zencir']];

// Parça çubuğu: her parça zamanı kadar geniş. o: { gizli: i, renksiz: true, yazi: [parça üstündeki yazılar], genis }
function usulCubukSVG(P, o) {
  o = o || {};
  const W = o.genis || 320, H = o.yazi ? 62 : 44, y = o.yazi ? 20 : 2, top = P.reduce(function (t, x) { return t + x; }, 0), bir = (W - 4) / top;
  const svg = svgEl('svg', { class: 'usulCubuk', viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid meet', role: 'img' });
  let x = 2;
  P.forEach(function (n, i) {
    const w = n * bir, giz = o.gizli === i;
    svg.appendChild(svgEl('rect', { x: x + 1, y: y, width: w - 2, height: 38, rx: 6, fill: giz ? 'none' : (PARCA_RENK[n] || 'var(--kobalt)'), 'fill-opacity': giz ? 1 : .3, stroke: giz ? 'var(--vurgu)' : (PARCA_RENK[n] || 'var(--kobalt)'), 'stroke-width': 1.8, 'stroke-dasharray': giz ? '4 3' : 'none' }));
    gYazi(svg, x + w / 2, y + 25, giz ? '?' : String(n), { 'font-size': 15, 'font-weight': 900 });
    if (o.yazi && o.yazi[i]) gYazi(svg, x + w / 2, 13, o.yazi[i], { 'font-size': 10.5 });
    x += w;
  });
  return svg;
}
function parcaMetni(P) {   // 4 + 4 + 4 yerine “8 Sofyan”: art arda gelen aynı parçalar sayılır
  const L = [];
  P.forEach(function (n) { const s = L[L.length - 1]; if (s && s.n === n) s.k++; else L.push({ n: n, k: 1 }); });
  return L.map(function (x) { return (x.k > 1 ? x.k + ' ' : '') + PARCA_AD[x.n]; }).join(' + ');
}
function buyukAciklama(u) { return '<b>' + u.ad + '</b> (' + u.zaman + ' zaman) = ' + u.p.join(' + ') + '<br>' + parcaMetni(u.p) + '.'; }
function buyukler(L) { return L.map(function (i) { return BUYUK[i]; }); }
function ayniParca(a, b) { return a.p.join() === b.p.join(); }

// ---------- SORULAR ----------
// havuz: şıklarda çıkabilecek, öğretilmiş büyük usuller; azsa bilinen küçük usul adlarıyla tamamlanır
function buyukSoru(tip, ids, havuz) {
  const u = BUYUK[rastgele(tip === 'dizilis' || tip === 'kur' ? ids.filter(function (i) { return BUYUK_FARKLI.indexOf(i) >= 0; }) : ids)];
  const q = { oge: 'u:' + u.id, tip: 'secim', aciklama: buyukAciklama(u), ipucu: 'Parçaların zamanlarını toplayınca usulün zamanı çıkar' };
  if (tip === 'ad') {
    const dis = karistir(buyukler(havuz).filter(function (x) { return x !== u && !ayniParca(x, u); })).map(function (x) { return x.ad; }).concat(karistir(['Aksak Semai', 'Düyek', 'Raksan']));
    q.soru = { svg: function () { return usulCubukSVG(u.p); } }; q.alt = 'Bu parçalar hangi usulü kurar?';
    q.siklar = [u.ad].concat(dis.slice(0, 3)).map(function (x) { return { key: x, metin: x }; }); q.dogru = q.dogruMetin = u.ad;
  } else if (tip === 'dizilis') {
    // Yanlış şıklar: aynı parçaların başka dizilişi. 6+4+6+4+4+4 Devr-i Kebîr için de kabul edildiğinden kullanılmaz
    const gor = {}, dis = []; gor[u.p.join()] = gor['6,4,6,4,4,4'] = 1;
    for (let i = 0; i < 60 && dis.length < 3; i++) { const x = karistir(u.p.slice()), k = x.join(); if (!gor[k]) { gor[k] = 1; dis.push(x); } }
    q.soru = { metin: u.ad }; q.alt = 'Parçalarının sırası hangisi?';
    q.siklar = [svgSik('d', function () { return usulCubukSVG(u.p, { genis: 210 }); })].concat(dis.map(function (P, i) { return svgSik('y' + i, function () { return usulCubukSVG(P, { genis: 210 }); }); }));
    q.dogru = 'd'; q.dogruMetin = u.p.join(' + '); q.ipucu = 'Dört şıkkın toplamı da aynı: ilk parçaya ve altılıların yerine bak';
  } else if (tip === 'eksik') {
    const i = Math.floor(Math.random() * u.p.length);
    q.soru = { metin: u.ad + ' · ' + u.zaman + ' zaman', kucuk: true, svg: function () { return usulCubukSVG(u.p, { gizli: i }); } }; q.alt = 'Soru işaretli yerde hangi küçük usul var?';
    q.siklar = [4, 6, 8, 5].map(function (n) { return { key: String(n), metin: PARCA_AD[n] }; });
    q.dogru = String(u.p[i]); q.dogruMetin = PARCA_AD[u.p[i]]; q.ipucu = 'Görünen parçaları topla, ' + u.zaman + '’e kaç eksik kaldığına bak';
  } else if (tip === 'zaman') {
    q.soru = { metin: u.ad }; q.alt = 'Bu büyük usul kaç zamanlı?';
    q.siklar = [u.zaman].concat(karistir([16, 20, 24, 28, 32].filter(function (z) { return z !== u.zaman; })).slice(0, 3)).map(function (z) { return { key: 'z' + z, metin: z + ' zamanlı' }; });
    q.dogru = 'z' + u.zaman; q.dogruMetin = u.zaman + ' zamanlı'; q.ipucu = 'Parçalarını hatırla ve topla';
  } else if (tip === 'sinif') {
    const L = karistir(benzersiz(karistir(buyukler(havuz)), function (x) { return x.zaman; })).slice(0, 4);
    q.oge = 'u:' + L[0].id; q.tip = 'sinif'; q.soru = { metin: 'Her büyük usul kaç zamanlı?', kucuk: true };
    q.sinif = { kutular: L.map(function (x) { return x.zaman; }).sort(function (a, b) { return a - b; }).map(function (z) { return { key: String(z), metin: z + ' zaman' }; }), ogeler: L.map(function (x) { return { key: x.id, metin: x.ad, dogru: String(x.zaman) }; }) };
    q.dogruMetin = L.map(function (x) { return x.ad + ' ' + x.zaman; }).join(' · '); q.aciklama = L.map(buyukAciklama).join('<br>'); q.ipucu = null;
  } else {
    parcaDizi(q, u.ad + ' · ' + u.zaman + ' zaman', u.p, u.id === 'devrikebir' ? [[6, 4, 6, 4, 4, 4]] : []);
  }
  return q;
}
// Parçalarından kurma: küçük usul taşları sırayla dizilir. baska: aynı usul için kabul edilen öteki dizilişler
function parcaDizi(q, baslik, P, baska) {
  const K = P.map(function (n) { return PARCA_AD[n]; });
  const tas = benzersiz(K.concat(karistir([3, 4, 5, 6, 8].map(function (n) { return PARCA_AD[n]; }))));
  const say = Math.max(4, benzersiz(K).length + 1);
  q.tip = 'dizi'; q.soru = { metin: baslik, kucuk: true }; q.alt = 'Küçük usulleri sırayla diz ve usulü kur';
  q.dizi = { havuz: karistir(tas.slice(0, say)).map(function (x) { const n = Object.keys(PARCA_AD).find(function (k) { return PARCA_AD[k] === x; }); return { key: x, metin: x + ' ' + n }; }), uzunluk: K.length, beklenen: K, tekrarli: true };
  if (baska && baska.length) q.dizi.kabul = [K].concat(baska.map(function (x) { return x.map(function (n) { return PARCA_AD[n]; }); }));
  q.dogruMetin = P.join(' + '); q.ipucu = 'Taşlardaki sayıların toplamı usulün zamanını vermeli';
  return q;
}
// 12-15 zamanlıları parçalarından kur
function onIkiKurSorusu(ids) {
  const u = USUL[rastgele(ids)], P = [];
  u.birlesim.forEach(function (i) { if (i === 'devrihindi') P.push(3, 4); else P.push(USUL[i].zaman); });
  return parcaDizi({ oge: 'u:' + u.id, aciklama: usulAciklama(u) + '<br>' + P.join(' + ') + ' = ' + u.zaman }, u.ad + ' · ' + u.zaman + ' zaman', P);
}
function nimSorusu() {
  const ters = Math.random() < 0.4, x = rastgele(NIM_USUL), z = ters ? x[1] : x[1] * 2;
  const dis = benzersiz(ters ? [x[1] * 2, x[1] + 4, x[1] - 2, x[1] + 2] : [x[1], x[1] * 2 + 4, x[1] * 2 - 4, x[1] * 2 + 8]).filter(function (n) { return n !== z && n !== x[1] * (ters ? 2 : 1); });
  return { oge: null, tip: 'secim', soru: { metin: ters ? x[2] + ' ' + x[1] * 2 + ' zamanlı' : x[0] + ' ' + x[1] + ' zamanlı' }, alt: ters ? x[0] + ' kaç zamanlıdır?' : x[2] + ' kaç zamanlıdır?',
    siklar: [z].concat(karistir(dis).slice(0, 3)).map(function (n) { return { key: 'z' + n, metin: n + ' zamanlı' }; }), dogru: 'z' + z, dogruMetin: z + ' zamanlı',
    aciklama: '“Nim” yarım demektir: <b>' + x[0] + '</b> ' + x[1] + ', <b>' + x[2] + '</b> ' + x[1] * 2 + ' zamanlıdır.', ipucu: '“Nim” ne demekti?' };
}

// ---------- ZENCİR ----------
function zencirCubuk(gizli) {
  return usulCubukSVG(ZENCIR.map(function (i) { return BUYUK[i].zaman; }), { gizli: gizli, yazi: ['1', '2', '3', '4', '5'] });
}
const ZENCIR_ACIK = '<b>Zencir</b>: ' + ZENCIR.map(function (i) { return BUYUK[i].ad + ' ' + BUYUK[i].zaman; }).join(' + ') + ' = 120 zaman.';
function zencirSorusu(tip) {
  const i = Math.floor(Math.random() * 5), u = BUYUK[ZENCIR[i]], q = { oge: 'u:' + u.id, tip: 'secim', aciklama: ZENCIR_ACIK, ipucu: 'Her halka bir öncekinden dört zaman uzundur' };
  const adlar = function (dogru, haric) { return [dogru].concat(karistir(BUYUK_TUM.filter(function (x) { return x !== dogru && x !== haric; })).slice(0, 3)).map(function (x) { return { key: x, metin: BUYUK[x].ad }; }); };
  if (tip === 'halka') {
    q.soru = { svg: function () { return zencirCubuk(i); } }; q.alt = 'Zencir’in eksik halkası hangi usul?';
    q.siklar = adlar(u.id); q.dogru = u.id; q.dogruMetin = u.ad;
  } else if (tip === 'komsu') {
    const ileri = i === 0 || (i < 4 && Math.random() < 0.5), h2 = BUYUK[ZENCIR[i + (ileri ? 1 : -1)]];
    q.oge = 'u:' + h2.id; q.soru = { metin: u.ad }; q.alt = 'Zencir’de bu usulden ' + (ileri ? 'sonra' : 'önce') + ' hangisi gelir?';
    q.siklar = adlar(h2.id, u.id); q.dogru = h2.id; q.dogruMetin = h2.ad;
  } else {
    q.tip = 'dizi'; q.soru = { metin: 'Zencir · 120 zaman', kucuk: true }; q.alt = 'Beş halkayı kısadan uzuna sırayla diz';
    q.dizi = { havuz: karistir(ZENCIR.concat([rastgele(['muhammes', 'hafif'])])).map(function (x) { return { key: x, metin: BUYUK[x].ad }; }), uzunluk: 5, beklenen: ZENCIR.slice(), tekrarli: false };
    q.dogruMetin = ZENCIR.map(function (x) { return BUYUK[x].ad; }).join(' · '); q.ipucu = 'Halkalar 16, 20, 24, 28 ve 32 zamanlı. Taşlardan biri zincirde yok';
  }
  return q;
}
function buyukOgeSorusu(id) { return buyukSoru(rastgele(BUYUK_FARKLI.indexOf(id) >= 0 ? ['ad', 'dizilis', 'zaman', 'kur'] : ['ad', 'zaman']), [id], BUYUK_TUM); }

// ---------- ÜNİTELER ----------
(function () {
  const oge = function (L) { return L.map(function (i) { return 'u:' + i; }); };
  const kart = function (L) { return function () { return usuller(L).map(usulKarti); }; };
  const E = ['lenkfahte', 'cengiharbi', 'aksaksemai', 'oynak'], A = ['frenkcin', 'nimevsat'], B = ['devrirevan', 'raksan'];
  const T = ['notaAd', 'hece', 'adNota', 'zaman', 'heceNota', 'birlesim', 'eksik', 'notaAd'];
  const kur = function (L) { return ykUretici(function () { return onIkiKurSorusu(L); }); };
  const giris8 = function () {
    return [{ baslik: 'On zamandan uzunlar', metin: '<p>Şimdiye kadarki usuller en çok 10 zamanlıydı. Bu ünitede dört usul daha var: <b>Frenkçin</b> (12), <b>Nim Evsat</b> (13), <b>Devr-i Revan</b> (14) ve <b>Raksan</b> (15).</p>' +
      '<p>Uzun usulü ezberlemenin kolay yolu onu <b>parçalarına ayırmaktır</b>. Hepsi bildiğin küçük usullerden kurulur.</p>' },
    { baslik: 'Küçük mü, büyük mü?', metin: '<p>Bu dört usul çoğunlukla <b>küçük usul</b> sayılır; büyük usuller 16 zamandan başlar.</p><p class="soluk">Sınırı 10 zamanda çizen kaynaklar da vardır.</p>' }];
  };
  USUL_UNITELER.push({
    id: 'u8', dal: 'usul', no: 8, ad: 'On iki ile on beş arası', kisa: 'Frenkçin, Nim Evsat, Devr-i Revan, Raksan', ogeler: oge(U_ON2), giris: giris8,
    ders: function () { return giris8().concat(kart(U_ON2)()); },
    seviyeler: [
      adimSeviye('u8-a', 'Frenkçin ve Nim Evsat', usulUretici(E.concat(A), T, A, 0.85), { yeniOge: oge(A), kartlar: kart(A) }),
      adimSeviye('u8-b', 'Devr-i Revan ve Raksan', usulUretici(E.concat(A, B), T, B, 0.85), { yeniOge: oge(B), kartlar: kart(B) }),
      adimSeviye('u8-parca', 'Parçalarından kur', ykKarma([kur(U_ON2), usulUretici(U_ON2, ['birlesim', 'birlesimAd']), kur(U_ON2)])),
      adimSeviye('u8-m', 'Mertebeler', usulUretici(['frenkcin', 'nimevsat', 'devrirevan'], ['mertebeBul', 'birim', 'mertebeAd'], null, 0, E.concat(U_ON2))),
      { id: 'u8-yer', tip: 'yer', yeni: true, ad: 'Usulü vur', soruSay: 4, uret: usulUretici(U_ON2, ['vur']) },
      { id: 'u8-boss', tip: 'boss', yeni: true, ad: 'Ünite finali', soruSay: 12, uret: ykKarma([usulUretici(E.concat(U_ON2), ['notaAd', 'adNota', 'hece', 'eksik', 'heceNota', 'zaman'], U_ON2, 0.85), kur(U_ON2), usulUretici(U_ON2, ['birlesim', 'birlesimAd'])]) }
    ]
  });

  const S = function (tipler, L, H) { return function (n) { const X = []; for (let i = 0; i < n; i++) X.push(buyukSoru(tipler[i % tipler.length], L, H)); return karistir(X); }; };
  const Z = function (tip) { return ykUretici(function () { return zencirSorusu(tip); }); };
  const bKart = function (L) { return function () { return buyukler(L).map(function (u) { return { baslik: u.ad + ' · ' + u.zaman, cizim: function () { return h('div', { class: 'ritimKutu' }, usulCubukSVG(u.p)); }, metin: '<p>' + parcaMetni(u.p) + ' = <b>' + u.zaman + ' zaman</b></p><p>' + u.not + '</p>' }; }); }; };
  const nimKart = function () { return [{ baslik: '“Nim” yarım demek', metin: '<p>Usul adındaki <b>nim</b>, “yarım” anlamına gelir. Nim Çember (12) Çember’in (24), Nim Evsat (13) Evsat’ın (26), Nim Hafif (16) Hafif’in (32) yarısı kadar sürer.</p>' }]; };
  const zKart = function () {
    return [{ baslik: 'Zencir', cizim: function () { return h('div', { class: 'ritimKutu' }, zencirCubuk()); }, metin: '<p><b>Zencir</b> (zincir), beş büyük usulün art arda gelmesiyle kurulur:</p><p>' + ZENCIR.map(function (i) { return '<b>' + BUYUK[i].ad + '</b> ' + BUYUK[i].zaman; }).join('<br>') + '</p><p>Her halka öncekinden <b>dört zaman</b> uzundur. Toplam <b>120 zaman</b>.</p>' }];
  };
  const giris9 = function () {
    return [{ baslik: 'Büyük usul nedir?', cizim: function () { return h('div', { class: 'ritimKutu' }, usulCubukSVG([4, 6, 6, 4])); }, metin: '<p><b>16 ve daha çok zamanlı</b> usullere büyük usul denir. Peşrev, kâr ve beste gibi büyük formlar çoğunlukla bunlarla ölçülür.</p>' +
      '<p>Büyük usul de küçük usullerden kurulur. En çok iki parça geçer: 4 zamanlı <b>Sofyan</b> ve 6 zamanlı <b>Yürük Semai</b>. Çubuktaki her kutu bir parçadır.</p><p class="soluk">Burada usulün iskeletini öğreniyorsun. Vuruşları kudümde ayrıca süslenir; bu süslemeye velvele denir.</p>' }];
  };
  const F = ['fahte', 'cember', 'devrikebir', 'berefsan'];
  USUL_UNITELER.push({
    id: 'u9', dal: 'usul', no: 9, ad: 'Büyük usuller', kisa: 'Çifte Düyek’ten Zencir’e: parçalarından kur', ogeler: oge(BUYUK_TUM), giris: giris9,
    ders: function () { return giris9().concat(bKart(BUYUK_TUM)(), nimKart(), zKart()); },
    seviyeler: [
      adimSeviye('u9-a', 'Çifte Düyek, Fahte, Çember', S(['ad', 'dizilis', 'eksik', 'zaman'], BUYUK_ILK, BUYUK_ILK), { yeniOge: oge(BUYUK_ILK), kartlar: bKart(BUYUK_ILK) }),
      adimSeviye('u9-b', 'Devr-i Kebîr, Muhammes, Hafif, Berefşan', S(['ad', 'eksik', 'dizilis', 'zaman'], BUYUK_SON, BUYUK_TUM), { yeniOge: oge(BUYUK_SON), kartlar: bKart(BUYUK_SON) }),
      adimSeviye('u9-kur', 'Parçalarından kur', S(['kur', 'dizilis', 'kur', 'eksik'], F, BUYUK_TUM)),
      adimSeviye('u9-nim', 'Yarısı ve bütünü', ykKarma([ykUretici(nimSorusu), S(['sinif', 'zaman'], BUYUK_TUM, BUYUK_TUM)]), { kartlar: nimKart }),
      adimSeviye('u9-zencir', 'Zencir bulmacası', ykKarma([Z('halka'), Z('komsu'), Z('kur')]), { soruSay: 9, kartlar: zKart }),
      { id: 'u9-boss', tip: 'boss', yeni: true, ad: 'Büyük usuller finali', soruSay: 12, uret: ykKarma([S(['ad', 'dizilis', 'kur', 'eksik'], BUYUK_TUM, BUYUK_TUM), S(['sinif', 'zaman'], BUYUK_TUM, BUYUK_TUM), Z('halka'), Z('komsu'), ykUretici(nimSorusu)]) }
    ]
  });
})();
