// =====================================================
// BATI TEORİSİ: akorlar (0.49)
// b22 üç sesli akorlar · b23 çevrimler · b24 dereceler · b25 dominant yedili · b26 kadanslar
// Sorular yazıyla ve porteyle sorulur; sesli soru yoktur. bati.js, yeni.js ve gorsel.js'ten sonra, motor.js'ten önce yüklenir.
// =====================================================
'use strict';

// Kökten yukarı aralıklar. Üç sesliler: M majör, m minör, e eksik, a artık. Yedililer: d dominant, M7, m7, y yarım eksik
const AKOR_TUR = {
  M: { ad: 'majör', u: ['B3', 'T5'] }, m: { ad: 'minör', u: ['K3', 'T5'] }, e: { ad: 'eksik', u: ['K3', 'E5'] }, a: { ad: 'artık', u: ['B3', 'A5'] },
  d: { ad: 'dominant yedili', u: ['B3', 'T5', 'K7'] }, M7: { ad: 'majör yedili', u: ['B3', 'T5', 'B7'] },
  m7: { ad: 'minör yedili', u: ['K3', 'T5', 'K7'] }, y: { ad: 'yarım eksik yedili', u: ['K3', 'E5', 'K7'] }
};
const AKOR_UC = ['M', 'm', 'e', 'a'];
const AKOR_DURUM = ['Kök durumu', 'Birinci çevrim', 'İkinci çevrim'];
const AKOR_KOK = [[0], [1], [2], [3], [4], [5], [6], [6, 'b'], [2, 'b'], [5, 'b'], [1, 'b'], [3, '#'], [0, '#']];

function akBuyuk(x) { return x.charAt(0).toLocaleUpperCase('tr') + x.slice(1); }
function akYalin(n) { return { h: n.h, o: n.o, a: n.a || null }; }
function akKaydir(L, oktav) { return L.map(function (n) { return { h: n.h, o: n.o + oktav, a: n.a || null }; }); }
// Çift işaret gerekiyorsa null
function akorKur(kok, tur) {
  const L = [akYalin(kok)].concat(AKOR_TUR[tur].u.map(function (k) { return aralikKur(kok, k); }));
  return L.every(Boolean) ? L : null;
}
function akSigdir(L) {   // porteden fazla taşmasın
  const s = L.map(adim), ust = Math.max.apply(null, s), alt = Math.min.apply(null, s);
  return ust > 41 && alt - 7 >= 26 ? akKaydir(L, -1) : L;
}
function akCevir(L, kac) {   // en pesteki ses bir oktav yukarı, kac kez
  let x = L.slice();
  for (let i = 0; i < kac; i++) x = x.slice(1).concat(akKaydir([x[0]], 1));
  return akSigdir(x);
}
function akRastgeleKok(dogal) { const k = rastgele(dogal ? AKOR_KOK.slice(0, 7) : AKOR_KOK); return { h: k[0], o: 4, a: k[1] || null }; }
function akRastgele(tur, dogal) {
  for (let i = 0; i < 100; i++) { const L = akorKur(akRastgeleKok(dogal), tur); if (L) return akSigdir(L); }
  return akorKur({ h: 0, o: 4, a: null }, tur);
}
function akAd(kok, tur) { return batiAd(kok) + ' ' + AKOR_TUR[tur].ad; }
function akSesler(L) { return L.map(function (n) { return batiAd(n, true); }).join(' – '); }
function akPorte(L, ek) { return Object.assign({ notalar: [{ akor: L }], enAz: 150, kirp: true }, ek || {}); }
function akYapi(tur) { return AKOR_TUR[tur].u.map(function (k, i) { return 'kökten ' + ['üçlüye', 'beşliye', 'yediliye'][i] + ' ' + kodAd(k).toLocaleLowerCase('tr'); }).join(', '); }
function akAciklama(L, tur) { return '<b>' + akAd(L[0], tur) + ' akoru</b>: ' + akSesler(L) + '.<br>' + akBuyuk(akYapi(tur)) + '.'; }
function akMetinSik(L) { return benzersiz(L).map(function (x) { return { key: x, metin: x }; }); }
function akKarisik(L) {   // sıralı gelmeyen bir diziliş: cevap hep aynı yerde durmasın
  for (let i = 0; i < 20; i++) { const x = karistir(L.slice()); if (x.some(function (n, j) { return n !== L[j]; })) return x; }
  return L.slice().reverse();
}
function akDokun(q, L, hedef) {
  return porteDokunSoru(q, { notalar: L.map(akYalin), aralik: 46, enAz: 230, hedef: [L.indexOf(hedef)] });
}
// Kökü ve türü birlikte sınayan dört şık: iki kök × iki tür
function akAdSiklari(L, tur, digerKok, digerTur) {
  return [akAd(L[0], tur), akAd(L[0], digerTur), akAd(digerKok, tur), akAd(digerKok, digerTur)].map(function (x) { return { key: x, metin: x }; });
}
// Bir sesin yanlış şıkları: aynı harfin başka işaretlisi, akorun öteki sesleri, komşu harf
function akSesSiklari(dogru, digerleri) {
  const ad = batiAd(dogru), D = digerleri.map(function (n) { return batiAd(n); });
  const ayniHarf = [null, '#', 'b'].filter(function (a) { return a !== (dogru.a || null); }).map(function (a) { return batiAd({ h: dogru.h, a: a }); });
  const komsu = [batiAd({ h: (dogru.h + 1) % 7, a: null }), batiAd({ h: (dogru.h + 6) % 7, a: null })];
  const L = benzersiz([rastgele(ayniHarf)].concat(karistir(D), karistir(komsu))).filter(function (x) { return x !== ad; });
  return [ad].concat(L.slice(0, 3)).map(function (x) { return { key: x, metin: x }; });
}

