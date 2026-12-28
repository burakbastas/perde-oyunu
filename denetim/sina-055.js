// 0.55'te düzeltilen hataların sınamaları: her biri 0.54 kodunda kalır.
'use strict';
const fs = require('fs'), yol = require('path'), KOK = yol.join(__dirname, '..');
module.exports = ({ sina, esit, dogru, yukle }) => {
  sina('okuyup vurma ritminde en az iki ses vardır (tek sesli ritim değerlendirilemez)', (o) => {
    esit(o.calistir(`(function () { const K = {}; ['b13-yer', 'b13-boss', 'b14-yer', 'b20-1', 'b20-boss'].forEach(id => { for (let i = 0; i < 60; i++) SEVIYE[id].uret(SEVIYE[id].soruSay).forEach(q => { if (q.tip === 'vur' && q.vur.olaylar.filter(e => e.s).length < 2) K[id] = (K[id] || 0) + 1; }); }); return K; })()`), {});
  });
  // Vuruş sesi sabit uzunlukta: yalnız başlangıç anları duyulur (van = sekizlik + sekizlik sus)
  const BAS = `var __bas = O => { let t = 0; const L = []; O.forEach(e => { if (e.s) L.push(t); t += e.u; }); return L.join() + '/' + t; };`;
  sina('dinlenen ritim sorusunda iki şık aynı duyulmaz, aynı duyulan dikte doğru sayılır', (o) => {
    o.calistir(BAS);
    esit(o.calistir(`(function () { const K = {}, k1 = id => __bas(ritimOlaylar({ olcu: '2/4', olcular: [[id]] }).olaylar); ['b13-1', 'b13-2', 'b13-boss', 'b14-2', 'b18-2'].forEach(id => { for (let i = 0; i < 30; i++) SEVIYE[id].uret(8).forEach(q => {
      if (/Her vuruşta|soru işaretli yerde/.test(q.alt) && q.siklar.filter(x => k1(x.key) === k1(q.dogru)).length > 1) K[id + ' ' + q.alt] = 1;
      if (q.tip === 'dizi') { const B = q.dizi.beklenen, i = B.indexOf('van'); if (i >= 0) { const Y = B.slice(); Y[i] = 'onsus'; if (!q.dizi.dogruMu(Y)) K[id + ' dikte'] = 1; } } }); }); return Object.keys(K); })()`), []);
    esit(o.calistir(`ritimImza({ olcu: '4/4', olcular: [['onsus', 'dsus', 'isus']] }) === ritimImza({ olcu: '4/4', olcular: [['onsus', 'isus', 'dsus']] })`), true, 'art arda üç sus');
  });

  // ---------- Kayıt ----------
  const YENI = 'DURUM.ayar.kurulum = true; DURUM.rekor = { usul: 140, karisik: 90 }; DURUM.yildiz = { km1: 3 }; kaydet();', REKOR = '[DURUM.rekor, DURUM.rekorEski || {}, DURUM.unvanEn]';
  sina('yeni oyuncunun Sonsuz Meşk rekoru ikinci açılışta durur, ünvanı erken yükselmez', () => {
    const son = [{ usul: 140, karisik: 90 }, {}, 0];
    const a = yukle({}, { tohum: 3 }); esit(a.calistir('durumYukle()'), 'yeni'); a.calistir(YENI);
    const b = yukle({}, { depo: a.depo }); b.calistir('durumYukle()'); esit(b.calistir(REKOR), son);
    b.calistir('tumKaydiSil(); ' + YENI); const c = yukle({}, { depo: b.depo }); c.calistir('durumYukle()'); esit(c.calistir(REKOR), son, 'kayıt silindikten sonra');
    // 0.54'te açılmış yeni kayıt (tv 0, kalanGoruldu var) ve onun yedek kodu
    const k = JSON.parse(a.depo.perdeMacerasiV2); k.tv = 0; const eski = { perdeMacerasiV2: JSON.stringify(k) };
    const d = yukle({}, { depo: eski }); d.calistir('durumYukle()'); esit(d.calistir(REKOR), son, '0.54 kaydı');
    const e = yukle({}, {}); e.g.__k = JSON.stringify(k); esit(e.calistir('yedekYukle(__k)'), true); esit(e.calistir(REKOR), son, '0.54 yedeği');
    // gerçekten eski kayıt (kalanGoruldu yok) hâlâ taşınır
    delete k.kalanGoruldu; delete k.tv; const f = yukle({}, { depo: { perdeMacerasiV2: JSON.stringify(k) } }); f.calistir('durumYukle()'); esit(f.calistir(REKOR + '.slice(0, 2)'), [{}, { usul: 140, karisik: 90 }], 'eski düzen');
    const g = yukle({}, { depo: { komaMacerasiV1: JSON.stringify({ yildiz: [3, 3, 3, 3, 2] }) } }); g.calistir('durumYukle()'); g.calistir('DURUM.rekor = { usul: 5 }; kaydet()');
    esit(g.calistir('[DURUM.yildiz.km1, DURUM.yildiz.km3, DURUM.yildiz.km5, DURUM.bonus]'), [3, 3, 2, 6], 'v1 Koma yıldızları');
    const i = yukle({}, { depo: g.depo }); i.calistir('durumYukle()'); esit(i.calistir('[DURUM.rekor.usul, DURUM.bonus]'), [5, 6], 'v1 taşıması bir kez');
  });
  sina('bozuk yedek kodu kabul edilmez, kayda sızmış ünvan sırası ekranı çökertmez', (o) => {
    const dene = ek => { o.g.__e = JSON.stringify(ek); return o.calistir('yedekYukle(JSON.stringify(Object.assign(JSON.parse(JSON.stringify(varsayilanDurum())), JSON.parse(__e))))'); };
    [{ unvanEn: 1e9 }, { unvanEn: 1.5 }, { unvanEn: -1 }, { unvanEn: 8 }, { tv: -3 }, { tasima: 5 }, { tasima: { ozet: 'x' } }, { ortak: { td: 5 } }, { ortak: { ati: null } }, { rekor: { usul: '<img>' } }, { rekorEski: 3 }].forEach(e => esit(dene(e), false, JSON.stringify(e)));
    [{}, { unvanEn: 7 }, { tasima: { tarih: '2026-01-01', ozet: ['a'], gosterildi: true } }, { ortak: { ati: { u: { 1: { oz: 1 } } } } }, { rekor: { usul: 12 }, rekorEski: { usul: 3 } }].forEach(e => esit(dene(e), true, JSON.stringify(e)));
    esit(o.calistir('[1e9, 1.5, "x"].map(x => { DURUM.unvanEn = x; return !!unvan().renk; })'), [true, true, true]);
  });

  // ---------- Hata kartı ----------
  sina('perde sorusunun hata kartı sorulan perdeyi değil doğru cevabı gösterir; her perdenin kartı var', (o) => {
    esit(o.calistir(`(function () { const K = {}; let n = 0; Object.keys(SEVIYE).filter(id => /^p\\d/.test(id)).forEach(id => { for (let i = 0; i < 4; i++) SEVIYE[id].uret(SEVIYE[id].soruSay).forEach(q => {
      if (q.tip !== 'secim' || !perdeOge(q.dogru)) return; const y = q.siklar.find(x => x.key !== q.dogru), k = hataKartiUret(q, y.key); if (!k) return; n++; if (k.anahtar !== 'p:' + perdeOge(q.dogru).ad || !k.kart()) K[id] = k.anahtar + ' ' + q.dogruMetin; }); }); if (n < 300) K.az = n; return K; })()`), {});
    esit(o.calistir('hataKartiUret(soruOktavYaz(PERDE["Tiz Bûselik"], -1)).anahtar'), 'p:Bûselik', 'porteye yazma');
    esit(o.calistir('PERDELER.filter(p => p && !hkPerdeKarti(p, null)).map(p => p.ad)'), []);
  });

  // ---------- Yol, süre, ortak dersler ----------
  sina('sesli sorular kapalıyken Meşk Yolu sesli üniteye takılmaz, bitmiş dikte ünitesi dolu görünür', (o) => {
    o.calistir('DURUM.ayar.kulak = false; meskSirasi().forEach(u => u.seviyeler.forEach(s => { if (!s.kulak) DURUM.yildiz[s.id] = 1; }));');
    esit(o.calistir('const u = meskSiradaki(); u && u.id'), null);
    const o2 = yukle({}, { tohum: 2 }); o2.calistir('DURUM.ayar.kulak = false');
    esit(o2.calistir(`(function () { const K = []; for (let i = 0; i < 400; i++) { const u = meskSiradaki(); if (!u) return K; const s = u.seviyeler.find(s => acikMi(s) && !bittiMi(s) && !s.kulak && !s.bonus); if (!s) return K.concat(u.id); DURUM.yildiz[s.id] = 1; } return ['bitmedi']; })()`), [], 'önerilen her ünitede yapılacak seviye var');
    esit(o2.calistir('const D = UNITE.dk1, once = uniteIlerleme(D); D.seviyeler.forEach(s => { DURUM.yildiz[s.id] = 1; }); [once, uniteIlerleme(D)]'), [{ bitti: 0, toplam: 1 }, { bitti: 1, toplam: 1 }]);
    esit(o2.calistir('DURUM.ayar.kulak = true; DURUM.yildiz = {}; meskSiradaki().id'), o2.calistir('meskSirasi()[0].id'), 'ses açıkken sıra aynı');
  });
  sina('süre dolunca doğru şık yeşil olur ve doğru cevap yazılır', () => {
    const o = yukle({}, { tohum: 5 });
    o.calistir('ortakDeneme(ORTAK.td, "vize"); sureDoldu(TUR.q)');
    esit(o.calistir('[TUR.q.butonlar.filter(y => y.b.classList.contains("dogru")).map(y => y.dogru), TUR.q.butonlar.every(y => y.b.disabled), TUR.hata, $("oyGeriIc").textContent.includes("Doğrusu: " + TUR.q.veri.dogruMetin)]'), [[true], true, 1, true]);
  });
  sina('zaman çizelgesinde aynı günün bütün olayları var, aynı olay yinelenmez, bir soruda aynı gün iki kez gelmez', (o) => {
    const L = o.calistir('ortakOlaylar(ORTAK.ati).map(x => x.olay)');
    ['Adana’nın işgali', 'Dürrizade fetvası', 'Maraş’ın kurtuluşu', 'Urfa’nın kurtuluşu', 'I. Londra Konferansı', 'Tanzimat (Gülhane Hatt-ı Hümayunu) ilanı', 'Son Osmanlı Mebuslar Meclisi toplandı'].forEach(x => esit(L.filter(y => y === x).length, 1, x));
    esit(o.calistir(`(function () { const G = d => d.map(k => k.split('|')[0]); let kotu = 0; ORTAK.ati.uniteler.concat([null]).forEach(u => { const ol = ortakOlaylar(ORTAK.ati, u && [u]); for (let i = 0; i < 60; i++) { const q = ortakKronolojiSorusu(ol, 5); if (q && new Set(G(q.dizi.beklenen)).size !== q.dizi.beklenen.length) kotu++; } }); return kotu; })()`), 0);
    esit(o.calistir(`(function () { let kotu = 0; for (let i = 0; i < 300; i++) { const L = ortakSorular(ORTAK.ati, ORTAK.ati.uniteler, 30, 2); if (L.length !== 30 || L.filter(q => q.tip === 'dizi').length !== 2) kotu++; } return kotu; })()`), 0, 'finalde iki kronoloji sorusu');
  });

  // ---------- Dersler ve kulak ----------
  sina('gc3 dersindeki Uşşak örneği görünür ve Re’den başlar', (o) => {
    esit(o.calistir('GOCURME_UNITELER[2].ders().some(k => /Uşşak dizisi Re/.test(k.baslik))'), true);
    esit(o.calistir('PERDE["Yegâh"].parcalar[0].h'), o.calistir('PERDE["Neva"].parcalar[0].h'), 'Yegâh da Re');
  });
  sina('aralık turunda her aralık sorulur, aynı cevap üst üste üç kez gelmez', (o) => {
    esit(o.calistir(`(function () { const K = {}; AR_KADEMELER.forEach(kd => { for (let i = 0; i < 120; i++) { const L = arSorular(kd, 10), C = L.map(q => q.dogru); if (L.length !== 10) K[kd.no + ' sayı'] = 1; if (C.some((x, j) => j > 1 && x === C[j - 1] && x === C[j - 2])) K[kd.no + ' üst üste'] = 1; if (kd.kume && !kd.kume.flat().every(x => C.includes(x))) K[kd.no + ' eksik'] = 1; } }); return K; })()`), {});
  });
  sina('Sonsuz dikte sonunda Tekrar listesinden söz edilmez, öteki dallarda edilir', () => {
    const son = dal => { const o = yukle({}, { tohum: 4 }); return o.calistir(`(function () { let t = null; const e = turBaslat; turBaslat = x => { t = x; }; DURUM.yildiz = {}; Object.keys(SEVIYE).forEach(id => { DURUM.yildiz[id] = 1; }); sonsuzBaslat(${JSON.stringify(dal)}); t.bitince({ dogru: 1, tur: { puan: 1 } }); return $('kutu').textContent.includes('Tekrar listene'); })()`); };
    esit([son('dikte'), son('perde')], [false, true]);
  });
  sina('“Zirgüleli Hicaz dizisi” yazan bölüm Hicaz makamını çeldirici yapmaz', (o) => {
    esit(o.calistir(`(function () { let n = 0; for (let i = 0; i < 400; i++) { const q = mkBolumMakamSorusu(['evcara'], Object.keys(MAKAM_BOLUM)); if (q.siklar.some(x => x.metin === 'Hicaz')) n++; } return [n, !!MAKAM.evcara && /Zirgüleli Hicaz dizisi/.test(JSON.stringify(MAKAM_BOLUM.evcara.map(b => b.ad)))]; })()`), [0, true]);
  });

  // ---------- Güvenlik ----------
  sina('sayfa dışarıdan betik yüklemez, içerik güvenlik kuralı var ve sayfa içi betik yok', () => {
    const s = fs.readFileSync(yol.join(KOK, 'index.html'), 'utf8'), kural = (s.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
    dogru(/script-src 'self';/.test(kural) && /object-src 'none'/.test(kural), 'kural: ' + kural);
    const B = [...s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]; dogru(B.length > 40);
    B.forEach(([, oz, ic]) => { const u = (oz.match(/\bsrc="([^"]+)"/) || [])[1]; dogru(u && /^js\//.test(u) && !ic.trim(), 'betik: ' + (u || ic.slice(0, 40))); dogru(fs.existsSync(yol.join(KOK, u.split('?')[0])), u); });
    dogru(!/\son[a-z]+="/.test(s.replace(/content="[^"]*"/g, '')), 'sayfa içi olay');
  });
};
