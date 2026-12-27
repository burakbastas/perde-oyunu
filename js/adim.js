// =====================================================
// 0.40: ADIM ADIM ÜNİTELER, SEYİR ÜNİTESİ ve EK SEVİYELER
// Çok sayıda yeni öğe öğreten üniteler küçük adımlara bölünür: önce o adımın 2–5 kartı,
// hemen ardından yalnız o öğeleri çalıştıran kısa bir seviye. Sonraki seviyeler eskisi gibi
// hepsini karıştırır. Seviye kimlikleri kalıcıdır; bütün yeni seviyeler `yeni: true` taşır,
// böylece ileride olan oyuncunun yolu kesilmez.
//  · s.yeniOge  → dengeli seçimde öne alınan öğeler (motor.js)
//  · s.kartlar  → seviyeden önce gösterilen kartlar
//  · u.giris    → ünite dersi ilk açılışta yalnız bu kartları gösterir
// =====================================================
'use strict';

function adimSeviye(id, ad, uret, o) { return Object.assign({ id: id, tip: 'seviye', yeni: true, ad: ad, soruSay: 8, uret: uret }, o || {}); }
function adimEtiketle(birimler, seviyeId, yeniOge, kartlar) {
  const s = ykBul(birimler, seviyeId);
  if (!s) { console.warn('Seviye yok: ' + seviyeId); return; }
  if (yeniOge) s.yeniOge = yeniOge;
  if (kartlar) s.kartlar = kartlar;
}
function adimUnite(birimler, id) { return birimler.find(function (u) { return u.id === id; }); }

// ---------- KOMA ----------
(function () {
  const oge = function (L) { return L.map(function (i) { return KM_VERI[i].oge; }); };
  const km1 = adimUnite(KOMA_UNITELER, 'km1'), d1 = km1.ders;   // [nedir, F, B, S, K, T, A]
  km1.giris = function () { return d1().slice(0, 1); };
  adimEtiketle(KOMA_UNITELER, 'km1', oge([0, 1, 4]), function () { const L = d1(); return [L[1], L[2], L[5]]; });
  adimEtiketle(KOMA_UNITELER, 'km3', oge([2, 3]), function () { const L = d1(); return [L[3], L[4]]; });
  ykEkle(KOMA_UNITELER, 'km1', [
    adimSeviye('km-artik', 'Artık İkili eklendi', function (n) {
      // yarısı Artık İkili, yarısı öncekiler; iki üretici de altı aralığı şık olarak kullanır
      const hepsi = [0, 1, 2, 3, 4, 5].map(function (i) { return KM_VERI[i]; });
      const a = Math.ceil(n / 2), L = [];
      for (let i = 0; i < a; i++) {
        let q = null;
        for (let d = 0; d < 60; d++) { q = kmSoru(KM_TUM_G[(i * 2 + 1) % KM_TUM_G.length], hepsi, 1); if (q.oge === KM_VERI[5].oge) break; }
        L.push(q);
      }
      return karistir(L.concat(kmUretici([0, 1, 2, 3, 4, 5], KM_TUM_G)(n - a)));
    }, { yeniOge: oge([5]), kartlar: function () { return [d1()[6]]; } })
  ]);
  adimEtiketle(KOMA_UNITELER, 'km5', oge([5]));

  const km2 = adimUnite(KOMA_UNITELER, 'km2'), d2 = km2.ders;   // [diyez-bemol, F, B, S, K, T, perde adından işaret]
  km2.giris = function () { return d2().slice(0, 1); };
  adimEtiketle(KOMA_UNITELER, 'km6', oge([0, 1]), function () { return d2().slice(1, 3); });
  adimEtiketle(KOMA_UNITELER, 'km7', oge([2, 3]), function () { return d2().slice(3, 5); });
  adimEtiketle(KOMA_UNITELER, 'km8', oge([4]), function () { return d2().slice(5, 6); });
  adimEtiketle(KOMA_UNITELER, 'km-yer', null, function () { return d2().slice(6); });
})();

// ---------- PERDE ----------
(function () {
  const kart = function (adlar, on) { return function () { return (on || []).concat(perdeler(adlar).map(perdeKarti)); }; };
  const adim = function (id, ad, yeni, onceki, zor) {
    return adimSeviye(id, ad, perdeUretici({ havuz: onceki.concat(yeni), yeni: yeni, yeniOran: 0.85, yon: 'karisik', zor: zor }),
      { yeniOge: perdeOgeleri(yeni), kartlar: kart(yeni) });
  };
  const p1 = adimUnite(PERDE_UNITELER, 'p1'), d1 = p1.ders;
  p1.giris = function () { return d1().slice(0, 2); };
  const A1 = ['Rast', 'Dügâh', 'Bûselik', 'Çargâh', 'Neva'], A2 = ['Hüseyni', 'Acem', 'Gerdâniye', 'Muhayyer'];
  const B1 = ['Kaba Çargâh', 'Yegâh', 'Hüseyni Aşiran', 'Acem Aşiran'], B2 = ['Tiz Bûselik', 'Tiz Çargâh'];
  ykEkle(PERDE_UNITELER, 'p1', [
    adim('p1-a', 'Rast’tan Neva’ya: ilk beş perde', A1, [], 0.1),
    adim('p1-b', 'Hüseyni’den Muhayyer’e: dört perde', A2, A1, 0.1)
  ], 'p1-1');
  const uc = adim('p1-c', 'Porte altı ve üstü: Kaba, Tiz, Aşiran', B1.concat(B2), P_ANA, 0.2);
  uc.kartlar = function () { return [d1()[2]].concat(perdeler(B1.concat(B2)).map(perdeKarti)); };
  uc.soruSay = 10;
  ykEkle(PERDE_UNITELER, 'p1', [uc], 'p1-3');
  adimEtiketle(PERDE_UNITELER, 'p1-3', perdeOgeleri(P_TAM_DIGER));

  const p2 = adimUnite(PERDE_UNITELER, 'p2'), d2 = p2.ders;
  // merdiven kartları yeni.js'te dersin sonuna eklenir; adımlı yolda görünmeleri için yerleri burada verilir
  const mdKart = function (i) { return merdivenKartlari()[i]; };
  p2.giris = function () { return [d2()[0], mdKart(0)]; };
  const H1 = ['Nim Hicaz', 'Hicaz', 'Nim Hisar', 'Hisar'], H2 = ['Dik Hisar', 'Nim Zirgüle', 'Zirgüle'];
  const K1 = ['Kürdi', 'Dik Kürdi', 'Segâh'], K2 = ['Sünbüle', 'Nim Şehnaz', 'Şehnaz'];
  ykEkle(PERDE_UNITELER, 'p2', [
    adim('p2-a', 'Hicaz ve Hisar', H1, PAKET[0], 0.3),
    adim('p2-b', 'Dik Hisar ve Zirgüle', H2, PAKET[0].concat(H1), 0.3)
  ], 'p2-1');
  const c = adim('p2-c', 'Kürdi, Dik Kürdi, Segâh', K1, PAKET[0].concat(P2_A), 0.35);
  c.kartlar = function () { return [d2()[1]].concat(perdeler(K1).map(perdeKarti)); };
  ykEkle(PERDE_UNITELER, 'p2', [c, adim('p2-d', 'Sünbüle ve Şehnaz', K2, PAKET[0].concat(P2_A, K1), 0.35)], 'p2-2');
  adimEtiketle(PERDE_UNITELER, 'p2-1', perdeOgeleri(P2_A));
  adimEtiketle(PERDE_UNITELER, 'p2-2', perdeOgeleri(P2_B));
  adimEtiketle(PERDE_UNITELER, 'p2-3', perdeOgeleri(P2_C), kart(P2_C));
  adimEtiketle(PERDE_UNITELER, 'p2-sinif', null, function () { return [mdKart(1)]; });
  adimEtiketle(PERDE_UNITELER, 'p2-yer', null, function () { return [d2()[2]]; });

  const p5 = adimUnite(PERDE_UNITELER, 'p5'), d5 = p5.ders;
  p5.giris = function () { return d5().slice(0, 1); };
  const N1 = ['Dik Bûselik', 'Dik Hicaz', 'Dik Zirgüle', 'Dik Mahur'], N2 = ['Kaba Hicaz', 'Kaba Dik Hicaz', 'Kaba Dik Hisar', 'Dik Geveşt'];
  ykEkle(PERDE_UNITELER, 'p5', [
    adim('p5-a', 'Dik perdeler: Bûselik, Hicaz, Zirgüle, Mahur', N1, paketeKadar(3), 0.55),
    adim('p5-b', 'Pest taraf: Kaba perdeler ve Dik Geveşt', N2, paketeKadar(3).concat(N1), 0.55)
  ], 'p5-1');
})();

