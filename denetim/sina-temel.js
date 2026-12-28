// Temel dosyaların ek sınamaları (cekirdek, nota, perde, koma, cesni, gocurme, ahenk, goster, kulak-aralik).
// Beklenen değerler uygulamadan kopyalanmaz: altın tablodan (bilgi.js), yazılı kuraldan ya da elle hesaptan gelir.
'use strict';
module.exports = ({ sina, esit, dogru, yukle, B }) => {
  const TAM = B.PERDE.filter(p => p.tam), EKSI = '−';
  const ARA = { 1: 'koma (1 koma)', 3: '3 koma', 4: 'bakiye (4 koma)', 5: 'küçük mücenneb (5 koma)', 8: 'büyük mücenneb (8 koma)' };
  const alt = p => TAM.filter(t => t.k < p.k).pop(), ust = p => TAM.find(t => t.k > p.k);
  const EK = { Rast: '’tan', Dügâh: '’tan', Bûselik: '’ten', Çargâh: '’tan', Neva: '’dan', Hüseyni: '’den', Acem: '’den', Gerdâniye: '’den', Muhayyer: '’den', Yegâh: '’tan', 'Kaba Çargâh': '’tan', 'Hüseyni Aşiran': '’dan', 'Acem Aşiran': '’dan', 'Tiz Bûselik': '’ten' };

  // ---------- Perde ve koma ----------
  sina('perde kuralı her ara perdeyi en yakın iki tam perdeden anlatır', (o) => {
    const G = o.calistir('PERDELER.map(p => [p.ad, perdeKural(p)])');
    esit(G.length, 48);
    G.forEach(([ad, y]) => {
      const p = B.perde[ad]; if (p.tam) return dogru(/ notasına denk gelen tam ses\.$/.test(y), ad + ': ' + y);
      const a = alt(p), u = ust(p); esit(y, a.ad + ' + ' + ARA[p.k - a.k] + ' · ' + u.ad + ' ' + EKSI + ' ' + ARA[u.k - p.k], ad);
    });
  });
  sina('işaret sorusunda perdenin yeri alttaki tam perdeye göre söylenir', (o) => {
    B.PERDE.filter(p => !p.tam).forEach(p => {
      const q = o.calistir('kmPerdeIsaretSorusu([' + JSON.stringify(p.ad) + '])'), a = alt(p);
      esit(q.yerSatiri, p.ad + ': ' + a.ad + EK[a.ad] + ' ' + (p.k - a.k) + ' koma tiz'); dogru(q.alt.startsWith(q.yerSatiri + '. '), q.alt);
      esit([q.soru.metin, q.kartPerde, q.yer.beklenen.length], [p.ad, p.ad, B.yazimlar(p.k).length]);
    });
  });
  sina('koma seviyeleri adında söylenen aralıkların hepsini sorar, fazlasını sormaz', (o) => {
    const D = ['Koma', 'Bakiye', 'Küçük Mücenneb', 'Büyük Mücenneb', 'Tanini', 'Artık İkili'], BEK = { km1: [0, 1, 4], km3: [0, 1, 2, 3, 4], km5: [0, 1, 2, 3, 4, 5], km6: [0, 1], km7: [0, 1, 2, 3], km8: [0, 1, 2, 3, 4], km9: [0, 1, 2, 3, 4, 5], km10: [0, 1, 2, 3, 4], km11: [0, 1, 2, 3, 4], km12: [0, 1, 2, 3, 4], km13: [0, 1, 2, 3, 4] };
    Object.keys(BEK).forEach(id => {
      const g = o.calistir(`(() => { const G = {}; for (let i = 0; i < 25; i++) SEVIYE['${id}'].uret(SEVIYE['${id}'].soruSay).filter(q => q.tip !== 'yer').forEach(q => { G[q.oge] = 1; }); return KM_VERI.filter(v => G[v.oge]).map(v => v.ad); })()`);
      esit(g, BEK[id].map(i => D[i]), id);
    });
  });
  sina('perde finalleri ünitenin bütün perdelerini sorar', (o) => {
    esit(o.calistir(`['p1', 'p2', 'p3', 'p4', 'p5'].flatMap(id => { const u = UNITE[id], G = {}; for (let i = 0; i < 40; i++) u.boss.uret(u.boss.soruSay).forEach(q => { G[q.oge] = 1; }); return u.ogeler.filter(x => !G[x]).map(x => id + ' ' + perdeOge(x).ad); })`), []);
  });
  sina('hiçbir soruda iki şıkkın portesi ya da işareti aynı değil', (o) => {
    esit(o.calistir(`(() => { const K = {}, bak = (id, q) => { if (q.tip !== 'secim') return; const L = q.siklar.filter(x => x.porte || x.glif).map(x => x.glif || JSON.stringify([(x.porte.notalar || []).map(n => [n.h, n.o, n.a || null]), (x.porte.donanim || []).map(n => [n.h, n.a])])); if (new Set(L).size !== L.length) K[id + ' ' + q.alt] = 1; };
      ['koma', 'perde', 'cesni', 'gocurme'].forEach(d => gercekUniteler(d).forEach(u => u.seviyeler.forEach(s => { for (let i = 0; i < 3; i++) s.uret(s.soruSay).forEach(q => bak(s.id, q)); })));
      P_IKI_HAVUZ.forEach(ad => { for (let i = 0; i < 30; i++) bak('iki yazım', soruIkiYazim(PERDE[ad])); }); return Object.keys(K); })()`), []);
  });
  sina('öteki yazım sorusunda çeldiriciler aynı harfte ama başka seste', (o) => {
    o.calistir('P_IKI_HAVUZ.flatMap(ad => [1, 2, 3, 4, 5, 6].map(() => [ad, soruIkiYazim(PERDE[ad])]))').forEach(([ad, q]) => {
      const N = q.siklar.map(x => x.porte.notalar[0]), ver = q.soru.porte.notalar[0]; esit(N.length, 4, ad);
      dogru(N.every(n => n.h === N[0].h && n.o === N[0].o), ad + ' harf'); dogru(ver.h !== N[0].h, ad + ' aynı harf'); esit(B.koma(ver), B.perde[ad].k, ad); esit(N.map(n => B.koma(n) === B.perde[ad].k), [true, false, false, false], ad);
    });
  });
  sina('dizide renkli çeşni sorusu makamın kendi alt ve üst parçasını sormaz', (o) => {
    const K = o.calistir(`(() => { const L = []; for (let i = 0; i < 400; i++) { const q = cesniDiziSorusu('vurgu'), N = q.soru.porte.notalar; L.push([q.alt.split(' dizisi · ')[0], CESNI[q.dogru].ad, N.findIndex(n => n.renk)]); } return L; })()`);
    const M = {}; Object.values(B.makam).forEach(m => { M[m.ad] = m; });
    K.forEach(([ad, c, i]) => { const m = M[ad], a = B.cesni[m.alt], u = B.cesni[m.ust]; dogru(!(c === a.ad && i === 0) && !(c === u.ad && i === a.aralik.length), ad + ' ' + c + ' ' + (i + 1) + '. ses'); });
    dogru(new Set(K.map(x => x.join())).size > 15, 'çeşitlilik');
  });

  sina('perde ve çeşni seviyeleri ünitenin yeni öğelerine ağırlık verir', (o) => {
    // Ağırlık olmasa yeni öğelerin payı havuzdaki oranları kadar kalır (p5'te 8/48); en az üçte bire yakın olmalı
    esit(o.calistir(`['p2', 'p3', 'p4', 'p5', 'db2', 'db4', 'db5'].flatMap(id => { const u = UNITE[id]; return u.seviyeler.filter(s => !s.yeni && !s.bonus && !s.kulak).map(s => { let n = 0, t = 0; for (let i = 0; i < 30; i++) s.uret(s.soruSay).forEach(q => { t++; if (u.ogeler.includes(q.oge)) n++; }); return [s.id, n / t]; }).filter(x => x[1] < 0.28); })`), []);
  });
  sina('cetvelin boyu: tanini 9, artık ikili varsa 13 kutu', (o) => {
    esit(o.calistir(`['cetvelAd', 'cetvelHarf', 'adCetvel'].flatMap(t => [[0, 1, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]].map(H => { const q = kmCetvelSoru(t, H.map(i => KM_VERI[i])), s = q.soru.svg ? q.soru.svg() : q.siklar[0].svg(); return s.children.filter(c => c.tagName === 'rect').length; }))`), [9, 9, 13, 9, 9, 13, 9, 9, 13]);
    esit(o.calistir(`[[0, 1, 4], [0, 1, 2, 3, 4, 5]].map(H => kmGosterSoru('adGoster', H.map(i => KM_VERI[i]), 1).cetvel.toplam)`), [9, 13]);
  });
  sina('ney sorusunda “doğru cevap” satırı dokunulacak neyin sırasını söyler', (o) => {
    const SIRA = Object.values(B.ahenk).sort((a, b) => a.yarim - b.yarim).map(a => a.id);
    o.calistir(`AHENKLER.map(a => { const q = ahenkNeySoru('adNey', a, AHENKLER, {}); return [a.id, q.dogruMetin]; })`).forEach(([id, m]) => esit(m, (SIRA.indexOf(id) + 1) + '. ney', id));
  });

  sina('cetvel soruları: her tür kendi yönünde sorar', (o) => {
    const t = tip => o.calistir(`(() => { const q = kmSoru('${tip}', KM_VERI, 1); return [!!q.soru.svg, q.siklar.every(x => !!x.svg), q.siklar.every(x => KM_VERI.some(v => v.ad === x.metin)), q.siklar.every(x => KM_VERI.some(v => v.kod === x.metin))]; })()`);
    esit([t('cetvelAd'), t('cetvelHarf'), t('adCetvel')], [[true, false, true, false], [true, false, false, true], [false, true, false, false]]);
  });
  sina('ahenk şıkları o ana kadar öğretilen nısfiyelerden gelir', (o) => {
    esit(o.calistir('[nisfiyeHavuzu(AH_NISFIYE.slice(0, 4)).map(a => a.id), nisfiyeHavuzu(AH_NISFIYE.slice(0, 3)).length, nisfiyeHavuzu(AHENKLER).length]'), [['bolahenk', 'sipurde', 'mustahsen', 'kiz'], 7, 7]);
  });

  sina('perde adından işaret seviyesi sık kullanılan on altı ara perdenin hepsini sorar', (o) => {
    const SIK = ['Nim Hicaz', 'Hicaz', 'Nim Hisar', 'Hisar', 'Dik Hisar', 'Nim Zirgüle', 'Zirgüle', 'Kürdi', 'Dik Kürdi', 'Segâh', 'Sünbüle', 'Nim Şehnaz', 'Şehnaz', 'Evç', 'Irak', 'Geveşt'];
    esit(o.calistir(`(() => { const G = {}; for (let i = 0; i < 40; i++) SEVIYE['km-yer'].uret(8).forEach(q => { G[q.soru.metin] = 1; }); return Object.keys(G).sort(); })()`), SIK.sort());
    esit(o.calistir(`(() => { const G = {}; for (let i = 0; i < 60; i++) SEVIYE['km-yer2'].uret(10).forEach(q => { G[q.soru.metin] = 1; }); return Object.keys(G).length; })()`), B.PERDE.filter(p => !p.tam).length);
  });
  sina('ney dizisinde yalnız o ana kadar öğretilen ahenkler durur', (o) => {
    esit(o.calistir('[AH_NISFIYE.slice(0, 4), AH_NISFIYE.slice(0, 3), AHENKLER].map(H => ahenkNeySoru("yeniNey", H[1], H, {}).neyler.liste.length)'), [4, 10, 10]);
  });
  sina('iki ahenk dinleme sorusunda şıklar birbirinden en az iki yarım ses uzak', (o) => {
    const Y = {}; Object.values(B.ahenk).forEach(a => { Y[a.id] = a.yarim; }); const cift = new Set();
    o.calistir(`(() => { const L = []; for (let i = 0; i < 60; i++) SEVIYE['a1-kulak'].uret(6).forEach(q => L.push([q.dogru, q.siklar.map(x => x.key)])); return L; })()`).forEach(([d, K]) => K.filter(k => k !== d).forEach(k => { dogru(Math.abs(Y[k] - Y[d]) >= 2, d + ' / ' + k); cift.add(d + k); }));
    dogru(cift.has('mansursah') && cift.has('sahmansur'), 'iki yarım ses uzaktakiler de şık olur');
  });
  sina('koma cetvelinde çizilen her kutu dokununca kendi değerini seçer', (o) => {
    [[9, null], [13, null], [9, '+'], [9, '-']].forEach(([t, yon]) => {
      const r = o.calistir(`(() => { const alan = h('div'), dg = h('button'), Q = {}, L = []; gosterCetvelCiz(alan, { cetvel: { toplam: ${t}, hedef: [4], yon: ${JSON.stringify(yon)} } }, Q, dg); const kutu = alan.children[0].children[0], R = kutu.querySelector('svg').children.filter(c => c.tagName === 'rect').map(c => [+c.oz.x, +c.oz.width]);
        R.forEach(x => { kutu.dinleyici.pointerdown.forEach(f => f({ clientX: x[0] + x[1] / 2, clientY: 40, pointerId: 1, preventDefault() {} })); L.push(Q.dokun.secili()[0]); }); return [R, L]; })()`);
      const bek = yon ? Array.from({ length: 2 * t }, (_, i) => i < t ? i - t : i - t + 1) : Array.from({ length: t }, (_, i) => i + 1); esit(r[1], bek, t + ' ' + yon);
      dogru(r[0].every((x, i, A) => x[1] > 5 && x[0] >= 0 && x[0] + x[1] <= 340 && (!i || x[0] >= A[i - 1][0] + A[i - 1][1])), 'kutular çakışmaz ve cetvelin içinde');
    });
  });

  sina('ney dizisinde cevaptan sonra her neyin adı yazar', (o) => {
    esit(o.calistir('neyDokunSVG(AHENKLER, "kiz", { dogru: true }, "kiz").children.filter(c => c.tagName === "text").map(c => c.textContent)'), ['Bolâhenk', 'Sipürde', 'Müstahsen', 'Kız', 'Mansur', 'Şah', 'Davud', 'Bolâhenk Neyi', 'Kız Neyi', 'Mansur Neyi']);
    esit(o.calistir('ahenkNeySoru("rastNey", AH_NISFIYE[1], AH_NISFIYE.slice(0, 4), {}).neyler.liste.length'), 4);
  });
  sina('iki ahenk sorusunda çalınan ezgi Rast beşlisidir, ikincisi ahenk kadar pesttir', (o) => {
    const RAST5 = [9, 8, 5, 9], PEST = { sipurde: 9, mustahsen: 13, kiz: 22, mansur: 31, sah: 40, davud: 44 };   // koma: tanini 9, küçük üçlü 13, dörtlü 22, beşli 31…
    Object.keys(PEST).forEach(id => {
      const [A, C] = o.calistir(`ahenkGorselSoru('dinle', AHENK['${id}'], AH_NISFIYE, {}).dinle.parcalar.map(p => p.olaylar.map(e => e.k))`);
      const u = [...new Set(A)].sort((a, b) => a - b); esit(u.slice(1).map((k, i) => k - u[i]), RAST5, id); esit(C, A.map(k => k - PEST[id]), id);
    });
  });
  sina('bakiye ve küçük mücenneb odağı: işaretlerin çoğu bu ikisinden', (o) => {
    const p = o.calistir(`['simgeAd', 'simgeKoma', 'adSimge', 'isaretGoster', 'simgeKod'].map(t => { let n = 0; const L = kmUretici([0, 1, 2, 3, 4], [t], 6)(200); L.forEach(q => { if (q.oge === KM_VERI[1].oge || q.oge === KM_VERI[2].oge) n++; }); return n / 200; })`);
    dogru(p.every(x => x > 0.65), 'ağırlıksız seçimde 0,4 olurdu: ' + p);
  });
  sina('yanlış boyanmış cetvel boş ya da taşmış değildir; ipucu artık ikilinin komasını söylemez', (o) => {
    dogru(yukle({}, { tohum: 3, kanca: true }).calistir('Array.from({ length: 60 }, () => kmHataCetvel().siklar.map(x => __cizim(x).adli.n)).flat()').every(n => [1, 4, 5, 8, 9].includes(n)), 'kutu sayısı');
    dogru(!/1[23]/.test(o.calistir('kmGosterSoru("adGoster", [KM_VERI[5]], 1).ipucu')), 'ipucu');
  });

  sina('koma farkından işaret: yalnız 1, 4, 5 ve 8 koma yazılabilir', (o) => {
    const T = { 1: 'k', 4: 'bk', 5: 'km', 8: 'bm' };   // AEU: koma, bakiye, küçük ve büyük mücenneb
    for (let d = -9; d <= 9; d++) esit(o.calistir(`(x => x === undefined ? 'yazılamaz' : x)(farktanAeu(${d}))`), d === 0 ? null : T[Math.abs(d)] ? (d > 0 ? '+' : '-') + T[Math.abs(d)] : 'yazılamaz', d + ' koma');
  });
  sina('göçürme derslerindeki örnek, söylediği sesten başlar', (o) => {
    const L = o.calistir('GOCURME_UNITELER.filter(u => typeof u.ders === "function").flatMap(u => u.ders()).map(d => d && String(d.metin).replace(/<[^>]+>/g, "")).filter(t => /başlayınca: /.test(t))'); dogru(L.length >= 2, 'örnek sayısı');
    const EKI = { Do: 'dan', Re: 'den', Mi: 'den', Fa: 'dan', Sol: 'den', La: 'dan', Si: 'den' };
    L.forEach(t => { const m = t.match(/, (Do|Re|Mi|Fa|Sol|La|Si)’(\S+) başlayınca: (Do|Re|Mi|Fa|Sol|La|Si)/); dogru(m && m[1] === m[3] && m[2] === EKI[m[1]], t.slice(0, 90)); });
  });

  sina('gösterme soruları kalp hesabında tek karar sayılır', (o) => {
    esit(o.calistir('[kmGosterSoru("adGoster", KM_VERI, 1), kmGosterSoru("isaretGoster", KM_VERI, 1), ahenkNeySoru("adNey", AHENKLER[2], AHENKLER, {})].map(kararSayisi)'), [1, 1, 1]);
  });

  // ---------- Kayıt ----------
  sina('eski göçürme dalı taşınır: yıldız, ders, altın ve sandık yeni ünitelere geçer', () => {
    const E = { 'g3-2': 'gc1-1', 'g3-yer': 'gc1-yer', 'g3-boss': 'gc1-boss', 'g4-2': 'gc2-1', 'g4-yer': 'gc2-yer', 'g4-boss': 'gc2-boss', 'g5-2': 'gc3-1', 'g5-yer': 'gc3-yer', 'g5-boss': 'gc3-boss', 'g5-1': 'gc4-2' };
    const kur = ek => { const o = yukle({}, { depo: { perdeMacerasiV2: JSON.stringify(Object.assign({ v: 2, tv: 12 }, ek)) } }); esit(o.calistir('durumYukle()'), 'v2'); return o; };
    Object.keys(E).forEach((e, i) => { const y = { km1: 2 }; y[e] = 1 + i % 3; const b = { km1: 2 }; b[E[e]] = 1 + i % 3; esit(kur({ yildiz: y }).calistir('DURUM.yildiz'), b, e); });
    let o = kur({ yildiz: { 'g3-1': 3, 'g4-1': 2, 'g1-1': 1, 'g3-2': 1, 'gc1-1': 3 }, ders: { g3: true, g1: true }, altin: { g4: true }, sandik: { g5: true, p1: true } });
    esit(o.calistir('[DURUM.yildiz["gc4-1"], DURUM.yildiz["gc1-1"], Object.keys(DURUM.yildiz).sort(), DURUM.ders, DURUM.altin, Object.keys(DURUM.sandik).sort()]'), [2, 3, ['gc1-1', 'gc4-1'], { gc1: true }, { gc2: true }, ['gc3', 'p1']]);
    esit(JSON.parse(o.depo.perdeMacerasiV2).yildiz['gc4-1'], 2, 'taşıma kaydedildi');
    o = kur({ yildiz: { 'g3-1': 3 } }); esit(o.calistir('Object.keys(DURUM.yildiz)'), [], 'tek başına g3-1 yeni seviye açmaz');
    o = kur({ yildiz: {}, ders: { g5: true } }); esit(o.calistir('DURUM.ders'), { gc3: true }, 'yalnız dersi görülmüş ünite');
    ['altin', 'sandik'].forEach(a => { const p = kur({ yildiz: {}, [a]: { g4: true } }); esit(p.calistir('DURUM.' + a), { gc2: true }, 'yalnız ' + a); });
    esit(o.calistir('DURUM.gocV2'), true);
  });
  sina('kayıt kapat aç: her alan geri gelir, eksik ayar varsayılanla tamamlanır', () => {
    const o = yukle(); o.calistir('durumYukle(); DURUM.tv = TASIMALAR.length; DURUM.gocV2 = true; DURUM.yildiz = { km1: 3, "p1-1": 1 }; DURUM.tekrar = { "k:0": { k: 2, t: "2026-05-01", d: 3, y: 1 } }; DURUM.kart = { "k:0": 1 }; DURUM.harcanan = 4; DURUM.ayar = { tema: "koyu", bati: true, kurulum: true }; DURUM.kulak = { zor: {}, aralik: { en: { 1: 9 }, zor: 2, ust: 2 } }; kaydet(); var __once = JSON.stringify(DURUM);');
    const p = yukle({}, { depo: o.depo }); esit(p.calistir('durumYukle()'), 'v2'); const a = JSON.parse(o.calistir('__once')), b = JSON.parse(p.calistir('JSON.stringify(DURUM)'));
    Object.keys(a).filter(k => k !== 'ayar').forEach(k => esit(b[k], a[k], k));
    esit([b.ayar.tema, b.ayar.bati, b.ayar.kurulum, b.ayar.otoGec, b.ayar.ortakGizli], ['koyu', true, true, true, false]);
  });
  sina('depolama kapalıyken kaydetmek çökmez, oyuncu bir kez uyarılır', (o) => {
    esit(o.calistir('var __n = []; toast = m => __n.push(m); localStorage.setItem = () => { throw new Error("dolu"); }; kaydet(); kaydet(); [__n.length, /kaydedilemedi/.test(__n[0])]'), [1, true]);
  });
  sina('kaydı silince eski sürümlerin kayıtları da gider', () => {
    const o = yukle({}, { depo: { perdeMacerasiV1: JSON.stringify({ yildiz: [3, 3] }), komaMacerasiV1: '{"yildiz":[3]}', dortluBesliV1: '{"yildiz":[3]}' } }); o.calistir('durumYukle(); tumKaydiSil()');
    esit(Object.keys(o.depo), ['perdeMacerasiV2']); esit(JSON.parse(o.depo.perdeMacerasiV2).yildiz, {});
  });
  sina('sürüm 1’den taşınan oyuncuya kurulum yeniden sorulmaz', () => {
    const o = yukle({}, { depo: { komaMacerasiV1: '{"yildiz":[3,2]}' } }); esit(o.calistir('[durumYukle(), DURUM.ayar.kurulum]'), ['tasindi', true]); esit(JSON.parse(o.depo.perdeMacerasiV2).ayar.kurulum, true);
  });
  sina('gün ekleme ay, yıl ve artık yıl sınırını geçer', (o) => {
    esit(o.calistir('[["2026-12-31", 1], ["2028-02-28", 1], ["2027-02-28", 1], ["2026-03-01", -1], ["2026-01-09", 1], ["2026-09-30", 16]].map(x => gunSonra(x[0], x[1]))'), ['2027-01-01', '2028-02-29', '2027-03-01', '2026-02-28', '2026-01-10', '2026-10-16']);
  });

  // ---------- Kulak: aralık kademeleri ----------
  sina('aralık kademeleri: numara, eşik ve kilit', (o) => {
    esit(o.calistir('AR_KADEMELER.map(k => k.no)'), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    esit(o.calistir('AR_KADEMELER.map(k => arEsik(k.no))'), [9, 8, 9, 8, 8, 8, 8, 9, 8], 'iki şıklı kademelerde 9, ötekilerde 8');
    esit(o.calistir('[arAcik(1), arAcik(2), arEnUst()]'), [true, false, 1]);
    for (let n = 1; n < 9; n++) {
      const e = [1, 3, 8].includes(n) ? 9 : 8;
      esit(o.calistir(`DURUM.kulak = { zor: {}, aralik: { en: { ${n}: ${e - 1} }, zor: 1, ust: ${n} } }; var a = arAcik(${n + 1}); DURUM.kulak.aralik.en[${n}] = ${e}; [a, arAcik(${n + 1}), arEnUst()]`), [false, true, n + 1], n + '. kademe');
    }
    esit(o.calistir('[[8, 8, 8], [7], [8, 8, 7, 9], []].map(L => { const en = {}; L.forEach((x, i) => { en[i + 1] = x; }); DURUM.kulak = { zor: {}, aralik: { en: en, zor: 1 } }; return arKayit().ust; })'), [4, 1, 3, 1], 'eski kayıtta 8 ile açılmış kademe açık kalır');
  });
  sina('aralık turu sonucu: en iyi saklanır, sonraki açılır, otomatik zorluk bir adım oynar', (o) => {
    o.calistir(`var __t; turBaslat = a => { __t = a; }; var tur = (no, d, oto, k) => { DURUM.kulak = { zor: {}, aralik: Object.assign({ en: {}, zor: no, ust: no }, k || {}) }; arTur(no, oto); __t.bitince({ dogru: d, toplam: 10 }); const K = arKayit(), m = $('kutu').textContent; return [K.en[no], K.ust, K.zor, /🔓 Kademe (\\d)/.test(m) ? +RegExp.$1 : 0, /Kademe (\\d) →/.test(m) ? +RegExp.$1 : 0, /Sonraki kademe için 10 sorudan (8|9)/.test(m) ? +RegExp.$1 : 0]; };`);
    const t = (...a) => o.calistir('tur(' + a.map(x => JSON.stringify(x)).join() + ')');
    // [en iyi, en üst açık, otomatik zorluk, açılan kademe, ileri düğmesi, söylenen eşik]
    esit(t(2, 8), [8, 3, 2, 3, 3, 0]); esit(t(2, 7), [7, 2, 2, 0, 0, 8]); esit(t(1, 8), [8, 1, 1, 0, 0, 9]); esit(t(1, 9), [9, 2, 1, 2, 2, 0]);
    esit(t(2, 5, false, { en: { 2: 9 }, ust: 3 }), [9, 3, 2, 0, 0, 0], 'kötü tur en iyiyi silmez'); esit(t(9, 10), [10, 9, 9, 0, 0, 0], 'son kademe');
    esit(t(4, 9, true).slice(0, 4), [9, 5, 5, 5]); esit(t(4, 8, true).slice(0, 4), [8, 5, 4, 5]); esit(t(4, 7, true)[2], 4); esit(t(4, 6, true)[2], 3); esit(t(1, 2, true)[2], 1); esit(t(9, 10, true)[2], 9);
    esit(o.calistir('[__t.kalp, __t.joker, __t.kayit, __t.tip, __t.sorular.length]'), [0, false, false, 'antrenman', 10], 'antrenmanda kalp ve yıldız harcanmaz');
    const bas = ad => o.calistir(`(() => { const b = $('kutu').querySelectorAll('button').find(b => b.textContent === '${ad}'); if (!b) return null; b.click(); return __t.etiket; })()`);
    t(2, 8); esit(bas('Kademe 3 →'), '👂 Aralık 3'); t(2, 8); esit(bas('Tekrar'), '👂 Aralık 2'); t(2, 7); esit(bas('Tekrar'), '👂 Aralık 2'); t(4, 9, true); esit(bas('Bir tur daha'), '👂 Aralık 5'); t(9, 10);
    esit(JSON.parse(o.depo.perdeMacerasiV2).kulak.aralik.en[9], 10, 'sonuç kaydedildi');
  });
  sina('aralık soruları: kademenin kümesi, yönü ve alt sesi', (o) => {
    const KUME = { 1: ['BA'], 2: ['BTA'], 3: ['SA'], 4: ['SKA'], 5: ['BTA', 'BKA', 'STA', 'SKA'], 6: ['BTA', 'BKA', 'STA', 'SKA'], 7: ['BTA', 'BKA', 'STA', 'SKA'], 9: ['BSKTA'] }, KM = { B: 4, S: 5, K: 8, T: 9, A: 12 }, sirala = s => [...s].sort((a, b) => KM[a] - KM[b]).join('');
    Object.keys(KUME).forEach(no => {
      const L = o.calistir(`[1, 2, 3, 4, 5, 6].flatMap(() => arSorular(AR_KADEMELER[${no} - 1], 10)).map(q => [q.siklar.map(x => x.key).join(''), q.dogru, q.alt, q.dinle.parcalar[0].olaylar.map(e => e.k)])`);
      esit([...new Set(L.map(x => x[0]))].sort(), KUME[no].map(sirala).sort(), no + '. kademe şıkları'); esit(new Set(L.map(x => x[1])).size, new Set(KUME[no].join('')).size, no + '. kademe cevapları');
      L.forEach(([, d, a, [x, y]]) => { const c = /Çıkıcı/.test(a); esit(y - x, c ? KM[d] : -KM[d], a); if (no < 6) dogru(c, a); if (no == 6) dogru(!c, a); if (no <= 6) dogru(/alt ses Dügâh$/.test(a), a); });
      if (no >= 7) { esit(new Set(L.map(x => x[2].split(' · ')[0])).size, 2, no + '. kademe yönleri'); dogru(new Set(L.map(x => x[2].split('alt ses ')[1])).size > 4, no + '. kademe alt sesleri'); }
    });
  });

  sina('aralık turunda yeni aralık daha sık çıkar, aynı cevap nadiren üç kez üst üste gelir', (o) => {
    [[2, 'T'], [4, 'K']].forEach(([no, y]) => {
      const L = o.calistir(`Array.from({ length: 80 }, () => arSorular(AR_KADEMELER[${no} - 1], 10).map(q => q.dogru))`);
      dogru(L.flat().filter(x => x === y).length / 800 > 0.44, no + '. kademede yeni aralık (düz seçimde üçte bir olurdu)');
      dogru(L.filter(t => t.some((x, i) => i > 1 && x === t[i - 1] && x === t[i - 2])).length <= 4, no + '. kademede üçlü tekrar');
    });
  });

  // ---------- Porteye dokunma ----------
  sina('porteye yerleştirme: dokunulan yer, işaret ve kısmi düzeltme', (o) => {
    o.calistir(`var __y = yerlestirici({ slotlar: [{ sabit: { h: 4, o: 4, a: null } }, {}, {}], palet: 'aeu', beklenen: [] }), __svg = __y.el.children[0], dok = (x, y, t) => __svg.dinleyici[t || 'pointerdown'].forEach(f => f({ clientX: x, clientY: y, pointerId: 1, preventDefault() {} })),
      pal = i => __y.el.querySelectorAll('button')[i].click(), dg = () => __y.deger().map(n => n && HARF_AD[n.h] + n.o + (n.a || ''));`);
    // Alt çizgi (y 90) Mi4, her basamak 5 birim; sütunlar 78, 124, 170
    esit(o.calistir('[__y.tamamMi(), dg()]'), [false, ['Sol4', null, null]]);
    esit(o.calistir('dok(124, 75); dok(80, 70, "pointerup"); dok(170, 71); dg()'), ['Sol4', 'La4', 'Si4'], 'La4 ikinci aralık, Si4 orta çizgi');
    esit(o.calistir('pal(4); dg()'), ['Sol4', 'La4', 'Si4-k'], 'işaret son dokunulan notaya'); esit(o.calistir('dok(170, 65, "pointerup"); dok(170, 65); dok(170, 60, "pointermove"); dok(0, 0, "pointerup"); [dg(), __y.tamamMi()]'), [['Sol4', 'La4', 'Re5-k'], true], 'sürükleyince işaret kalır');
    esit(o.calistir('__y.isaretle([false, false, true]); dok(124, 90); dok(0, 0, "pointerup"); dg()[1]'), 'La4', 'doğru nota kilitli'); esit(o.calistir('dok(170, 70); pal(8); dg()'), ['Sol4', 'La4', 'Si4'], 'yanlış nota düzeltilir');
    esit(o.calistir('__y.kilitle([]); dok(170, 90); pal(0); dg()'), ['Sol4', 'La4', 'Si4'], 'cevaptan sonra değişmez');
  });
  sina('koma cetvelinde yanlış oku seçilen kutunun üstünde, dolu kutular doğru cevap kadar', (o) => {
    [[9, [4], null, 5], [9, [5], '-', -4], [9, [8], '+', 9], [13, [12, 13], null, 9]].forEach(([t, hedef, yon, s]) => {
      const r = o.calistir(`(() => { const g = gosterCetvelSVG({ toplam: ${t}, hedef: ${JSON.stringify(hedef)}, yon: ${JSON.stringify(yon)} }, ${s}, { dogru: false }), k = g.children.filter(c => c.tagName === 'rect').map(c => [+c.oz.x, +c.oz.width, / tamam/.test(c.oz.class)]), ok = g.children.find(c => c.textContent === '▼'); return [k, +ok.oz.x]; })()`);
      const K = r[0], n = yon ? 2 * t : t, dizin = yon ? (s < 0 ? s + t : s + t - 1) : s - 1; esit(K.length, n); dogru(r[1] > K[dizin][0] && r[1] < K[dizin][0] + K[dizin][1], 'ok yeri ' + t + ' ' + s);
      const bek = Array.from({ length: n }, (_, i) => { const d = yon ? (i < t ? i - t : i - t + 1) : i + 1, h = hedef[hedef.length - 1]; return yon === '-' ? d < 0 && d >= -h : d > 0 && d <= h; }); esit(K.map(x => x[2]), bek, 'dolu kutular ' + hedef + yon);
    });
  });
};
