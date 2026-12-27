// =====================================================
// YENİ MAKAMLAR (0.45 ve sonrası): paket paket eklenen makam üniteleri
// Kaynak: TDV İslâm Ansiklopedisi (Bayatî, Nevâ, Tâhir, Müstear, Ferahnâk maddeleri). Makam verisi makam.js'te, durakları asma.js'tedir.
// =====================================================
'use strict';

const MK_NEVA3 = ['beyati', 'neva', 'tahir'], MK_CESNILI3 = ['nikriz', 'mustear', 'ferahnak'];

// Dizisi aynı olan makamları güçlü ve seyir ayırır: portede dizi, yanında ipuçları; şıkların çoğu aynı diziyi kullanır
function mkIkizSorusu(ids, havuz) {
  const L = makamlar(havuz.concat(ids)), m = MAKAM[rastgele(ids)];
  const ikiz = L.filter(function (x) { return x !== m && diziAnahtar(x) === diziAnahtar(m); });
  const dis = karistir(ikiz).concat(karistir(L.filter(function (x) { return x !== m && x.karar === m.karar && ikiz.indexOf(x) < 0; }))).slice(0, 3);
  const g2 = MAKAM_GUCLU2[m.id] || [];
  return { oge: m.oge, yon: 'seyir', tip: 'secim', soru: { metin: 'Güçlü ' + m.guclu + (g2.length ? ' · ikinci güçlü ' + g2[0] : '') + ' · ' + m.seyir + ' seyir', kucuk: true, porte: { notalar: m.dizi, aralik: 33, enAz: 320, kirp: true } },
    alt: 'Diziye, güçlüye ve seyre bak: hangi makam?',
    siklar: [m].concat(dis).map(function (x) { return { key: x.id, metin: x.ad }; }), dogru: m.id, dogruMetin: m.ad,
    ipucu: 'Bu diziyi birden çok makam kullanır; ipucu güçlüde ve seyirde.',
    aciklama: '<b>' + m.ad + '</b>: güçlü ' + m.guclu + ', ' + m.seyir + ' seyir.' + (ikiz.length ? '<br>Aynı diziyi kullananlar: ' + ikiz.map(function (x) { return '<b>' + x.ad + '</b> (güçlü ' + x.guclu + (MAKAM_GUCLU2[x.id] ? ', ikinci ' + MAKAM_GUCLU2[x.id][0] : '') + ', ' + x.seyir + ')'; }).join(', ') + '.' : '') };
}
// Makam kartı, seyriyle birlikte
function makamSeyirliKart(m) {
  const k = makamKarti(m);
  k.metin = k.metin.replace('<p>Donanım:', '<p>Seyir: <b>' + m.seyir + '</b></p><p>Donanım:');
  return k;
}

// İki makamın dizisini ayıran ses: yalnız ilkinde bulunan perde (oktavı sayılmaz)
function mkSesFarkiSorusu(ciftler) {
  const c = rastgele(ciftler), a = MAKAM[c[0]], b = MAKAM[c[1]], mod = function (n) { return komaOf(n) % 53; };
  const B = b.dizi.map(mod), ad = function (n) { return KOMADAN_PERDE[komaOf(n)].ad; };
  const fark = a.dizi.filter(function (n) { return B.indexOf(mod(n)) < 0; }).map(ad), dogru = rastgele(fark);
  return ykSecim({ oge: a.oge, yon: 'dizi', kartMakam: [a.id, b.id], soru: a.ad + ' ile ' + b.ad, kucuk: false, alt: 'Hangi perde yalnız ' + a.ad + ' dizisinde var?', dogru: dogru, yanlislar: ykKaristirAl(benzersiz(b.dizi.map(ad)), 3),
    ipucu: 'İki dizinin seslerini karardan başlayarak karşılaştır',
    aciklama: '<b>' + a.ad + '</b>: ' + a.dizi.map(ad).join(' – ') + '<br><b>' + b.ad + '</b>: ' + b.dizi.map(ad).join(' – ') });
}

