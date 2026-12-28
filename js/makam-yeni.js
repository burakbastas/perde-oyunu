// =====================================================
// YENİ MAKAMLAR (0.45 ve sonrası): paket paket eklenen makam üniteleri
// Kaynak: TDV İslâm Ansiklopedisi (Bayatî, Nevâ, Tâhir, Müstear, Ferahnâk, Acem, Şehnaz, Eviç, Bestenigâr, Şedaraban, Sûzidil, Evc-ârâ maddeleri). Makam verisi makam.js'te, durakları asma.js'tedir.
// =====================================================
'use strict';

const MK_NEVA3 = ['beyati', 'neva', 'tahir'], MK_CESNILI3 = ['nikriz', 'mustear', 'ferahnak'], MK_BOLUMLU4 = ['acem', 'sehnaz', 'evic', 'bestenigar'], MK_ZIRGULE4 = ['zsuzinak', 'sedaraban', 'suzidil', 'evcara'];
const MK_BOLUM8 = MK_BOLUMLU4.concat(['acemkurdi', 'acemasiran', 'muhayyerkurdi', 'ferahnak']);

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

// ---- Bölümlü makamlar (0.47) ----
function bolumAciklama(m) { return '<b>' + m.ad + '</b>: ' + bolumMetni(m) + '. Karar ' + m.karar + ', güçlü ' + m.guclu + ', ' + m.seyir + ' seyir.'; }
function bolumImza(b) { return b.notalar.map(komaOf).join(); }
// Bu makamda bulunmayan bölümler. havuz: buraya kadar öğrenilen bölümlü makamlar
function bolumCeldirici(m, sayi, havuz) {
  const L = benzersiz(havuz.reduce(function (a, id) { return a.concat(MAKAM_BOLUM[id]); }, []), bolumImza), kendi = MAKAM_BOLUM[m.id].map(bolumImza);
  return karistir(L.filter(function (b) { return kendi.indexOf(bolumImza(b)) < 0; })).slice(0, sayi);
}
// Makamı bölümlerinden kur: tizden başlar, karar bölümüyle biter
function mkBolumKurSorusu(ids, havuz) {
  const m = MAKAM[rastgele(ids)], B = MAKAM_BOLUM[m.id], key = function (b) { return b.ad; };
  return { oge: m.oge, yon: 'dizi', tip: 'dizi', soru: { metin: m.ad }, alt: 'Bölümlerinden kur: tizden başla, karar bölümüyle bitir',
    dizi: { havuz: karistir(B.concat(bolumCeldirici(m, B.length > 3 ? 2 : 3, havuz))).map(function (b) { return { key: key(b), metin: b.ad }; }), uzunluk: B.length, beklenen: B.map(key), genis: true },
    dogruMetin: B.map(key).join(', sonra '), ipucu: 'Karar perdesi ' + m.karar + ': son bölüm orada biter', aciklama: bolumAciklama(m) };
}
// Bölümlerden makam: şıklarda önce öteki bölümlü makamlar, sonra bölümlerde adı geçen makamlar
function mkBolumMakamSorusu(ids, havuz) {
  const m = MAKAM[rastgele(ids)], metin = MAKAM_BOLUM[m.id].map(function (b) { return b.ad; }).join(', sonra ');
  const adli = MAKAMLAR.filter(function (x) { return x !== m && !MAKAM_BOLUM[x.id] && metin.indexOf(x.ad + ' dizisi') >= 0; })
    .filter(function (x, i, A) { return !A.some(function (y) { return y !== x && y.ad.slice(-x.ad.length - 1) === ' ' + x.ad; }); });   // “Zirgüleli Hicaz dizisi” Hicaz sayılmaz
  const bolumlu = karistir(havuz.filter(function (id) { return id !== m.id; })).map(function (id) { return MAKAM[id]; });
  return ykSecim({ oge: m.oge, yon: 'dizi', soru: metin, alt: 'Bu bölümler hangi makamı verir?', dogru: m.ad, yanlislar: karistir(adli).slice(0, 1).concat(bolumlu).slice(0, 3).map(function (x) { return x.ad; }),
    ipucu: 'Son bölüm kararın yerini, ilk bölüm ezginin nereden başladığını söyler', aciklama: bolumAciklama(m) });
}
// Portedeki bölümün adı: çeşniyi ve yerini birlikte okutur
function mkBolumPorteSorusu(ids, havuz) {
  const m = MAKAM[rastgele(ids)], b = rastgele(MAKAM_BOLUM[m.id]);
  const dis = karistir(MAKAM_BOLUM[m.id].concat(bolumCeldirici(m, 6, havuz)).filter(function (x) { return x !== b && x.notalar.length === b.notalar.length; }));
  const dolgu = bolumCeldirici(m, 9, havuz).concat(MAKAM_BOLUM[m.id]).filter(function (x) { return x !== b && dis.indexOf(x) < 0; });
  const q = ykSecim({ oge: m.oge, yon: 'dizi', soru: m.ad, alt: 'Portede bu makamın bir bölümü var. Hangisi?', dogru: b.ad, yanlislar: dis.concat(dolgu).slice(0, 3).map(function (x) { return x.ad; }),
    ipucu: 'Önce ilk sesin perdesini, sonra aralıkları oku', aciklama: bolumAciklama(m) });
  q.soru.porte = { notalar: b.notalar, aralik: b.notalar.length > 5 ? 33 : 40, enAz: b.notalar.length > 5 ? 320 : 240 };
  return q;
}
function bolumKarti(m) {
  return { baslik: m.ad + ': bölüm bölüm', cizim: function () {
    return h('div', null, MAKAM_BOLUM[m.id].map(function (b, i) { return h('div', { class: 'hkMakam' }, h('div', { class: 'hkEtiket' }, (i + 1) + '. ' + b.ad), hkPorte({ notalar: b.notalar, aralik: 33, enAz: 320 })); }));
  }, metin: '<p>Ezgi ' + (m.seyir === 'inici' ? 'tizden başlar, bu sırayla iner' : 'bu sırayla yürür') + ' ve <b>' + m.karar + '</b>’' + (perdeDe(m.karar).split('’')[1]) + ' karar verir.</p>' };
}

