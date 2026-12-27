// =====================================================
// MAKAM DALI, 0.51: Geçki (mk11)
// İki yol öğretilir: sesler aynı kalır, güçlü ya da karar değişir (görev değişikliği);
// ya da bir iki ses değişir (kimlik değişikliği). Ezgiler notadan okunur, sesli soru yoktur.
// makam-yeni.js'ten sonra, motor.js'ten önce yüklenir.
// =====================================================
'use strict';

// Çiftler iki yönde de sorulur. haber: yeni makamı ilk duyuran perdeler (ilk makamın dizisinde yoktur)
const GK_GOREV = [['huseyni', 'neva'], ['hicaz', 'uzzal'], ['neva', 'rast'], ['hicaz', 'nikriz'], ['karcigar', 'suzinak']];
const GK_KIMLIK = [
  { c: ['ussak', 'karcigar'], haber: [['Hisar'], ['Hüseyni']] },
  { c: ['rast', 'suzinak'], haber: [['Hisar'], ['Hüseyni']] },
  { c: ['ussak', 'kurdi'], haber: [['Kürdi'], ['Segâh']] },
  { c: ['ussak', 'humayun'], haber: [['Nim Hicaz', 'Dik Kürdi'], ['Çargâh', 'Segâh']] },
  { c: ['huseyni', 'uzzal'], haber: [['Nim Hicaz', 'Dik Kürdi'], ['Çargâh', 'Segâh']] },
  { c: ['rast', 'nikriz'], haber: [['Nim Hicaz', 'Dik Kürdi'], ['Çargâh', 'Segâh']] }
];
const GK_GOREV_YON = GK_GOREV.reduce(function (L, c) { return L.concat([{ a: c[0], b: c[1] }, { a: c[1], b: c[0] }]); }, []);
const GK_KIMLIK_YON = GK_KIMLIK.reduce(function (L, x) { return L.concat([{ a: x.c[0], b: x.c[1], haber: x.haber[0] }, { a: x.c[1], b: x.c[0], haber: x.haber[1] }]); }, []);
const GK_MAKAMLAR = benzersiz(GK_GOREV_YON.concat(GK_KIMLIK_YON).map(function (x) { return x.a; }));

function gkAd(n) { return KOMADAN_PERDE[komaOf(n)].ad; }
function gkOkt(n) { return komaOf(n) % 53; }
// Yalnız b dizisinde bulunan sesler (oktavı sayılmaz)
function gkYeniSesler(a, b) { const A = MAKAM[a].dizi.map(gkOkt); return benzersiz(MAKAM[b].dizi.filter(function (n) { return A.indexOf(gkOkt(n)) < 0; }).map(gkAd)); }
// Ekler: Uşşak’tan, Karcığar’a, Hüseyni’ye
function perdeDen(ad) { return perdeDe(ad) + 'n'; }
function perdeE(ad) {
  const unlu = ad.toLocaleLowerCase('tr').match(/[aâıoueiîöüû]/g).pop();
  return ad + '’' + (/[aâıoueiîöüû]$/i.test(ad) ? 'y' : '') + (/[aâıou]/.test(unlu) ? 'a' : 'e');
}
function gkBaslik(x) { return perdeDen(MAKAM[x.a].ad) + ' ' + perdeE(MAKAM[x.b].ad); }
function gkAciklama(x) {
  const a = MAKAM[x.a], b = MAKAM[x.b], yeni = gkYeniSesler(x.a, x.b), eski = gkYeniSesler(x.b, x.a), L = [];
  if (yeni.length) L.push('yeni gelen ' + (yeni.length > 1 ? 'sesler' : 'ses') + ': <b>' + yeni.join(', ') + '</b> (' + eski.join(', ') + ' yerine)'); else L.push('sesler aynı kalır');
  if (a.guclu !== b.guclu) L.push('güçlü ' + perdeDen(a.guclu) + ' <b>' + perdeE(b.guclu) + '</b> geçer');
  if (a.karar !== b.karar) L.push('karar ' + perdeDen(a.karar) + ' <b>' + perdeE(b.karar) + '</b> geçer');
  return '<b>' + gkBaslik(x) + '</b>: ' + L.join('; ') + '.';
}