// ---------- b22: ÜÇ SESLİ AKORLAR ----------
function akorSoru(tip, turler, o) {
  o = o || {};
  const tur = o.tur || rastgele(turler), L = akRastgele(tur, o.dogal);
  const q = { oge: 'b:k:' + tur, tip: 'secim', aciklama: akAciklama(L, tur), ipucu: 'Önce kökten üçlüye, sonra kökten beşliye kaç yarım ses olduğunu say' };
  if (tip === 'ad') {
    const dt = rastgele(turler.filter(function (t) { return t !== tur; }));
    q.soru = { porte: akPorte(L) }; q.alt = 'Bu akorun adı nedir?';
    q.siklar = akAdSiklari(L, tur, L[1 + Math.floor(Math.random() * 2)], dt);
    q.dogru = q.dogruMetin = akAd(L[0], tur);
    q.ipucu = 'Üst üste üçlülerle dizilen akorun adını en alttaki ses verir. Türünü üçlüsü ve beşlisi belirler';
  } else if (tip === 'tur') {
    q.soru = { porte: akPorte(L) }; q.alt = 'Bu akorun türü nedir?';
    q.siklar = AKOR_UC.map(function (t) { return { key: t, metin: akBuyuk(AKOR_TUR[t].ad) }; });
    q.dogru = tur; q.dogruMetin = akBuyuk(AKOR_TUR[tur].ad);
  } else if (tip === 'hangi') {
    const kok = rastgele(AKOR_KOK.filter(function (k) { return AKOR_UC.every(function (t) { return akorKur({ h: k[0], o: 4, a: k[1] || null }, t); }); }));
    const H = {}; AKOR_UC.forEach(function (t) { H[t] = akSigdir(akorKur({ h: kok[0], o: 4, a: kok[1] || null }, t)); });
    q.soru = { metin: akBuyuk(AKOR_TUR[tur].ad) + ' akor' }; q.alt = 'Dördünün de kökü ' + batiAd(H.M[0]) + '. Hangisi bu türden?';
    q.siklar = AKOR_UC.map(function (t) { return { key: t, porte: akPorte(H[t]) }; });
    q.dogru = tur; q.dogruMetin = akAd(H[tur][0], tur); q.aciklama = akAciklama(H[tur], tur);
  } else if (tip === 'yapi') {
    const U = { M: ['büyük', 'küçük'], m: ['küçük', 'büyük'], e: ['küçük', 'küçük'], a: ['büyük', 'büyük'] }[tur];
    q.soru = { metin: 'Altta ' + U[0] + ' üçlü, üstte ' + U[1] + ' üçlü' }; q.alt = 'Üst üste konan bu iki üçlü hangi akoru verir?';
    q.siklar = AKOR_UC.map(function (t) { return { key: t, metin: akBuyuk(AKOR_TUR[t].ad) }; });
    q.dogru = tur; q.dogruMetin = akBuyuk(AKOR_TUR[tur].ad);
    q.aciklama = akBuyuk(AKOR_TUR[tur].ad) + ' akor: altta <b>' + U[0] + '</b>, üstte <b>' + U[1] + '</b> üçlü. Örnek: ' + akSesler(L) + '.';
    q.ipucu = 'Büyük üçlü 4, küçük üçlü 3 yarım ses. İkisinin toplamı beşliyi verir';
  } else if (tip === 'ses') {
    const i = 1 + Math.floor(Math.random() * 2);
    q.soru = { metin: akAd(L[0], tur) + ' akoru' }; q.alt = (i === 1 ? 'Üçlüsü' : 'Beşlisi') + ' hangi ses?';
    q.siklar = akSesSiklari(L[i], L.filter(function (n, j) { return j !== i; }));
    q.dogru = q.dogruMetin = batiAd(L[i]);
    q.ipucu = i === 1 ? 'Kökten üç harf say, sonra yarım seslerini kontrol et' : 'Kökten beş harf say, sonra yarım seslerini kontrol et';
  } else if (tip === 'kok') {
    q.soru = { metin: 'Üç sesli bir akorun sesleri', kucuk: true }; q.alt = 'Üçlülerle dizilince en altta kalan sese, köke dokun';
    q.dogruMetin = batiAd(L[0]); q.ipucu = 'Sesleri harf atlayarak sırala: Do-Mi-Sol, Re-Fa-La gibi';
    akDokun(q, akKarisik(L), L[0]);
  } else {
    q.tip = 'yer'; q.soru = { metin: akAd(L[0], tur) + ' akoru' }; q.alt = 'Kökü yazılı. Üçlüsünü ve beşlisini porteye yaz';
    q.yer = { slotlar: [{ sabit: L[0] }, {}, {}], palet: 'bati', beklenen: L, smax: 43 };
    q.dogruMetin = akSesler(L);
  }
  return q;
}