// ---------- USUL ----------
(function () {
  const oge = function (L) { return L.map(function (i) { return 'u:' + i; }); };
  const kart = function (L) { return function () { return usuller(L).map(usulKarti); }; };
  const T = ['gorDinleAd', 'hece', 'adNota', 'heceNota', 'notaAd', 'eksik', 'heceDizi', 'dinleAd'];
  const adim = function (id, ad, yeni, onceki, o) {
    return adimSeviye(id, ad, usulUretici(onceki.concat(yeni), T, yeni, 0.85), Object.assign({ yeniOge: oge(yeni), kartlar: kart(yeni) }, o || {}));
  };
  [['u1', ['nimsofyan', 'semai']], ['u2', U_TEMEL], ['u3', U_AKSAK], ['u4', U_UZUN], ['u7', U_EK]].forEach(function (x) { adimUnite(USUL_UNITELER, x[0]).ogeler = oge(x[1]); });
  const giris = function (id, n) { const u = adimUnite(USUL_UNITELER, id), d = u.ders; u.giris = function () { return d().slice(0, n); }; };
  giris('u3', 1); giris('u4', 1); giris('u7', 1);
  ykEkle(USUL_UNITELER, 'u3', [
    adim('u3-a', 'Yedi zamanlılar: Devr-i Hindî, Devr-i Turan', ['devrihindi', 'devrituran'], U_TEMEL),
    adim('u3-b', 'Dokuz zamanlılar: Aksak ve Evfer', ['aksak', 'evfer'], U_TEMEL.concat(['devrihindi', 'devrituran'])),
    adim('u3-c', 'Dokuz zamanlılar: Oynak ve Raks Aksağı', ['oynak', 'raksaksagi'], U_TEMEL.concat(['devrihindi', 'devrituran', 'aksak', 'evfer']))
  ], 'u3-1');
  const U3 = U_TEMEL.concat(U_AKSAK);
  ykEkle(USUL_UNITELER, 'u4', [
    adim('u4-a', 'Yürük Semai ve Düyek', ['yuruksemai', 'duyek'], U3),
    adim('u4-b', 'Müsemmen, Curcuna, Aksak Semai', ['musemmen', 'curcuna', 'aksaksemai'], U3.concat(['yuruksemai', 'duyek']), { soruSay: 10 })
  ], 'u4-1');
  const d4 = adimUnite(USUL_UNITELER, 'u4').ders;
  adimEtiketle(USUL_UNITELER, 'u4-m', null, function () { return [d4()[1]]; });
  ykEkle(USUL_UNITELER, 'u7', [
    adim('u7-a', 'Mürekkeb Nim Sofyan ve Mürekkeb Semai', ['mureknimsofyan', 'mureksemai'], U_TUM),
    adim('u7-b', 'On zamanlılar: Kapalı Curcuna, Lenk Fâhte, Çeng-i Harbî', ['kapalicurcuna', 'lenkfahte', 'cengiharbi'], U_TUM.concat(['mureknimsofyan', 'mureksemai']), { soruSay: 10 })
  ], 'u7-1');
})();

