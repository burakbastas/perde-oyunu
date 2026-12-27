// =====================================================
// ASMA KARAR: makamın karar ve güçlü dışındaki durakları
// Her makam: [perde, çeşni kimliği (yoksa null: çeşnisiz), aynı yerde duyulabilen öteki çeşniler]. İlk satır en belirgin olanıdır.
// Çargâh makamı listede yok: tek başına az kullanıldığı için yerleşmiş bir asma kararı anlatılmaz.
// =====================================================
'use strict';

const ASMA = {
  rast: [['Segâh', 'b-segah', ['b-ferahnak']], ['Dügâh', 'd-ussak'], ['Yegâh', 'b-rast']],
  ussak: [['Segâh', 'b-segah', ['b-ferahnak']], ['Rast', 'b-rast']],
  huseyni: [['Çargâh', 'b-cargah'], ['Segâh', 'b-segah', ['b-ferahnak']], ['Neva', 'b-rast', ['b-buselik']], ['Rast', 'b-rast']],
  kurdi: [['Rast', 'b-buselik'], ['Çargâh', 'b-cargah']],
  buselik: [['Çargâh', 'b-cargah', ['b-nikriz']], ['Neva', 'd-hicaz']],
  hicaz: [['Rast', 'b-nikriz'], ['Nim Hicaz', null], ['Dik Kürdi', null], ['Hüseyni', 'd-ussak', ['d-hicaz']]],
  humayun: [['Rast', 'b-nikriz'], ['Nim Hicaz', null], ['Dik Kürdi', null], ['Hüseyni', 'd-ussak', ['d-hicaz']]],
  uzzal: [['Rast', 'b-nikriz'], ['Nim Hicaz', null], ['Dik Kürdi', null], ['Neva', 'b-rast', ['b-buselik']]],
  zirguleli: [['Rast', 'b-nikriz'], ['Nim Hicaz', null], ['Dik Kürdi', null], ['Neva', 'b-nikriz', ['b-rast', 'b-buselik']]],
  karcigar: [['Segâh', 'b-huzzam'], ['Çargâh', 'b-nikriz'], ['Rast', 'b-rast']],
  suzinak: [['Segâh', 'b-huzzam'], ['Çargâh', 'b-nikriz'], ['Dügâh', 'd-ussak']],
  acemasiran: [['Kürdi', 'b-cargah'], ['Neva', 'b-buselik']],
  muhayyer: [['Neva', 'b-rast', ['b-buselik']], ['Çargâh', 'b-cargah'], ['Segâh', 'b-segah', ['b-ferahnak']]],
  muhayyerkurdi: [['Çargâh', 'b-cargah']],
  acemkurdi: [['Kürdi', 'b-cargah']],
  saba: [['Segâh', null], ['Rast', 'd-rast']],
  segah: [['Çargâh', 'b-rast'], ['Dügâh', 'd-ussak'], ['Rast', 'b-rast']],
  huzzam: [['Çargâh', 'b-nikriz'], ['Dügâh', 'd-ussak'], ['Rast', 'b-rast']],
  beyati: [['Segâh', 'b-segah', ['b-ferahnak']], ['Çargâh', 'b-nikriz']],
  neva: [['Evç', 'd-segah'], ['Çargâh', 'b-cargah']],
  tahir: [['Neva', 'b-rast', ['b-buselik']], ['Evç', 'd-segah'], ['Segâh', 'b-segah', ['b-ferahnak']], ['Çargâh', 'b-cargah']],
  nikriz: [['Dügâh', 'd-hicaz'], ['Segâh', 'b-segah', ['b-ferahnak']], ['Nim Hicaz', null], ['Dik Kürdi', null], ['Hüseyni', 'd-ussak']],
  mustear: [['Çargâh', 'b-rast'], ['Dügâh', 'd-ussak'], ['Rast', 'b-rast']],
  ferahnak: [['Dügâh', 'b-rast'], ['Segâh', 'b-ferahnak'], ['Yegâh', 'b-rast']],
  acem: [['Segâh', 'b-segah', ['b-ferahnak']], ['Çargâh', 'b-nikriz']],
  sehnaz: [['Hüseyni', 'd-hicaz', ['d-ussak']], ['Neva', 'b-nikriz', ['b-rast', 'b-buselik']], ['Rast', 'b-nikriz'], ['Nim Hicaz', null], ['Dik Kürdi', null]],
  evic: [['Dügâh', 'd-ussak'], ['Neva', 'b-rast', ['b-buselik']], ['Rast', 'b-rast']],
  bestenigar: [['Dügâh', 'd-saba'], ['Segâh', null], ['Rast', 'd-rast']],
  zsuzinak: [['Segâh', 'b-huzzam'], ['Çargâh', 'b-nikriz']],
  sedaraban: [['Rast', 'b-nikriz', ['b-buselik']], ['Dügâh', 'd-hicaz']],
  suzidil: [['Dügâh', 'b-buselik'], ['Bûselik', 'd-hicaz']],
  evcara: [['Nim Hicaz', 'd-hicaz'], ['Segâh', 'b-nikriz']]
};
const AK_1 = ['rast', 'ussak', 'huseyni'], AK_2 = ['kurdi', 'buselik', 'hicaz', 'humayun', 'uzzal', 'zirguleli'], AK_3 = ['karcigar', 'suzinak'];
const AK_TUM = AK_1.concat(AK_2, AK_3);