// ---------- b23: ÇEVRİMLER ----------
function akDurumAciklama(K, tur, d) {
  return '<b>' + akAd(K[0], tur) + ' akoru</b>: ' + akSesler(K) + '.<br>En peste ' + ['kökü', 'üçlüsü', 'beşlisi'][d] + ' (' + batiAd(K[d], true) + ') var: <b>' + AKOR_DURUM[d].toLocaleLowerCase('tr') + '</b>.';
}
function cevrimSoru(tip, o) {
  o = o || {};
  const tur = rastgele(o.turler || ['M', 'm']), d = o.durum == null ? Math.floor(Math.random() * 3) : o.durum;
  const K = akRastgele(tur, o.dogal);
  let L = akCevir(K, d);
  const q = { oge: 'b:c:' + d, tip: 'secim', aciklama: akDurumAciklama(K, tur, d), ipucu: 'Durumu yalnız en pesteki ses belirler' };
  if (tip === 'durum') {
    if (o.acik) {   // üst sesler yer değiştirir; en pesteki aynı kaldığı için durum değişmez
      const A = [L[0], L[2], akKaydir([L[1]], 1)[0]];
      if (adim(A[2]) <= 42) L = A;
    }
    q.soru = { porte: akPorte(L) }; q.alt = 'Bu akor hangi durumda?'; q.sirali = true;
    q.siklar = AKOR_DURUM.map(function (x, i) { return { key: String(i), metin: x }; });
    q.dogru = String(d); q.dogruMetin = AKOR_DURUM[d];
    q.ipucu = 'Sesleri üçlülerle dizip kökü bul, sonra en pesteki sese bak';
  } else if (tip === 'kok') {
    const yad = [batiAd({ h: (K[0].h + 1) % 7, a: null }), batiAd({ h: (K[0].h + 6) % 7, a: null })];
    q.soru = { porte: akPorte(L) }; q.alt = 'Bu akorun kökü hangi ses?';
    q.siklar = akMetinSik(K.map(function (n) { return batiAd(n); }).concat([rastgele(yad)]));
    q.dogru = q.dogruMetin = batiAd(K[0]);
    q.ipucu = 'Dörtlü aralığın üstündeki ses köktür. Dörtlü yoksa akor zaten üçlülerle dizilmiştir';
  } else if (tip === 'hangi') {
    const t2 = tur === 'M' ? 'm' : 'M', K2 = akorKur(K[0], t2);
    if (!K2) return cevrimSoru(tip, o);
    q.soru = { metin: akAd(K[0], tur) + ' akoru' }; q.alt = (d ? AKOR_DURUM[d].replace('çevrim', 'çevrimi') : 'Kök durumu') + ' hangisi?';
    q.siklar = [0, 1, 2].map(function (i) { return { key: String(i), porte: akPorte(akCevir(K, i)) }; }).concat([{ key: 'x', porte: akPorte(akCevir(K2, d)) }]);
    q.dogru = String(d); q.dogruMetin = akSesler(akCevir(K, d));
  } else if (tip === 'pes') {
    q.soru = { metin: akAd(K[0], tur) + ' akoru · ' + AKOR_DURUM[d].toLocaleLowerCase('tr'), kucuk: true }; q.alt = 'En pesteki ses hangisi?';
    q.siklar = akMetinSik(K.map(function (n) { return batiAd(n); }).concat([batiAd({ h: (K[0].h + 1) % 7, a: null })]));
    q.dogru = q.dogruMetin = batiAd(K[d]);
    q.ipucu = 'Önce akorun üç sesini yaz: kök, üçlü, beşli';
  } else if (tip === 'dokun') {
    q.soru = { metin: 'Bir akorun sesleri, pestten tize', kucuk: true }; q.alt = 'Akorun köküne dokun';
    q.dogruMetin = batiAd(K[0]); q.ipucu = 'Komşu iki ses arasında dörtlü varsa kök, dörtlünün üstündeki sestir';
    akDokun(q, L, L[(3 - d) % 3]);
  } else {
    q.tip = 'yer'; q.soru = { metin: akAd(K[0], tur) + ' akoru · ' + AKOR_DURUM[d].toLocaleLowerCase('tr'), kucuk: true }; q.alt = 'En pesteki ses yazılı. Üstündeki iki sesi sırayla yaz';
    q.yer = { slotlar: [{ sabit: L[0] }, {}, {}], palet: 'bati', beklenen: L, smax: 43 };
    q.dogruMetin = akSesler(L);
  }
  return q;
}

// ---------- b24: DERECELER ----------
// Minörde V ve vii° yükseltilmiş 7. sesle (yeden) kurulur
const DERECE = {
  'majör': { rakam: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], tur: ['M', 'm', 'm', 'M', 'M', 'm', 'e'] },
  'minör': { rakam: ['i', 'ii°', 'III', 'iv', 'V', 'VI', 'vii°'], tur: ['m', 'e', 'M', 'm', 'M', 'M', 'e'] }
};
function dereceAkoru(s, ton, d, dogal) {   // d: 0..6
  const D = (ton === 'majör' ? majorDizi(s) : minorDizi(s, !dogal && (d === 4 || d === 6) ? 'armonik' : 'dogal')).slice(0, 7);
  const L = [0, 2, 4].map(function (k) { const n = D[(d + k) % 7]; return { h: n.h, o: n.o + (d + k >= 7 ? 1 : 0), a: n.a || null }; });
  return adim(L[0]) > 35 ? akKaydir(L, -1) : L;
}
function drYazilir(L) { return L.every(function (n) { return !n.a || n.a === '#' || n.a === 'b'; }); }
function drAciklama(s, ton, d, L) {
  const T = DERECE[ton];
  return '<b>' + tonAd(s, ton) + ' tonunda ' + T.rakam[d] + '</b>: ' + akAd(L[0], T.tur[d]) + ' akoru (' + akSesler(L) + ').' +
    (ton === 'minör' && (d === 4 || d === 6) ? '<br>Tonun 7. sesi yarım ses yükseltilir ve yeden olur: ' + batiAd(L[d === 4 ? 1 : 0], true) + (L[d === 4 ? 1 : 0].a ? '' : '♮') + '.' : '');
}
function dereceSoru(tip, tonlar, kumeler, o) {
  o = o || {};
  const ton = o.ton || rastgele(tonlar), T = DERECE[ton];
  let s = rastgele(kumeler), d = o.d == null ? Math.floor(Math.random() * 7) : o.d, L = dereceAkoru(s, ton, d);
  if (!drYazilir(L)) { s = 0; L = dereceAkoru(s, ton, d); }
  const q = { oge: 'b:d:' + (ton === 'majör' ? 'M' : 'm') + (d + 1), tip: 'secim', aciklama: drAciklama(s, ton, d, L), ipucu: 'Akorun kökü tonun kaçıncı sesi? Karar sesinden başlayarak say' };
  if (tip === 'tur') {
    if (ton === 'minör' && d === 2) return dereceSoru(tip, tonlar, kumeler, Object.assign({}, o, { ton: ton, d: rastgele([0, 1, 3, 4, 5, 6]) }));
    q.soru = { metin: akBuyuk(ton) + ' tonda ' + (d + 1) + '. derece akoru', kucuk: true };
    q.alt = ton === 'minör' && (d === 4 || d === 6) ? 'Yeden yükseltilmiş. Akorun türü nedir?' : 'Türü nedir?';
    q.siklar = AKOR_UC.map(function (t) { return { key: t, metin: akBuyuk(AKOR_TUR[t].ad) }; });
    q.dogru = T.tur[d]; q.dogruMetin = akBuyuk(AKOR_TUR[T.tur[d]].ad);
    q.aciklama = akBuyuk(ton) + ' tonda sıra: ' + T.rakam.map(function (r, i) { return i === d ? '<b>' + r + '</b>' : r; }).join(' ') + '. Büyük harf majör, küçük harf minör, ° eksik akordur.<br>' + q.aciklama;
    q.ipucu = (ton === 'majör' ? 'Do’dan başlayan işaretsiz' : 'La’dan başlayan') + ' dizide bu sese gel, üstüne harf atlayarak iki ses daha koy ve üçlüleri ölç';
  } else if (tip === 'rakam') {
    const yan = [1, 2, 3, 4, 5, 6].map(function (k) { return (d + k) % 7; });
    q.soru = { porte: { donanim: donanimNotalari(s), notalar: [{ akor: ton === 'minör' ? drDonanimli(L, s) : akIsaretsiz(L) }], enAz: 170, kirp: true } };
    q.alt = tonAd(s, ton) + ' tonunda bu akor hangi derece?';
    q.siklar = [d].concat(karistir(yan).slice(0, 3)).map(function (k) { return { key: String(k), metin: T.rakam[k] }; });
    q.dogru = String(d); q.dogruMetin = T.rakam[d];
  } else if (tip === 'akor') {
    const t = T.tur[d], dt = t === 'M' ? 'm' : t === 'm' ? 'M' : 'm', kom = dereceAkoru(s, ton, rastgele([(d + 1) % 7, (d + 6) % 7, (d + 4) % 7, (d + 3) % 7]))[0];
    q.soru = { metin: tonAd(s, ton) + ' tonu · ' + T.rakam[d] }; q.alt = 'Bu derecede hangi akor var?';
    q.siklar = akAdSiklari(L, t, kom, dt);
    q.dogru = q.dogruMetin = akAd(L[0], t);
  } else if (tip === 'yeden') {
    // Doğal minörün 5. ve 7. derece akoru: yükselecek ses hangisi?
    const v = rastgele([4, 6]), N = dereceAkoru(s, 'minör', v, true), Y = dereceAkoru(s, 'minör', v), hedef = N[v === 4 ? 1 : 0];
    q.oge = 'b:d:m' + (v + 1);
    q.soru = { metin: tonAd(s, 'minör') + ' tonu · ' + (v + 1) + '. derece akoru', kucuk: true }; q.alt = 'Yeden olması için yarım ses yükselecek sese dokun';
    q.dogruMetin = batiAd(hedef); q.aciklama = drAciklama(s, 'minör', v, Y); q.ipucu = 'Tonun 7. sesi, karar sesinin hemen altındaki sestir';
    akDokun(q, akKarisik(N), hedef);
  } else {
    q.tip = 'yer'; q.soru = { metin: tonAd(s, ton) + ' tonu · ' + T.rakam[d] }; q.alt = 'Kökü yazılı. Üçlüsünü ve beşlisini işaretleriyle yaz';
    q.yer = { slotlar: [{ sabit: L[0] }, {}, {}], palet: 'bati', beklenen: L, smax: 43 };
    q.dogruMetin = akSesler(L); q.ipucu = 'Tonun donanımında hangi işaretler var? Rakamın yazılışı akorun türünü de söyler';
  }
  return q;
}
// Donanım yazılıyken akorun önünde yalnız donanımdan ayrılan işaret durur (minörde yeden)
function drDonanimli(L, s) {
  const D = {}; donanimNotalari(s).forEach(function (n) { D[n.h] = n.a; });
  return L.map(function (n) { return { h: n.h, o: n.o, a: (D[n.h] || null) === (n.a || null) ? null : n.a || 'n' }; });
}
function akIsaretsiz(L) { return L.map(function (n) { return { h: n.h, o: n.o, a: null }; }); }