// ---------- DÖRTLÜ-BEŞLİ ----------
(function () {
  const oge = function (L) { return L.map(function (i) { return 'd:' + i; }); };
  const kart = function (L) { return function () { return cesniler(L).map(cesniKarti); }; };
  const T = ['portAd', 'formulAd', 'adFormul', 'adKarar', 'adPort', 'harfDiz'];
  const adim = function (id, ad, yeni, onceki, o) {
    return adimSeviye(id, ad, cesniUretici({ havuz: onceki.concat(yeni), yeni: yeni, yeniOran: 0.85, tipler: T }), Object.assign({ yeniOge: oge(yeni), kartlar: kart(yeni) }, o || {}));
  };
  // Altı dörtlü bir arada: beşlilere geçmeden önce karşılaştırma
  ykEkle(CESNI_UNITELER, 'db3', [adimSeviye('db3-fark', 'Altı dörtlüyü karşılaştır', ykKarma([
    ykUretici(function () { return dbFarkSorusu(D_TEMEL); }), ykUretici(function () { return dbIlkAralikSorusu(D_TEMEL); }), ykUretici(function () { return dbHataSorusu(D_TEMEL); })
  ]), { soruSay: 9 })]);
  const db4 = adimUnite(CESNI_UNITELER, 'db4'), d4 = db4.ders;   // [beşli = dörtlü + T, Hüseyni istisnası, kartlar]
  db4.giris = function () { return d4().slice(0, 1); };
  const B1 = ['b-cargah', 'b-buselik', 'b-kurdi'], B2 = ['b-rast', 'b-huseyni', 'b-hicaz'];
  const b2 = adim('db4-b', 'Rast, Hüseyni, Hicaz beşlileri', B2, D_TEMEL.concat(B1));
  b2.kartlar = function () { return [d4()[1]].concat(cesniler(B2).map(cesniKarti)); };
  ykEkle(CESNI_UNITELER, 'db4', [adim('db4-a', 'Çargâh, Bûselik, Kürdi beşlileri', B1, D_TEMEL), b2], 'db4-1');
  const db5 = adimUnite(CESNI_UNITELER, 'db5'), d5 = db5.ders, TEM = D_TEMEL.concat(B_TEMEL);
  db5.giris = function () { return d5().slice(0, 1); };
  const S1 = ['d-segah', 'b-segah', 'b-huzzam'], S2 = ['d-mustear', 'b-mustear', 'd-saba'], S3 = ['b-nikriz', 'b-ferahnak'];
  ykEkle(CESNI_UNITELER, 'db5', [
    adim('db5-a', 'Segâh ve Hüzzam', S1, TEM),
    adim('db5-b', 'Müstear ve Saba', S2, TEM.concat(S1)),
    adim('db5-c', 'Nikriz ve Ferahnâk', S3, TEM.concat(S1, S2))
  ], 'db5-1');
  ykEkle(CESNI_UNITELER, 'db5', [adimSeviye('db5-fark', 'İleri çeşniler: farkı ve hatayı bul', ykKarma([
    ykUretici(function () { return dbFarkSorusu(C_ILERI.concat(B_TEMEL)); }), ykUretici(function () { return dbHataSorusu(C_ILERI); }), ykUretici(function () { return dbIlkAralikSorusu(C_ILERI); })
  ]), { soruSay: 9 })]);
  [['db5-1', 10], ['db5-2', 10], ['db5-yer', 8], ['db4-1', 8], ['db4-2', 8]].forEach(function (x) { ykBul(CESNI_UNITELER, x[0]).soruSay = x[1]; });
})();
// İlk aralığına göre sınıflandır: kulağın ve gözün ilk yakaladığı fark
function dbIlkAralikSorusu(ids) {
  const gruplar = {};
  cesniler(ids).forEach(function (c) { (gruplar[c.formul[0]] = gruplar[c.formul[0]] || []).push(c); });
  const harfler = Object.keys(gruplar), L = [];
  ykKaristirAl(harfler, 3).forEach(function (x) { L.push(rastgele(gruplar[x])); });
  const kalan = karistir(cesniler(ids).filter(function (c) { return L.indexOf(c) < 0; }));
  while (L.length < 4 && kalan.length) L.push(kalan.pop());
  return { oge: L[0].oge, tip: 'sinif', soru: { metin: 'İlk aralığı hangisi?', kucuk: true }, alt: 'Her çeşniyi ilk iki sesinin arasındaki aralığa koy',
    sinif: { kutular: harfler.slice().sort().map(function (x) { return { key: x, metin: x + ' · ' + HARF_ARALIK_AD[x].replace(/ \(.*/, '') }; }), ogeler: karistir(L).map(function (c) { return { key: c.id, metin: c.ad, dogru: c.formul[0] }; }) },
    dogruMetin: L.map(function (c) { return c.ad + ' → ' + c.formul[0]; }).join(' · '),
    aciklama: L.map(function (c) { return '<b>' + c.ad + '</b>: ' + formulGoster(c.formul); }).join('<br>') };
}

// ---------- MAKAM ----------
(function () {
  const oge = function (L) { return L.map(function (i) { return 'm:' + i; }); };
  const kart = function (L) { return function () { return makamlar(L).map(makamKarti); }; };
  const T1 = ['makamDiziSec', 'gucluDokun', 'kararPorte', 'makamKur', 'yeden', 'guclu', 'karar', 'yedenPorte'];
  const T2 = ['parcaAd', 'gucluDokun', 'makamDiziSec', 'kararPorte', 'makamKur', 'diziMakam', 'guclu', 'yeden'];
  const adim = function (id, ad, yeni, onceki, tipler, o) {
    return adimSeviye(id, ad, makamUretici({ havuz: onceki.concat(yeni), yeni: yeni, yeniOran: 0.85, tipler: tipler || T2 }), Object.assign({ yeniOge: oge(yeni), kartlar: kart(yeni) }, o || {}));
  };
  const M4 = ['cargah', 'rast', 'ussak', 'kurdi'], M6 = M4.concat(['huseyni', 'buselik']);
  // Makam kurma: iki parçayı seçmenin yanına, parçayı ve yerini ayrı ayrı dizen biçim
  [['mk1', M4], ['mk2', M6], ['mk3', MK_ILK10], ['mk4', MK_TUM12]].forEach(function (x) {
    const s = ykBul(MAKAM_UNITELER, x[0] + '-yer'), eski = s.uret;
    s.uret = ykKarma([eski, eski, ykUretici(function () { return mkKurSorusu(x[1]); })]);
  });
  const giris = function (id, n) { const u = adimUnite(MAKAM_UNITELER, id), d = u.ders; u.giris = function () { return d().slice(0, n); }; };
  giris('mk1', 1); giris('mk3', 1); giris('mk6', 1);
  ykEkle(MAKAM_UNITELER, 'mk1', [
    adim('mk1-a', 'Rast ve Çargâh', ['rast', 'cargah'], [], T1),
    adim('mk1-b', 'Uşşak ve Kürdi', ['ussak', 'kurdi'], ['rast', 'cargah'], T1)
  ], 'mk1-1');
  ykEkle(MAKAM_UNITELER, 'mk3', [
    adim('mk3-a', 'Hicaz ve Hümayun', ['hicaz', 'humayun'], M6),
    adim('mk3-b', 'Uzzal ve Zirgüleli Hicaz', ['uzzal', 'zirguleli'], M6.concat(['hicaz', 'humayun']))
  ], 'mk3-1');
  ykEkle(MAKAM_UNITELER, 'mk6', [
    adim('mk6-a', 'İnici ikili: Acemaşiran ve Muhayyer', ['acemasiran', 'muhayyer'], MK_TUM12),
    adim('mk6-b', 'Kürdi dizisinden: Muhayyerkürdi, Acemkürdi', ['muhayyerkurdi', 'acemkurdi'], MK_TUM12.concat(['acemasiran', 'muhayyer']), ['guclu', 'gucluDokun', 'gucluPorte', 'kimlik3', 'makamDonanim', 'makamDiziSec']),
    adim('mk6-c', 'İç içe çeşniler: Saba, Segâh, Hüzzam', ['saba', 'segah', 'huzzam'], MK_TUM12.concat(['acemasiran', 'muhayyer', 'muhayyerkurdi', 'acemkurdi']), null, { soruSay: 10 })
  ], 'mk6-1');
  ykBul(MAKAM_UNITELER, 'mk6-1').soruSay = 10;
  ykBul(MAKAM_UNITELER, 'mk6-boss').soruSay = 14;
})();

// ---------- TÜRK MÜZİĞİ DİKTESİ ----------
// Aksak ve büyük zamanlı usuller Usul 3 ve 4'te öğrenilir; kulaktan tanımaları bu yüzden Dikte 3'te değil burada
ykEkle(TD_UNITELER, 'dk8', [
  adimSeviye('dk8-dinle', '👂 Usulü dinle: 6’dan 9 zamanlıya', tdUsulUretici({ usullu: tdUsullu(['nimsofyan'], {}) }, ['usulDinleHepsi', 'usulZamanHepsi']), { kulak: true })
], 'dk8-1');

// ---------- SEYİR ÜNİTESİ (Makam 5): ezginin dizide izlediği yol ----------
// Makam yalnız diziden ibaret değildir; aynı diziyi kullanan makamları seyir ayırır.
const SEYIR_TARIF = {
  'çıkıcı': 'Karar civarından başlar, güçlüye ve tize doğru yükselir, sonunda karara iner.',
  'inici': 'Tiz bölgeden başlar, aşağı doğru inerek karara varır.',
  'inici-çıkıcı': 'Güçlü civarından başlar, iki yana gezinir, sonunda karara iner.'
};
// Seyir çizgisi: üç yatay bölge (tiz, güçlü, karar) ve ezginin izlediği eğri. sapma: aynı türün farklı çizimleri
function seyirCizgisiSVG(tur, sapma, etiketler) {
  const e = sapma || [0, 0, 0, 0];
  const Y = { 'çıkıcı': [94, 84, 60, 52, 34, 22, 48, 72, 96], 'inici': [22, 30, 18, 40, 56, 50, 70, 84, 96], 'inici-çıkıcı': [58, 44, 62, 76, 54, 30, 50, 74, 96] }[tur];
  const svg = svgEl('svg', { class: 'seyirCizgi', viewBox: '0 0 300 116', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Seyir çizgisi' });
  [[20, 'tiz'], [58, 'güçlü'], [96, 'karar']].forEach(function (b) {
    svg.appendChild(svgEl('line', { x1: 46, x2: 292, y1: b[0], y2: b[0], stroke: 'currentColor', opacity: .28, 'stroke-dasharray': '4 5' }));
    if (etiketler !== false) gYazi(svg, 22, b[0] + 4, b[1], { 'font-size': 11, opacity: .75, 'font-weight': 700 });
  });
  const P = Y.map(function (y, i) { return [56 + i * 28, i === 0 || i === Y.length - 1 ? y : y + (e[i % e.length] || 0)]; });
  let d = 'M ' + P[0].join(' ');
  for (let i = 1; i < P.length; i++) { const mx = (P[i - 1][0] + P[i][0]) / 2; d += ' C ' + mx + ' ' + P[i - 1][1] + ', ' + mx + ' ' + P[i][1] + ', ' + P[i].join(' '); }
  svg.appendChild(svgEl('path', { d: d, fill: 'none', stroke: 'var(--vurgu)', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
  svg.appendChild(svgEl('circle', { cx: P[0][0], cy: P[0][1], r: 6, fill: 'var(--kobalt)' }));
  svg.appendChild(svgEl('circle', { cx: P[8][0], cy: P[8][1], r: 6, fill: 'none', stroke: 'var(--vurgu)', 'stroke-width': 3 }));
  return svg;
}
function seyirSapma() { return [0, 0, 0, 0].map(function () { return Math.round(Math.random() * 12 - 6); }); }
function seyirAciklama(tur) { return '<b>' + tur + '</b> seyir: ' + SEYIR_TARIF[tur]; }
function skCizgidenTur() {
  const t = rastgele(SEYIR_TURLERI), e = seyirSapma();
  return { oge: null, tip: 'secim', soru: { svg: function () { return seyirCizgisiSVG(t, e); } }, alt: 'Mavi nokta başlangıç, halka karar. Bu seyir hangi tür?',
    siklar: SEYIR_TURLERI.map(function (x) { return { key: x, metin: x }; }), dogru: t, dogruMetin: t, ipucu: 'Ezgi hangi bölgeden başlıyor?',
    aciklama: seyirAciklama(t) + '<!--' + e.join() + '-->' };
}
function skTarifCizgi() {
  const t = rastgele(SEYIR_TURLERI);
  return { oge: null, tip: 'secim', soru: { metin: SEYIR_TARIF[t], kucuk: true }, alt: 'Bu anlatıma uyan çizgi hangisi?',
    siklar: SEYIR_TURLERI.map(function (x) { const e = seyirSapma(); return { key: x, genis: true, svg: function () { return seyirCizgisiSVG(x, e); } }; }), dogru: t, dogruMetin: t, aciklama: seyirAciklama(t) };
}
function skMakamCizgi(ids) {
  const m = rastgele(makamlar(ids));
  return { oge: m.oge, yon: 'seyir', tip: 'secim', soru: { metin: m.ad }, alt: 'Bu makamın seyrini hangi çizgi anlatır?',
    siklar: SEYIR_TURLERI.map(function (x) { const e = seyirSapma(); return { key: x, genis: true, svg: function () { return seyirCizgisiSVG(x, e); } }; }), dogru: m.seyir, dogruMetin: m.seyir,
    aciklama: '<b>' + m.ad + '</b> · ' + seyirAciklama(m.seyir) };
}
function skMakamSinif(ids) {
  const g = {};
  makamlar(ids).forEach(function (m) { (g[m.seyir] = g[m.seyir] || []).push(m); });
  const k = Object.keys(g), L = k.map(function (x) { return rastgele(g[x]); });
  const kalan = karistir(makamlar(ids).filter(function (m) { return L.indexOf(m) < 0; }));
  while (L.length < 4) L.push(kalan.pop());
  return { oge: L[0].oge, yon: 'seyir', tip: 'sinif', soru: { metin: 'Her makamı seyrine göre yerleştir', kucuk: true },
    sinif: { kutular: SEYIR_TURLERI.map(function (x) { return { key: x, metin: x }; }), ogeler: karistir(L).map(function (m) { return { key: m.id, metin: m.ad, dogru: m.seyir }; }) },
    dogruMetin: L.map(function (m) { return m.ad + ': ' + m.seyir; }).join(' · '), aciklama: L.map(function (m) { return '<b>' + m.ad + '</b>: ' + m.seyir; }).join('<br>') };
}
// Makamın seyrindeki duraklar: yarım karar ve tam karar perdeleri
function skDurak(ids) {
  const m = rastgele(makamlar(ids)), tam = Math.random() < 0.4, dogru = tam ? m.karar : m.guclu;
  const yanlis = karistir(MAKAM_PERDE_SECENEK.filter(function (x) { return x !== dogru && (tam || !gucluMu(m, x)) && x !== (tam ? m.guclu : m.karar); })).slice(0, 2);
  return ykSecim({ oge: m.oge, yon: tam ? 'karar' : 'guclu', soru: m.ad, kucuk: false, alt: tam ? 'Ezgi hangi perdede tam karar verir?' : 'Ezgi hangi perdede yarım karar yapar?', dogru: dogru, yanlislar: [tam ? m.guclu : m.karar].concat(yanlis),
    aciklama: '<b>' + m.ad + '</b>: yarım karar güçlüde (<b>' + m.guclu + '</b>), tam karar kararda (<b>' + m.karar + '</b>) yapılır.' });
}
// Çizgideki yeri makamın kendi perdesine bağlar: "güçlü" Uşşak'ta Neva, Hüseyni'de Hüseyni
function skCizgiPerde(ids) {
  const m = rastgele(makamlar(ids)), tam = Math.random() < 0.35, dogru = tam ? m.karar : m.guclu, e = seyirSapma();
  const yanlis = karistir(MAKAM_PERDE_SECENEK.filter(function (x) { return x !== dogru && !gucluMu(m, x) && x !== m.karar; })).slice(0, 2);
  const q = ykSecim({ oge: m.oge, yon: tam ? 'karar' : 'guclu', soru: m.ad, kucuk: true, alt: 'Çizgide “' + (tam ? 'karar' : 'güçlü') + '” yazan yer bu makamda hangi perde?', dogru: dogru, yanlislar: [tam ? m.guclu : m.karar].concat(yanlis),
    aciklama: '<b>' + m.ad + '</b>: yarım karar güçlüde (<b>' + m.guclu + '</b>), tam karar kararda (<b>' + m.karar + '</b>) yapılır.' });
  q.soru.svg = function () { return seyirCizgisiSVG(m.seyir, e); };
  return q;
}
function skBolge(ids) {
  const m = rastgele(makamlar(ids));
  const S = { 'çıkıcı': 'Karar (' + m.karar + ') civarından', 'inici': 'Tiz bölgeden', 'inici-çıkıcı': 'Güçlü (' + m.guclu + ') civarından' };
  return ykSecim({ oge: m.oge, yon: 'seyir', soru: m.ad + ' · ' + m.seyir + ' seyir', alt: 'Ezgi nereden başlar?', dogru: S[m.seyir], yanlislar: SEYIR_TURLERI.map(function (t) { return S[t]; }).concat(['Yeden (' + m.yeden + ') civarından']),
    aciklama: '<b>' + m.ad + '</b> · ' + seyirAciklama(m.seyir) });
}
(function () {
  const M = MK_TUM12, tek = function (f) { return ykUretici(function () { return f(M); }); };
  const u = {
    id: 'mks', dal: 'makam', no: 5, ad: 'Seyir: ezginin yolu', kisa: 'Çıkıcı, inici, inici-çıkıcı; yarım karar ve tam karar', ogeler: [],
    seviyeler: [
      adimSeviye('mks-1', 'Üç seyir türü', ykKarma([ykUretici(skCizgidenTur), ykUretici(skTarifCizgi)]), {}),
      adimSeviye('mks-2', 'Hangi makam nasıl yürür?', ykKarma([tek(skMakamSinif), tek(skMakamCizgi)]), {}),
      adimSeviye('mks-3', 'Başlangıç, yarım karar, tam karar', ykKarma([tek(skCizgiPerde), tek(skBolge), tek(skDurak)]), { soruSay: 9 }),
      { id: 'mks-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala', soruSay: 6, uret: ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(M)); }) },
      { id: 'mks-boss', tip: 'boss', yeni: true, ad: 'Seyir finali', soruSay: 10, uret: ykKarma([tek(skMakamSinif), tek(skDurak), tek(skMakamCizgi), ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(M)); }), tek(skBolge)]) }
    ]
  };
  u.ders = function () {
    return [
      { baslik: 'Seyir nedir?', metin: '<p>Bir makamın <b>dizisi</b> hangi sesleri kullandığını, <b>seyri</b> bu sesler arasında <b>nasıl yürüdüğünü</b> anlatır: nereden başlar, nerede dinlenir, nereye varır.</p><p>Aynı diziyi kullanan iki makamı çoğu zaman yalnızca seyirleri ayırır.</p>' },
      { baslik: 'Çıkıcı', cizim: function () { return seyirCizgisiSVG('çıkıcı'); }, metin: '<p>' + SEYIR_TARIF['çıkıcı'] + '</p><p>Örnek: <b>Rast</b>, <b>Uşşak</b>.</p>' },
      { baslik: 'İnici', cizim: function () { return seyirCizgisiSVG('inici'); }, metin: '<p>' + SEYIR_TARIF['inici'] + '</p><p>Bildiğin on iki makamın hiçbiri inici değil. İleride göreceğin <b>Muhayyer</b>, Hüseyni’nin dizisini kullanan inici bir makamdır.</p>' },
      { baslik: 'İnici-çıkıcı', cizim: function () { return seyirCizgisiSVG('inici-çıkıcı'); }, metin: '<p>' + SEYIR_TARIF['inici-çıkıcı'] + '</p><p>Örnek: <b>Hüseyni</b>, <b>Hicaz</b> ailesi, <b>Karcığar</b>, <b>Sûzinâk</b>.</p>' },
      { baslik: 'Kararlar', metin: '<p><b>Yarım karar</b>: ezginin güçlü perdede verdiği uzun soluk.<br><b>Asma karar</b>: yol üstünde başka perdelerde kısa duruşlar.<br><b>Tam karar</b>: ezginin karar perdesinde bitişi.</p>' }
    ];
  };
  const i = MAKAM_UNITELER.findIndex(function (x) { return x.id === 'mk5'; });
  MAKAM_UNITELER.splice(i, 0, u);
  MAKAM_UNITELER.forEach(function (x, j) { x.no = j + 1; });
})();