// Bulunma eki: Neva’da, Rast’ta, Kürdi’de
function perdeDe(ad) {
  const unlu = ad.toLocaleLowerCase('tr').match(/[aâıoueiîöüû]/g).pop();
  return ad + '’' + (/[çfhkpsşt]$/.test(ad) ? 't' : 'd') + (/[aâıou]/.test(unlu) ? 'a' : 'e');
}
function cesniKisaAd(id) { return CESNI[id].ad.replace(/ (Dörtlüsü|Beşlisi)$/, ''); }
// “Segâh’ta Hüzzam çeşnisiyle asma karar”; çeşnisi yoksa yalnız perde
function asmaCumle(a) { return perdeDe(a[0]) + (a[1] ? ' ' + cesniKisaAd(a[1]) + ' çeşnisiyle' : '') + ' asma karar'; }
function asmaListe(m) { return ASMA[m.id].map(function (a) { return '<b>' + a[0] + '</b> (' + (a[1] ? cesniKisaAd(a[1]) : 'çeşnisiz') + ')'; }).join(', '); }
function asmaAciklama(m) {
  return '<b>' + m.ad + '</b>: yarım karar güçlüde (<b>' + m.guclu + '</b>), tam karar kararda (<b>' + m.karar + '</b>) yapılır.<br>Asma kararlar: ' + asmaListe(m) + '.';
}
// Dizinin altında kalan duraklar (Dügâh makamlarında Rast gibi) dizinin önüne eklenir
function asmaPorte(m) {
  const A = ASMA[m.id].map(function (a) { return PERDE[a[0]]; }), alt = komaOf(m.dizi[0]);
  const on = A.filter(function (p) { return p.koma < alt; }).sort(function (x, y) { return x.koma - y.koma; }).map(function (p) { return Object.assign({}, p.parcalar[0]); });
  const L = on.concat(m.dizi), et = L.map(function (n) {
    const k = komaOf(n);
    return k === alt ? 'karar' : k === PERDE[m.guclu].koma ? 'güçlü' : A.some(function (p) { return p.koma === k; }) ? 'asma' : '';
  });
  return { notalar: L.map(function (n, i) { return Object.assign({}, n, et[i] === 'asma' ? { renk: 'var(--kobalt)' } : et[i] === 'güçlü' ? { renk: 'var(--vurgu)' } : {}); }), aralik: 34, enAz: 330, etiketler: et };
}
function asmaKarti(m, ek) {
  return { baslik: m.ad, cizim: function () { return h('div', { class: 'kartPorte' }, porteSVG(asmaPorte(m))); },
    metin: '<p>Yarım karar: <b>' + m.guclu + '</b> · Tam karar: <b>' + m.karar + '</b></p><p>Asma kararlar: ' + asmaListe(m) + '.</p>' + (ek ? '<p class="soluk">' + ek + '</p>' : '') };
}