// ---------- b25: DOMİNANT YEDİLİ ----------
function yediliAkoru(s) { const k = dereceAkoru(s, 'majör', 4)[0], L = akorKur(k, 'd'); return L && adim(L[3]) > 42 ? akKaydir(L, -1) : L; }
function yediliAciklama(s, ton, L) {
  const k = tonikNota(s, ton);
  return '<b>' + tonAd(s, ton) + ' tonunda V7</b>: ' + akSesler(L) + '.<br>Yeden <b>' + batiAd(L[1], true) + '</b> yarım ses çıkıp ' + batiAd(k, true) + ' olur, yedili <b>' + batiAd(L[3], true) + '</b> bir basamak iner.';
}
function yediliSoru(tip, tonlar, kumeler) {
  const uygun = kumeler.filter(function (s) { return yediliAkoru(s); }), ton = rastgele(tonlar);
  let s = rastgele(uygun);
  // Minörde V7 aynı adlı majörünküyle aynıdır (3 işaret sağdaki majör)
  const sM = ton === 'minör' ? s + 3 : s;
  const L = sM <= 7 ? yediliAkoru(sM) : null;
  if (!L) return yediliSoru(tip, ['majör'], kumeler);
  const q = { oge: 'b:s:' + tip, tip: 'secim', aciklama: yediliAciklama(s, ton, L), ipucu: 'Kökten yukarı: büyük üçlü, tam beşli, küçük yedili' };
  if (tip === 'hangi') {
    const H = {}, kok = rastgele(AKOR_KOK.filter(function (k) { return ['d', 'M7', 'm7', 'y'].every(function (t) { return akorKur({ h: k[0], o: 4, a: k[1] || null }, t); }); }));
    ['d', 'M7', 'm7', 'y'].forEach(function (t) { const x = akorKur({ h: kok[0], o: 4, a: kok[1] || null }, t); H[t] = adim(x[3]) > 42 ? akKaydir(x, -1) : x; });
    q.soru = { metin: 'Dominant yedili akoru' }; q.alt = 'Dördünün de kökü ' + batiAd(H.d[0]) + '. Hangisi?';
    q.siklar = ['d', 'M7', 'm7', 'y'].map(function (t) { return { key: t, porte: akPorte(H[t]) }; });
    q.dogru = 'd'; q.dogruMetin = akSesler(H.d); q.aciklama = akAciklama(H.d, 'd');
  } else if (tip === 'ton') {
    s = sM;
    q.aciklama = yediliAciklama(s, 'majör', L);
    q.soru = { porte: akPorte(L) }; q.alt = 'Bu dominant yedili hangi majör tonun V7 akorudur?';
    const dis = benzersiz([s + 1, s - 1, s + 2, s - 2, s + 3, s - 3].filter(function (k) { return k >= -7 && k <= 7; })).slice(0, 3);
    q.siklar = [s].concat(dis).map(function (k) { return { key: String(k), metin: tonAd(k, 'majör') }; });
    q.dogru = String(s); q.dogruMetin = tonAd(s, 'majör');
    q.ipucu = 'Kök, tonun 5. sesidir. Kökten tam beşli aşağı in';
  } else if (tip === 'ses') {
    const yeden = Math.random() < 0.5, hedef = L[yeden ? 1 : 3];
    q.soru = { metin: tonAd(s, ton) + ' tonu · V7' }; q.alt = yeden ? 'Yedene, tonun yükselmek isteyen 7. sesine dokun' : 'Akorun yedilisine, inmek isteyen sese dokun';
    q.dogruMetin = batiAd(hedef); q.ipucu = yeden ? 'Yeden, karar sesinin yarım ses altındadır' : 'Kökü bul, ondan yedi harf yukarı say';
    akDokun(q, akKarisik(L), hedef);
  } else if (tip === 'cozul') {
    const D = ton === 'majör' ? majorDizi(s) : minorDizi(s, 'dogal'), k = D[0].h;
    // Yeden ve yedilinin üstündeki ve altındaki sesler: yeden çıkar mı iner mi × yedili iner mi çıkar mı
    const bul = function (n, yon) { const a = adim(n) + yon, y = adimdanNota(a), d = (y.h - k + 7) % 7; return { h: y.h, o: y.o, a: D[d].a || null }; };
    const Y = L[1], S = L[3], cift = [[bul(Y, 1), bul(S, -1)], [bul(Y, 1), bul(S, 1)], [bul(Y, -1), bul(S, -1)], [bul(Y, -1), bul(S, 1)]];
    q.soru = { porte: akPorte([Y, S]) }; q.alt = tonAd(s, ton) + ' tonunda V7’nin yedeni ve yedilisi. Karar akoruna hangi iki sesle çözülürler?';
    q.siklar = cift.map(function (c, i) { return { key: 'c' + i, porte: akPorte(c) }; });
    q.dogru = 'c0'; q.dogruMetin = akSesler(cift[0]);
    q.ipucu = 'Alttaki yeden karar sesine çıkar; üstteki yedili ters yöne gider';
  } else {
    q.tip = 'yer'; q.soru = { metin: tonAd(s, ton) + ' tonu · V7' }; q.alt = 'Kökü yazılı. Üçlüsünü, beşlisini ve yedilisini yaz';
    q.yer = { slotlar: [{ sabit: L[0] }, {}, {}, {}], palet: 'bati', beklenen: L, smax: 43 };
    q.dogruMetin = akSesler(L);
  }
  return q;
}