// ---------- AHENK ----------
(function () {
  const L = function (ids) { return ids.map(function (i) { return AHENK[i]; }); };
  const A = L(['bolahenk', 'sipurde', 'kiz', 'mansur']), B = L(['mustahsen', 'sah', 'davud']);
  const a1 = adimUnite(AHENK_UNITELER, 'a1'), d1 = a1.ders;
  a1.giris = function () { return d1().slice(0, 2); };
  const kart = function (baslik, X, ek) { return function () { return [{ baslik: baslik, metin: ahenkTablosu(X) + (ek || '') }]; }; };
  const k2 = kart('Kalan üç ahenk', B);
  ykEkle(AHENK_UNITELER, 'a1', [
    adimSeviye('a1-a', 'En çok kullanılan dört ahenk', ahenkUretici(A, ['adYeni', 'adKlavye', 'yeniNey', 'boyAd', 'yeniAd', 'klavyeAd', 'adNey', 'adKlavye']), { kartlar: kart('Bolâhenk, Sipürde, Kız, Mansur', A, '<p class="soluk">Halk arasında Kız’a “4 sesten”, Mansur’a “5 sesten”, Sipürde’ye “1 sesten” de denir.</p>') }),
    adimSeviye('a1-b', 'Müstahsen, Şah, Davud', ahenkUretici(A.concat(B), ['adYeni', 'adKlavye', 'yeniNey', 'boyAd', 'yeniAd', 'klavyeAd', 'adNey', 'rastNey'], B), { kartlar: function () { return k2().concat([d1()[3]]); } })
  ], 'a1-1');
})();

