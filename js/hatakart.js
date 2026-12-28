// =====================================================
// YANLIŞTA ÖĞRETİCİ KART
// Perde sorusunda yanlış cevaptan sonra ilgili perde merdiveni (doğru yeşil, seçilen kırmızı);
// Koma sorusunda aralık kartı (ad · koma · harf · diyez · bemol, sorulan yüz vurgulu).
// Makam sorusunda seçilen makamla doğru makam yan yana; karar ve güçlü sorusunda dizide iki perde.
// Aynı öğede ikinci hatada tek satır; finallerde kartlar seviye sonunda toplu gösterilir.
// =====================================================
'use strict';

// Perdenin içinde durduğu iki tam perde
function hkAralik(p) {
  let alt = null, ust = null;
  PERDELER.forEach(function (x) {
    if (!x.tam) return;
    if (x.koma <= p.koma && (!alt || x.koma > alt.koma)) alt = x;
  });
  if (!alt) return null;
  PERDELER.forEach(function (x) {
    if (x.tam && x.koma > alt.koma && (!ust || x.koma < ust.koma)) ust = x;
  });
  if (ust) return { alt: alt, ust: ust };
  // 0.55: en tiz perdenin (Tiz Çargâh) üstünde tam perde yok; altındaki merdiven gösterilir
  const T = PERDELER.filter(function (x) { return x.tam && x.koma < alt.koma; }).sort(function (a, b) { return b.koma - a.koma; });
  return T.length ? { alt: T[0], ust: alt } : null;
}

function hkPerdeSatir(sinif, p, alt, etiket) {
  const k = p.koma - alt.koma;
  return h('div', { class: 'hkSatir ' + sinif },
    h('span', { class: 'hkK' }, k ? '+' + k : '0'),
    h('span', { class: 'mdAd' }, h('b', null, p.ad), merdivenYazim(p)),
    h('span', { class: 'hkR' }, etiket));
}

function hkPerdeKarti(P, S) {
  const r = hkAralik(P);
  if (!r) return null;
  if (S === P) S = null;
  const icerde = function (x) { return x && x.koma > r.alt.koma && x.koma < r.ust.koma; };
  const svg = merdivenSVG(r.alt, r.ust, null, true);
  // adı olan ara perdelerin noktaları sırayla çizildi: doğruyu ve seçileni boya
  const adli = [];
  for (let k = 1; k < r.ust.koma - r.alt.koma; k++) if (KOMADAN_PERDE[r.alt.koma + k]) adli.push(r.alt.koma + k);
  svg.querySelectorAll('circle.mdNokta').forEach(function (c, i) {
    const koma = adli[i];
    if (icerde(P) && koma === P.koma) { c.setAttribute('class', 'hkDogru'); c.setAttribute('r', 6.5); }
    else if (icerde(S) && koma === S.koma) { c.setAttribute('class', 'hkYanlis'); c.setAttribute('r', 6.5); }
  });
  const S_ayni = S && hkAralik(S) && hkAralik(S).alt === r.alt;
  return h('div', { class: 'hkKart' },
    h('div', { class: 'hkBas' }, h('span', null, r.alt.ad + ' → ' + r.ust.ad + ' merdiveni')),
    h('div', { class: 'mdKutu' }, svg),
    hkPerdeSatir('d', P, r.alt, 'doğru'),
    S ? (S_ayni ? hkPerdeSatir('y', S, r.alt, 'senin seçimin')
      : h('div', { class: 'hkSatir y' }, h('span', { class: 'hkK' }, '✕'), h('span', { class: 'mdAd' }, h('b', null, S.ad), merdivenYazim(S)), h('span', { class: 'hkR' }, 'senin seçimin'))) : null);
}

function hkAralikIzgara(v, vurgu, yanlis) {
  const d = kmIsaretKod(v, '+'), b = kmIsaretKod(v, '-');
  const L = [['ad', 'Ad', h('b', null, v.ad)], ['koma', 'Koma', h('b', null, kmKoma(v))], ['harf', 'Harf', h('b', null, v.kod)],
    ['diyez', 'Diyez', d ? h('span', { class: 'hkGlif bravura' }, glifStr(d)) : h('b', null, '–')],
    ['bemol', 'Bemol', b ? h('span', { class: 'hkGlif bravura' }, glifStr(b)) : h('b', null, '–')]];
  return h('div', { class: 'hkIzgara' + (yanlis ? ' yan' : '') },
    L.map(function (x) { return h('div', { class: x[0] === vurgu ? 'vur' : '' }, h('small', null, x[1]), x[2]); }));
}

function hkKomaKarti(v, yuz, S) {
  if (S && S.v === v && !S.yon) S = null;
  const sv = S ? S.v : null;
  // seçilen sembolse onun yönü vurgulanır; değilse sorulan yüz
  const yYuz = S && S.yon ? (S.yon === '+' ? 'diyez' : 'bemol') : yuz;
  return h('div', { class: 'hkKart' },
    h('div', { class: 'hkBas' }, h('span', null, 'Aralık kartı')),
    h('div', { class: 'hkEtiket d' }, v.ad),
    hkAralikIzgara(v, yuz),
    sv ? h('div', { class: 'hkEtiket y' }, 'Senin seçimin: ' + sv.ad) : null,
    sv ? hkAralikIzgara(sv, yYuz, true) : null);
}

