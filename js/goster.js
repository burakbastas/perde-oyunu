// =====================================================
// GÖSTER (0.53): cevabı resmin üstünde gösterme soruları. Hepsi sessizdir.
// Koma: aralığı ya da işareti koma cetvelinde göster, yanlış boyanmış cetveli bul. Ahenk: ahengin neyine dokun.
// =====================================================
'use strict';

// Ortak dokunma kabı. o: { ciz(secili, sonuc) → svg, bul(nokta) → değer, bilgi(secili) → metin, adimla(secili, yon) → değer ya da null, dogruMu(secili), bitince(secili, dogru) }
function gosterKur(alan, q, kontrol, o) {
  const kutu = h('div', { class: 'gosterKutu' }), bilgi = h('span', { class: 'yerBilgi' }), kap = h('div', { class: 'yerlestir gosterKap' }, kutu);
  let secili = null, sonuc = null, basili = false;
  const dugme = function (yon, isaret, ad) { return h('button', { class: 'gosterDugme', type: 'button', 'aria-label': ad, onclick: function () { sec(o.adimla(secili, yon)); } }, isaret); };
  const D = o.adimla ? [dugme(-1, '◀', 'Bir kutu sola'), dugme(1, '▶', 'Bir kutu sağa')] : [];
  kap.appendChild(h('div', { class: 'gosterAlt' }, D[0] || null, bilgi, D[1] || null));
  function ciz() {
    bosalt(kutu).appendChild(o.ciz(secili, sonuc));
    bilgi.textContent = sonuc ? '' : o.bilgi(secili);
    kontrol.disabled = !!sonuc || secili === null;
    D.forEach(function (d) { d.disabled = !!sonuc; });
  }
  function sec(x) { if (sonuc || x === null || x === undefined || x === secili) return; secili = x; ciz(); }
  function dokun(e) {
    const svg = kutu.querySelector('svg'), m = svg && svg.getScreenCTM(); if (!m) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    sec(o.bul(pt.matrixTransform(m.inverse())));
    e.preventDefault();
  }
  kutu.addEventListener('pointerdown', function (e) { basili = true; try { kutu.setPointerCapture(e.pointerId); } catch (x) {} dokun(e); });
  kutu.addEventListener('pointermove', function (e) { if (basili) dokun(e); });
  ['pointerup', 'pointercancel'].forEach(function (t) { kutu.addEventListener(t, function () { basili = false; }); });
  q.dokun = { sec: sec, secili: function () { return secili === null ? [] : [secili]; } };
  alan.appendChild(kap);
  kontrol.hidden = false; kontrol.textContent = 'Kontrol et';
  ciz();
  kontrol.onclick = function () {
    if (q.cevaplandi || secili === null) return;
    const dogru = o.dogruMu(secili);
    sonuc = { dogru: dogru };
    ciz(); kontrol.hidden = true;
    o.bitince(secili, dogru);
  };
}