// ---------- BATI: YARIM SES ÜNİTESİ ----------
// Tam/büyük/küçük aralıklar yarım ses sayılarak bulunur, donanım "son diyezin yarım ses üstü" diye okunur. Yarım sesin
// kendisi, ♯ ve ♭, bir de majör dizinin sırası bu ünitede klavye üzerinde öğretilir. Bilerek sessizdir (sesi Dikte'de).
const YS_OGE = { kac: 'Yarım ses ve tam ses', isaret: 'Klavyede diyez ve bemol', es: 'Aynı tuşun iki adı', major: 'Majör dizinin sırası' };
const YS_DOGAL = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return [{ h: i, o: 4, a: null }, { h: (i + 1) % 7, o: i === 6 ? 5 : 4, a: null }]; });
// ♯ ya da ♭ ile yazılmış, siyah tuşa düşen on nota (Mi♯, Fa♭ gibi beyaz tuşa düşenler burada sorulmaz)
const YS_SIYAH = [[0, '#'], [1, '#'], [3, '#'], [4, '#'], [5, '#'], [1, 'b'], [2, 'b'], [4, 'b'], [5, 'b'], [6, 'b']].map(function (x) { return { h: x[0], o: 4, a: x[1] }; });
// Harfçe komşu, en az biri işaretli, arası bir ya da iki yarım ses olan ikililer
const YS_ISARETLI = [].concat.apply([], YS_DOGAL.map(function (c) {
  return [['#', null], [null, '#'], ['b', null], [null, 'b']].map(function (a) { return [Object.assign({}, c[0], { a: a[0] }), Object.assign({}, c[1], { a: a[1] })]; });
})).filter(function (c) { const f = ysFark(c); return f === 1 || f === 2; });
function ysFark(c) { return yarimOf(c[1]) - yarimOf(c[0]); }
function ysTus(n) { return yarimOf(n) - 48; }   // klavyedeki yeri: Do4 = 0
function ysCiftAd(c) { return batiAd(c[0], true) + ' – ' + batiAd(c[1], true); }
function ysAralikMetni(f) { return f === 1 ? 'yarım ses' : f === 2 ? 'tam ses (2 yarım ses)' : f + ' yarım ses'; }
function ysCiftAciklama(L) { return L.map(function (c) { return '<b>' + ysCiftAd(c) + '</b>: ' + ysAralikMetni(ysFark(c)); }).join('<br>'); }