// ---------- EZGİ: altı ölçü, 4/4. d: 1 dörtlük, 2 ikilik ----------
// p'den başlayıp hedefte biten n adımlı yürüyüş: komşu sese gider, en çok bir kez üçlü atlar
function gkYol(p, n, hedef, son, sart) {
  const R = [];
  (function yuru(L, atla) {
    if (L.length === n) { if (L[n - 1] === hedef && (!sart || sart(L))) R.push({ L: L, atla: atla }); return; }
    const o = L.length ? L[L.length - 1] : p;
    [-1, 1, -2, 2].forEach(function (d) {
      const y = o + d, buyuk = Math.abs(d) === 2;
      if (y < 0 || y > son || (buyuk && atla)) return;
      if (L.length >= 3 && y === L[L.length - 2] && L[L.length - 1] === L[L.length - 3]) return;   // aynı iki ses arasında gidip gelmesin
      yuru(L.concat(y), atla || buyuk);
    });
  })([], false);
  const D = R.filter(function (x) { return !x.atla; });
  return (rastgele(D.length && Math.random() < 0.7 ? D : R) || {}).L;
}
function gkIdx(m, perde) { const k = PERDE[perde].koma; return m.dizi.findIndex(function (n) { return komaOf(n) === k; }); }
// x: { a, b, haber }. k: yeni makamın başladığı ölçü (2-5). Karar değişiyorsa ilk yarı kendi kararında biter
function gkEzgi(x, k) {
  const a = MAKAM[x.a], b = MAKAM[x.b], kararli = a.karar !== b.karar;
  if (kararli) k = 4;
  for (let dene = 0; dene < 200; dene++) {
    const O = []; let onceki = null, tamam = true;
    for (let i = 1; i <= 6 && tamam; i++) {
      const m = i < k ? a : b, g = gkIdx(m, m.guclu), once = onceki === null ? null : komaOf(onceki);
      let p = once === null ? rastgele([0, g, g - 1]) : m.dizi.findIndex(function (n) { return komaOf(n) === once; });
      if (p < 0) { p = 0; m.dizi.forEach(function (n, j) { if (Math.abs(komaOf(n) - once) < Math.abs(komaOf(m.dizi[p]) - once)) p = j; }); }
      // uzun ses: ilk makamın son ölçüsünde, yeni makamın ilk ve beşinci ölçülerinde güçlüde; kararlarda kararda
      const karar = i === 6 || (kararli && i === 3), uzun = karar || i === k - 1 || i === 5 || (i === k && !x.haber) || (i === 1 && k > 2);
      const hedef = karar ? 0 : uzun ? g : rastgele([1, 2, 3, 4].filter(function (j) { return j !== g; }));
      const sart = i === k && x.haber ? function (L) { const y = L.map(function (j) { return gkAd(m.dizi[j]); }), yeni = gkYeniSesler(x.a, x.b), ilk = y.find(function (s) { return yeni.indexOf(s) >= 0; }); return x.haber.indexOf(ilk) >= 0; } : null;
      let L;
      if (once === null) { const r = gkYol(p, uzun ? 2 : 3, hedef, 6, sart); L = r && [p].concat(r); } else L = gkYol(p, uzun ? 3 : 4, hedef, 6, sart);
      if (!L) { tamam = false; break; }
      O.push(L.map(function (j, s) { return { n: m.dizi[j], d: uzun && s === L.length - 1 ? 2 : 1 }; }));
      onceki = m.dizi[L[L.length - 1]];
    }
    if (tamam) return { a: x.a, b: x.b, k: k, olculer: O };
  }
  return null;
}
function gkDuz(M) { return M.olculer.reduce(function (L, o) { return L.concat(o); }, []); }
function gkIlkYeni(M) { const Y = gkYeniSesler(M.a, M.b); return gkDuz(M).findIndex(function (x) { return Y.indexOf(gkAd(x.n)) >= 0; }); }