// ---------- KOMA CETVELİ ----------
// c: { toplam, hedef: [koma], yon: null ya da '+' / '-' }. Yönlü cetvelde nota ortadadır, seçim −9…9 arasındadır.
function gcYerlesim(c) {
  const W = 340, n = c.yon ? c.toplam * 2 + 1 : c.toplam, bw = (W - 16) / n;
  return { W: W, n: n, bw: bw, x: function (i) { return 8 + i * bw; }, kutu: function (d) { return c.yon ? d + c.toplam : d - 1; } };
}
function gosterCetvelSVG(c, secili, sonuc) {
  const Y = gcYerlesim(c), svg = svgEl('svg', { class: 'gosterCetvel', viewBox: '0 0 ' + Y.W + ' 84', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Koma cetveli' });
  const hedef = c.hedef[0] * (c.yon === '-' ? -1 : 1), uc = sonuc ? hedef : secili;
  const icinde = function (d, u) { return u !== null && (u > 0 ? d > 0 && d <= u : d < 0 && d >= u); };
  for (let i = 0; i < Y.n; i++) {
    const d = c.yon ? i - c.toplam : i + 1;
    if (c.yon && d === 0) continue;
    const yari = sonuc && c.hedef.length > 1 && d > c.hedef[0] && d <= c.hedef[1];
    svg.appendChild(svgEl('rect', { x: Y.x(i) + 1, y: 24, width: Y.bw - 2, height: 30, rx: 4, class: 'kcKutu' + (icinde(d, uc) ? (sonuc ? ' tamam' : ' dolu') : yari ? ' tamam yari' : '') }));
  }
  if (c.yon) {
    const o = Y.x(c.toplam) + Y.bw / 2;
    svg.appendChild(svgEl('ellipse', { cx: o, cy: 39, rx: 8, ry: 6, transform: 'rotate(-20 ' + o + ' 39)', class: 'gosterNota' }));
    gYazi(svg, 8, 76, '◀ pest', { 'text-anchor': 'start', opacity: .75 }); gYazi(svg, o, 76, 'nota', { opacity: .75 }); gYazi(svg, Y.W - 8, 76, 'tiz ▶', { 'text-anchor': 'end', opacity: .75 });
  } else {
    gYazi(svg, Y.x(0) + Y.bw / 2, 72, '1', { opacity: .65 }); gYazi(svg, Y.x(Y.n - 1) + Y.bw / 2, 72, String(c.toplam), { opacity: .65 });
  }
  if (sonuc && !sonuc.dogru) gYazi(svg, Y.x(Y.kutu(secili)) + Y.bw / 2, 17, '▼', { class: 'gosterYanlis' });
  return svg;
}
function gcMetin(c, s) { return c.yon ? Math.abs(s) + ' koma ' + (s > 0 ? 'tize' : 'peste') : s + ' koma'; }
function gosterCetvelCiz(alan, veri, q, kontrol) {
  const c = veri.cetvel, Y = gcYerlesim(c), yonlu = !!c.yon;
  const sinirla = function (d) { return Math.max(yonlu ? -c.toplam : 1, Math.min(c.toplam, d)); };
  gosterKur(alan, q, kontrol, {
    ciz: function (s, son) { return gosterCetvelSVG(c, s, son); },
    bul: function (p) { const i = Math.floor((p.x - 8) / Y.bw), d = sinirla(yonlu ? i - c.toplam : i + 1); return d === 0 ? null : d; },
    bilgi: function (s) { return s === null ? (yonlu ? 'Notanın varacağı kutuya dokun' : 'Aralığın bittiği kutuya dokun') : gcMetin(c, s); },
    adimla: function (s, y) { if (s === null) return yonlu ? y : 1; const d = sinirla(s + y); return d === 0 ? y : d; },
    dogruMu: function (s) { return c.hedef.some(function (k) { return k * (c.yon === '-' ? -1 : 1) === s; }); },
    bitince: function (s, dogru) {
      const v = KM_VERI.find(function (x) { return x.koma.indexOf(Math.abs(s)) >= 0; });
      if (v) q.secilen = yonlu ? v.ad + (s > 0 ? '+' : '-') : kmKoma(v);
      cevapla(dogru, null, null, dogru ? '' : 'Senin gösterdiğin: <b>' + gcMetin(c, s) + '</b>' + (v ? ' (' + v.ad + ')' : ''));
    }
  });
}
// adGoster: addan, harfGoster: simge harfinden, isaretGoster: diyez ya da bemol işaretinden
function kmGosterSoru(tip, havuz, agir) {
  const q = { tip: 'ozel', ozel: { karar: 1, ciz: gosterCetvelCiz } };
  if (tip === 'isaretGoster') {
    const L = [];
    kmSemboller(havuz).forEach(function (x) { for (let n = 0; n < (x.agir ? agir || 1 : 1); n++) L.push(x); });
    const o = rastgele(L);
    return Object.assign(q, { oge: o.v.oge, soru: { glif: o.glif }, alt: 'Bu işaret notayı nereye götürür? Cetvelde göster', aciklama: kmAciklama(o.v, o),
      ipucu: 'Bu işaretin adı ' + o.ad, dogruMetin: gcMetin({ yon: o.yon }, o.v.koma[0] * (o.yon === '+' ? 1 : -1)), cetvel: { toplam: 9, hedef: o.v.koma, yon: o.yon } });
  }
  const v = rastgele(havuz), harf = tip === 'harfGoster' && v.koma.length === 1;   // "A12 - A13" sayıyı kendi söyler, addan sorulur
  return Object.assign(q, { oge: v.oge, soru: { metin: harf ? v.kod : v.ad }, alt: harf ? 'Bu simgenin aralığını cetvelde göster' : 'Bu aralığı cetvelde göster', aciklama: kmAciklama(v),
    ipucu: harf ? 'Bu harfin aralığı: ' + v.ad : v.koma.length > 1 ? 'Taniniden büyüktür' : 'Simge harfi ' + v.kod, dogruMetin: kmKoma(v) + ' koma',
    cetvel: { toplam: havuz.some(function (x) { return x.koma[0] > 9; }) ? 13 : 9, hedef: v.koma, yon: null } });
}
// Dört adlı cetvelden biri yanlış boyanmış
function kmAdliCetvelSVG(ad, n) {
  const svg = svgEl('svg', { class: 'komaCetvel', viewBox: '0 0 150 58', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': ad + ' cetveli' });
  gYazi(svg, 75, 18, ad, { 'font-size': 14, 'font-weight': 800 });
  for (let i = 0; i < 9; i++) svg.appendChild(svgEl('rect', { x: 8 + i * 15, y: 28, width: 13, height: 20, rx: 3, class: 'kcKutu' + (i < n ? ' dolu' : '') }));
  return svg;
}
function kmHataCetvel() {
  const L = ykKaristirAl(KM5(), 4), bozuk = rastgele(L), baska = rastgele(KM5().filter(function (v) { return v !== bozuk; }));
  return { oge: bozuk.oge, tip: 'secim', soru: { metin: 'Hangi cetvel yanlış boyanmış?', kucuk: true }, alt: 'Her kutu bir koma',
    siklar: L.map(function (v) { return { key: v.ad, svg: function () { return kmAdliCetvelSVG(v.ad, v === bozuk ? baska.koma[0] : v.koma[0]); } }; }),
    dogru: bozuk.ad, dogruMetin: bozuk.ad + ' ' + kmKoma(bozuk) + ' koma olmalı', aciklama: kmAciklama(bozuk), ipucu: 'Küçükten büyüğe: Koma, Bakiye, Küçük Mücenneb, Büyük Mücenneb, Tanini',
    kmKart: { yuz: 'koma', tur: null } };
}

// ---------- NEYLER ----------
function neyAdi(a) { return AH_KISA[a.id] || a.ad; }
// Dokunulacak ney dizisi: tizden peste, boylar sesin pestliğiyle uzar. Cevaptan önce sıra numarası, sonra adlar yazar.
function neyDokunSVG(L, secili, sonuc, hedef) {
  const sat = L.length > 7 ? 32 : 38, SOL = L.some(function (x) { return x.tur === 'ney'; }) ? 106 : 92, enUzun = Math.pow(2, AH_YARIM[L[L.length - 1].id] / 12), birim = (340 - SOL - 8) / enUzun;
  const svg = svgEl('svg', { class: 'neyDokun', viewBox: '0 0 340 ' + (L.length * sat + 6), preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Neyler, tizden peste' });
  L.forEach(function (x, i) {
    const y = 3 + i * sat + sat / 2, sinif = sonuc ? (x.id === hedef ? ' tamam' : x.id === secili ? ' yanlis' : '') : x.id === secili ? ' secili' : '';
    if (sinif) svg.appendChild(svgEl('rect', { x: 2, y: y - sat / 2 + 1, width: 336, height: sat - 2, rx: 9, class: 'neySatir' + sinif }));
    svg.appendChild(svgEl('rect', { x: SOL, y: y - 6, width: birim * Math.pow(2, AH_YARIM[x.id] / 12), height: 12, rx: 6, class: 'neyCubuk' + sinif }));
    svg.appendChild(svgEl('rect', { x: SOL - 5, y: y - 8, width: 10, height: 16, rx: 3, class: 'neyBaspare' + sinif }));
    gYazi(svg, 12, y + 4.5, sonuc ? neyAdi(x) : (i + 1) + '.', { 'text-anchor': 'start', 'font-size': 12, opacity: sonuc ? 1 : .6 });
  });
  return svg;
}
function neyDokunCiz(alan, veri, q, kontrol) {
  const L = veri.neyler.liste, sat = L.length > 7 ? 32 : 38, hedef = veri.neyler.hedef;
  gosterKur(alan, q, kontrol, {
    ciz: function (s, son) { return neyDokunSVG(L, s, son, hedef); },
    bul: function (p) { return L[Math.max(0, Math.min(L.length - 1, Math.floor((p.y - 3) / sat)))].id; },
    bilgi: function (s) { return s === null ? 'Bir neye dokun: kısa ney tiz, uzun ney pest' : 'Ney seçildi · başkasına dokunarak değiştirebilirsin'; },
    dogruMu: function (s) { return s === hedef; },
    bitince: function (s, dogru) { cevapla(dogru, null, null, dogru ? '' : 'Senin seçtiğin: ' + ahenkAciklama(AHENK[s])); }
  });
}
// adNey: eski addan, yeniNey: Bolâhenk'e göre adından, rastNey: Rast'ın duyulduğu sesten (yalnız nısfiyeler)
function ahenkNeySoru(tip, a, havuz, q) {
  let L = havuz.length >= 4 ? havuz : AHENKLER;
  if (tip === 'rastNey') {
    L = L.filter(function (x) { return x.tur === 'nisfiye'; }); if (L.length < 4) L = AH_NISFIYE;
    if (a.tur === 'ney') a = AH_NISFIYE.find(function (x) { return x.rast === a.rast; });
  }
  L = L.slice().sort(function (x, y) { return x.sira - y.sira; });
  q.tip = 'ozel'; q.ozel = { karar: 1, ciz: neyDokunCiz }; q.aciklama = ahenkAciklama(a);
  q.neyler = { liste: L, hedef: a.id };
  q.dogruMetin = a.ad;
  if (tip === 'adNey') {
    q.soru = { metin: a.ad, kucuk: a.ad.length > 18 }; q.alt = 'Neyler tizden peste dizili. Bu ahengin neyine dokun';
    q.ipucu = 'Tizden peste: Bolâhenk, Sipürde, Müstahsen, Kız, Mansur, Şah, Davud; neyler bunlardan bir oktav pest.';
    q.dogruMetin = (L.indexOf(a) + 1) + '. ney';
  } else if (tip === 'yeniNey') {
    q.soru = { metin: a.yeniTam, kucuk: true }; q.alt = 'Neyler tizden peste dizili. Bu adla anılan neye dokun';
    q.ipucu = 'Aralık büyüdükçe ney uzar. Yerinden çalınan en kısasıdır.';
  } else {
    q.soru = { metin: 'Rast → ' + a.rast, kucuk: true }; q.alt = 'Neyler tizden peste dizili. Rast’ı ' + a.rast + ' sesinden veren nısfiyeye dokun';
    q.ipucu = 'En kısasında Rast, Re’den duyulur. Ney uzadıkça ses Do, Si, La diye iner.';
  }
  return q;
}
