// =====================================================
// YENİ MAKAMLAR (0.45 ve sonrası): paket paket eklenen makam üniteleri
// Kaynak: TDV İslâm Ansiklopedisi (Bayatî, Nevâ, Tâhir maddeleri). Makam verisi makam.js'te, durakları asma.js'tedir.
// =====================================================
'use strict';

const MK_NEVA3 = ['beyati', 'neva', 'tahir'];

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

(function () {
  const Y = MK_NEVA3, eski = ['ussak', 'huseyni', 'muhayyer', 'karcigar', 'rast', 'kurdi'];
  const oge = function (L) { return L.map(function (i) { return 'm:' + i; }); };
  const kart = function (L) { return function () { return makamlar(L).map(makamSeyirliKart); }; };
  const S = function (f) { return ykUretici(function () { return f(Y); }); };
  const ikiz = ykUretici(function () { return mkIkizSorusu(Y, eski); });
  const seyir = ykUretici(function () { return mkSeyirTuruSorusu(makamlar(Y)); });
  const T = ['parcaAd', 'gucluDokun', 'makamDonanim', 'makamDiziSec', 'guclu', 'makamKur', 'gucluPorte', 'yeden'];
  const uret = function (yeni, havuz, tipler) { return makamUretici({ havuz: havuz.concat(yeni), yeni: yeni, yeniOran: 0.85, tipler: tipler }); };
  const giris = function () {
    return [{ baslik: 'Aynı dizi, başka yol', metin: '<p>Bu üç makamın dizisini zaten biliyorsun. <b>Beyâtî</b> Uşşak’ın, <b>Neva</b> ve <b>Tahir</b> Hüseyni’nin sesleriyle yürür.</p>' +
      '<p>Onları ayıran şey <b>güçlü</b> ve <b>seyir</b>: ezgi nereden başlıyor, en çok nerede duruyor?</p>' }];
  };
  const u = {
    id: 'mk7', dal: 'makam', no: 0, ad: 'Beyâtî, Neva ve Tahir', kisa: 'Dizisi tanıdık, yolu başka üç makam', ogeler: oge(Y),
    seviyeler: [
      adimSeviye('mk7-a', 'Beyâtî ve Neva', uret(['beyati', 'neva'], eski, T), { yeniOge: oge(['beyati', 'neva']), kartlar: kart(['beyati', 'neva']) }),
      adimSeviye('mk7-b', 'Tahir: Neva’nın inicisi', uret(['tahir'], eski.concat(['beyati', 'neva']), T), { yeniOge: oge(['tahir']), kartlar: kart(['tahir']) }),
      adimSeviye('mk7-ikiz', 'Aynı dizi, hangi makam?', ykKarma([ikiz, ikiz, seyir]), {}),
      adimSeviye('mk7-durak', 'Nerede durur?', ykKarma([S(akPerdeSorusu), S(akTurSorusu), S(skDurak)]), {}),
      { id: 'mk7-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala, diziyi yaz', soruSay: 6, uret: ykKarma([ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(Y)); }), makamUretici({ havuz: Y, tipler: ['diziYaz'] })]) },
      { id: 'mk7-boss', tip: 'boss', yeni: true, ad: 'Ünite finali', soruSay: 12, uret: ykKarma([ikiz, uret(Y, eski, ['gucluDokun', 'makamDonanim', 'guclu', 'makamDiziSec']), S(akPerdeSorusu), ikiz, ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(Y)); }), S(skMakamCizgi)]) }
    ]
  };
  u.giris = giris;
  u.ders = function () { return giris().concat(kart(Y)()); };
  MAKAM_UNITELER.push(u);
  MAKAM_UNITELER.forEach(function (x, j) { x.no = j + 1; });
})();
