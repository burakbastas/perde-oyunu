// =====================================================
// 0.52: "İlk makamın: Rast" tadımlığı
// Rast ve Uşşak dörtlüleri bitince Meşk Yolu'nda çıkan on soruluk, isteğe bağlı ara durak. Makam dalı açılmadan önce,
// bilinen dörtlüden bir makamın nasıl kurulduğunu gösterir. Sorular sırayla gelir, Tekrar'a yazılmaz; sesli soru yoktur.
// gecki.js'ten sonra, motor.js'ten önce yüklenir.
// =====================================================
'use strict';

(function () {
  const m = MAKAM.rast, D = m.dizi, ad = D.map(gkAd);   // Rast Dügâh Segâh Çargâh | Neva Hüseyni Evç Gerdâniye
  const porte = function (L, o) { return Object.assign({ notalar: L, aralik: 36, enAz: 300 }, o || {}); };
  const S = function (o) { return Object.assign({ oge: null, tip: 'secim' }, o); };
  const metinSik = function (L) { return L.map(function (x) { return { key: x, metin: x }; }); };
  const dizi = '<b>Rast beşlisi</b> (' + ad.slice(0, 5).join(' – ') + ') ve <b>Rast dörtlüsü</b> (' + ad.slice(4).join(' – ') + ')';
  // var olan makam sorusu, tadımlık açıklamasıyla
  const hazir = function (q, aciklama) { q.oge = null; q.yon = undefined; q.dinleSecenek = null; q.aciklama = aciklama; return q; };
  const dokun = function (alt, i, aciklama, ipucu) {
    return porteDokunSoru(S({ soru: { metin: m.ad }, alt: alt, dogruMetin: ad[i], aciklama: aciklama, ipucu: ipucu }), { notalar: D.map(function (n) { return { h: n.h, o: n.o, a: n.a || null }; }), aralik: 36, enAz: 330, hedef: [i], coklu: false });
  };
  const SORULAR = [
    function () { return S({ soru: { metin: 'Rast dörtlüsü', kucuk: true, porte: porte(D.slice(0, 4)) }, alt: 'Üstüne bir tanini eklersen hangi perdeye gelirsin?', siklar: metinSik([ad[4]].concat(ykKaristirAl(['Hüseyni', 'Acem', 'Hisar', 'Hicaz', 'Gerdâniye'], 3))), dogru: ad[4], dogruMetin: ad[4],
      ipucu: 'Tanini iki tam perdenin arasıdır. Çargâh’tan sonraki tam perdeyi düşün', aciklama: 'Çargâh ile Neva’nın arası bir taninidir. Rast dörtlüsüne eklenince <b>Rast beşlisi</b> olur.' }); },
    function () { const B = ad.slice(0, 5); return S({ tip: 'dizi', soru: { metin: 'Rast beşlisi' }, alt: 'Perdelerini pestten tize diz', dizi: { havuz: karistir(B.concat(ykKaristirAl(['Kürdi', 'Bûselik', 'Hüseyni'], 2))).map(function (x) { return { key: x, metin: x }; }), uzunluk: 5, beklenen: B }, dogruMetin: B.join(' – '),
      ipucu: 'İlk dördü Rast dörtlüsü, sonra bir tanini', aciklama: 'Rast beşlisi: <b>' + B.join(' – ') + '</b>.' }); },
    function () { return S({ soru: { porte: porte(D.slice(4), { aralik: 44 }) }, alt: 'Neva’da kurulan bu dörtlü hangisi?', siklar: metinSik(['Rast', 'Uşşak', 'Çargâh', 'Bûselik'].map(function (x) { return x + ' dörtlüsü'; })), dogru: 'Rast dörtlüsü', dogruMetin: 'Rast dörtlüsü',
      ipucu: 'Aralıkları say: önce tanini, sonra büyük ve küçük mücenneb', aciklama: 'Rast’taki aralıklar Neva’da da aynı: tanini, büyük mücenneb, küçük mücenneb. Yani <b>Neva’da Rast dörtlüsü</b>.' }); },
    function () { const K = ['Rast beşlisi (Rast)', 'Rast dörtlüsü (Neva)']; return S({ tip: 'dizi', soru: { metin: 'Rast makamı' }, alt: 'İki parçasını diz: önce alttaki, sonra üstteki', dizi: { havuz: karistir(K.concat(['Uşşak dörtlüsü (Dügâh)', 'Kürdi dörtlüsü (Dügâh)'])).map(function (x) { return { key: x, metin: x }; }), uzunluk: 2, beklenen: K, genis: true }, dogruMetin: K.join(' + '),
      ipucu: 'Alttaki parça Rast’ta başlar, Neva’da biter', aciklama: 'Rast makamının dizisi: ' + dizi + '.' }); },
    function () { return dokun('Ezginin bittiği perdeye, karara dokun', 0, 'Rast makamı adını kararından alır: ezgi <b>Rast</b> perdesinde biter.', 'Makamın adıyla kararının adı aynı'); },
    function () { return dokun('İki parçanın birleştiği perdeye, güçlüye dokun', 4, 'Beşli <b>Neva</b>’da biter, dörtlü orada başlar. Ezgi en çok bu perdede durur.', 'Alttaki parça beş seslidir'); },
    function () { return hazir(skMakamCizgi(['rast']), 'Rast <b>çıkıcı</b> bir makamdır: ezgi karar çevresinden başlar, yükselir ve yine karara iner.'); },
    function () { const q = hazir(makamSoru('makamDonanim', m, []), 'Segâh, <b>Si koma bemolü</b>; Evç, <b>Fa bakiye diyezi</b> ile yazılır. Bu iki işaret Rast’ın donanımıdır.'); q.ipucu = 'Segâh ve Evç perdelerinin işaretlerini ara'; return q; },
    function () { return hazir(ykEksik(makamSoru('diziYaz', m, []), 'tek'), 'Rast makamının dizisi: ' + dizi + '.'); },
    function () { const q = hazir(makamSoru('makamDiziSec', m, []), 'Rast makamının dizisi: ' + dizi + '. İlk makamını kurdun!'); q.ipucu = 'Dizi Rast perdesinden başlar'; return q; }
  ];
  const kart = function () {
    const boya = D.map(function (n, i) { return Object.assign({}, n, { renk: i < 4 ? 'var(--kobalt)' : i === 4 ? 'var(--vurgu)' : 'var(--turkuaz)' }); });
    return [{ baslik: 'Bir makam nasıl kurulur?', cizim: function () { return hkPorte({ notalar: boya, aralik: 33, enAz: 320 }); }, metin: '<p>Rast dörtlüsünü artık biliyorsun. Üstüne bir tanini eklersen <b>Rast beşlisi</b> olur ve Neva’ya varırsın. Neva’dan bir <b>Rast dörtlüsü</b> daha kur.</p><p>İşte <b>Rast makamının</b> dizisi: ' + ad.join(' – ') + '.</p>' },
      { baslik: 'Karar ve güçlü', metin: '<p>Ezginin bittiği perde <b>karar</b>dır. Rast makamının kararı Rast’tır.</p><p>İki parça Neva’da birleşir. Ezginin en çok durduğu bu perdeye <b>güçlü</b> denir.</p>' },
      { baslik: 'Seyir ve donanım', cizim: function () { return seyirCizgisiSVG('çıkıcı'); }, metin: '<p>Rast <b>çıkıcı</b> bir makamdır: ezgi karar çevresinden başlar, yükselir, sonunda yine Rast’a iner.</p><p>Donanımında Segâh için <b>Si koma bemolü</b>, Evç için <b>Fa bakiye diyezi</b> vardır.</p>' }];
  };
  const db2 = CESNI_UNITELER.find(function (u) { return u.id === 'db2'; });
  db2.seviyeler.push({ id: 'db2-rast', tip: 'seviye', bonus: true, tadim: true, sirali: true, ad: 'İlk makamın: Rast', soruSay: SORULAR.length, kartlar: kart, uret: function (n) { return SORULAR.slice(0, n).map(function (f) { return f(); }); } });
})();

// Meşk Yolu'nda, ünitenin altında duran davet kartı. Rast'ı Makam dalında öğrenmiş oyuncuya gösterilmez
function tadimKarti(u) {
  const s = u.seviyeler.find(function (x) { return x.tadim; });
  if (!s || (uniteBitti(UNITE.mk1) && !bittiMi(s))) return null;
  const ac = acikMi(s), yildiz = yildizOf(s.id);
  return h('button', { class: 'tadimKart' + (ac ? '' : ' kilitli'), type: 'button', onclick: function () { if (ac) seviyeGiris(s); else kilitMesaji(s); } },
    h('span', { class: 'tadimIkon' }, ac ? '🌹' : '🔒'),
    h('span', { class: 'tadimMetin' }, h('b', null, s.ad), h('small', null, yildiz ? 'Tamamlandı · ' + '★'.repeat(yildiz) + '☆'.repeat(3 - yildiz) : ac ? 'İsteğe bağlı 10 soru: bildiğin dörtlüden bir makam kur' : 'Bu ünite bitince açılır · isteğe bağlı')),
    h('span', { class: 'modulOk' }, '›'));
}