// ---------- b26: KADANSLAR ----------
// son iki akor, derece sırası olarak (0 = I). Yarım kadansın önünde I, ii ya da IV olabilir
const KADANS = {
  tam: { ad: 'Tam (otantik) kadans', ilk: [4], son: 0, acik: 'V ya da V7’den I’e: cümle kararda, en kesin biçimde biter.' },
  yarim: { ad: 'Yarım kadans', ilk: [0, 1, 3], son: 4, acik: 'Cümle V üzerinde durur: soru sorulmuş, cevabı bekleniyor gibidir.' },
  plagal: { ad: 'Plagal kadans', ilk: [3], son: 0, acik: 'IV’ten I’e: yeden kullanılmadan, daha yumuşak bir bitiş.' },
  kirik: { ad: 'Kırık kadans', ilk: [4], son: 5, acik: 'V’ten sonra I beklenirken vi gelir; cümle bitmez, sürer.' }
};
const KADANS_SIRA = ['tam', 'yarim', 'plagal', 'kirik'];
const KADANS_ON = [[0], [0, 3], [0, 5], [0, 5, 3], [0, 1], [0, 4, 0], [0, 3, 1]];
function kdRakam(ton, L) { return L.map(function (d) { return DERECE[ton].rakam[d]; }); }
function kdPorte(s, ton, ikili, rakam) {
  return { donanim: donanimNotalari(s), notalar: ikili.map(function (d) { return { akor: drDonanimli(dereceAkoru(s, ton, d), s) }; }), aralik: 58, enAz: 190, kirp: true, etiketler: rakam ? kdRakam(ton, ikili) : undefined };
}
function kdMetin(x, ton) { return ton === 'minör' ? x.replace(/\bI\b/g, 'i').replace(/\bIV\b/g, 'iv').replace(/\bvi\b/g, 'VI') : x; }
function kadansSoru(tip, tonlar, kumeler, o) {
  o = o || {};
  const ton = rastgele(tonlar), k = o.k || rastgele(KADANS_SIRA), K = KADANS[k];
  let s = rastgele(kumeler);
  const ikiliOf = function (x) { return [rastgele(KADANS[x].ilk), KADANS[x].son]; }, ikili = ikiliOf(k);
  const q = { oge: 'b:n:' + k, tip: 'secim', aciklama: '<b>' + K.ad + '</b> (' + kdRakam(ton, ikili).join(' – ') + '): ' + kdMetin(K.acik, ton), ipucu: 'Cümle hangi akorda duruyor, ondan önce hangi akor var?' };
  const adlar = KADANS_SIRA.map(function (x) { return { key: x, metin: KADANS[x].ad }; });
  if (tip === 'ad' || tip === 'adRakam') {
    q.soru = { porte: kdPorte(s, ton, ikili, tip === 'adRakam') }; q.alt = tonAd(s, ton) + ' tonunda bir cümle bu iki akorla bitiyor. Hangi kadans?';
    q.siklar = adlar; q.dogru = k; q.dogruMetin = K.ad;
    q.aciklama += '<br>' + ikili.map(function (d) { return DERECE[ton].rakam[d] + ' = ' + akAd(dereceAkoru(s, ton, d)[0], DERECE[ton].tur[d]); }).join(', ') + '.';
    if (tip === 'ad') q.ipucu = 'Önce iki akorun kökünü oku, sonra tonun kaçıncı sesleri olduklarını bul';
  } else if (tip === 'yuruyus') {
    let on = rastgele(KADANS_ON); if (on[on.length - 1] === ikili[0]) on = on.slice(0, -1); if (!on.length) on = [0, 5];
    q.soru = { metin: kdRakam(ton, on.concat(ikili)).join(' – ') }; q.alt = 'Bu akorlarla giden cümle hangi kadansla bitiyor?';
    q.siklar = adlar; q.dogru = k; q.dogruMetin = K.ad;
    q.ipucu = 'Yalnız son iki akora bak';
  } else if (tip === 'son') {
    q.soru = { metin: tonAd(s, ton) + ' tonu · ' + K.ad.toLocaleLowerCase('tr'), kucuk: true }; q.alt = 'Cümle hangi akorla biter?';
    q.siklar = [0, 3, 4, 5].map(function (d) { return { key: String(d), metin: akAd(dereceAkoru(s, ton, d)[0], DERECE[ton].tur[d]) }; });
    q.dogru = String(K.son); q.dogruMetin = akAd(dereceAkoru(s, ton, K.son)[0], DERECE[ton].tur[K.son]);
    q.ipucu = 'Önce kadansın son derecesini hatırla, sonra o derecenin akorunu bul';
  } else {
    q.soru = { metin: K.ad }; q.alt = 'Dört bitiş de ' + tonAd(s, ton) + ' tonunda. Hangisi bu kadans?';
    q.siklar = KADANS_SIRA.map(function (x) { return { key: x, porte: kdPorte(s, ton, x === k ? ikili : ikiliOf(x), false) }; });
    q.dogru = k; q.dogruMetin = K.ad;
    q.ipucu = 'Her şıkta son akorun köküne bak';
  }
  return q;
}