// ---------- Sorular ----------
// Ezgi bir perdede durdu: tam, yarım ya da asma karar
function akTurSorusu(ids) {
  const m = rastgele(makamlar(ids)), z = Math.random();
  const p = z < 0.25 ? m.karar : z < 0.55 ? m.guclu : rastgele(ASMA[m.id])[0];
  return ykSecim({ oge: m.oge, yon: 'seyir', soru: m.ad + ' makamında ezgi ' + perdeDe(p) + ' durdu', alt: 'Bu hangi karar?',
    dogru: p === m.karar ? 'Tam karar' : p === m.guclu ? 'Yarım karar' : 'Asma karar', yanlislar: ['Tam karar', 'Yarım karar', 'Asma karar'],
    ipucu: 'Önce makamın kararını ve güçlüsünü hatırla', aciklama: asmaAciklama(m) });
}
// Çeldiriciler: karar, güçlü ve makamda (hiçbir oktavda) bulunmayan bir perde
function akPerdeSorusu(ids) {
  const m = rastgele(makamlar(ids)), A = ASMA[m.id].map(function (a) { return a[0]; });
  const dis = MAKAM_PERDE_SECENEK.filter(function (x) { return A.indexOf(x) < 0 && x !== m.yeden && !cesniSigar(m, x, null); });
  return ykSecim({ oge: m.oge, yon: 'seyir', soru: m.ad, kucuk: false, alt: 'Ezgi hangi perdede asma karar yapar?', dogru: rastgele(A), yanlislar: [m.karar, m.guclu, rastgele(dis)],
    ipucu: 'Karar ve güçlü dışında bir durak ara', aciklama: asmaAciklama(m) });
}
function akSinifSorusu(ids) {
  const m = rastgele(makamlar(ids)), L = [[m.karar, 'Tam karar'], [m.guclu, 'Yarım karar']].concat(ykKaristirAl(ASMA[m.id], 2).map(function (a) { return [a[0], 'Asma karar']; }));
  return { oge: m.oge, yon: 'seyir', tip: 'sinif', soru: { metin: m.ad + ': hangi perdede hangi karar yapılır?', kucuk: true },
    sinif: { kutular: ['Yarım karar', 'Asma karar', 'Tam karar'].map(function (x) { return { key: x, metin: x }; }), ogeler: karistir(L).map(function (x) { return { key: x[0], metin: x[0], dogru: x[1] }; }) },
    dogruMetin: L.map(function (x) { return x[0] + ': ' + x[1].toLocaleLowerCase('tr'); }).join(' · '), aciklama: asmaAciklama(m) };
}
// Asma kararda duyulan çeşni portede: aralıklarından tanınır. Durulan perdenin adını taşıyan çeşni hep şıktadır, ada bakmak yetmesin
function akCesniSorusu(ids) {
  const m = rastgele(makamlar(ids).filter(function (x) { return ASMA[x.id].some(function (a) { return a[1]; }); })), a = rastgele(ASMA[m.id].filter(function (x) { return x[1]; })), c = CESNI[a[1]];
  const ayni = function (x) { return x.formul.indexOf(c.formul) === 0 || c.formul.indexOf(x.formul) === 0; };
  const cel = karistir(cesniler(['b-cargah', 'b-buselik', 'b-kurdi', 'b-rast', 'b-huseyni', 'b-hicaz', 'b-segah', 'b-huzzam', 'b-nikriz']).filter(function (x) { return !ayni(x); }).map(function (x) { return cesniKisaAd(x.id); }).filter(function (x) { return x !== cesniKisaAd(c.id); }));
  const adli = cel.filter(function (x) { return x === a[0]; }), yanlis = adli.concat(cel.filter(function (x) { return x !== a[0]; })).slice(0, 3);
  const q = ykSecim({ oge: m.oge, yon: 'seyir', soru: m.ad, alt: 'Bu asma kararda hangi çeşni duyulur? Aralıklara bak', dogru: cesniKisaAd(c.id), yanlislar: yanlis,
    ipucu: 'Aralıkları sırayla say: ' + c.formul.split('').join(' '), aciklama: '<b>' + m.ad + '</b>: ' + asmaCumle(a) + '.<br><b>' + c.ad + '</b>: ' + formulGoster(c.formul) });
  q.soru.porte = { notalar: gocurPerde(c.araliklar, PERDE[a[0]], 20, 50), aralik: 40, enAz: 240 };
  return q;
}
// Bir çeşni makamın kendi sesleriyle (Evç yerine Acem de olabilir) o perdede kurulabiliyor mu
function cesniSigar(m, perde, cid) {
  const S = {}, ekle = function (k) { S[((k % 53) + 53) % 53] = true; };
  m.dizi.forEach(function (n) { ekle(komaOf(n)); });
  ekle(PERDE['Acem'].koma); ekle(PERDE['Evç'].koma);
  let k = PERDE[perde].koma;
  return [0].concat(cid ? CESNI[cid].araliklar : []).every(function (x) { k += x; return S[((k % 53) + 53) % 53]; });
}
function akMakamSorusu(ids) {
  const m = rastgele(makamlar(ids)), a = rastgele(ASMA[m.id]);
  const olur = function (x) { return x.karar === m.karar && gucluMu(x, m.guclu) && (cesniSigar(x, a[0], a[1]) || (ASMA[x.id] || []).some(function (b) { return b[0] === a[0] && (b[1] === a[1] || (b[2] || []).indexOf(a[1]) >= 0); })); };
  const dis = karistir(makamlar(MK_TUM12).filter(function (x) { return x !== m && !olur(x); }));
  // kararı aynı olan makamlar önce: yalnız karara bakıp bulmak yetmesin
  const sirali = dis.filter(function (x) { return x.karar === m.karar; }).concat(dis.filter(function (x) { return x.karar !== m.karar; })).slice(0, 3);
  return { oge: m.oge, yon: 'seyir', tip: 'secim', soru: { metin: 'Tam karar ' + m.karar + ' · yarım karar ' + m.guclu + ' · ' + asmaCumle(a), kucuk: true }, alt: 'Bu duraklar hangi makamın?',
    siklar: [m].concat(sirali).map(function (x) { return { key: x.id, metin: x.ad }; }), dogru: m.id, dogruMetin: m.ad, aciklama: asmaAciklama(m) };
}