// ---- Makam (0.44) ----
function hkDonanimMetni(m) { return m.donanimYazilmaz ? 'yazılmaz' : m.donanimNota.length ? m.donanimNota.map(function (n) { return HARF_AD[n.h] + ' ' + isaretAdi(n.a); }).join(', ') : 'yok'; }
// İki makamın ayrıldığı ve birleştiği yönler
function hkMakamFark(a, b) {
  const L = [['Karar', a.karar, b.karar], ['Güçlü', a.guclu, b.guclu], ['Alt çeşni', a.altAd, b.altAd], ['Üst çeşni', a.ustAd, b.ustAd],
    ['Donanım', hkDonanimMetni(a), hkDonanimMetni(!a.donanimYazilmaz && !b.donanimYazilmaz && donanimAnahtar(a) === donanimAnahtar(b) ? a : b)], ['Seyir', a.seyir || '', b.seyir || '']].filter(function (x) { return x[1] && x[2]; });
  return { fark: L.filter(function (x) { return x[1] !== x[2]; }), ayni: L.filter(function (x) { return x[1] === x[2]; }) };
}
function hkPorte(o) { const s = porteSVG(o); porteKirp([s]); return h('div', { class: 'hkPorte' }, s); }
// Dizi portede; öteki makamda (hiçbir oktavda) bulunmayan sesler renkli
function hkMakamPorte(m, oteki, renk) {
  const S = {};
  oteki.dizi.forEach(function (n) { S[komaOf(n) % 53] = true; });
  return hkPorte({ notalar: m.dizi.map(function (n) { return S[komaOf(n) % 53] ? n : Object.assign({}, n, { renk: renk }); }), aralik: 33, enAz: 320 });
}
// secim: b oyuncunun seçtiği makamsa true; soru iki makamı karşılaştırıyorsa false
function hkMakamKarti(a, b, secim) {
  const F = hkMakamFark(a, b), renk = secim ? 'var(--yanlis)' : 'var(--vurgu)';
  return h('div', { class: 'hkKart hkMakam' },
    h('div', { class: 'hkBas' }, 'Makam karşılaştırma'),
    h('div', { class: 'hkEtiket' + (secim ? ' d' : '') }, a.ad + (secim ? ' · doğru' : '')), hkMakamPorte(a, b, secim ? 'var(--dogru)' : 'var(--kobalt)'),
    h('div', { class: 'hkEtiket' + (secim ? ' y' : '') }, b.ad + (secim ? ' · senin seçimin' : '')), hkMakamPorte(b, a, renk),
    F.fark.length ? h('div', { class: 'hkFark' }, h('b', null, ''), h('b', null, a.ad), h('b', null, b.ad),
      F.fark.map(function (x) { return [h('small', null, x[0]), h('span', null, x[1]), h('span', null, x[2])]; })) : null,
    F.ayni.length ? h('div', { class: 'hkNot' }, 'İkisinde de aynı: ' + F.ayni.map(function (x) { return x[0].toLocaleLowerCase('tr'); }).join(', ') + '.') : null);
}
// Karar ya da güçlü sorusunda: makamın dizisinde doğru perde yeşil, seçilen perde kırmızı
function hkMakamPerdeKarti(m, dogru, secilen, ad) {
  const yer = function (p) { return m.dizi.findIndex(function (n) { return komaOf(n) === PERDE[p].koma; }); }, d = yer(dogru), s = yer(secilen);
  if (d < 0) return null;
  const et = m.dizi.map(function (n, i) { return i === d ? ad : i === s ? 'seçimin' : ''; });
  return h('div', { class: 'hkKart hkMakam' },
    h('div', { class: 'hkBas' }, m.ad + ' dizisi'),
    hkPorte({ notalar: m.dizi.map(function (n, i) { return i === d || i === s ? Object.assign({}, n, { renk: i === d ? 'var(--dogru)' : 'var(--yanlis)' }) : n; }), aralik: 34, enAz: 330, etiketler: et }),
    h('div', { class: 'hkNot' }, s < 0 ? secilen + ' perdesi bu dizide yok.' : s === d ? '' : secilen + ' dizinin ' + (s + 1) + '. sesi, ' + ad + ' ise ' + (d + 1) + '. sesi (' + dogru + ').'));
}
function hkMakamBilgisi(veri, secilen) {
  if (veri.kartMakam) {
    const a = MAKAM[veri.kartMakam[0]], b = MAKAM[veri.kartMakam[1]];
    return { anahtar: 'mk:' + a.id + '|' + b.id, kart: function () { return hkMakamKarti(a, b, false); }, satir: function () { return '⚖️ <b>' + a.ad + '</b> ile <b>' + b.ad + '</b>'; } };
  }
  if (typeof secilen !== 'string' || typeof veri.dogru !== 'string') return null;
  const sade = function (x) { return x.replace(/^y\d+:/, ''); }, D = sade(veri.dogru), S = sade(secilen);
  if (D === S) return null;
  if (Object.prototype.hasOwnProperty.call(MAKAM, D) && Object.prototype.hasOwnProperty.call(MAKAM, S)) {
    const a = MAKAM[D], b = MAKAM[S];
    return { anahtar: 'mk:' + D + '|' + S, kart: function () { return hkMakamKarti(a, b, true); },
      satir: function () { return '⚖️ <b>' + a.ad + '</b> · sen <b class="hkK y">' + b.ad + '</b> dedin'; } };
  }
  const m = makamBul(veri.oge), ad = { karar: 'karar', guclu: 'güçlü' }[veri.yon];
  if (!m || !ad || m[veri.yon] !== D || !PERDE[D] || !PERDE[S]) return null;
  return { anahtar: 'mp:' + m.id + ':' + veri.yon, kart: function () { return hkMakamPerdeKarti(m, D, S, ad); },
    satir: function () { return '🧭 <b>' + m.ad + '</b>: ' + ad + ' ' + D + ' · sen <b class="hkK y">' + S + '</b> dedin'; } };
}