// ---------- ÜNİTELER ----------
function akUretici(f, tipler) {   // f(tip) tek soru üretir; tipler sırayla döner
  const a = Array.prototype.slice.call(arguments, 2);
  return function (n) { const L = []; for (let i = 0; i < n; i++) L.push(f.apply(null, [tipler[i % tipler.length]].concat(a))); return karistir(L); };
}
const AK_IKI = ['majör', 'minör'], AK_AZ = [-2, -1, 0, 1, 2], AK_COK = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
BATI_UNITELER.push(
  bUnite('b22', 0, 'Üç sesli akorlar', 'Majör, minör, eksik, artık', [
    { id: 'b22-1', tip: 'seviye', ad: 'Majör ve minör akor', soruSay: 8, uret: akUretici(akorSoru, ['ad', 'kok', 'ad', 'ses'], ['M', 'm'], { dogal: true }) },
    { id: 'b22-2', tip: 'seviye', ad: 'Eksik ve artık akor', soruSay: 10, uret: akUretici(akorSoru, ['tur', 'hangi', 'yapi', 'tur', 'hangi'], AKOR_UC) },
    { id: 'b22-yer', tip: 'yer', ad: 'Akoru porteye kur', soruSay: 8, uret: akUretici(akorSoru, ['kur'], AKOR_UC) },
    { id: 'b22-boss', tip: 'boss', ad: 'Üç sesli akorlar finali', soruSay: 12, uret: akUretici(akorSoru, ['ad', 'kur', 'tur', 'kok', 'hangi', 'ses'], AKOR_UC) }
  ]),
  bUnite('b23', 0, 'Akor çevrimleri', 'En pesteki ses hangisi?', [
    { id: 'b23-1', tip: 'seviye', ad: 'Üç durum', soruSay: 8, uret: akUretici(cevrimSoru, ['durum', 'pes', 'hangi', 'durum'], { dogal: true }) },
    { id: 'b23-2', tip: 'seviye', ad: 'Çevrilmiş akorun kökü', soruSay: 8, uret: akUretici(cevrimSoru, ['dokun', 'kok', 'dokun', 'kok']) },
    { id: 'b23-3', tip: 'seviye', ad: 'Üst sesler yer değiştirirse', soruSay: 8, uret: akUretici(cevrimSoru, ['durum', 'durum', 'kok', 'durum'], { acik: true }) },
    { id: 'b23-yer', tip: 'yer', ad: 'Çevrimi porteye yaz', soruSay: 8, uret: akUretici(cevrimSoru, ['kur']) },
    { id: 'b23-boss', tip: 'boss', ad: 'Çevrimler finali', soruSay: 12, uret: akUretici(cevrimSoru, ['durum', 'hangi', 'kur', 'dokun', 'kok', 'pes'], { acik: true, turler: ['M', 'm', 'M', 'm', 'e'] }) }
  ]),
  bUnite('b24', 0, 'Tonun akorları', 'Yedi derece, Roma rakamları', [
    { id: 'b24-1', tip: 'seviye', ad: 'Majör tonun yedi akoru', soruSay: 10, uret: akUretici(dereceSoru, ['rakam', 'tur', 'akor', 'rakam', 'akor'], ['majör'], AK_AZ) },
    { id: 'b24-2', tip: 'seviye', ad: 'Minör tonun akorları', soruSay: 10, uret: akUretici(dereceSoru, ['yeden', 'tur', 'rakam', 'yeden', 'akor'], ['minör'], AK_AZ) },
    { id: 'b24-yer', tip: 'yer', ad: 'Dereceden akor kur', soruSay: 8, uret: akUretici(dereceSoru, ['kur'], AK_IKI, [-3, -2, -1, 0, 1, 2, 3]) },
    { id: 'b24-boss', tip: 'boss', ad: 'Dereceler finali', soruSay: 12, uret: akUretici(dereceSoru, ['rakam', 'akor', 'kur', 'yeden', 'tur', 'rakam'], AK_IKI, AK_COK) }
  ]),
  bUnite('b25', 0, 'Dominant yedili', 'V7 ve çözülüşü', [
    { id: 'b25-1', tip: 'seviye', ad: 'V7 nasıl kurulur?', soruSay: 8, uret: akUretici(yediliSoru, ['hangi', 'ton', 'ton', 'hangi'], ['majör'], AK_AZ) },
    { id: 'b25-2', tip: 'seviye', ad: 'Yeden çıkar, yedili iner', soruSay: 8, uret: akUretici(yediliSoru, ['ses', 'cozul', 'ses', 'cozul'], AK_IKI, AK_AZ) },
    { id: 'b25-yer', tip: 'yer', ad: 'V7’yi porteye yaz', soruSay: 8, uret: akUretici(yediliSoru, ['kur'], AK_IKI, [-3, -2, -1, 0, 1, 2, 3]) },
    { id: 'b25-boss', tip: 'boss', ad: 'Dominant yedili finali', soruSay: 10, uret: akUretici(yediliSoru, ['ton', 'cozul', 'kur', 'ses', 'hangi'], AK_IKI, AK_COK) }
  ]),
  bUnite('b26', 0, 'Kadanslar', 'Tam, yarım, plagal, kırık', [
    { id: 'b26-1', tip: 'seviye', ad: 'Rakamlardan kadans', soruSay: 8, uret: akUretici(kadansSoru, ['adRakam', 'yuruyus'], ['majör'], AK_AZ) },
    { id: 'b26-2', tip: 'seviye', ad: 'Porteden kadans', soruSay: 10, uret: akUretici(kadansSoru, ['ad', 'hangi', 'son', 'ad', 'hangi'], ['majör'], AK_AZ) },
    { id: 'b26-3', tip: 'seviye', ad: 'Minörde kadanslar', soruSay: 10, uret: akUretici(kadansSoru, ['adRakam', 'hangi', 'son', 'ad', 'yuruyus'], ['minör'], AK_AZ) },
    { id: 'b26-boss', tip: 'boss', ad: 'Akorlar büyük finali', soruSay: 14, uret: function (n) {
        const u = [
          akUretici(kadansSoru, ['ad', 'hangi', 'son', 'yuruyus'], AK_IKI, AK_COK)(Math.ceil(n * 0.4)),
          akUretici(yediliSoru, ['cozul', 'ton', 'kur'], AK_IKI, AK_AZ)(Math.ceil(n * 0.2)),
          akUretici(dereceSoru, ['rakam', 'akor', 'kur'], AK_IKI, AK_AZ)(Math.ceil(n * 0.2)),
          akUretici(cevrimSoru, ['durum', 'kur'], { acik: true })(Math.ceil(n * 0.15)), akUretici(akorSoru, ['tur', 'kur'], AKOR_UC)(Math.ceil(n * 0.15))];
        return karistir([].concat.apply([], u)).slice(0, n);
      } }
  ])
);