// ---------- ÇİZİM: iki satır, satırda üç ölçü. Donanım ilk makamındır; değişen sesin işareti notanın önüne yazılır ----------
function gkYerlesim(M) {
  const don = MAKAM[M.a].donanimNota, x0 = 50 + don.length * 12 + 12, S = [], anah = {};
  don.forEach(function (n) { anah[n.h] = n.a; });
  const kol = []; let en = 0, no = 0;
  M.olculer.forEach(function (O, i) {
    if (i % 3 === 0) S.push({ x: x0, cizgi: [] });
    const s = S[S.length - 1], gor = {};
    const basX = s.x;
    O.forEach(function (e) {
      const h = e.n.h, yer = h + '/' + e.n.o, eldeki = gor[yer] !== undefined ? gor[yer] : anah[h] || null, a = e.n.a || null;
      const isaret = a === eldeki ? null : a || 'n';
      gor[yer] = a;
      if (isaret) s.x += 13;
      kol.push({ i: no++, satir: S.length - 1, x: s.x + 9, isaret: isaret, e: e });
      s.x += e.d === 2 ? 38 : 27;
    });
    s.cizgi.push(s.x + 1); s.no = (s.no || []).concat([[basX, i + 1]]); s.x += 12;
    en = Math.max(en, s.x);
  });
  // iki satır aynı genişlikte bitsin
  S.forEach(function (s, si) {
    const son = s.cizgi[s.cizgi.length - 1], oran = (en - 11 - x0) / (son - x0), yay = function (x) { return x0 + (x - x0) * oran; };
    s.cizgi = s.cizgi.map(yay); s.no.forEach(function (y) { y[0] = yay(y[0]); });
    kol.forEach(function (c) { if (c.satir === si) c.x = yay(c.x); });
  });
  return { kol: kol, satir: S, W: en - 9, don: don };
}
const GK_SATIR = 104;
// o: { renk: { sıra: renk }, no: ölçü numaraları, secili: sıra }
function gkCiz(M, o) {
  o = o || {};
  const Y = gkYerlesim(M), svg = svgEl('svg', { class: 'gecki', viewBox: '0 26 ' + Y.W + ' ' + (GK_SATIR * 2 - 2), preserveAspectRatio: 'xMidYMid meet', role: 'img' });
  Y.satir.forEach(function (s, si) {
    const g = svgEl('g', { transform: 'translate(0 ' + si * GK_SATIR + ')' });
    for (let i = 0; i < 5; i++) svgCizgi(g, 0, Y.W, 50 + i * 10);
    svgGlif(g, GLIF_SOL, 22, 80);
    donanimCiz(g, Y.don, 48);
    s.cizgi.forEach(function (x, i) { g.appendChild(svgEl('line', { x1: x, x2: x, y1: 50, y2: 90, stroke: 'currentColor', 'stroke-width': si === 1 && i === 2 ? 3 : 1.3 })); });
    if (o.no) s.no.forEach(function (n) { gYazi(g, n[0] - 5, 40, String(n[1]), { 'font-size': 12, 'font-weight': 900, fill: 'var(--soluk)' }); });
    Y.kol.filter(function (c) { return c.satir === si; }).forEach(function (c) {
      const n = c.e.n, y = notaY(adim(n)), renk = o.renk && o.renk[c.i] || null, ng = svgEl('g', renk ? { style: 'color:' + renk } : {});
      if (o.secili === c.i) g.appendChild(svgEl('rect', { x: c.x - 13, y: 34, width: 26, height: 84, rx: 8, class: 'yerAktif' }));
      ekCizgiler(ng, c.x, y, null);
      if (c.isaret) svgGlif(ng, ARIZA_GLIF[c.isaret], c.x - 15, y, null, 36);
      const bos = c.e.d === 2, up = adim(n) < 34, sx = up ? c.x + 6 : c.x - 6;
      ng.appendChild(svgEl('ellipse', { cx: c.x, cy: y, rx: 6.6, ry: 4.9, transform: 'rotate(-20 ' + c.x + ' ' + y + ')', fill: bos ? 'none' : 'currentColor', stroke: 'currentColor', 'stroke-width': bos ? 1.8 : 1 }));
      ng.appendChild(svgEl('line', { x1: sx, x2: sx, y1: y + (up ? -1 : 1), y2: up ? y - 32 : y + 32, stroke: 'currentColor', 'stroke-width': 1.6 }));
      g.appendChild(ng);
    });
    svg.appendChild(g);
  });
  return svg;
}
// Notaya dokunma: tek nota seçilir
function gkDokunCiz(alan, veri, q, kontrol) {
  const M = veri.gecki, hedef = gkIlkYeni(M), Y = gkYerlesim(M), kap = h('div', { class: 'yerlestir porteDokun' }), kutu = h('div'), bilgi = h('div', { class: 'yerBilgi' });
  let secili = null, renk = null;
  kap.appendChild(kutu); kap.appendChild(bilgi);
  function ciz() {
    const svg = gkCiz(M, { no: true, secili: renk ? null : secili, renk: renk || (secili === null ? {} : { [secili]: 'var(--secim)' }) });
    svg.classList.add('etkilesim');
    svg.addEventListener('pointerdown', function (e) {
      const pt = svg.createSVGPoint(), m = svg.getScreenCTM(); if (!m) return;
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(m.inverse()), si = p.y > 26 + GK_SATIR ? 1 : 0;
      sec(Y.kol.filter(function (c) { return c.satir === si; }).reduce(function (a, c) { return !a || Math.abs(c.x - p.x) < Math.abs(a.x - p.x) ? c : a; }, null).i);
      e.preventDefault();
    });
    bosalt(kutu).appendChild(svg);
    bilgi.textContent = renk ? '' : secili === null ? 'Bir notaya dokun' : 'Nota seçildi · başkasına dokunarak değiştirebilirsin';
    kontrol.disabled = !!renk || secili === null;
  }
  function sec(i) { if (renk) return; secili = i; ciz(); }
  q.dokun = { sec: sec, secili: function () { return secili === null ? [] : [secili]; }, x: function (i) { return Y.kol[i].x; } };
  alan.appendChild(kap);
  kontrol.hidden = false; kontrol.textContent = 'Kontrol et';
  ciz();
  kontrol.onclick = function () {
    if (q.cevaplandi || secili === null) return;
    renk = { [secili]: 'var(--yanlis)' }; renk[hedef] = 'var(--dogru)';
    ciz(); kontrol.hidden = true;
    cevapla(secili === hedef);
  };
}