// Soru ve seçilen şıktan kartı üret (yoksa null)
function hataKartiUret(veri, secilen) {
  try {
    const oge = veri.oge || '';
    if (veri.kartPerde || oge.indexOf('p:') === 0) {
      // 0.55: kart cevabı gösterir. Oktav ve komşu perde sorusunda cevap, sorulan perdeden (oge) başkadır
      const P = PERDE[veri.cevapPerde || veri.kartPerde] || (veri.tip === 'secim' && typeof veri.dogru === 'string' && perdeOge(veri.dogru)) || perdeOge(oge);
      if (!P) return null;
      const S = secilen ? perdeOge(secilen) : null;
      return { anahtar: 'p:' + P.ad, kart: function () { return hkPerdeKarti(P, S); },
        satir: function () { const r = hkAralik(P); return '🪜 <b>' + P.ad + '</b>' + (r && !P.tam ? ' = ' + r.alt.ad + ' +' + (P.koma - r.alt.koma) : '') + (S && S !== P ? ' · sen <b class="hkK y">' + S.ad + '</b> dedin' : ''); } };
    }
    if (veri.kartMakam || oge.indexOf('m:') === 0) return hkMakamBilgisi(veri, secilen);
    if (oge.indexOf('k:') === 0) {
      const v = KM_VERI.find(function (x) { return x.oge === oge; });
      if (!v) return null;
      const yuz = veri.kmKart ? veri.kmKart.yuz : 'ad';
      let S = null;
      if (veri.kmKart && secilen !== undefined) {
        const b = kmSecilenBul(secilen, veri.kmKart.tur);
        S = b ? (b.v ? b : { v: b }) : null;
      }
      return { anahtar: oge, kart: function () { return hkKomaKarti(v, yuz, S); },
        satir: function () { return '📏 <b>' + v.ad + '</b> = ' + kmKoma(v) + ' koma · harf ' + v.kod + (S && (S.v !== v || S.yon) ? ' · sen <b class="hkK y">' + S.v.ad + '</b> dedin' : ''); } };
    }
  } catch (e) { console.warn(e); }
  return null;
}

// Geri bildirim paneline kartı ekler; finallerde sona saklar
function yanlisKarti(ic, veri, q) {
  if (!TUR || TUR.tip === 'deneme' || TUR.tip === 'ortak') return;
  const k = hataKartiUret(veri, q.secilen);
  if (!k) return;
  if (TUR.tip === 'boss') { (TUR.hataKartlari = TUR.hataKartlari || []).push(k); return; }
  TUR.kartSay = TUR.kartSay || {};
  const n = TUR.kartSay[k.anahtar] = (TUR.kartSay[k.anahtar] || 0) + 1;
  if (n === 1) {
    const kart = k.kart();
    if (!kart) return false;
    ic.appendChild(kart);
    if (q.tekrarEklendi) ic.appendChild(h('div', { class: 'hkNot' }, 'Bu soru birazdan bir kez daha gelecek.'));
    return true;
  } else {
    const kap = h('div', { class: 'hkKucuk' });
    kap.appendChild(h('span', { html: k.satir() }));
    kap.appendChild(h('button', { class: 'hkAc', type: 'button', onclick: function () { const el = k.kart(); if (el) kap.replaceWith(el); otoIptal(); } }, 'Kart'));
    ic.appendChild(kap);
  }
}

// Final sonunda: hataların kartları açılır bir bölümde
function hataKartlariBolumu(t) {
  const L = t && t.hataKartlari;
  if (!L || !L.length) return null;
  const tek = benzersiz(L, function (k) { return k.anahtar; });
  const kartlar = tek.map(function (k) { return k.kart(); }).filter(Boolean);
  if (!kartlar.length) return null;
  return h('details', { class: 'hkToplu' }, h('summary', null, '🔍 Hatalarını gözden geçir (' + kartlar.length + ')'), kartlar);
}