// ---------- DERSLER ----------
(function () {
  const U = function (id) { return BATI_UNITELER.find(function (u) { return u.id === id; }); };
  const ciz = function (spec) { return function () { return h('div', { class: 'kartPorte' }, porteSVG(spec)); }; };
  const N = function (hh, o, a) { return { h: hh, o: o, a: a || null }; };
  const dortTur = AKOR_UC.map(function (t) { return { akor: akorKur(N(0, 4), t) }; });
  const doMajor = akorKur(N(0, 4), 'M');
  U('b22').ders = function () {
    return [
      { baslik: 'Akor nedir?', cizim: ciz({ notalar: doMajor.concat([{ akor: doMajor }]), aralik: 44, etiketler: ['kök', 'üçlü', 'beşli', 'akor'] }),
        metin: '<p>Üçlülerle üst üste dizilen en az üç ses bir <b>akor</b> oluşturur. En alttaki <b>kök</b>tür ve akora adını verir. Üstündekiler kökten uzaklığına göre <b>üçlü</b> ve <b>beşli</b> diye anılır.</p>' },
      { baslik: 'Dört tür', cizim: ciz({ notalar: dortTur, aralik: 58, etiketler: ['majör', 'minör', 'eksik', 'artık'] }),
        metin: '<p><b>Majör</b>: büyük üçlü, tam beşli.<br><b>Minör</b>: küçük üçlü, tam beşli.<br><b>Eksik</b>: küçük üçlü, eksik beşli.<br><b>Artık</b>: büyük üçlü, artık beşli.</p>' }
    ];
  };
  U('b23').ders = function () {
    return [
      { baslik: 'Üç durum', cizim: ciz({ notalar: [0, 1, 2].map(function (d) { return { akor: akCevir(doMajor, d) }; }), aralik: 70, etiketler: ['kök durumu', '1. çevrim', '2. çevrim'] }),
        metin: '<p>Akorun sesleri aynı kalır, <b>en pesteki ses</b> değişir.</p><p>En peste kök varsa <b>kök durumu</b>, üçlü varsa <b>birinci çevrim</b>, beşli varsa <b>ikinci çevrim</b>.</p>' },
      { baslik: 'Kökü bulmak', cizim: ciz({ notalar: akCevir(doMajor, 1), aralik: 44, etiketler: ['Mi', 'Sol', 'Do'] }),
        metin: '<p>Sesleri harf atlayarak sırala: Mi Sol Do yerine <b>Do Mi Sol</b>. En alta kalan kök.</p><p>Kısa yol: çevrilmiş bir akorda iki komşu ses arasında <b>dörtlü</b> vardır. Kök, bu dörtlünün <b>üstündeki</b> sestir (Sol–<b>Do</b>).</p>' },
      { baslik: 'Üst sesler önemli değil', cizim: ciz({ notalar: [{ akor: [N(2, 4), N(4, 4), N(0, 5)] }, { akor: [N(2, 4), N(0, 5), N(4, 5)] }], aralik: 60 }),
        metin: '<p>İkisi de Do majörün <b>birinci çevrimi</b>dir. Üstteki sesler yer değiştirse de en peste Mi kaldığı sürece durum değişmez.</p>' }
    ];
  };
  U('b24').ders = function () {
    const dizi = function (ton) { return ciz({ notalar: [0, 1, 2, 3, 4, 5, 6].map(function (d) { return { akor: dereceAkoru(0, ton, d) }; }), aralik: 40, enAz: 330, etiketler: DERECE[ton].rakam }); };
    return [
      { baslik: 'Her sese bir akor', cizim: dizi('majör'), metin: '<p>Dizinin her sesi üzerine, yalnız o dizinin sesleriyle bir akor kurulur. Derece <b>Roma rakamı</b> ile yazılır.</p><p>Bu oyunda büyük harf <b>majör</b>, küçük harf <b>minör</b>, ° işareti <b>eksik</b> akoru gösterir. Bazı kitaplar bütün rakamları büyük yazar.</p>' },
      { baslik: 'Üç ana akor', metin: '<p>Majör tonda üç akor majördür:</p><p><b>I</b> tonik (karar akoru)<br><b>IV</b> alt dominant<br><b>V</b> dominant</p><p>ii, iii ve vi minör, vii° eksiktir. Bu sıra bütün majör tonlarda aynıdır.</p>' },
      { baslik: 'Minörde yeden', cizim: dizi('minör'), metin: '<p>Doğal minörün 7. sesi karara tam ses uzaktır. V ve vii° akorlarında bu ses çoğunlukla <b>yarım ses yükseltilir</b> ve <b>yeden</b> olur: La minörde Sol yerine Sol♯.</p><p>Böylece V, minör tonda da majör akordur.</p>' }
    ];
  };
  U('b25').ders = function () {
    const V = yediliAkoru(0);
    return [
      { baslik: 'V7 nasıl kurulur?', cizim: ciz({ notalar: V.concat([{ akor: V }]), aralik: 42, etiketler: ['kök', 'üçlü', 'beşli', 'yedili', 'V7'] }),
        metin: '<p>Tonun 5. derecesindeki majör akora kökten <b>küçük yedili</b> eklenir. Do majörde: Sol Si Re Fa.</p><p>Adı <b>dominant yedili</b>dir, <b>V7</b> diye yazılır.</p>' },
      { baslik: 'Çözülüş', cizim: ciz({ notalar: [{ akor: [V[1], V[3]] }, { akor: [N(0, 5), N(2, 5)] }], aralik: 70, etiketler: ['Si – Fa', 'Do – Mi'] }),
        metin: '<p>V7 karar akoruna gitmek ister. İki sesi bunu belirler:</p><p><b>Yeden</b> (Si) yarım ses <b>çıkar</b>, karar sesi Do’ya varır.<br><b>Yedili</b> (Fa) bir basamak <b>iner</b>, Mi’ye varır.</p>' },
      { baslik: 'Minörde de aynı', metin: '<p>Do minörün V7 akoru da Sol Si Re Fa’dır: yeden yükseltildiği için Si bemolsüzdür.</p><p>Fark varışta: yedili Fa bu kez <b>Mi♭</b>’e iner.</p>' }
    ];
  };
  U('b26').ders = function () {
    const iki = function (k, ilk) { return kdPorte(0, 'majör', [ilk == null ? KADANS[k].ilk[0] : ilk, KADANS[k].son], true); };
    const kart = function (a, b) { return function () { return h('div', null, h('div', { class: 'kartPorte' }, porteSVG(a)), h('div', { class: 'kartPorte' }, porteSVG(b))); }; };
    return [
      { baslik: 'Kadans', metin: '<p>Bir cümlenin sonundaki akor hareketine <b>kadans</b> denir. Noktalama işareti gibidir: kimi nokta koyar, kimi virgül.</p><p>Türünü bulmak için <b>son iki akora</b> bakılır.</p>' },
      { baslik: 'Kararda bitenler', cizim: kart(iki('tam'), iki('plagal')), metin: '<p><b>Tam (otantik) kadans</b>: V – I. En kesin bitiş; V yerine çoğu zaman V7 gelir.</p><p><b>Plagal kadans</b>: IV – I. Yeden yoktur, daha yumuşaktır.</p><p class="kucukNot">Bazı kitaplar “tam kadans” adını kararda biten iki tür için de kullanır.</p>' },
      { baslik: 'Kararda bitmeyenler', cizim: kart(iki('yarim', 1), iki('kirik')), metin: '<p><b>Yarım kadans</b>: cümle <b>V</b> üzerinde durur, devamı beklenir.</p><p><b>Kırık kadans</b>: V’ten sonra I yerine <b>vi</b> gelir. “Yanıltıcı kadans” da denir.</p>' },
      { baslik: 'Yarım karar ile karıştırma', metin: '<p>Makamdaki <b>yarım karar</b>, ezginin güçlü perdede durmasıdır. <b>Yarım kadans</b> ise akorların V üzerinde durmasıdır. Adları benzer ama biri ezgiye, öteki akorlara aittir.</p>' }
    ];
  };
})();