// 0.44: Tekrar'da makamın seyir yönü: seyir türü ve duraklar
function makamSeyirSorusu(m) {
  const L = [function () { return mkSeyirTuruSorusu([m]); }];
  if (ASMA[m.id]) L.push(function () { return akPerdeSorusu([m.id]); }, function () { return akTurSorusu([m.id]); }, function () { return mkSeyirSiralaSorusu([m]); });
  return rastgele(L)();
}

// ---------- Ünite ----------
(function () {
  const S = function (f, L) { return ykUretici(function () { return f(L); }); };
  const kart = function (id, ek) { return function () { return asmaKarti(MAKAM[id], ek); }; };
  const k1 = [
    kart('rast', 'Segâh’ta ve Dügâh’ta sık sık kalınır; Dügâh’ta kalınca Uşşak rengi duyulur. Ezgi pest tarafa inerse Yegâh’ta da durabilir.'),
    kart('ussak', 'Uşşak’ı en çok Segâh’taki asma karar belli eder. Segâh’ın inerken biraz pest basıldığını unutma.'),
    kart('huseyni', 'En tanıdık durağı Çargâh’tır: Acem’le inilir ve Çargâh’ta kısa bir soluk alınır. Neva’da Evç ile inilirse Rast, Acem ile inilirse Bûselik duyulur.')
  ];
  const k2 = [
    kart('kurdi', 'Rast’ta Bûselik çeşnisi duyulması, kısa bir süre Nihâvend’e uğramak demektir.'),
    kart('buselik', 'Çargâh’ta kalmak, minör bir ezginin ilgili majörüne uğraması gibidir. Neva’da Hicaz göstermek dizinin dışına çıkan bir renktir.'),
    function () { return { baslik: 'Hicaz ailesi', cizim: function () { return h('div', { class: 'kartPorte' }, porteSVG(asmaPorte(MAKAM.hicaz))); },
      metin: '<p>Dört makamın ortak asma kararları: <b>Rast</b> (Nikriz), <b>Nim Hicaz</b> ve <b>Dik Kürdi</b> (çeşnisiz).</p><p>Aile içinde birinin güçlüsü ötekinin asma kararı olur: Hicaz ve Hümayun <b>Hüseyni</b>’de, Uzzal ve Zirgüleli Hicaz <b>Neva</b>’da da kalır.</p>' }; }
  ];
  const k3 = [
    kart('karcigar', 'Neva’daki Hicaz yüzünden Segâh’ta Hüzzam, Çargâh’ta Nikriz duyulur. Rast’a inilirse Sûzinâk’a uğranmış olur.'),
    kart('suzinak', 'En belirgini Segâh’taki Hüzzam’dır. Dügâh’ta kalınınca Karcığar’a uğranmış olur.')
  ];
  const ac = function (L) { return function () { return L.map(function (f) { return f(); }); }; };
  const giris = function () {
    return [{ baslik: 'Üç çeşit karar', metin: '<p>Ezgi yürürken dinlenir. Dinlendiği yere göre kararın adı değişir:</p><p><b>Tam karar</b>: kararda biter.<br><b>Yarım karar</b>: güçlüde durur, devamı beklenir.<br><b>Asma karar</b>: başka bir perdede kısa bir kalış.</p>' },
      { baslik: 'Neden önemli?', metin: '<p>Asma kararın hangi perdede yapılacağı <b>makama göre değişir</b>. Kararı ve güçlüsü aynı olan iki makamı bu kalışlar birbirinden ayırabilir.</p><p>Çoğunda durulan perdede bir <b>çeşni</b> duyulur. Bazı perdelerde yalnızca durulur; buna <b>çeşnisiz</b> asma karar denir.</p>' }];
  };
  const A12 = AK_1.concat(AK_2);
  const u = {
    id: 'mka', dal: 'makam', no: 6, ad: 'Asma karar: makamın durakları', kisa: 'Karar ve güçlü dışında nerede kalınır, hangi çeşni duyulur', ogeler: [],
    seviyeler: [
      adimSeviye('mka-1', 'Rast, Uşşak, Hüseyni', ykKarma([S(akTurSorusu, AK_1), S(akPerdeSorusu, AK_1), S(akSinifSorusu, AK_1)]), { soruSay: 9, kartlar: ac(k1) }),
      adimSeviye('mka-2', 'Kürdi, Bûselik ve Hicaz ailesi', ykKarma([S(akPerdeSorusu, AK_2), S(akTurSorusu, AK_2), S(akSinifSorusu, A12)]), { soruSay: 9, kartlar: ac(k2) }),
      adimSeviye('mka-3', 'Karcığar ve Sûzinâk', ykKarma([S(akPerdeSorusu, AK_3), S(akTurSorusu, AK_3), S(akMakamSorusu, AK_TUM)]), { soruSay: 9, kartlar: ac(k3) }),
      adimSeviye('mka-4', 'Hangi çeşni duyulur?', ykKarma([S(akCesniSorusu, AK_TUM), S(akMakamSorusu, AK_TUM)]), {}),
      { id: 'mka-yer', tip: 'yer', yeni: true, ad: 'Seyri sırala: bütün duraklarıyla', soruSay: 6, uret: ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(AK_TUM)); }) },
      { id: 'mka-boss', tip: 'boss', yeni: true, ad: 'Asma karar finali', soruSay: 12, uret: ykKarma([S(akPerdeSorusu, AK_TUM), S(akCesniSorusu, AK_TUM), S(akMakamSorusu, AK_TUM), S(akSinifSorusu, AK_TUM), ykUretici(function () { return mkSeyirSiralaSorusu(makamlar(AK_TUM)); }), S(akTurSorusu, AK_TUM)]) }
    ]
  };
  u.giris = giris;
  u.ders = function () { return giris().concat(ac(k1)(), ac(k2)(), ac(k3)()); };
  MAKAM_UNITELER.splice(MAKAM_UNITELER.findIndex(function (x) { return x.id === 'mk5'; }), 0, u);
  MAKAM_UNITELER.forEach(function (x, j) { x.no = j + 1; });
})();