(function () {
  const oge = function (L) { return L.map(function (i) { return 'm:' + i; }); };
  const kart = function (L) { return function () { return makamlar(L).map(makamSeyirliKart); }; };
  const uret = function (yeni, havuz, tipler) { return makamUretici({ havuz: havuz.concat(yeni), yeni: yeni, yeniOran: 0.85, tipler: tipler }); };
  const S = function (f, L) { return ykUretici(function () { return f(L); }); };
  const seyir = function (Y) { return ykUretici(function () { return mkSeyirTuruSorusu(makamlar(Y)); }); };
  const sirala = function (Y) { return ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(Y)); }); };
  const durak = function (Y) { return ykKarma([S(akPerdeSorusu, Y), S(akTurSorusu, Y), S(skDurak, Y)]); };
  const yaz = function (Y) { return ykKarma([sirala(Y), makamUretici({ havuz: Y, tipler: ['diziYaz'] })]); };
  const ekle = function (u, Y, giris) {
    u.dal = 'makam'; u.ogeler = oge(Y); u.giris = giris;
    u.ders = function () { return giris().concat(kart(Y)()); };
    MAKAM_UNITELER.push(u);
  };

  // ---- 0.45: Beyâtî, Neva, Tahir ----
  const Y7 = MK_NEVA3, E7 = ['ussak', 'huseyni', 'muhayyer', 'karcigar', 'rast', 'kurdi'];
  const T7 = ['parcaAd', 'gucluDokun', 'makamDonanim', 'makamDiziSec', 'guclu', 'makamKur', 'gucluPorte', 'yeden'];
  const ikiz = ykUretici(function () { return mkIkizSorusu(Y7, E7); });
  ekle({
    id: 'mk7', ad: 'Beyâtî, Neva ve Tahir', kisa: 'Dizisi tanıdık, yolu başka üç makam',
    seviyeler: [
      adimSeviye('mk7-a', 'Beyâtî ve Neva', uret(['beyati', 'neva'], E7, T7), { yeniOge: oge(['beyati', 'neva']), kartlar: kart(['beyati', 'neva']) }),
      adimSeviye('mk7-b', 'Tahir: Neva’nın inicisi', uret(['tahir'], E7.concat(['beyati', 'neva']), T7), { yeniOge: oge(['tahir']), kartlar: kart(['tahir']) }),
      adimSeviye('mk7-ikiz', 'Aynı dizi, hangi makam?', ykKarma([ikiz, ikiz, seyir(Y7)]), {}),
      adimSeviye('mk7-durak', 'Nerede durur?', durak(Y7), {}),
      { id: 'mk7-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala, diziyi yaz', soruSay: 6, uret: yaz(Y7) },
      { id: 'mk7-boss', tip: 'boss', yeni: true, ad: 'Ünite finali', soruSay: 12, uret: ykKarma([ikiz, uret(Y7, E7, ['gucluDokun', 'makamDonanim', 'guclu', 'makamDiziSec']), S(akPerdeSorusu, Y7), ikiz, sirala(Y7), S(skMakamCizgi, Y7)]) }
    ]
  }, Y7, function () {
    return [{ baslik: 'Aynı dizi, başka yol', metin: '<p>Bu üç makamın dizisini zaten biliyorsun. <b>Beyâtî</b> Uşşak’ın, <b>Neva</b> ve <b>Tahir</b> Hüseyni’nin sesleriyle yürür.</p>' +
      '<p>Onları ayıran şey <b>güçlü</b> ve <b>seyir</b>: ezgi nereden başlıyor, en çok nerede duruyor?</p>' }];
  });

  // ---- 0.46: adını çeşnisinden alan üç makam ----
  const Y8 = MK_CESNILI3, E8 = ['rast', 'suzinak', 'hicaz', 'uzzal', 'huseyni', 'segah', 'huzzam'];
  const T8 = ['gucluDokun', 'makamDonanim', 'makamDiziSec', 'kararPorte', 'diziMakam', 'guclu', 'donanimMakam', 'yeden'];
  const fark = ykUretici(function () { return mkSesFarkiSorusu([['nikriz', 'rast'], ['mustear', 'segah'], ['ferahnak', 'rast'], ['nikriz', 'suzinak']]); });
  ekle({
    id: 'mk8', ad: 'Nikriz, Müstear ve Ferahnâk', kisa: 'Adını çeşnisinden alan üç makam',
    seviyeler: [
      adimSeviye('mk8-a', 'Nikriz', uret(['nikriz'], E8, T8), { yeniOge: oge(['nikriz']), kartlar: kart(['nikriz']) }),
      adimSeviye('mk8-b', 'Müstear ve Ferahnâk', uret(['mustear', 'ferahnak'], E8.concat(['nikriz']), T8), { yeniOge: oge(['mustear', 'ferahnak']), kartlar: kart(['mustear', 'ferahnak']) }),
      adimSeviye('mk8-ses', 'Hangi ses ayırır?', ykKarma([fark, seyir(Y8), fark, uret(Y8, E8, ['diziMakam', 'karar'])]), {}),
      adimSeviye('mk8-durak', 'Nerede durur?', durak(Y8), {}),
      { id: 'mk8-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala, diziyi yaz', soruSay: 6, uret: yaz(Y8) },
      { id: 'mk8-boss', tip: 'boss', yeni: true, ad: 'Ünite finali', soruSay: 12, uret: ykKarma([fark, uret(Y8, E8, ['gucluDokun', 'makamDonanim', 'kararPorte', 'makamDiziSec', 'diziMakam']), S(akPerdeSorusu, Y8), uret(Y8, E8, ['guclu', 'yeden', 'donanimMakam']), sirala(Y8), S(skMakamCizgi, Y8)]) }
    ]
  }, Y8, function () {
    return [{ baslik: 'Adını çeşnisinden alan makamlar', metin: '<p>Nikriz, Müstear ve Ferahnâk beşlilerini Dörtlü-Beşli dalında görmüştün. Şimdi bu çeşnilerin adını taşıyan makamlara bakıyoruz.</p>' +
      '<p>Üçünün kararı başka perdededir: <b>Nikriz</b> Rast’ta, <b>Müstear</b> Segâh’ta, <b>Ferahnâk</b> Irak’ta karar verir.</p>' }];
  });

  MAKAM_UNITELER.forEach(function (x, j) { x.no = j + 1; });
})();