// ---------- TEKRAR ----------
const AK_OGE = {
  k: function (x) { return akorSoru(rastgele(['ad', 'tur', 'hangi', 'kur', 'ses']), AKOR_UC, { tur: x }); },
  c: function (x) { return cevrimSoru(rastgele(['durum', 'hangi', 'pes', 'kur']), { durum: +x }); },
  d: function (x) { return dereceSoru(rastgele(['rakam', 'akor', 'kur']), AK_IKI, AK_AZ, { ton: x[0] === 'M' ? 'majör' : 'minör', d: +x[1] - 1 }); },
  s: function (x) { return yediliSoru(x, AK_IKI, AK_AZ); },
  n: function (x) { return kadansSoru(rastgele(['ad', 'hangi', 'son', 'yuruyus']), AK_IKI, AK_AZ, { k: x }); }
};
const AK_OGE_AD = {};   // Tekrar kimliği → görünen ad
AKOR_UC.forEach(function (t) { AK_OGE_AD['b:k:' + t] = akBuyuk(AKOR_TUR[t].ad) + ' akor'; });
AKOR_DURUM.forEach(function (x, i) { AK_OGE_AD['b:c:' + i] = 'Akor: ' + x.toLocaleLowerCase('tr'); });
AK_IKI.forEach(function (t) { DERECE[t].rakam.forEach(function (r, i) { AK_OGE_AD['b:d:' + (t === 'majör' ? 'M' : 'm') + (i + 1)] = akBuyuk(t) + ' tonda ' + r; }); });
Object.assign(AK_OGE_AD, { 'b:s:hangi': 'Dominant yedili', 'b:s:ton': 'V7’nin tonu', 'b:s:ses': 'V7’nin yedeni ve yedilisi', 'b:s:cozul': 'V7’nin çözülüşü', 'b:s:kur': 'V7 kurmak' });
KADANS_SIRA.forEach(function (k) { AK_OGE_AD['b:n:' + k] = KADANS[k].ad; });