// ---------- SORULAR ----------
function gkSorusu(tip, C) {
  const x = rastgele(C), a = MAKAM[x.a], b = MAKAM[x.b], q = { oge: b.oge, yon: x.haber ? 'dizi' : a.karar !== b.karar ? 'karar' : 'guclu', tip: 'secim', kartMakam: [x.a, x.b], aciklama: gkAciklama(x) };
  const M = ['perde', 'olcu', 'dokun', 'makam', 'guclu'].indexOf(tip) >= 0 ? gkEzgi(x, 2 + Math.floor(Math.random() * 4)) : null;
  const olculer = function () { return [2, 3, 4, 5].map(function (n) { return { key: 'o' + n, metin: n + '. ölçü' }; }); };
  if (M) { q.gecki = M; q.soru = { metin: a.ad + ' ile başlıyor', kucuk: true, svg: function () { return gkCiz(M, { no: true }); } }; }
  if (tip === 'perde') {
    const ilk = gkIlkYeni(M), dogru = gkAd(gkDuz(M)[ilk].n), dis = benzersiz(gkDuz(M).map(function (e) { return gkAd(e.n); })).filter(function (p) { return p !== dogru && gkYeniSesler(x.a, x.b).indexOf(p) < 0; });
    q.soru.metin = gkBaslik(x) + ' geçiyor'; q.alt = 'Geçkiyi hangi perde haber veriyor?';
    q.siklar = [dogru].concat(karistir(dis).slice(0, 3)).map(function (p) { return { key: p, metin: p }; }); q.dogru = q.dogruMetin = dogru;
    q.ipucu = a.ad + ' dizisinde bulunmayan ilk sesi ara';
  } else if (tip === 'olcu') {
    q.soru.metin = gkBaslik(x) + ' geçiyor'; q.alt = 'Yeni makamın sesi ilk kaçıncı ölçüde geliyor?';
    q.siklar = olculer(); q.sirali = true; q.dogru = 'o' + M.k; q.dogruMetin = M.k + '. ölçü'; q.ipucu = 'Donanımda olmayan bir işaret ara';
  } else if (tip === 'dokun') {
    q.soru = { metin: gkBaslik(x) + ' geçiyor', kucuk: true }; q.alt = 'Geçkiyi haber veren ilk notaya dokun';
    q.tip = 'ozel'; q.ozel = { karar: 1, ciz: gkDokunCiz }; q.dogruMetin = gkAd(gkDuz(M)[gkIlkYeni(M)].n) + ', ' + M.k + '. ölçü'; q.ipucu = 'Donanımda olmayan bir işaret ara';
  } else if (tip === 'makam') {
    // Yeni bölümün bütün sesleri dizisinde olan ve kararı tutan başka bir makam şık olamaz
    const S = M.olculer.slice(M.k - 1).reduce(function (L, o) { return L.concat(o); }, []).map(function (e) { return gkOkt(e.n); });
    const uyar = function (m) { const D = m.dizi.map(gkOkt); return m.karar === b.karar && S.every(function (s) { return D.indexOf(s) >= 0; }); };
    q.alt = 'Sonra hangi makama geçiyor?';
    q.siklar = [b].concat(karistir(makamlar(GK_MAKAMLAR).filter(function (m) { return m !== a && m !== b && !uyar(m); })).slice(0, 3)).map(function (m) { return { key: m.id, metin: m.ad }; });
    q.dogru = b.id; q.dogruMetin = b.ad; q.ipucu = x.haber ? 'Değişen seslere ve son sese bak' : 'Sesler değişmedi, bitiş perdesine bak';
  } else if (tip === 'guclu') {
    q.soru.metin = gkBaslik(x) + ' geçiyor'; q.alt = 'Güçlü kaçıncı ölçüde değişiyor?';
    q.siklar = olculer(); q.sirali = true; q.dogru = 'o' + M.k; q.dogruMetin = M.k + '. ölçü';
    q.ipucu = 'Uzun seslere bak: ' + a.ad + ' güçlüsü ' + a.guclu + ', ' + b.ad + ' güçlüsü ' + b.guclu;
  } else {   // ne: bu geçkide ne değişir
    const cumle = function (y) {
      const p = MAKAM[y.a], r = MAKAM[y.b], yeni = gkYeniSesler(y.a, y.b), eski = gkYeniSesler(y.b, y.a);
      if (yeni.length) return y.haber[0] + ' gelir, ' + eski[yeni.indexOf(y.haber[0])] + ' gider';
      return p.guclu !== r.guclu ? 'Sesler aynı, güçlü ' + r.guclu + ' olur' : 'Sesler aynı, karar ' + r.karar + ' olur';
    };
    const dogru = cumle(x);
    const dis = GK_GOREV_YON.concat(GK_KIMLIK_YON).filter(function (y) {   // bu çift için de doğru olan cümle şık olamaz
      if (cumle(y) === dogru) return false;
      if (y.haber) return gkYeniSesler(x.a, x.b).indexOf(y.haber[0]) < 0;
      return !!x.haber || (MAKAM[y.a].guclu !== MAKAM[y.b].guclu ? MAKAM[y.b].guclu !== b.guclu : MAKAM[y.b].karar !== b.karar);
    }).map(cumle);
    q.soru = { metin: gkBaslik(x) + ' geçki' }; q.alt = 'Ne değişir?';
    q.siklar = [dogru].concat(benzersiz(karistir(dis)).slice(0, 3)).map(function (s) { return { key: s, metin: s }; }); q.dogru = q.dogruMetin = dogru;
    q.ipucu = 'Önce iki dizinin seslerini, sonra güçlü ve kararlarını karşılaştır';
  }
  return q;
}
// İki yolu ayır: hangi çiftte sesler aynı kalır
function gkSinifSorusu() {
  const L = karistir(ykKaristirAl(GK_GOREV_YON, 2).concat(ykKaristirAl(GK_KIMLIK_YON, 2)));
  return { oge: null, tip: 'sinif', soru: { metin: 'Bu geçkide sesler değişir mi?', kucuk: true },
    sinif: { kutular: [{ key: 'ayni', metin: 'Aynı kalır' }, { key: 'yeni', metin: 'Değişir' }], ogeler: L.map(function (x) { return { key: x.a + '>' + x.b, metin: gkBaslik(x), dogru: x.haber ? 'yeni' : 'ayni' }; }) },
    dogruMetin: L.map(function (x) { return gkBaslik(x) + ': ' + (x.haber ? 'değişir' : 'aynı'); }).join(' · '), aciklama: L.map(gkAciklama).join('<br>') };
}
// Kararı ortak iki makam: ortak sesler verilir, değişenler yazılır
function gkYazSorusu() {
  const x = rastgele(GK_KIMLIK_YON), b = MAKAM[x.b], yeni = gkYeniSesler(x.a, x.b);
  return { oge: b.oge, yon: 'dizi', tip: 'yer', kartMakam: [x.a, x.b], soru: { metin: b.ad, kucuk: true }, alt: MAKAM[x.a].ad + ' ile ortak sesler verildi. ' + perdeE(b.ad) + ' geçmek için değişen sesleri yaz',
    yer: { slotlar: b.dizi.map(function (n) { return yeni.indexOf(gkAd(n)) >= 0 ? {} : { sabit: n }; }), palet: 'aeu', beklenen: b.dizi, harfSirali: true, smin: 24, smax: 45 },
    dogruMetin: b.dizi.map(gkAd).join(' – '), ipucu: b.altAd + ' + ' + b.ustAd, aciklama: gkAciklama(x) };
}