function ysKacSorusu() {
  const n = 1 + Math.floor(Math.random() * 4), y = Math.floor(Math.random() * (17 - n));
  return { oge: 'b:y:kac', tip: 'secim', soru: { svg: function () { return klavye({ sabit: true, verilen: [{ y: y }, { y: y + n }] }).el; } }, alt: 'İki sarı tuş arasında kaç yarım ses var?', sirali: true,
    siklar: [1, 2, 3, 4].map(function (x) { return { key: 'n' + x, metin: x === 2 ? '2 (tam ses)' : String(x) }; }), dogru: 'n' + n, dogruMetin: n === 2 ? '2 (tam ses)' : n + ' yarım ses',
    aciklama: 'Soldaki tuştan sağdakine, siyahlar dahil <b>' + n + '</b> adım: ' + ysAralikMetni(n) + '.', ipucu: 'İlk tuşu sayma; siyah tuşları atlamadan sağa doğru say' };
}
// Dört nota çiftinden aranan uzaklıkta olan tek çift
function ysCiftSorusu(ciftler) {
  const f = ciftler === YS_DOGAL || Math.random() < 0.5 ? 1 : 2, dogru = rastgele(ciftler.filter(function (c) { return ysFark(c) === f; }));
  const L = [dogru].concat(karistir(ciftler.filter(function (c) { return ysFark(c) !== f; })).slice(0, 3));
  return { oge: 'b:y:kac', tip: 'secim', soru: { metin: f === 1 ? 'Yarım ses' : 'Tam ses' }, alt: 'Hangi iki notanın arası bu kadar?',
    siklar: L.map(function (c, i) { return { key: 'c' + i, porte: { notalar: c, aralik: 52 } }; }), dogru: 'c0', dogruMetin: ysCiftAd(dogru), aciklama: ysCiftAciklama(L),
    ipucu: 'İşaretsiz notalarda yarım ses yalnız Mi–Fa ve Si–Do arasındadır; işareti buna ekle' };
}
function ysSinifSorusu(ciftler) {
  const yari = karistir(ciftler.filter(function (c) { return ysFark(c) === 1; })).slice(0, 2), tam = karistir(ciftler.filter(function (c) { return ysFark(c) === 2; })).slice(0, 2), L = karistir(yari.concat(tam));
  return { oge: 'b:y:kac', tip: 'sinif', soru: { metin: 'Her çiftin arası ne kadar?', kucuk: true },
    sinif: { kutular: [{ key: 'yarım ses', metin: 'yarım ses' }, { key: 'tam ses', metin: 'tam ses' }], ogeler: L.map(function (c, i) { return { key: 'o' + i, metin: ysCiftAd(c), dogru: ysFark(c) === 1 ? 'yarım ses' : 'tam ses' }; }) },
    dogruMetin: L.map(function (c) { return ysCiftAd(c) + ': ' + (ysFark(c) === 1 ? 'yarım' : 'tam'); }).join(' · '), aciklama: ysCiftAciklama(L) };
}
// Klavyede: verilen beyaz tuştan yarım ya da tam ses öteye dokun
function ysAdimSorusu() {
  const n = { h: Math.floor(Math.random() * 7), o: 4, a: null }, yukari = Math.random() < 0.6, f = Math.random() < 0.5 ? 1 : 2, y = ysTus(n) + (yukari ? f : -f);
  if (y < 0) return ysAdimSorusu();
  const hedef = [].concat(YS_DOGAL.map(function (c) { return c[0]; }), [{ h: 0, o: 5, a: null }, { h: 0, o: 5, a: '#' }], YS_SIYAH.filter(function (x) { return x.a === (yukari ? '#' : 'b'); })).find(function (x) { return ysTus(x) === y; });
  return { oge: 'b:y:kac', tip: 'ozel', soru: { metin: HARF_AD[n.h] + ayrilmaEki(HARF_AD[n.h]) + ' ' + (f === 1 ? 'yarım ses' : 'tam ses') + (yukari ? ' yukarı' : ' aşağı'), kucuk: true }, alt: 'O tuşa dokun',
    klavye: { verilen: [{ y: ysTus(n), etiket: HARF_AD[n.h] }], hedefPc: ((y % 12) + 12) % 12, hedefY: y, hedefEtiket: batiAd(hedef, true), tam: true }, ozel: { karar: 1, ciz: klavyeSoruCiz }, dogruMetin: batiAd(hedef, true),
    aciklama: '<b>' + HARF_AD[n.h] + '</b> tuşundan ' + (f === 1 ? 'bir' : 'iki') + ' tuş ' + (yukari ? 'sağa' : 'sola') + ': <b>' + batiAd(hedef, true) + '</b>. Siyah tuşlar da sayılır.', ipucu: (yukari ? 'Yukarı = sağa' : 'Aşağı = sola') + '; yarım ses bir, tam ses iki tuştur' };
}
function ysIsaretSorusu() {
  const n = rastgele(YS_SIYAH), y = ysTus(n);
  return { oge: 'b:y:isaret', tip: 'ozel', soru: { porte: { notalar: [n], aralik: 60 } }, alt: 'Bu notanın tuşuna dokun',
    klavye: { verilen: [], hedefPc: y, hedefY: y, hedefEtiket: batiAd(n, true) }, ozel: { karar: 1, ciz: klavyeSoruCiz }, dogruMetin: batiAd(n),
    aciklama: '<b>' + batiAd(n) + '</b>: ' + HARF_AD[n.h] + ' tuşunun hemen ' + (n.a === '#' ? 'sağındaki' : 'solundaki') + ' tuş.', ipucu: 'Önce işaretsiz notanın tuşunu bul; diyez sağa, bemol sola bir tuş' };
}
function ysEsSorusu() {
  const n = rastgele(YS_SIYAH), es = YS_SIYAH.find(function (x) { return x !== n && ysTus(x) === ysTus(n); });
  const oteki = YS_SIYAH.filter(function (x) { return x.a === es.a && x !== es; });
  const tuzak = oteki.find(function (x) { return x.h === n.h; });   // aynı harfin öteki işaretlisi (Re♭ için Re♯)
  const dis = (tuzak ? [tuzak] : []).concat(karistir(oteki.filter(function (x) { return x !== tuzak; }))).slice(0, 3);
  return ykSecim({ oge: 'b:y:es', soru: batiAd(n), kucuk: false, alt: 'Klavyede aynı tuşun öteki adı hangisi?', dogru: batiAd(es), yanlislar: dis.map(function (x) { return batiAd(x); }),
    aciklama: '<b>' + batiAd(n) + '</b> ile <b>' + batiAd(es) + '</b> aynı siyah tuştur: ' + HARF_AD[(n.a === '#' ? n : es).h] + ' ile ' + HARF_AD[(n.a === '#' ? es : n).h] + ' arasındaki tuş.', ipucu: 'Tuşu bul, sonra komşu beyaz tuştan adlandır' });
}
// Majör dizi: 3–4. ve 7–8. dereceler arası yarım, ötekiler tam ses
const YS_MAJOR = [2, 2, 1, 2, 2, 2, 1], YS_TONLAR = [-2, -1, 0, 1, 2, 3];
function ysMajorAciklama(D) { return '<b>' + D.map(function (n) { return batiAd(n, true); }).join(' ') + '</b><br>Majör dizinin sırası: tam, tam, <b>yarım</b>, tam, tam, tam, <b>yarım</b>. Yarım sesler 3–4 ve 7–8 arasında.'; }
function ysMajorYerSorusu() {
  const D = majorDizi(rastgele(YS_TONLAR)), sira = function (i) { return (i + 1) + '. ile ' + (i + 2) + '. ses'; }, i = rastgele([2, 6]);
  return Object.assign(ykSecim({ oge: 'b:y:major', soru: '', alt: batiAd(D[0]) + ' majör dizisi. Hangi iki sesin arası yarım ses?', dogru: sira(i), yanlislar: karistir([0, 1, 3, 4, 5]).slice(0, 3).map(sira), aciklama: ysMajorAciklama(D), ipucu: 'Majör dizide iki yarım ses vardır; biri dizinin sonundadır' }),
    { soru: { porte: { notalar: D, aralik: 34, etiketler: D.map(function (x, j) { return String(j + 1); }) } } });
}
function ysMajorEksikSorusu() {
  const D = majorDizi(rastgele(YS_TONLAR)), isaretli = [1, 2, 3, 4, 5, 6].filter(function (j) { return D[j].a; });
  const i = isaretli.length && Math.random() < 0.6 ? rastgele(isaretli) : 1 + Math.floor(Math.random() * 6), n = D[i];
  const yan = [null, '#', 'b'].filter(function (a) { return a !== (n.a || null); }).map(function (a) { return { h: n.h, o: n.o, a: a }; });
  const komsu = [D[i - 1], D[i + 1]].map(function (x) { return { h: x.h, o: x.o, a: x.a ? null : i % 2 ? 'b' : '#' }; }).filter(function (x) { return (yarimOf(x) - yarimOf(n)) % 12 !== 0; });
  return ykSecim({ oge: 'b:y:major', soru: D.map(function (x, j) { return j === i ? '?' : batiAd(x, true); }).join(' '), alt: batiAd(D[0]) + ' majör dizisinde boş yere hangi nota gelir?', dogru: batiAd(n, true),
    yanlislar: yan.concat(komsu).slice(0, 3).map(function (x) { return batiAd(x, true); }), aciklama: ysMajorAciklama(D), ipucu: 'Her harf bir kez geçer. Önceki sesten ' + (YS_MAJOR[i - 1] === 1 ? 'yarım' : 'tam') + ' ses yukarı' });
}
function ysOgeSorusu(k) {
  return rastgele({ kac: [ysKacSorusu, ysAdimSorusu, function () { return ysCiftSorusu(YS_DOGAL); }], isaret: [ysIsaretSorusu], es: [ysEsSorusu], major: [ysMajorYerSorusu, ysMajorEksikSorusu] }[k])();
}
(function () {
  const dogal = function (f) { return ykUretici(function () { return f(YS_DOGAL); }); }, isaretli = function (f) { return ykUretici(function () { return f(YS_ISARETLI); }); };
  const kur = function (n) { return tonUretici(['diziKur'], [-2, -1, 1, 2, 3])(n).map(function (q) { q.oge = 'b:y:major'; q.ipucu = 'Sıra: tam, tam, yarım, tam, tam, tam, yarım'; q.aciklama = ysMajorAciklama(q.yer.beklenen); return q; }); };
  const tus = function (L) { return function () { return klavye({ sabit: true, verilen: L }).el; }; };
  const dizi = function (s) { return function () { const D = majorDizi(s); return h('div', { class: 'kartPorte' }, porteSVG({ notalar: D, aralik: 34, etiketler: D.map(function (n) { return batiAd(n, true); }) })); }; };
  const isaretKartlari = function () {
    return [
      { baslik: 'Diyez ve bemol', cizim: tus([{ y: 5, etiket: 'Fa' }, { y: 6, etiket: 'Fa♯', sinif: 'dogru' }]), metin: '<p><b>Diyez</b> (♯) notayı yarım ses <b>tizleştirir</b>: bir tuş sağa.<br><b>Bemol</b> (♭) yarım ses <b>pestleştirir</b>: bir tuş sola.</p><p>Fa (sarı) → <b>Fa♯</b> (yeşil).</p>' },
      { baslik: 'Bir tuş, iki ad', cizim: tus([{ y: 6, etiket: 'Fa♯ = Sol♭', sinif: 'dogru' }]), metin: '<p>Fa ile Sol arasındaki siyah tuş hem <b>Fa♯</b> hem <b>Sol♭</b>’dür. Hangi adın yazılacağını ezginin tonu belirler.</p><p>Türk müziğinde bu iki yazım aynı perde değildir; burada yalnız piyanodan söz ediyoruz.</p>' }
    ];
  };
  const majorKartlari = function () {
    return [
      { baslik: 'Majör dizi', cizim: dizi(0), metin: '<p>Do’dan Do’ya yalnız beyaz tuşlar: <b>Do majör</b> dizisi. Araları:</p><p>tam, tam, <b>yarım</b>, tam, tam, tam, <b>yarım</b></p><p>Yarım sesler <b>3–4</b> ve <b>7–8</b> arasındadır.</p>' },
      { baslik: 'Başka sesten başlayınca', cizim: dizi(1), metin: '<p>Sıra hiç değişmez. Sol’den başlayınca 7. sesin Sol’e yarım ses yaklaşması gerekir; bu yüzden Fa yerine <b>Fa♯</b> gelir.</p><p>Her harf bir kez kullanılır: Fa♯ yazılır, Sol♭ yazılmaz.</p>' }
    ];
  };
  const u = { id: 'bys', dal: 'bati', no: 0, ad: 'Yarım ses ve tam ses', kisa: 'Klavyede adımlar, diyez ve bemol, majör dizi', ogeler: [], seviyeler: [
    adimSeviye('bys-1', 'Yarım mı, tam mı?', ykKarma([ykUretici(ysKacSorusu), dogal(ysCiftSorusu), ykUretici(ysAdimSorusu), dogal(ysSinifSorusu)])),
    adimSeviye('bys-2', 'Diyez ve bemol', ykKarma([ykUretici(ysIsaretSorusu), ykUretici(ysEsSorusu), isaretli(ysCiftSorusu), ykUretici(ysIsaretSorusu), isaretli(ysSinifSorusu)]), { soruSay: 10, kartlar: isaretKartlari }),
    adimSeviye('bys-3', 'Majör dizinin sırası', ykKarma([ykUretici(ysMajorYerSorusu), ykUretici(ysMajorEksikSorusu)]), { kartlar: majorKartlari }),
    { id: 'bys-yer', tip: 'yer', yeni: true, ad: 'Majör diziyi kur', soruSay: 5, uret: kur },
    { id: 'bys-boss', tip: 'boss', yeni: true, ad: 'Yarım ses finali', soruSay: 10, uret: ykKarma([ykUretici(ysKacSorusu), ykUretici(ysIsaretSorusu), ykUretici(ysMajorEksikSorusu), isaretli(ysCiftSorusu), kur, ykUretici(ysAdimSorusu), ykUretici(ysEsSorusu), ykUretici(ysMajorYerSorusu)]) }
  ] };
  u.giris = function () {
    return [
      { baslik: 'Yarım ses', cizim: tus([{ y: 4, etiket: 'Mi' }, { y: 5, etiket: 'Fa' }]), metin: '<p>Klavyede <b>yan yana iki tuşun</b> arası <b>yarım ses</b>tir. Siyah tuşlar da sayılır. Bir oktavda 12 yarım ses vardır.</p><p><b>Mi–Fa</b> ve <b>Si–Do</b> arasında siyah tuş yoktur: araları yarım ses.</p>' },
      { baslik: 'Tam ses', cizim: tus([{ y: 0, etiket: 'Do' }, { y: 2, etiket: 'Re' }]), metin: '<p>İki yarım ses bir <b>tam ses</b> eder. Do ile Re arasında bir siyah tuş vardır; Do’dan Re’ye <b>iki adım</b> atılır.</p><p>Mi–Fa ve Si–Do dışında komşu notaların hepsinin arası tam sestir.</p>' }
    ];
  };
  u.ders = function () { return u.giris().concat(isaretKartlari(), majorKartlari()); };
  BATI_UNITELER.push(u);   // yeri motor.js'teki BATI_SIRA'da
})();

// ---------- BATI: beşliler çemberi ----------
(function () {
  ykEkle(BATI_UNITELER, 'b10', [
    adimSeviye('b10-2', 'Çember ve donanım birlikte', tonUretici(['cemberDominant', 'donanimMajor', 'cemberAlt', 'ilgiliPorte', 'donanimMinor', 'tonDonanimMajor'], araliktan(-5, 5)), { soruSay: 10 })
  ]);
})();