// ---- Zirgüleli Hicaz dizisinin göçürülmüşleri (0.48) ----
const MK_ZIRGULE_AILE = ['zirguleli', 'hicazkar'].concat(MK_ZIRGULE4);
function zirguleAciklama() { return 'Zirgüleli Hicaz dizisi: ' + makamlar(MK_ZIRGULE_AILE).map(function (x) { return x.karar + '’' + perdeDe(x.karar).split('’')[1] + ' <b>' + x.ad + '</b>'; }).join(', ') + '.'; }
// Dizi hangi perdeye göçürülürse hangi makam olur. Rast'ta iki makam var: biri sorulurken öteki şık olmaz
function mkGocmusSorusu() {
  const m = MAKAM[rastgele(MK_ZIRGULE4)], dis = makamlar(MK_ZIRGULE_AILE).filter(function (x) { return x.karar !== m.karar; });
  return ykSecim({ oge: m.oge, yon: 'karar', soru: 'Zirgüleli Hicaz dizisi ' + m.karar + ' perdesinde', alt: 'Buraya göçürülünce hangi makam olur?', dogru: m.ad, yanlislar: ykKaristirAl(dis, 3).map(function (x) { return x.ad; }),
    ipucu: 'Dizinin başladığı perde makamın kararıdır', aciklama: zirguleAciklama() });
}
function mkKararSinifSorusu() {
  const L = karistir(benzersiz(karistir(makamlar(MK_ZIRGULE_AILE)), function (x) { return x.karar; })).slice(0, 4);
  return { oge: rastgele(L.filter(function (x) { return MK_ZIRGULE4.indexOf(x.id) >= 0; })).oge, yon: 'karar', tip: 'sinif', soru: { metin: 'Aynı dizi, dört ayrı perde: hangi makam nerede karar verir?', kucuk: true },
    sinif: { kutular: karistir(L).map(function (x) { return { key: x.karar, metin: x.karar }; }), ogeler: L.map(function (x) { return { key: x.id, metin: x.ad, dogru: x.karar }; }) },
    dogruMetin: L.map(function (x) { return x.ad + ': ' + x.karar; }).join(' · '), aciklama: zirguleAciklama() };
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
  const ekle = function (u, Y, giris, kartlar) {
    u.dal = 'makam'; u.ogeler = oge(Y); u.giris = giris;
    u.ders = function () { return giris().concat((kartlar || kart(Y))()); };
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

  // ---- 0.47: bölümlerden kurulan dört makam ----
  const Y9 = MK_BOLUMLU4, E9 = ['ussak', 'beyati', 'muhayyer', 'hicaz', 'uzzal', 'saba', 'segah', 'rast', 'tahir', 'ferahnak'];
  const BS = function (f, L, havuz) { return ykUretici(function () { return f(L, havuz); }); }, B9 = MK_BOLUM8;
  const T9 = ['gucluDokun', 'makamDonanim', 'makamDiziSec', 'kararPorte', 'guclu', 'donanimMakam', 'diziMakam', 'yeden'];
  const bolumlu = function (L) { return function () { return makamlar(L).reduce(function (a, m) { return a.concat(makamSeyirliKart(m), MAKAM_BOLUM[m.id] ? bolumKarti(m) : []); }, []); }; };
  const ikiz9 = ykUretici(function () { return mkIkizSorusu(['acem', 'sehnaz'], ['ussak', 'beyati', 'hicaz', 'uzzal', 'kurdi', 'huseyni']); });
  const fark9 = ykUretici(function () { return mkSesFarkiSorusu([['evic', 'ferahnak'], ['bestenigar', 'evic'], ['sehnaz', 'muhayyer'], ['acem', 'tahir']]); });
  ekle({
    id: 'mk9', ad: 'Acem, Şehnaz, Eviç ve Bestenigâr', kisa: 'Birkaç bölümden kurulan dört makam',
    seviyeler: [
      adimSeviye('mk9-a', 'Acem ve Şehnaz', uret(['acem', 'sehnaz'], E9, T9), { yeniOge: oge(['acem', 'sehnaz']), kartlar: bolumlu(['acem', 'sehnaz']) }),
      adimSeviye('mk9-b', 'Eviç ve Bestenigâr', uret(['evic', 'bestenigar'], E9.concat(['acem', 'sehnaz']), T9), { yeniOge: oge(['evic', 'bestenigar']), kartlar: bolumlu(['evic', 'bestenigar']) }),
      adimSeviye('mk9-bolum', 'Bölümlerinden tanı ve kur', ykKarma([BS(mkBolumPorteSorusu, Y9, B9), BS(mkBolumMakamSorusu, B9, B9), BS(mkBolumKurSorusu, Y9, B9)]), { soruSay: 9 }),
      adimSeviye('mk9-ayir', 'Benzerinden ayır', ykKarma([ikiz9, fark9, seyir(Y9), fark9]), {}),
      adimSeviye('mk9-durak', 'Nerede durur?', durak(Y9), {}),
      { id: 'mk9-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala, diziyi yaz', soruSay: 6, uret: yaz(Y9) },
      { id: 'mk9-boss', tip: 'boss', yeni: true, ad: 'Ünite finali', soruSay: 12, uret: ykKarma([BS(mkBolumMakamSorusu, B9, B9), uret(Y9, E9, ['gucluDokun', 'makamDonanim', 'kararPorte', 'makamDiziSec']), S(akPerdeSorusu, Y9), BS(mkBolumKurSorusu, B9, B9), ikiz9, BS(mkBolumPorteSorusu, B9, B9), sirala(Y9), S(skMakamCizgi, Y9)]) }
    ]
  }, Y9, function () {
    return [{ baslik: 'Bölüm bölüm makam', metin: '<p>Bazı makamlar tek diziyle anlatılamaz. Ezgi önce bir bölümde gezinir, sonra başka bir bölüme geçer ve orada karar verir.</p>' +
      '<p>Bu makamları tanımak için iki şeye bak: ezgi <b>hangi bölümde başlıyor</b>, <b>hangi bölümle bitiyor</b>? Örneğin Bestenigâr, Saba olarak başlar ama Irak’ta biter.</p>' +
      '<p>Dizi sorularında <b>karardan başlayan</b> sesler gösterilir; tizdeki bölümleri ayrıca göreceksin.</p>' }];
  }, bolumlu(Y9));

  // ---- 0.48: Zirgüleli Hicaz dizisinin göçürülmüşleri ----
  const Y10 = MK_ZIRGULE4, E10 = ['zirguleli', 'hicazkar', 'suzinak', 'hicaz', 'huseyni', 'segah', 'evic', 'ferahnak', 'sultaniyegah'];
  const YB = ['sedaraban', 'suzidil', 'evcara'], B10 = MK_BOLUM8.concat(YB);
  const T10 = ['kararPorte', 'gucluDokun', 'makamDonanim', 'diziMakam', 'karar', 'makamDiziSec', 'donanimMakam', 'guclu'];
  const ikiz10 = ykUretici(function () { return mkIkizSorusu(['zsuzinak'], ['hicazkar', 'suzinak', 'rast', 'nikriz', 'mahur']); });
  const gocmus = ykUretici(mkGocmusSorusu), sinif10 = ykUretici(mkKararSinifSorusu);
  ekle({
    id: 'mk10', ad: 'Zirgüleli Hicaz’ın göçürülmüşleri', kisa: 'Zirgüleli Sûzinâk, Şedarabân, Sûzidil, Evcârâ',
    seviyeler: [
      adimSeviye('mk10-a', 'Zirgüleli Sûzinâk ve Şedarabân', uret(['zsuzinak', 'sedaraban'], E10, T10), { yeniOge: oge(['zsuzinak', 'sedaraban']), kartlar: bolumlu(['zsuzinak', 'sedaraban']) }),
      adimSeviye('mk10-b', 'Sûzidil ve Evcârâ', uret(['suzidil', 'evcara'], E10.concat(['zsuzinak', 'sedaraban']), T10), { yeniOge: oge(['suzidil', 'evcara']), kartlar: bolumlu(['suzidil', 'evcara']) }),
      adimSeviye('mk10-perde', 'Aynı dizi, başka perde', ykKarma([gocmus, sinif10, uret(Y10, ['zirguleli'], ['diziMakam', 'makamDiziSec']), ikiz10, seyir(Y10)]), { soruSay: 10 }),
      adimSeviye('mk10-bolum', 'Bölümlerinden tanı ve kur', ykKarma([BS(mkBolumPorteSorusu, YB, B10), BS(mkBolumMakamSorusu, YB, B10), BS(mkBolumKurSorusu, YB, B10)]), { soruSay: 9 }),
      adimSeviye('mk10-durak', 'Nerede durur?', durak(Y10), {}),
      { id: 'mk10-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala, diziyi yaz', soruSay: 6, uret: yaz(Y10) },
      { id: 'mk10-boss', tip: 'boss', yeni: true, ad: 'Ünite finali', soruSay: 12, uret: ykKarma([gocmus, uret(Y10, E10, ['gucluDokun', 'makamDonanim', 'kararPorte', 'diziMakam']), S(akPerdeSorusu, Y10), BS(mkBolumMakamSorusu, YB, B10), sinif10, BS(mkBolumKurSorusu, YB, B10), ikiz10, sirala(Y10), S(skMakamCizgi, Y10)]) }
    ]
  }, Y10, function () {
    return [{ baslik: 'Aynı dizi, beş ayrı perde', metin: '<p>Zirgüleli Hicaz dizisini biliyorsun: Hicaz beşlisi ile Hicaz dörtlüsü. Bu dizi kendi yerinde az, <b>göçürülmüş</b> halleriyle çok kullanılır. Hicazkâr bunlardan biriydi.</p>' +
      '<p>Dizi nereye göçürülürse makamın adı da değişir:</p><p><b>Dügâh</b> (kendi yeri): Zirgüleli Hicaz<br><b>Rast</b>: Hicazkâr ve Zirgüleli Sûzinâk<br><b>Irak</b>: Evcârâ<br><b>Hüseyni Aşiran</b>: Sûzidil<br><b>Yegâh</b>: Şedarabân</p>' },
      { baslik: 'Yalnız göçürme değil', metin: '<p>Aynı diziyi kullansalar da her birinin kendi yolu vardır: tizde hangi çeşniyle başlar, inerken nerede durur? Bu duraklar makama kendi rengini verir.</p>' }];
  }, bolumlu(Y10));

  MAKAM_UNITELER.forEach(function (x, j) { x.no = j + 1; });
})();