// ---------- ÜNİTE ----------
(function () {
  const U = function (tip, C) { return ykUretici(function () { return gkSorusu(tip, C); }); };
  const G = GK_GOREV_YON, K = GK_KIMLIK_YON, GG = G.filter(function (x) { return MAKAM[x.a].karar === MAKAM[x.b].karar; }), GK = G.filter(function (x) { return MAKAM[x.a].karar !== MAKAM[x.b].karar; });
  const fark = ykUretici(function () { const c = rastgele(K); return mkSesFarkiSorusu([[c.b, c.a]]); });
  const boya = function (id, L) { return MAKAM[id].dizi.map(function (n) { return L.indexOf(gkAd(n)) >= 0 ? Object.assign({}, n, { renk: 'var(--vurgu)' }) : n; }); };
  const ikili = function (a, A, b, B) {
    return function () { return h('div', null, [[a, A], [b, B]].map(function (x) { return h('div', { class: 'hkMakam' }, h('div', { class: 'hkEtiket' }, MAKAM[x[0]].ad), hkPorte({ notalar: boya(x[0], x[1]), aralik: 33, enAz: 320 })); })); };
  };
  const giris = function () {
    return [{ baslik: 'Geçki nedir?', metin: '<p>Ezginin bir makamdan başka bir makama geçmesine <b>geçki</b> denir.</p><p>Kısa sürüp ilk makama dönerse <b>süreksiz (geçici)</b>, yeni makamda uzun kalırsa <b>sürekli</b> geçkidir.</p>' +
      '<p class="soluk">Her yabancı ses geçki değildir. Bir makam, asma kararlarında başka çeşnilere kısaca uğrayabilir. Geçkide yeni makamın güçlüsü ve kararı da belli olur.</p>' }];
  };
  const k1 = function () {
    return [{ baslik: 'Birinci yol: ses değişmez, görev değişir', cizim: ikili('huseyni', ['Hüseyni'], 'neva', ['Neva']), metin: '<p>Hüseyni ile Neva’nın sesleri aynıdır. Ezgi Hüseyni’de değil de <b>Neva’da</b> kalmaya başlarsa güçlü değişir, makam da Neva olur.</p><p class="soluk">Buna <b>görev değişikliği</b> denir.</p>' },
      { baslik: 'Karar da değişebilir', cizim: ikili('neva', ['Dügâh'], 'rast', ['Rast']), metin: '<p>Neva ile Rast da aynı sesleri kullanır. Ezgi <b>Dügâh</b> yerine <b>Rast’ta</b> biterse Rast’a geçilmiş olur.</p><p>Hicaz ile Nikriz, Karcığar ile Sûzinâk da böyledir.</p>' }];
  };
  const k2 = function () {
    return [{ baslik: 'İkinci yol: ses değişir', cizim: ikili('ussak', ['Hüseyni', 'Acem'], 'karcigar', ['Hisar', 'Evç']), metin: '<p>Uşşak’ta Neva’nın üstünde Hüseyni vardır. Hüseyni yerine <b>Hisar</b> basılınca Neva’da Hicaz duyulur: ezgi Karcığar’a geçiyor demektir.</p><p class="soluk">Buna <b>kimlik değişikliği</b> denir. İki yol birlikte de kullanılabilir.</p>' },
      { baslik: 'Hangi ses, hangi makam?', metin: '<p>' + [['ussak', 'karcigar'], ['rast', 'suzinak'], ['ussak', 'kurdi'], ['ussak', 'humayun'], ['huseyni', 'uzzal'], ['rast', 'nikriz']].map(function (c) { return '<b>' + gkBaslik({ a: c[0], b: c[1] }) + '</b>: ' + gkYeniSesler(c[0], c[1]).join(', '); }).join('<br>') + '</p><p>Geri dönerken eski sesler gelir.</p>' }];
  };
  const k3 = function () {
    const n = function (p) { const uzun = p[0] === '-', ad = p.replace('-', ''); return { n: MAKAM.ussak.dizi.concat(MAKAM.karcigar.dizi).find(function (y) { return gkAd(y) === ad; }), d: uzun ? 2 : 1 }; };
    const M = { a: 'ussak', b: 'karcigar', k: 3, olculer: ['Dügâh Segâh Çargâh Segâh', 'Çargâh Hüseyni -Neva', 'Hisar Evç Hisar Neva', 'Çargâh Neva Hisar Çargâh', 'Segâh Çargâh -Neva', 'Çargâh Segâh -Dügâh'].map(function (o) { return o.split(' ').map(n); }) };
    return [{ baslik: 'Notada geçkiyi yakala', cizim: function () { return h('div', { class: 'ritimKutu' }, gkCiz(M, { no: true, renk: { 7: 'var(--vurgu)' } })); }, metin: '<p>Donanım ilk makamındır. Değişen sesin işareti <b>notanın önüne</b> yazılır. Donanımda olmayan bir işaret gördüğün yer, geçkinin haberidir.</p><p>Burada üçüncü ölçüde <b>Hisar</b> geliyor: Uşşak’tan Karcığar’a.</p>' }];
  };
  const son = MAKAM_UNITELER.length + 1;
  MAKAM_UNITELER.push({
    id: 'mk11', dal: 'makam', no: son, ad: 'Geçki', kisa: 'Ezgi nerede makam değiştiriyor?', ogeler: [], giris: giris,
    ders: function () { return giris().concat(k1(), k2(), k3()); },
    seviyeler: [
      adimSeviye('mk11-a', 'Aynı sesler, yeni görev', ykKarma([U('guclu', GG), U('ne', G), U('makam', GK), U('ne', G)]), { kartlar: k1 }),
      adimSeviye('mk11-b', 'Ses değişiyor', ykKarma([U('ne', K), fark, U('ne', K), ykUretici(gkSinifSorusu)]), { kartlar: k2 }),
      adimSeviye('mk11-c', 'Geçkiyi notada yakala', ykKarma([U('perde', K), U('olcu', K), U('dokun', K), U('makam', K)]), { soruSay: 10, kartlar: k3 }),
      { id: 'mk11-yer', tip: 'yer', yeni: true, ad: 'Değişen sesleri yaz', soruSay: 6, uret: ykUretici(gkYazSorusu) },
      { id: 'mk11-boss', tip: 'boss', yeni: true, ad: 'Geçki finali', soruSay: 12, uret: ykKarma([U('dokun', K), U('makam', K.concat(GK)), U('guclu', GG), U('ne', G.concat(K)), U('perde', K), ykUretici(gkSinifSorusu), U('olcu', K), ykUretici(gkYazSorusu)]) }
    ]
  });
})();
