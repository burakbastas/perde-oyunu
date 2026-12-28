// Ek sınamalar (0.54 mutasyon testi): kalan seviyeler, ortak ders sınavları, yazılı hazırlık, perde merdiveni, motorun açıkta kalan kuralları.
'use strict';
module.exports = ({ sina, esit, dogru, yukle, ILG, B }) => {
  const kutu = o => o.calistir('$("kutu").textContent');
  // Uydurma ders: sınav kuralları gerçek ders verisinden bağımsız ölçülür
  const DERS = `var D = { id: 'x', ad: 'Deneme', kisa: 'DNM', ikon: 'i', renk: 'r', uniteler: Array.from({ length: 14 }, (_, i) => ({ no: i + 1, ad: 'Ü' + (i + 1), ozet: [['b', 'm']], sorular: Array.from({ length: 6 }, (_, j) => ['s' + (i + 1) + '-' + j, 'D', ['y1', 'y2', 'y3']]) })) }; ORTAK_DERS(D);
    var son = null; turBaslat = t => { son = t; };`;

  // ---------- Ortak dersler ----------
  sina('ortak ders: vize 1–7. ünitelerden 20, final bütün ünitelerden 30 soru; soru ünitelere eşit dağılır, yinelenmez', (o) => {
    o.calistir(DERS + 'var say = t => { ortakDeneme(D, t); const m = {}; son.sorular.forEach(q => { const u = q.soru.metin.slice(1).split("-")[0]; m[u] = (m[u] || 0) + 1; }); return [son.sorular.length, new Set(son.sorular.map(q => q.soru.metin)).size, Object.keys(m).map(Number).sort((a, b) => a - b), Math.min(...Object.values(m)), Math.max(...Object.values(m)), son.sure, son.kalp, son.kayit]; };');
    esit(o.calistir('say("vize")'), [20, 20, [1, 2, 3, 4, 5, 6, 7], 2, 3, 45, 0, false]);
    esit(o.calistir('say("final")'), [30, 30, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], 2, 3, 45, 0, false]);
    esit(o.calistir('const q = son.sorular[0]; [q.dogru, q.siklar.length, q.siklar.find(x => x.key === q.dogru).metin, q.siklar.filter(x => x.metin === "D").length, new Set(q.siklar.map(x => x.key)).size, q.dogruMetin]'), ['d', 4, 'D', 1, 4, 'D']);
  });
  sina('ortak ders: en iyi yüzde saklanır, düşük sonuç rekoru silmez, %70 üniteyi tamamlar', (o) => {
    o.calistir(DERS + 'var bit = (d, t) => son.bitince({ dogru: d, toplam: t });');
    esit(o.calistir('ortakUniteTesti(D.uniteler[2]); bit(13, 20); const a = [D.uniteler.length, ortakUnite(D, 3).en, ortakBitenSay(D)]; bit(14, 20); a.concat(ortakUnite(D, 3).en, ortakBitenSay(D))'), [14, 65, 0, 70, 1]);
    dogru(/%70/.test(kutu(o)) && kutu(o).includes('14 / 20 doğru') && kutu(o).includes('Yeni rekor! (önceki %65)'), kutu(o));
    o.calistir('bit(3, 20)'); esit(o.calistir('ortakUnite(D, 3).en'), 70); dogru(kutu(o).includes('%15') && !kutu(o).includes('Yeni rekor'), kutu(o)); o.calistir('bit(14, 20)'); dogru(!kutu(o).includes('Yeni rekor'), 'eşitlik rekor değil');
    esit(o.calistir('ortakDeneme(D, "vize"); bit(10, 20); ortakDeneme(D, "final"); bit(15, 20); bit(6, 20); const k = JSON.parse(localStorage.getItem(ANAHTAR)).ortak.x; [k.vize, k.final, k.u[3].en]'), [50, 75, 70], 'kayda yazıldı');
    esit(o.calistir('D.yazili = true; const b = ortakBitenSay(D); ortakUnite(D, 1).ts = 70; ortakUnite(D, 2).ts = 69; [b, ortakBitenSay(D)]'), [0, 1], 'yazılı derste ünite “Anladım mı?” testiyle tamamlanır');
  });
  sina('kronoloji: olaylar eskiden yeniye, yıllar yeterse hepsi farklı yıldan; az olayda soru kurulmaz', (o) => {
    const Y = (n, ay) => Array.from({ length: n }, (_, i) => ({ key: (1900 + (ay ? i % 3 : i)) + '-0' + (1 + i), tarih: 't', olay: 'o' + i }));
    o.calistir('var K = (L, n) => { const q = ortakKronolojiSorusu(L, n); return q && q.dizi; };');
    for (let i = 0; i < 60; i++) {
      const d = o.calistir('K(' + JSON.stringify(Y(8)) + ', 5)'); esit([d.uzunluk, d.beklenen.length, d.havuz.length], [5, 5, 5]); esit(d.beklenen, d.beklenen.slice().sort());
      const e = o.calistir('K(' + JSON.stringify(Y(8).concat(Y(8, true))) + ', 4)'); esit(new Set(e.beklenen.map(k => k.slice(0, 4))).size, 4, 'yıllar'); esit(e.havuz.map(x => x.key).sort(), e.beklenen);
      const f = o.calistir('K(' + JSON.stringify(Y(6, true)) + ', 4)'); esit(f.beklenen.length, 4, 'yıl yetmezse'); esit(f.beklenen, f.beklenen.slice().sort());
      esit(o.calistir('K(' + JSON.stringify(Y(9)) + ')').uzunluk, 4, 'varsayılan dört olay');
    }
    esit(o.calistir('[K(' + JSON.stringify(Y(3)) + ', 4).uzunluk, K(' + JSON.stringify(Y(2)) + ', 4)]'), [3, null]);
  });
  sina('gerçek ortak derslerde her üretilen sınav tam sayıda sorulu ve cevabı şıklarda', (o) => {
    const r = o.calistir(`(function () { const K = []; let t = null; turBaslat = x => { t = x; }; ORTAK_DERSLER.filter(d => !d.yazili).forEach(d => {
      ['vize', 'final'].forEach(v => { ortakDeneme(d, v); if (t.sorular.length !== (v === 'vize' ? 20 : 30)) K.push(d.id + v + t.sorular.length); const kr = t.sorular.filter(q => q.tip === 'dizi').length; if (d.id === 'ati' ? kr !== 2 : kr) K.push(d.id + ' kronoloji ' + v + kr); });
      d.uniteler.forEach(u => { ortakUniteTesti(u); if (t.sorular.length !== 10) K.push(d.id + u.no + ' ' + t.sorular.length); const kr = t.sorular.filter(q => q.tip === 'dizi'); if (kr.length !== ((u.olaylar || []).length >= 4 ? 1 : 0)) K.push(d.id + u.no + ' kronoloji ' + kr.length);
        const A = (u.olaylar || []).map(x => x[0] + '|' + x[2]); kr.forEach(q => { if (!q.dizi.beklenen.every((k, i, L) => A.includes(k) && (!i || k.split('|')[0] > L[i - 1].split('|')[0]))) K.push('sıra ' + u.no); });
        t.sorular.filter(q => q.tip === 'secim').forEach(q => { if (!u.sorular.some(s => s[0] === q.soru.metin && s[1] === q.siklar.find(x => x.key === q.dogru).metin)) K.push(u.no + q.soru.metin); }); }); });
      ortakKronoloji(ORTAK.ati); K.push(t.sorular.map(q => q.dizi.uzunluk).join()); return K; })()`);
    esit(r, ['4,4,4,4,5,5,5,5']);
  });
  sina('ortak derste yanlışlar önem sırasıyla listelenir; süre yalnız denemede', () => {
    const o = yukle({}, { tohum: 6 });
    o.calistir('var U = { no: 1, ad: "Ü", ders: { kisa: "K", ikon: "i" } }, Q = (m, p) => ortakSecimSorusu(U, [m, "D" + m, ["x", "y"], "", p]); ortakTur({ id: "x", kisa: "K", ikon: "i" }, "Sınav", [Q("aa", 3), Q("bb", 9), Q("cc", 6)], 0, null); [false, false, true].forEach(d => { TUR.q.butonlar.find(b => b.dogru === d).b.click(); devamEt(); });');
    const t = kutu(o); dogru(t.includes('%33') && t.includes('1 / 3 doğru'), t); dogru(t.indexOf('bb') > 0 && t.indexOf('bb') < t.indexOf('aa') && !t.includes('cc'), 'önemli yanlış önce: ' + t); dogru(t.includes('önem 9/10') && t.includes('✓ Dbb'), t);
    esit(o.calistir('[Object.keys(DURUM.tekrar).length, DURUM.bonus, DURUM.seri.sayi]'), [0, 0, 0], 'ortak ders meşk kaydına karışmaz');
  });

  // ---------- Yazılıya hazırlık ----------
  const YAZ = `var Y = { id: 'y', kisa: 'YZ', ikon: 'i', yazili: true, uniteler: [1, 2].map(n => ({ no: n, ad: 'Ü' + n, ozet: [], acik: [0, 1, 2, 3].map(i => ['a' + n + i, 'c', ['n1', 'n2', 'n3', 'n4'], i === 0]), kavram: [['k1', 't'], ['k2', 't'], ['k3', 't'], ['k4', 't']] })) }; ORTAK_DERS(Y);
    { const ce = document.createElement; document.createElement = t => { const d = ce(t); if (t === 'textarea') d.value = ''; return d; }; }   // sahte DOM'da yazı kutusunun değeri yok
    var coz = (v, k) => { turBaslat({ tip: 'ortak', sorular: [v, v], kalp: 0, kayit: false }); $('oyKontrol').onclick(); if (v.acik.noktalar) { $('oyGovde').querySelectorAll('.acikNokta').slice(0, k).forEach(b => b.click()); $('oyKontrol').onclick(); } else $('oyGovde').querySelectorAll('.acikOz')[0].children[k].click(); return [TUR.dogru, TUR.hata]; };`;
  sina('açık uçlu soru: işaretlenen ana nokta oranı puandır; %75 doğru, %40 yarım, altı yanlış', (o) => {
    o.calistir(YAZ); const u = 'Y.uniteler[0]';
    esit([0, 1, 2, 3, 4].map(k => o.calistir('coz(yaziliAcikSorusu(Y, ' + u + ', 0), ' + k + ')')), [[0, 1], [0, 1], [1, 0.5], [1, 0], [1, 0]]);
    esit(o.calistir('const x = yaziliKayit(Y)["1a0"]; [x.o, x.n, x.t === bugun(), ortakUnite(Y, 1).en]'), [1, 5, true, 25], 'dört sorudan biri tam: %25');
    esit(o.calistir('coz(yaziliAcikSorusu(Y, ' + u + ', 1), 3); [yaziliPuan(Y, "1a1"), yaziliUniteYuzde(Y, ' + u + '), ortakUnite(Y, 1).en, yaziliUniteYuzde(Y, Y.uniteler[1]), yaziliPuan(Y, "1a2")]'), [0.75, 44, 44, 0, null]);
    esit([4, 2, 0].map(k => o.calistir('coz(yaziliAcikSorusu(Y, Y.uniteler[1], 0), ' + k + '); $("oyGeriIc").textContent').match(/(✓ Güçlü cevap|≈ Kısmen|↻).*?(\d\/\d)/).slice(1)), [['✓ Güçlü cevap', '4/4'], ['≈ Kısmen', '2/4'], ['↻', '0/4']]);
    esit(o.calistir('coz(yaziliAcikSorusu(Y, ' + u + ', 1), 1); TUR.q.veri.aciklama'), '<b>Eksik kalan:</b> n2 · n3 · n4');
    esit(o.calistir('[0, 1, 2].map(k => coz(yaziliKavramSorusu(Y, ' + u + ', k), k).concat(yaziliPuan(Y, "1k" + k)))'), [[0, 1, 0], [1, 0.5, 0.5], [1, 0, 1]], 'kavram: bilmedim, kısmen, bildim');
    esit(o.calistir('[yaziliKavramBilinen(Y), ortakUnite(Y, 1).en]'), [{ b: 1, n: 8 }, 31], 'kavram ünite yüzdesine katılmaz');   // (1 + 0.25) / 4 = %31
    esit(o.calistir('yaziliSayilar(Y)'), { acik: 8, vurgu: 2, kavram: 8 });
  });
  sina('yazılı çalışma sırası: denenmemişler konu sırasıyla önce, sonra zayıflar; güçlü cevap en sona', (o) => {
    o.calistir(YAZ + 'var L = [0, 1, 2, 3].map(i => yaziliAcikSorusu(Y, Y.uniteler[0], i)), sec = (n, s) => yaziliSec(Y, L, n, s).map(q => q.acik.id);');
    esit(o.calistir('[sec(8, true), sec(2, true)]'), [['1a0', '1a1', '1a2', '1a3'], ['1a0', '1a1']]);
    for (let i = 0; i < 30; i++) {
      esit(o.calistir('yaziliKayit(Y)["1a0"] = { o: 1 }; yaziliKayit(Y)["1a1"] = { o: 0.5 }; yaziliKayit(Y)["1a2"] = { o: 0 }; sec(4, true)'), ['1a3', '1a2', '1a1', '1a0']); esit(o.calistir('sec(4)'), ['1a3', '1a2', '1a1', '1a0']);
    }
  });
  sina('yazılı turunun sonucu öz puanların ortalamasıdır; prova rekoru düşmez', () => {
    const o = yukle({}, { tohum: 4 }); o.calistir(YAZ + `var tur = L => { yaziliProva(Y); const n = TUR.sorular.length; TUR.sorular = TUR.sorular.slice(0, L.length); L.forEach(k => { $('oyKontrol').onclick(); $('oyGovde').querySelectorAll('.acikNokta').slice(0, k).forEach(b => b.click()); $('oyKontrol').onclick(); devamEt(); }); return [n, ortakKayit(Y).prova]; };`);
    esit(o.calistir('tur([4, 2, 0])'), [6, 50]); dogru(kutu(o).includes('%50') && kutu(o).includes('3 soru'), kutu(o)); esit(o.calistir('$("kutu").querySelectorAll(".yzBanka").length'), 2, 'zayıf iki soru listelenir');
    esit(o.calistir('tur([0, 1])'), [6, 50]); esit(o.calistir('tur([4, 4])'), [6, 100]); esit(o.calistir('$("kutu").querySelectorAll(".yzBanka").length'), 0);
  });
  sina('final provası: yalnız final üniteleri, eşit dağılım, yinelenmez, önemli soru daha sık', (o) => {
    const r = o.calistir(`(function () { const F = { id: 'f', kisa: 'F', ikon: 'i', final: { ilk: 3, soru: 9 }, uniteler: [1, 2, 3, 4, 5].map(n => ({ no: n, ad: 'Ü' + n, test: Array.from({ length: 8 }, (_, i) => [n + '-' + i, 'D', ['y'], 'neden' + i, i % 2 ? 10 : 2]) })) }; ORTAK_DERS(F);
      const K = []; let on = 0, n = 0; for (let t = 0; t < 60; t++) { const L = finalProvaSec(F), m = {}; if (L.length !== 9 || new Set(L.map(q => q.soru.metin)).size !== 9) K.push('sayı'); L.forEach(q => { m[q.soru.metin[0]] = (m[q.soru.metin[0]] || 0) + 1; n++; if (q.onem === 10) on++; if (q.aciklama !== 'neden' + q.soru.metin.slice(2)) K.push('açıklama'); }); if (JSON.stringify(m) !== '{"3":3,"4":3,"5":3}') K.push(JSON.stringify(m)); }
      F.final.soru = 24; if (finalProvaSec(F).length !== 24) K.push('bütün sorular gerekince'); F.final.soru = 10; for (let t = 0; t < 10; t++) if (finalProvaSec(F).length !== 10) K.push('üniteye bölünmeyen sayı');
      return [K.slice(0, 3), on / n > 0.9, finalHepsi(F).length, yaziliBolum(F, 'final').uniteler.map(u => u.no), yaziliBolum(F, 'vize').uniteler.map(u => u.no), yaziliBolum(F, 'vize').id]; })()`);
    esit(r, [[], true, 24, [3, 4, 5], [1, 2], 'f']);
    // THM: final 7–11. üniteler, 10 soru (ders verisindeki sınav tarifi)
    esit(o.calistir('[finalUniteler(ORTAK.thm).map(u => u.no), finalProvaSec(ORTAK.thm).length, finalHepsi(ORTAK.thm).length === finalUniteler(ORTAK.thm).reduce((t, u) => t + u.test.length, 0)]'), [[7, 8, 9, 10, 11], 10, true]);
  });
  sina('final, vize ve “Anladım mı?” rekorları ayrı alanlara yazılır', (o) => {
    esit(o.calistir(`(function () { let t; turBaslat = x => { t = x; }; const d = ORTAK.thm, b = (n) => t.bitince({ dogru: n, toplam: 10 }); finalTur(d, false); b(6); b(4); finalTur(d, true); b(7); b(2); vizeTesti(yaziliBolum(d, 'vize')); const vs = t.sorular.length; b(8); b(1); yaziliAnlamaTesti(d.uniteler[1]); const as = t.sorular.length; b(9); b(3);
      const k = ortakKayit(d); return [k.fProva, k.fTam, k.vTest, k.u[2].ts, k.u[2].en === undefined && t.sure === 0, vs === d.uniteler.filter(u => u.no < 7).reduce((x, u) => x + u.test.length, 0), as === d.uniteler[1].test.length]; })()`), [60, 70, 80, 90, true, true, true]);
  });
  sina('sırala ve sınıflandır: gerçek verinin cevabı dersteki sırayla ve kutuyla aynı', (o) => {
    esit(o.calistir(`(function () { const K = []; ORTAK_DERSLER.forEach(d => { (d.siniflar || []).forEach(s => { const q = yaziliSinifSorusu(s); if (q.sinif.ogeler.length !== Math.min(s.adet || 6, s.ogeler.length)) K.push(s.soru); q.sinif.ogeler.forEach(x => { if (!s.ogeler.some(y => y[0] === x.metin && y[1] === x.dogru) || !q.sinif.kutular.some(k => k.key === x.dogru)) K.push(x.metin); }); });
      (d.siralar || []).forEach(s => { const q = yaziliSiraSorusu(s); if (q.dizi.beklenen.map(k => q.dizi.havuz.find(x => x.key === k).metin).join('|') !== s.ogeler.join('|') || q.dizi.uzunluk !== s.ogeler.length) K.push(s.soru); }); }); return K; })()`), []);
  });

  // ---------- Kalan seviyeler ----------
  sina('0.54: kalan yalnız bitmiş ünitede ya da ilerisi geçilmişse sayılır; köprü sayılmaz, sırası Meşk Yolu’ndaki gibidir', (o) => {
    // Kural: ünite bitmeden sıradan bir seviye kalan değildir; sonradan eklenen seviye, oyuncu ilerisini geçtiyse kalandır
    const r = o.calistir(`(function () { const K = []; const yeni = Object.values(SEVIYE).filter(s => s.yeni && !s.bonus && !s.kulak && s.tip !== 'sonsuz' && s !== s.unite.boss);
      yeni.forEach(s => { DURUM.yildiz = {}; if (kalanMi(s)) K.push(s.id + ' baştan'); const L = DAL_SEVIYELERI[s.dal], ileri = L.slice(L.indexOf(s) + 1).find(x => !x.yeni && !x.bonus && !x.kulak); if (ileri) { DURUM.yildiz[ileri.id] = 1; if (!kalanMi(s)) K.push(s.id + ' ilerisi geçildi'); } });
      const U = UNITE.km1, s = U.seviyeler[0]; DURUM.yildiz = { [U.seviyeler[1].id]: 1 }; if (!s.yeni && kalanMi(s)) K.push('bitmemiş ünitenin eski seviyesi'); DURUM.yildiz = { [U.boss.id]: 1 }; if (!kalanMi(s)) K.push('bitmiş ünitede eksik');
      DURUM.yildiz = {}; Object.values(UNITE).forEach(u => { if (u.boss) DURUM.yildiz[u.boss.id] = 1; }); if (Object.values(SEVIYE).some(x => (x.bonus || x.tip === 'sonsuz') && kalanMi(x))) K.push('köprü'); return K; })()`);
    esit(r, []);
    esit(o.calistir(`(function () { const id = kalanUniteler().map(u => u.id); return [id.join() === MESK_SIRA.filter(x => id.includes(x)).join(), id.length > 40, kalanUniteler('usul').every(u => u.dal === 'usul'), kalanUniteler('usul').length > 0]; })()`), [true, true, true, true]);
    // Sıradaki: önce aynı ünite, bitince yolun başı
    esit(o.calistir(`(function () { const p = UNITE.p1, K = uniteKalan(p), a = sonrakiKalan(K[0]) === K[0]; K.forEach(s => { DURUM.yildiz[s.id] = 1; }); return [a, sonrakiKalan(K[0]) === kalanlar()[0], kalanlar()[0].unite.id]; })()`), [true, true, 'km1']);
  });
  sina('0.54: kalan listesi sayıları doğru yazar; açılışta en çok beş ünite, gerisi “Hepsini gör”de', (o) => {
    o.calistir('var kur = n => { DURUM.yildiz = {}; ["km1", "p1", "km2", "u1", "p2", "km3"].forEach((id, i) => { UNITE[id].seviyeler.forEach(s => { DURUM.yildiz[s.id] = 1; }); if (i < n) delete DURUM.yildiz[UNITE[id].seviyeler[0].id]; }); }, sat = () => $("kutu").querySelectorAll(".kalanSatir").length;');
    esit(o.calistir('kur(5); kalanListesi(null, true); [kalanlar().length, sat(), /Hepsini gör/.test($("kutu").textContent)]'), [5, 5, false]);
    esit(o.calistir('kur(6); kalanListesi(null, true); const a = [sat(), $("kutu").textContent.includes("6 ünitede 6 seviye"), $("kutu").textContent.includes("(2 ünite daha)")]; kalanListesi(null); a.concat(sat(), /Hepsini gör/.test($("kutu").textContent))'), [4, true, true, 6, false]);
    esit(o.calistir('kur(3); let gid = null; const sg = seviyeGiris; seviyeGiris = s => { gid = s.id; }; kalanListesi(null); $("kutu").querySelectorAll(".dugme")[0].click(); const g1 = gid; kalanListesi(null); $("kutu").querySelectorAll(".kalanUnite")[1].click(); seviyeGiris = sg; [g1 === UNITE.km1.seviyeler[0].id, gid === UNITE.p1.seviyeler[0].id]'), [true, true], 'düğmeler doğru seviyeyi açar');
    esit(o.calistir('kur(2); [kalanBandi().textContent.includes("2 yeni seviye"), kalanBandi("koma").textContent.includes("1 yeni seviye"), kalanBandi("usul")]'), [true, true, null]);
  });
  sina('0.54: açılış duyurusu yalnız duyurulmamış seviye varken gelir', (o) => {
    esit(o.calistir('UNITE.p1.seviyeler.slice(1).forEach(s => { DURUM.yildiz[s.id] = 1; }); kalanDuyur(); const x = $("kutu").textContent; DURUM.kalanGoruldu = {}; DURUM.yildiz = {}; [x.includes("Bitirdiğin yerlere yenileri geldi"), x.includes("Sonra")]'), [true, true]);
    esit(o.calistir('const U = UNITE.km1; U.seviyeler.forEach(s => { DURUM.yildiz[s.id] = 1; }); const a = kalanDuyur(); delete DURUM.yildiz[U.seviyeler[0].id]; const b = [kalanDuyur(), kalanDuyur()]; delete DURUM.yildiz[U.seviyeler[1].id]; [a].concat(b, kalanDuyur(), kalanDuyur(), JSON.parse(localStorage.getItem(ANAHTAR)).kalanGoruldu[U.seviyeler[1].id])'), [false, true, false, true, false, 1]);
  });
  sina('0.54: “Biliyorum” sınavında her kalan seviyeden soru var, aynı soru iki kez gelmez, 3 kalple oynanır', (o) => {
    const r = o.calistir(`(function () { const K = [], b0 = birSoru; let iz = []; birSoru = s => { const q = b0(s); iz.push([s.id, q]); return q; }; Object.values(UNITE).forEach(u => { if (u.boss) DURUM.yildiz[u.boss.id] = 1; });
      kalanUniteler().filter(u => u.dal !== 'tmd' && u.dal !== 'bati').forEach(u => { iz = []; const Q = kalanSinavSorulari(u), S = new Set(iz.filter(x => Q.includes(x[1])).map(x => x[0])), k = uniteKalan(u); if (k.some(s => !S.has(s.id))) K.push(u.id + ' eksik seviye'); if (Q.length !== Math.max(8, k.length)) K.push(u.id + ' ' + Q.length); if (new Set(Q.map(soruImza)).size < Q.length) K.push(u.id + ' yinelenen'); });
      birSoru = b0; let t; turBaslat = x => { t = x; }; kalanSinavBaslat(UNITE.km1); return [K, t.kalp, t.joker, t.tip]; })()`);
    esit(r, [[], 3, false, 'atlama']);
  });

  // ---------- Perde merdiveni ----------
  sina('perde merdiveni: basamaklar 9-9-4-9-9-9-4 koma, oktav eşi 53 koma ötede, ara perdeler adıyla', (o) => {
    // AEU: Kaba Çargâh dizisi T T B T T T B (tanini 9, bakiye 4), toplam 53
    esit(o.calistir('merdivenKartlari().slice(1).map(k => k.baslik)'), ['Kaba Çargâh → Yegâh · 9 koma', 'Yegâh → Hüseyni Aşiran · 9 koma', 'Hüseyni Aşiran → Acem Aşiran · 4 koma', 'Acem Aşiran → Rast · 9 koma', 'Rast → Dügâh · 9 koma', 'Dügâh → Bûselik · 9 koma', 'Bûselik → Çargâh · 4 koma']);
    esit(o.calistir('merdivenKartlari().length'), 8); esit(o.calistir('merdivenKartlari().filter(k => !k.metin || /undefined|null/.test(k.metin + k.baslik)).length'), 0, 'açıklamasız kart');
    const ara = (a, b) => o.calistir(`merdivenAra(PERDE['${a}'], PERDE['${b}']).map(p => p.ad + (p.koma - PERDE['${a}'].koma))`);
    esit(ara('Rast', 'Dügâh'), ['Nim Zirgüle4', 'Zirgüle5', 'Dik Zirgüle8']); esit(ara('Acem Aşiran', 'Rast'), ['Dik Acem Aşiran1', 'Irak4', 'Geveşt5', 'Dik Geveşt8']); esit(ara('Dügâh', 'Bûselik'), ['Kürdi4', 'Dik Kürdi5', 'Segâh8']); esit(ara('Hüseyni Aşiran', 'Acem Aşiran'), []);
    esit(o.calistir(`['Kaba Çargâh', 'Yegâh', 'Rast', 'Dügâh'].map((a, i) => { const s = MERDIVEN_SIRA, e = merdivenOktav(PERDE[a], PERDE[s[s.indexOf(a) + 1]]); return [e.alt.ad, e.ust.ad, e.yon, e.alt.koma - PERDE[a].koma]; })`), [['Çargâh', 'Neva', 1, 53], ['Neva', 'Hüseyni', 1, 53], ['Gerdâniye', 'Muhayyer', 1, 53], ['Muhayyer', 'Tiz Bûselik', 1, 53]]);
    // Tiz oktavı olmayan aralık pestteki eşini gösterir
    esit(o.calistir(`(e => [e.alt.ad, e.ust.ad, e.yon])(merdivenOktav(PERDE['Muhayyer'], PERDE['Tiz Bûselik']))`), ['Dügâh', 'Bûselik', -1]);
    esit(o.calistir(`merdivenKartlari().slice(1).map(k => k.cizim().querySelectorAll('.mdBaslik')[0].children[2].textContent)`), Array(7).fill('bir oktav tizde'));
    const L = o.calistir(`(function () { const a = PERDE['Rast'], b = PERDE['Dügâh']; return merdivenListe(a, b, merdivenOktav(a, b)).querySelectorAll('.mdSatir').map(s => [s.children[0].textContent, s.children[1].children[0].textContent, s.children[2].textContent]); })()`);
    esit(L, [['0', 'Rast', 'Gerdâniye'], ['+4', 'Nim Zirgüle', 'Nim Şehnaz'], ['+5', 'Zirgüle', 'Şehnaz'], ['+8', 'Dik Zirgüle', 'Dik Şehnaz'], ['9', 'Dügâh', 'Muhayyer']]);
  });

  // ---------- Ölçüsü sınırda olan kurallar ----------
  sina('ortak ders: önem etiketi, sonuç yazısının sınırları ve beş noktalı soruda %40', (o) => {
    const U = '{ no: 1, ad: "Ü", ders: { kisa: "K", ikon: "i" } }';
    esit(o.calistir('const q = ortakSecimSorusu(' + U + ', ["m", "D", ["x"], "", 7]), r = ortakSecimSorusu(' + U + ', ["m", "D", ["x"]]); [q.alt, q.onem, r.alt, r.onem]'), ['Önem 7/10', 7, null, 0]);
    o.calistir(DERS + 'ortakUniteTesti(D.uniteler[0]); var not = y => { son.bitince({ dogru: y, toplam: 100 }); return $("kutu").textContent.match(/Harika|İyi gidiyor|Fena değil|Önce özeti/)[0]; };');
    esit([100, 85, 84, 70, 69, 50, 49, 0].map(y => o.calistir('not(' + y + ')')), ['Harika', 'Harika', 'İyi gidiyor', 'İyi gidiyor', 'Fena değil', 'Fena değil', 'Önce özeti', 'Önce özeti']);
    const p = yukle({}, { tohum: 2 }); p.calistir(YAZ + 'Y.uniteler[0].acik[0][2].push("n5");');
    esit(p.calistir('[1, 2, 3, 4].map(k => coz(yaziliAcikSorusu(Y, Y.uniteler[0], 0), k))'), [[0, 1], [1, 0.5], [1, 0.5], [1, 0]]);
  });
  sina('aynı soru art arda gelmez: hemen sonraki farklı soruyla yer değişir; donanımı farklı sorular aynı sayılmaz', (o) => {
    o.calistir('var Q = m => ({ tip: "secim", soru: { metin: m }, dogru: 1 }), D = b => ({ tip: "ozel", soru: { metin: "Donanımı yaz" }, donanim: { beklenen: b } });');
    esit(o.calistir('TUR = { sorular: [Q("a"), Q("a"), Q("b")], k: 1 }; ardisikAyir(); TUR.sorular.map(q => q.soru.metin)'), ['a', 'b', 'a']);
    esit(o.calistir('[soruImza(D([1])) === soruImza(D([2])), soruImza(D([1])) === soruImza(D([1])), soruImza(Q("a")) === soruImza(Q("b"))]'), [false, true, false]);
  });

  // ---------- Türk müziği diktesi: her seviye adının söylediğini sorar ----------
  sina('dikte seviyeleri: ses sayısı, nota sayısı, usul ve ölçü seviye adına uyar', (o) => {
    o.calistir('var IZ = [], __e = dkEzgi; dkEzgi = L => { const M = __e(L); IZ.push({ d: new Set(M.notalar.map(n => n.s)).size, n: M.notalar.length, olcu: M.olcu, bas: M.notalar[0].s === (L.baglam || {}).karar, ucSay: M.notalar.slice(1).filter((n, i) => Math.abs(n.s - M.notalar[i].s) === 2).length, sicrama: Math.max(0, ...M.notalar.slice(1).map((n, i) => Math.abs(n.s - M.notalar[i].s))), sig: !M.olcu || M.notalar.reduce((t, n) => t + n.d, 0) % DK_OLCU[M.olcu] === 0, olcuSay: M.olcu ? M.notalar.reduce((t, n) => t + n.d, 0) / DK_OLCU[M.olcu] : 0 }); return M; }; var iz = id => { IZ = []; for (let i = 0; i < 6; i++) SEVIYE[id].uret(8); return IZ; };');
    const K = (id, f, m) => { const L = o.calistir('iz(' + JSON.stringify(id) + ')'); dogru(L.length > 10, id + ' ezgisiz'); const k = L.find(x => !f(x) || !x.sig); dogru(!k, id + ' ' + m + ': ' + JSON.stringify(k)); return L; };
    K('dk1-1', x => x.d <= 2 && x.n <= 3 && x.sicrama <= 1 && x.bas, 'iki ses'); K('dk1-2', x => x.d <= 3 && x.sicrama <= 1 && x.bas, 'üç ses, adım adım'); K('dk1-3', x => x.d <= 3 && x.n === 4 && x.sicrama === 2 && x.ucSay === 1, 'üç ses, bir sıçrama'); K('dk1-boss', x => x.d <= 3, 'üç ses');
    ['dk2-1', 'dk4-1', 'dk5-1'].forEach(id => K(id, x => x.sicrama <= 1 && x.bas, 'adım adım, karardan')); K('dk2-3', x => x.d === 4, 'dörtlünün bütün sesleri'); ['dk2-2', 'dk2-boss'].forEach(id => K(id, x => x.d <= 4 && x.sicrama <= 2, 'dört ses'));
    K('dk5-2', x => !x.bas && x.sicrama <= 1, 'güçlüden başlar'); ['dk4-2', 'dk4-3'].forEach(id => K(id, x => x.d <= 5, 'beş ses'));
    const usul = (id, olculer, m) => { const L = K(id, x => olculer.includes(x.olcu) && x.olcuSay === (id === 'dk8-2' || x.olcu === '9/8' && id === 'dk8-boss' ? 1 : 2), m); esit([...new Set(L.map(x => x.olcu))].sort(), olculer.slice().sort(), id + ' bütün ölçüler'); };
    ['dk3-3', 'dk7-1'].forEach(id => usul(id, ['2/4', '4/4'], 'Nim Sofyan ve Sofyan')); ['dk3-4', 'dk3-boss', 'dk7-2', 'dk7-3', 'dk7-boss', 'dk9-2'].forEach(id => usul(id, ['2/4', '3/4', '4/4'], 'basit usuller'));
    ['dk8-1', 'dk8-2', 'dk8-boss'].forEach(id => usul(id, ['5/8', '7/8', '9/8'], 'aksak usuller')); usul('dk8-3', ['5/8', '7/8'], 'Türk Aksağı ve yedi zamanlılar');
  });
  sina('dinleyerek tanış: “hangisi” sorusunda iki şık çeşni adıdır, doğru şık çalınandır', (o) => {
    const L = o.calistir('var H = D_TEMEL.map(id => CESNI[id]); H.map(c => { const q = kqDinleAd(c, { havuz: H }), k = q.dinle.parcalar[0].olaylar.map(e => e.k); return [q.siklar.map(x => x.key), q.dogru === c.id, c.id, k.slice(0, c.notalar.length).map(x => x - k[0]), kKum(c)]; })');
    esit(L.length, 6); L.forEach(([s, d, id, k, b]) => { esit([s.length, d, s.includes(id)], [2, true, true]); esit(k, b, id + ' çalınan sesler'); });
  });
  sina('süreli turda süre çubuğu görünür, süresiz turda gizlidir', (o) => {
    o.calistir('var Q = () => ({ tip: "secim", soru: { metin: "s" }, siklar: [{ key: 1, metin: "a" }, { key: 2, metin: "b" }], dogru: 1 });');
    esit(o.calistir('[30, 0].map(s => { $("oySure").hidden = null; turBaslat({ tip: "ortak", sorular: [Q()], sure: s }); return $("oySure").hidden; })'), [false, true]);
  });

  // ---------- Süre ----------
  const SAAT = `var __t = 0, __tik = null; Date.now = () => 1e6 + __t; setInterval = f => { __tik = f; return 1; }; clearInterval = () => { __tik = null; }; var gec = sn => { for (let i = 0; i < sn * 2 && __tik; i++) { __t += 500; __tik(); } };
    var Q = (t, i) => t === 'dizi' ? { tip: 'dizi', soru: { metin: 's' }, dizi: { havuz: ['a', 'b'].map(k => ({ key: k, metin: k })), uzunluk: 2, beklenen: ['a', 'b'] } } : { tip: 'secim', soru: { metin: 's' + i }, siklar: [{ key: 1, metin: 'a' }, { key: 2, metin: 'b' }], dogru: 1, dogruMetin: 'a' };`;
  sina('süreli turda süre dolunca soru yanlış sayılır; dizmede 10 sn fazla verilir, pencere açıkken süre durur', () => {
    const kur = t => { const o = yukle({}, { tohum: 3 }); o.calistir(SAAT + 'turBaslat({ tip: "ortak", sorular: [Q("' + t + '", 0), Q("secim", 1)], sure: 45, kalp: 0 });'); return o; };
    let o = kur('secim'); esit(o.calistir('gec(44); var a = TUR.q.cevaplandi; gec(2); [a, TUR.q.cevaplandi, TUR.hata, TUR.dogru, __tik]'), [false, true, 1, 0, null]);
    esit(o.calistir('gec(60); [TUR.hata, (devamEt(), TUR.k), $("oySure").hidden, TUR.q.cevaplandi]'), [1, 1, false, false], 'bir kez sayılır, sonraki soruda süre baştan');
    esit(o.calistir('gec(44); var c = TUR.q.cevaplandi; TUR.q.butonlar.find(b => b.dogru).b.click(); gec(9); [c, TUR.dogru, TUR.hata]'), [false, 1, 1], 'cevaptan sonra süre işlemez');
    o = kur('dizi'); esit(o.calistir('gec(54); var a = TUR.q.cevaplandi; gec(2); [a, TUR.q.cevaplandi]'), [false, true]);
    o = kur('secim'); esit(o.calistir('gec(40); modalAc("x"); gec(100); var a = TUR.q.cevaplandi; modalKapat(); gec(4); var b = TUR.q.cevaplandi; gec(2); [a, b, TUR.q.cevaplandi]'), [false, false, true], 'pencere');
  });
  sina('Sonsuz Meşk’in üst katlarında süre dolunca kalp gitmez, yalnız o soru puan getirmez; Kalfa’da süre yok', () => {
    const o = yukle({}, { tohum: 3 }); o.calistir(SAAT + 'var ac = n => { turBaslat({ tip: "sonsuz", sonsuz: "usul", sorular: [Q("secim", 0), Q("secim", 1), Q("secim", 2)], kalp: 3, puan: 0 }); TUR.dogru = n; soruGoster(); return $("oySure").hidden; }, bil = () => { TUR.q.butonlar.find(b => b.dogru).b.click(); return [TUR.puan, TUR.kalpKalan]; };');
    esit(o.calistir('[ac(0), __tik, bil()]'), [true, null, [1, 3]]); esit(o.calistir('[ac(10), (gec(24), bil())]'), [false, [2, 3]]); esit(o.calistir('ac(10); gec(26); var c = TUR.q.cevaplandi; [c, bil()]'), [false, [0, 3]]);
    esit(o.calistir('ac(25); gec(19); bil()'), [3, 3]); esit(o.calistir('ac(25); gec(21); bil()'), [0, 3]);
  });
  sina('dikte derslerindeki ezgi örnekleri ölçüyü tam doldurur', () => {
    const o = yukle({}, { tohum: 1, kanca: true });
    esit(o.calistir('var OR = [], __c = dkCiz; dkCiz = (M, a) => { OR.push([M.olcu, M.notalar.map(n => n.d)]); return __c(M, a); }; TD_UNITELER.filter(u => u.ders).forEach(u => u.ders().forEach(k => { if (k.cizim) k.cizim(); })); OR.filter(x => x[0]).length > 0 && OR.filter(x => x[0] && x[1].reduce((a, b) => a + b, 0) % DK_OLCU[x[0]] !== 0)'), []);
  });

  // ---------- Ders sayfaları: düğmedeki sayı, açılan sınav ve gösterilen soru aynı ----------
  const SAYFA = `var say = f => { const g = document.createElement('div'); f(g); return g; }, bas = (g, m) => { const b = g.querySelectorAll('button').find(x => x.textContent.includes(m)); if (!b) throw new Error('düğme yok: ' + m); b.click(); return son; };
    var son = null; turBaslat = t => { son = t; };`;
  sina('ortak ders sayfaları: her düğme yazdığı sınavı açar', (o) => {
    o.calistir(SAYFA + 'var A = ORTAK.ati, T = ORTAK.thm;');
    esit(o.calistir('["Vize denemesi", "Final denemesi", "Kronoloji"].map(m => bas(say(g => ortakDersCiz(g, A)), m).sorular.length)'), [20, 30, 8]);
    const n = o.calistir('T.uniteler.map(u => [u.no, u.test.length, (u.acik || []).length, (u.kavram || []).length])'), top = (L, i) => L.reduce((t, x) => t + x[i], 0), F = n.filter(x => x[0] >= 7), V = n.filter(x => x[0] < 7);
    esit(o.calistir('["Final provası", "Bütün sorular", "Kavram kartları"].map(m => bas(say(g => yaziliDersCiz(g, T)), m).sorular.length)'), [10, top(F, 1), 12]);
    dogru(o.calistir('say(g => yaziliDersCiz(g, T)).textContent').includes(top(F, 1) + ' soruluk test') && o.calistir('say(g => yaziliDersCiz(g, T)).textContent').includes(top(F, 3) + ' kavram') && !/Soru bankası/.test(o.calistir('say(g => yaziliDersCiz(g, T)).textContent')), 'final sayfası');
    o.calistir('YAZILI_BOLUM.thm = "vize"'); const v = o.calistir('say(g => yaziliDersCiz(g, T)).textContent'); dogru([top(V, 1) + ' soruluk test', top(V, 3) + ' kavram', top(V, 2) + ' soru ve örnek cevap', '0/6 ünite'].every(x => v.includes(x)), v.slice(0, 400));
    esit(o.calistir('["Yazılı provası", "Vize testi"].map(m => bas(say(g => yaziliDersCiz(g, T)), m).sorular.length)'), [6, top(V, 1)]);
    esit(o.calistir('bas(say(g => yaziliDersCiz(g, T)), "Kavram kartları").sorular.every(q => q.unite < 7)'), true, 'vize bölümünde yalnız vize kavramları');
  });
  sina('ortak ders ünite menüsü: sayılar ünitenin kendi sayıları, olmayan bölümün düğmesi yok, rekor ve ✓ doğru yerde', (o) => {
    o.calistir(SAYFA);
    esit(o.calistir(`(function () { const K = []; ORTAK_DERSLER.forEach(d => d.uniteler.forEach(u => { ortakUniteMenu(u); const t = $('kutu').textContent, a = (u.acik || []).length, k = (u.kavram || []).length, v = !!d.yazili;
      if (!t.includes('(' + u.ozet.length + ' kart)') || !t.includes('Henüz test çözmedin')) K.push(d.id + u.no + ' özet'); if (v && !t.includes('Anladım mı? (' + u.test.length + ' soru)')) K.push(d.id + u.no + ' test'); if (t.includes('Yazılıya çalış') !== a > 0 || a && !t.includes('(' + Math.min(8, a) + ' açık soru)')) K.push(d.id + u.no + ' açık'); if (t.includes('Kavramlar (') !== k > 0 || k && !t.includes('Kavramlar (' + k + ')')) K.push(d.id + u.no + ' kavram');
      if (a) { ortakUniteMenu(u); bas($('kutu'), 'Yazılıya çalış'); if (son.sorular.length !== Math.min(8, a) || son.sorular.some(q => { const x = u.acik.find(y => y[0] === q.soru.metin); return !x || q.acik.cevap !== x[1] || q.acik.noktalar.join() !== x[2].join(); })) K.push(d.id + u.no + ' açık sorular'); }
      if (k) { ortakUniteMenu(u); bas($('kutu'), 'Kavramlar'); if (son.sorular.length !== Math.min(30, k) || son.sorular.some(q => !u.kavram.some(y => y[0] === q.soru.metin && y[1] === q.acik.cevap))) K.push(d.id + u.no + ' kavramlar'); } })); return K.slice(0, 5); })()`), []);
    const kutuDurum = (d, alan) => o.calistir(`[69, 70, null].map(x => { const u = ORTAK.${d}.uniteler[0]; ortakKayit(ORTAK.${d}).u[1] = x == null ? {} : { ${alan}: x }; const b = say(g => ortakDersCiz(g, ORTAK.${d})).querySelectorAll('.oUnite')[0]; ortakUniteMenu(u); return [b.children[0].textContent, b.children[2].textContent, $('kutu').textContent.includes('Test rekorun: %' + x)]; })`);
    esit(kutuDurum('td', 'en'), [['1', '%69', true], ['✓', '%70', true], ['1', '›', false]]); esit(kutuDurum('tmk', 'ts'), [['1', '%69', true], ['✓', '%70', true], ['1', '›', false]]);
  });
  sina('ortak ders listeleri: zaman çizelgesi sıralı ve vize/final ayrımlı, önem listesi puana göre, soru bankası süzgeçleri', (o) => {
    o.calistir(SAYFA + 'var T = ORTAK.thm, sat = c => $("kutu").querySelectorAll(c);');
    const Z = m => o.calistir('ortakZamanCizelgesi(ORTAK.ati); ' + (m ? 'bas($("kutu"), "' + m + '"); ' : '') + '[sat(".zcYil").map(x => +x.textContent), sat(".zcNo").map(x => +x.textContent.slice(1))]');
    const h = Z(''), v = Z('Vize'), f = Z('Final'); esit(h[0], [...new Set(h[0])].sort((a, b) => a - b), 'yıllar'); dogru(v[1].length > 20 && v[1].every(n => n <= 7), 'vize'); dogru(f[1].length > 20 && f[1].every(n => n >= 8), 'final'); esit(v[1].length + f[1].length, h[1].length);
    esit(o.calistir('finalOnemListesi(T); const p = sat(".kucukNot").map(x => /Önem (\\d+)/.exec(x.textContent)).filter(Boolean).map(x => +x[1]); [p.length === finalHepsi(T).length, p.every((x, i) => !i || p[i - 1] >= x), sat(".zcYil").length]'), [true, true, 4]);
    esit(o.calistir('const g = m => { yaziliBanka(T); if (m) bas($("kutu"), m); return sat(".yzBanka").length; }, H = T.uniteler.flatMap(u => u.acik || []); yaziliKayit(T)["1a0"] = { o: 0.75 }; yaziliKayit(T)["1a1"] = { o: 0.74 }; [g("") === H.length, g("Vurgulu") === H.filter(a => a[3]).length, g("Zayıflarım") - H.length]'), [true, true, -1]);
  });
  sina('ortak ders listelerinde cevap ve tarih doğru yerde; aynı olay iki kez yazılmaz', (o) => {
    esit(o.calistir('finalOnemListesi(ORTAK.thm); const H = finalUniteler(ORTAK.thm).flatMap(u => u.test); $("kutu").querySelectorAll(".yzBanka").every(d => { const s = H.find(x => x[0] === d.children[0].textContent), m = d.children[1].children; return s && m[0].textContent === "✓ " + s[1] && m[1].textContent === s[3]; })'), true);
    esit(o.calistir('const L = ortakOlaylar(ORTAK.ati), V = ORTAK.ati.uniteler.flatMap(u => u.olaylar || []); [L.length > 100, new Set(L.map(x => x.key + x.olay)).size === L.length, L.every(x => V.some(v => v[0] + "|" + v[2] === x.key && v[1] === x.tarih && v[2] === x.olay))]'), [true, true, true]);
    esit(o.calistir('let p = null; turBaslat = t => { p = t; }; yaziliProva(ORTAK.tmk); p.bitince({ tur: { acikSonuclar: [{ oran: 0, veri: p.sorular[0] }] } }); ortakKayit(ORTAK.tmk).prova'), 0);
  });
  sina('sınıflandırma sorusunun cevap metni her öğeyi doğru kutunun adıyla yazar', (o) => {
    esit(o.calistir('(q => q.dogruMetin.split(" · ").sort())(yaziliSinifSorusu({ soru: "s", kutular: [["a", "Kutu A"], ["b", "Kutu B"]], ogeler: [["x", "a"], ["y", "b"], ["z", "a"]] }))'), ['x → Kutu A', 'y → Kutu B', 'z → Kutu A']);
    esit(o.calistir('yaziliSinifSorusu({ soru: "s", kutular: [["a", "A"]], ogeler: Array.from({ length: 9 }, (_, i) => ["x" + i, "a"]) }).sinif.ogeler.length'), 6);
    esit(o.calistir('yaziliSinifSorusu({ soru: "s", kutular: [["a", "Kutu A"], ["b", "Kutu B"]], ogeler: [["x", "a"]] }).sinif.kutular'), [{ key: 'a', metin: 'Kutu A' }, { key: 'b', metin: 'Kutu B' }]);
  });
  sina('dikte kaynakları: ünitelerin söylediği makamların hepsi yazılabilir; “hangi nota farklı” her notayı sorar', (o) => {
    // dk6 “On bir makam”, dk9 “Mahur, Hicazkâr, Kürdîlihicazkâr, Nihâvend, Sultânîyegâh”; sesler porteye en çok iki ek çizgiyle sığar
    esit(o.calistir('[tdMakamlar(TD_MAKAM_2).length, TD_DORTLU.concat(TD_BESLI).filter(i => !tdCesniBaglam(i)).length, SEDLER.filter(m => tdMakamBaglam(m)).map(m => m.ad).sort().join()]'), [11, 0, ['Hicazkâr', 'Kürdîlihicazkâr', 'Mahur', 'Nihâvend', 'Sultânîyegâh'].join()]);
    const B = o.calistir('var N = (o, h) => ({ o: o, h: h, a: null }); [[N(3, 6), N(5, 6)], [N(3, 5), N(4, 0)], [N(4, 0), N(6, 0)]].map(L => !!tdBaglam(L, "x"))'); esit(B, [true, false, false], 'sınır: Si3 – Si5');
    const d = o.calistir('var M = { olcu: null, notalar: [28, 29, 30, 31].map(s => ({ s: s, d: 2 })) }, L = { ses: { kume: [28, 29, 30, 31, 32] } }; Array.from({ length: 200 }, () => { const v = dkDegistir(M, L, []); return [v.i, v.M.notalar.filter((n, i) => n.s !== M.notalar[i].s).length, Math.abs(v.M.notalar[v.i].s - M.notalar[v.i].s)]; })');
    esit([...new Set(d.map(x => x[0]))].sort(), [1, 2, 3], 'ilk nota verilidir, ötekilerin hepsi değişebilir'); dogru(d.every(x => x[1] === 1 && x[2] >= 1 && x[2] <= 2), 'tek nota, en çok bir üçlü');
  });
  sina('kulak antrenmanı: göçürme yalnız Usta düzeyinde (ya da göçürme sekmesinde)', (o) => {
    o.calistir('var __o; kUretici = (t, x) => { __o = x; return () => []; }; turBaslat = () => {}; var A = kaDurum(), g = (s, z, gc) => { A.ayar[s] = { havuz: KA_HAVUZ[s][0][0], tur: KA_TUR[s][0][0], zor: String(z), gocur: gc }; kulakAntrenman(s); return __o.gocur; };');
    esit(o.calistir('["cesni", "makam"].map(s => { g(s, 2); return !!__o.makamHavuz; })'), [false, true], 'makam sekmesi makam havuzundan sorar');
    esit(o.calistir('[3, 4].map(z => [g("cesni", z), g("makam", z), g("gocurme", z, "makam"), g("gocurme", z, "rastgele")])'), [['yok', 'yok', 'makam', 'rastgele'], ['makam', 'rastgele', 'rastgele', 'rastgele']]);
  });
  sina('sürüm 1 kaydı: dörtlü-beşli yerleştirmesi her seviyeye 1 yıldız yazar', () => {
    [[9, 4], [5, 3]].forEach(([n, tam]) => { const o = yukle({}, { depo: { dortluBesliV1: JSON.stringify({ yildiz: Array(n).fill(3) }) } }); o.calistir('durumYukle()');
      esit(o.calistir('[CESNI_UNITELER.slice(0, ' + tam + ').every(u => u.seviyeler.every(s => yildizOf(s.id) === 1)), CESNI_UNITELER[' + tam + '].seviyeler.every(s => yildizOf(s.id) === (s.tip === "seviye" ? 1 : 0)), Object.keys(DURUM.ders).length]'), [true, true, tam + 1]); });
  });

  // ---------- Sonuç ekranları ----------
  sina('0.54: sonuç ekranı kalan bitince söyler, bitmeden söylemez; sınav sorusu sayısı doğru yazılır', () => {
    const o = yukle({}, { tohum: 5 });
    o.calistir('var U = UNITE.km1, K = U.seviyeler.filter(s => s !== U.boss).slice(0, 2); U.seviyeler.forEach(s => { DURUM.yildiz[s.id] = 1; }); K.forEach(s => { delete DURUM.yildiz[s.id]; }); var bit = s => { seviyeSonucu(s, { basari: true, yildiz: 2, dogru: 8, hataTam: 0, tur: { sorular: [], hatalar: [] } }); return $("kutu").textContent; };');
    dogru(o.calistir('kalanSinavSor(U); $("kutu").textContent').includes('eklenen seviyelerden 8 soru gelecek')); esit(o.calistir('kalanSinavSorulari(U).length'), 8);
    const yok = /kalan yeni seviye yok/; dogru(!yok.test(o.calistir('bit(K[0])')), 'daha bir seviye var'); dogru(yok.test(o.calistir('bit(K[1])')), 'hepsi bitti'); dogru(!yok.test(o.calistir('bit(K[1])')), 'sıradan tekrar');
    esit(o.calistir('DURUM.bonus'), 3);
    // Kalan önerisi: ünite ilk kez bitince ya da bir kalan yapılınca; bitmiş ünitede eski seviye yeniden oynanınca yok
    o.calistir('DURUM.yildiz = {}; U.seviyeler.forEach(s => { DURUM.yildiz[s.id] = 1; }); delete DURUM.yildiz[K[0].id];'); dogru(!/yenileri tamamla|Sıradaki yeni/.test(o.calistir('bit(K[1])')), 'eski seviye'); dogru(/Önce yenileri tamamla \(1\)/.test(o.calistir('delete DURUM.yildiz[U.boss.id]; bit(U.boss)')), 'ünite şimdi bitti');
  });
  sina('ipuçlu ücretsiz deneme düğmesi ipucunu açar ve turu 2 yıldızla sınırlar', () => {
    const o = yukle({}, { tohum: 5 }); o.calistir('var s = UNITE.u1.seviyeler[0], kal = () => seviyeSonucu(s, { basari: false, yildiz: 0, dogru: 1, hataTam: 3, tur: { sorular: [], hatalar: [] } }), b = m => $("kutu").querySelectorAll(".dugme").find(x => x.textContent.includes(m)); kal(); kal(); b("İpuçlu dene").click();');
    esit(o.calistir('[TUR.ipucuAcik, TUR.ipuculuTur, TUR.seviye.id === s.id, DURUM.harcanan]'), [true, true, true, 0]);
    o.calistir('kal(); b("Tekrar dene").click()'); esit(o.calistir('[!!TUR.ipucuAcik, !!TUR.ipuculuTur, TUR.kalpVar]'), [false, false, true]);
  });
  sina('sınav turunda joker yok; sonuçtan derse dönünce tur kapanır ve ses susar', () => {
    const o = yukle({}, { tohum: 5 }); o.calistir('var sus = [0, 0], b = m => $("kutu").querySelectorAll(".dugme").find(x => x.textContent.includes(m)); ritimDur = () => { sus[0]++; }; kulakDur = () => { sus[1]++; }; DURUM.bonus = 50;');
    esit(o.calistir('ortakUniteTesti(ORTAK.td.uniteler[0]); const j = [$("oyJoker").hidden, TUR.sure]; turBitir(true); sus = [0, 0]; b("’e dön").click(); j.concat(TUR, sus)'), [true, 0, null, 1, 1]);
    esit(o.calistir('ortakKronoloji(ORTAK.ati); const s = TUR.sure; turBitir(true); b("Tekrar dene").click(); [s, TUR.sorular.length, TUR.dogru, TUR.k]'), [0, 8, 0, 0], 'yeniden deneme sıfırdan');
    esit(o.calistir('yaziliUniteCalis(ORTAK.tmk.uniteler[0]); turBitir(true); b("’e dön").click(); TUR'), null);
  });
  sina('ortak ders: az sorulu ünitede kronoloji sorusu bir şık sorusunun yerini almaz', (o) => {
    o.calistir(DERS + 'D.uniteler[0].olaylar = [1, 2, 3, 4].map(i => ["190" + i, "190" + i, "o" + i]); D.uniteler[0].sorular.length = 5;');
    esit(o.calistir('ortakUniteTesti(D.uniteler[0]); [son.sorular.length, son.sorular.filter(q => q.tip === "dizi").length]'), [6, 1]);
  });

  // ---------- Dikte çalışı ve kulak soruları ----------
  sina('usulü bul sorusunda vurgu yalnız ölçü başlarında', (o) => {
    const v = o.calistir('dkOlaylar({ olcu: "3/4", notalar: [2, 2, 2, 4, 2, 6].map(d => ({ s: 32, d: d })) }, { vurgu: true, s: 32 }).map(e => (e.v || 1) > 1)'); esit(v, [true, false, false, true, false, true]);
    esit(o.calistir('dkOlaylar({ olcu: "3/4", notalar: [2, 4].map(d => ({ s: 32, d: d })) }, { s: 32 }).some(e => (e.v || 1) > 1)'), false);
  });
  sina('“aynı mı, farklı mı” sorusunda çalınanlar cevapla uyuşur; çiftler düzeyin izin verdiği kadar yakındır', (o) => {
    const L = o.calistir('var H = D_TEMEL.map(id => CESNI[id]); [1, 4, 6].map(m => H.flatMap(c => Array.from({ length: 20 }, () => { const q = kqAyni(c, { havuz: H, minUzak: m, yon: "c" }), p = q.dinle.parcalar.map(x => x.olaylar.map(e => e.k)); return [q.dogru, p[0].reduce((t, k, i) => t + Math.abs(k - p[1][i]), 0), m]; })))').flat();
    L.forEach(([d, u, m]) => dogru(d === 'A' ? u === 0 : u >= m, [d, u, m].join(' '))); dogru(L.some(x => x[2] === 1 && x[1] > 0 && x[1] < 4), 'usta düzeyinde 1 komalık çift gelir'); dogru(new Set(L.map(x => x[0])).size === 2);
  });
  sina('hiç doğru yoksa rekor %0 yazılır', (o) => {
    esit(o.calistir(DERS + 'const d = ORTAK.thm, z = () => son.bitince({ dogru: 0, toplam: 10 }), k = ortakKayit(D); ortakUniteTesti(D.uniteler[0]); z(); ortakDeneme(D, "vize"); z(); ortakDeneme(D, "final"); z(); ortakKronoloji(D); z(); finalTur(d, true); z(); finalTur(d, false); z(); vizeTesti(yaziliBolum(d, "vize")); z(); yaziliAnlamaTesti(d.uniteler[0]); z(); const t = ortakKayit(d); [k.u[1].en, k.vize, k.final, k.kron, t.fTam, t.fProva, t.vTest, t.u[1].ts]'), [0, 0, 0, 0, 0, 0, 0, 0]);
  });
  sina('“hangi perdeden başlıyor” şıkları doğru perdeden en az 5 koma uzakta; doğru şık çalınan ilk perdedir', (o) => {
    const L = o.calistir('D_TEMEL.concat(B_TEMEL).flatMap(id => Array.from({ length: 15 }, () => { const q = kqHangiPerde(CESNI[id], { havuz: [], sik: 5 }); return [PERDE[q.dogru].koma, q.dinle.parcalar[1].olaylar[0].k, q.siklar.filter(x => x.key !== q.dogru).map(x => PERDE[x.key].koma)]; }))');
    L.forEach(([d, k, S]) => { esit(d, k); dogru(S.length >= 2 && S.every(x => Math.abs(x - d) >= 5), d + ': ' + S); });
  });
  sina('ahenk seçimi: pest ezgi tizleşir ama tiz sınırı aşılmaz', (o) => {
    // Kız ahenginde Rast (243) = 220 Hz; Sipürde 13, Bolâhenk 22 koma tiz. 175 Hz altı pest, 600 Hz üstü tiz sayılır
    const hz = (k, a) => 220 * Math.pow(2, (k - 243 + a) / 53), bek = (en, ust) => hz(en, 0) >= 175 ? 'Kız' : [['Sipürde', 13], ['Bolâhenk', 22]].filter(x => hz(en, x[1]) >= 175 && hz(ust, x[1]) <= 600).map(x => x[0])[0] || 'Kız';
    [[243, 296], [221, 274], [221, 310], [221, 318], [212, 265], [205, 260], [205, 320], [190, 240]].forEach(([a, b]) => esit(o.calistir('kulakAhenk([' + a + ', 0, ' + b + ']).ad'), bek(a, b), a + '–' + b));
    esit(o.calistir('[kulakHz(243, 0), Math.round(kulakHz(296, 0)), kulakAhenk([]).ad]'), [220, 440, 'Kız']);
  });
  sina('eksik nota yazdırma: başlık boş nota sayısını doğru söyler, ilk nota hep verilidir', (o) => {
    const L = o.calistir('[1, 3].flatMap(k => Array.from({ length: 20 }, () => { const q = dqEksik({ say: [5, 6], ses: { kume: [28, 29, 30, 31, 32] } }, k); return [k, q.melodi.bos.length, q.soru.metin, q.melodi.bos.includes(0)]; }))');
    L.forEach(([k, n, m, ilk]) => esit([n, m, ilk], [k, k === 1 ? '👂 Eksik notayı yaz' : '👂 Eksik 3 notayı yaz', false]));
    esit(o.calistir('[DK_TIPLER.eksik1, DK_TIPLER.eksik3].map(f => f({ say: [5, 5], ses: { kume: [28, 29, 30, 31, 32] } }).melodi.bos.length)'), [1, 3]);
  });
  sina('sürüm 1 kaydı: tek yıldızlı Koma seviyesi de aktarılır, dersi görülmüş sayılır', () => {
    const o = yukle({}, { depo: { komaMacerasiV1: JSON.stringify({ yildiz: [1] }) } }); o.calistir('durumYukle()'); esit(o.calistir('[yildizOf("km1"), DURUM.ders.km1, !!DURUM.ders.km2]'), [1, true, false]);
  });

  // ---------- Kilitlenme olmaz ----------
  sina('nerede kalmış olursa olsun oyuncu kilitli kalmaz: sıradaki ve ilk kalan seviye hep açık, çubuk kalan sayısıyla tutar', (o) => {
    // Eski oyuncu (yeni seviyeler çıkmadan önce, belki sesi kapalıyken) rastgele bir yere gelmiş; sonra açık seviyelerden rastgele oynar
    esit(o.calistir(`(function () { const K = {}; const ek = (t, x) => { K[t] = K[t] || x; };
      for (let t = 0; t < 180; t++) { const d = DAL_SIRA[t % 9], L = DAL_SEVIYELERI[d]; DURUM.yildiz = {}; DURUM.ayar.kulak = t % 4 > 1;
        const E = L.filter(s => !s.yeni && !s.bonus && s.tip !== 'sonsuz' && (DURUM.ayar.kulak || !s.kulak)); E.slice(0, Math.floor(Math.random() * (E.length + 1))).forEach(s => { DURUM.yildiz[s.id] = 1; }); if (t % 4) DURUM.ayar.kulak = true;
        for (let a = 0; a < 12; a++) { const s = siradakiSeviye(d); if (s && !acikMi(s)) ek('sıradaki kilitli', s.id); kalanUniteler(d).forEach(u => { const k = uniteKalan(u); if (!acikMi(k[0])) ek('kalan kilitli', k[0].id); if (uniteBitti(u)) { const i = uniteIlerleme(u); if (i.toplam - i.bitti !== k.length) ek('çubuk', u.id); } });
          const A = L.filter(x => acikMi(x) && !bittiMi(x)); if (!A.length) { if (s) ek('çıkmaz', s.id); break; } DURUM.yildiz[rastgele(A).id] = 1; } }
      DURUM.ayar.kulak = true; return K; })()`), {});
  });
  sina('sesli sorular kapalıyken Dikte dalında hiçbir seviye kilitli değildir', (o) => {
    esit(o.calistir('DURUM.ayar.kulak = false; const a = DAL_SEVIYELERI.tmd.filter(s => !acikMi(s)).length; DURUM.ayar.kulak = true; [a, acikMi(DAL_SEVIYELERI.tmd[0]), acikMi(DAL_SEVIYELERI.tmd[1])]'), [0, true, false]);
  });
  sina('kulak soruları: açıklama çalınış sırasını söyler; ince ayrımda her perde sorulur; usul sorusunda ölçü başı vurgulu', (o) => {
    const L = o.calistir('var H = D_TEMEL.map(id => CESNI[id]); H.flatMap(c => Array.from({ length: 5 }, () => { const q = kqIste(c, { havuz: H, minUzak: 4, yon: "c" }); return [q.aciklama.replace(/<[^>]+>/g, "|"), q.dinle.parcalar.map(p => H.find(x => kKum(x).every((k, i) => p.olaylar[i].k - p.olaylar[0].k === k)).ad), q.dogru, c.ad]; }))');
    L.forEach(([a, S, d, ad]) => { S.forEach((x, i) => dogru(a.includes((i + 1) + '. |' + x + '|'), a + ' ← ' + S)); esit(d, 'p' + S.indexOf(ad)); });
    const T = o.calistir('Array.from({ length: 150 }, () => { const q = kqTekPerde({}), i = +q.dogru.slice(1); return [q.soru.metin.replace("👂 Hangisi ", "").replace("?", ""), KOMADAN_PERDE[q.dinle.parcalar[i].olaylar[1].k].ad]; })'); T.forEach(([a, b]) => esit(a, b)); esit(new Set(T.map(x => x[0])).size, 12);
    esit(o.calistir('Array.from({ length: 60 }, () => { const q = kqTekPerde({}), p = q.aciklama.match(/<b>([^<]+)<\\/b> ile <b>([^<]+)<\\/b>.*<b>([^<]+)<\\/b> daha pest/).slice(1); return PERDE[p[2]].koma === Math.min(PERDE[p[0]].koma, PERDE[p[1]].koma) && p.slice(0, 2).includes(p[2]); }).every(Boolean)'), true, 'pest olan');
    esit(o.calistir('["usulBul", "birim"].map(t => TD_TIPLER[t](tdAyarUsulluDene()).dinle.parcalar[0].olaylar.filter(e => e.v > 1).length)'.replace('tdAyarUsulluDene()', 'Object.assign({}, tdAyarUsullu({ usullu: tdUsullu(["turkaksagi", "aksak"], { olcuSay: 2, sade: true }), dortluk: 0.62 }), { perdesiz: true, ses: { kume: [31, 32, 33], bas: 32 } })')), [2, 2], 'iki ölçü, iki vurgu');
  });
  sina('Tekrar: makamın öteki yönleri kutu 0’dan başlar; şık havuzu öğrenilen öğelerden kurulur', (o) => {
    esit(o.calistir('const g = () => { DURUM.tekrar["m:rast:karar"].t = bugun(); }; ogeCevap("m:rast", true, "karar"); const a = Object.keys(DURUM.tekrar).length; g(); ogeCevap("m:rast", true, "karar"); [a, DURUM.tekrar["m:rast:guclu"], ogeKaydi("m:rast").k]'), [1, { k: 0, t: o.calistir('gunEkle(1)'), d: 0, y: 0 }, 0]);
    const r = o.calistir('[[CESNILER, CESNI_UNITELER[0].ogeler[0]], [MAKAMLAR, MAKAM_UNITELER[0].ogeler[0]], [USULLER, USUL_UNITELER[0].ogeler[0]]].map(([T, id]) => { const L = ogrenilenHavuz(T, id).map(x => x.oge || "u:" + x.id); return [L.length, L.includes(id), L.length < T.length]; })'); r.forEach(([n, i, az]) => dogru(n >= 4 && i && az, JSON.stringify(r)));
  });
  sina('dikte yazıcısı seçili notanın sırasını ve adını yazar', (o) => {
    esit(o.calistir('melodiYazici({ mod: "eksik", bos: [2], M: { olcu: null, notalar: [28, 29, 30].map(s => ({ s: s, d: 2 })) } }).el.querySelectorAll(".yerBilgi")[0].textContent'), '3. nota: porteye dokun');
    // Basılıyken sürüklenir, parmak kalkınca imleç gezse de nota yerinden oynamaz
    o.calistir('var M = { olcu: null, notalar: [28, 29, 30].map(s => ({ s: s, d: 2 })) }, Y = melodiYazici({ mod: "tam", M: M }), ol = (t, i, s) => { const v = Y.el.querySelectorAll("svg").find(k => k.classList.contains("dikte")), K = dkYerlesim({ olcu: null, notalar: Y.deger() }, { hayalet: true }); v.dinleyici[t].forEach(f => f({ clientX: i < 0 ? K.hayalet.x : K.kol[i].x, clientY: ALT_CIZGI_Y - (s - 30) * 5, pointerId: 1, preventDefault() {} })); }, oz = () => Y.deger().map(n => n.s).join(); ol("pointerdown", -1, 31); ol("pointerup", 1, 31); ol("pointerdown", 1, 31);');
    dogru(o.calistir('Y.el.querySelectorAll(".yerBilgi")[0].textContent').startsWith('2. nota: '), 'sıra');
    esit(o.calistir('ol("pointermove", 1, 32); const a = oz(); ol("pointerup", 1, 32); ol("pointermove", 1, 34); [a, oz()]'), ['28,32', '28,32']);
  });
  sina('tartım yazıcısında ⌫ en son yazılan süreyi siler', (o) => {
    esit(o.calistir('var Y = melodiYazici({ mod: "tartim", M: { olcu: "4/4", notalar: [4, 2, 1, 1].map(d => ({ s: 32, d: d })) }, sureler: [1, 2, 4] }), b = m => Y.el.querySelectorAll("button").find(x => x.oz["aria-label"] === m || x.textContent.includes(m)), oz = () => Y.deger().map(n => n.d).join(); ["ikilik", "dörtlük", "sekizlik"].forEach(m => b(m).click()); const a = oz(); if (!Y.el.textContent.includes("kalan 0,5 vuruş")) throw new Error("kalan: " + Y.el.textContent); b("Sil").click(); var c2 = oz(); b("Sil").click(); [a, c2, oz()]'), ['4,2,1', '4,2', '4']);
  });
  sina('ortak ders özeti: kartlar başlığı ve metniyle gelir, bitince okundu yazılır ve test önerilir; dersler ayardan gizlenir', (o) => {
    o.calistir('var b = m => $("kutu").querySelectorAll(".dugme").find(x => x.textContent.includes(m)), oku = u => { ortakOzet(u); const L = []; while (DERS) { const k = $("dersGovde").querySelectorAll(".dersKart")[0]; L.push([k.children[0].textContent, k.querySelectorAll(".dersMetin")[0].innerHTML]); dersIleri(); } return L; };');
    esit(o.calistir('[ORTAK.td.uniteler[2], ORTAK.tmk.uniteler[1]].map(u => { const once = !!ortakUnite(u.ders, u.no).oz, L = oku(u); return [once, JSON.stringify(L) === JSON.stringify(u.ozet), !!ortakUnite(u.ders, u.no).oz]; })'), [[false, true, true], [false, true, true]]);
    esit(o.calistir('oku(ORTAK.td.uniteler[2]); b("Teste başla").click(); const n1 = TUR.sorular.length; oku(ORTAK.tmk.uniteler[1]); b("Anladım mı?").click(); [n1, TUR.sorular.length === ORTAK.tmk.uniteler[1].test.length]'), [10, true]);
    esit(o.calistir('[false, true, undefined].map(g => { DURUM.ayar.ortakGizli = g; const k = document.createElement("div"); ortakBolumCiz(k); return k.querySelectorAll(".oDers").length; })'), [5, 0, 5]);
    esit(o.calistir('ORTAK_DERSLER.flatMap(d => d.uniteler.flatMap(u => (u.acik || []).map((a, i) => yaziliAcikSorusu(d, u, i).alt.includes("📌") === !!a[3]))).every(Boolean)'), true, 'vurgu işareti');
  });
  sina('makam dinleme sorularında 🎯 Karar düğmesi makamın kararını çalar', (o) => {
    esit(o.calistir(`(function () { const K = []; const H = ['rast', 'ussak', 'hicaz', 'huseyni', 'humayun', 'uzzal', 'kurdi', 'buselik'].map(i => MAKAM[i]); H.forEach(m => { for (let i = 0; i < 6; i++) [kqMakamDizi, kqParca, kqBirlesme, kqTekPerdeMakam].forEach(f => { const q = f(m, { havuz: H, sik: 4, minUzak: 4 }); if (!q.dinle.karar || q.dinle.karar !== q.dinle.parcalar[0].olaylar[0].k) K.push(m.id + ' ' + f.name); }); }); return benzersiz(K); })()`), []);
  });
  sina('eksik perde sorusu: şıklar birbirinden ve doğrudan farklı, her düzeyde izin verilen uzaklıkta', (o) => {
    esit(o.calistir(`(function () { const K = []; D_TEMEL.concat(B_TEMEL, C_ILERI).forEach(id => [1, 4].forEach(m => { for (let i = 0; i < 60; i++) { const q = kqEksik(CESNI[id], { havuz: [], sik: 4, minUzak: m, gocur: 'makam' }), S = q.siklar.map(x => x.key); if (new Set(S).size !== S.length || S.length < 3 || S.some(x => x !== q.dogru && (Math.abs(PERDE[x].koma - PERDE[q.dogru].koma) < m)) ) K.push(id + ' ' + S); } })); return K.slice(0, 3); })()`), []);
  });
  sina('zayıflar: yanlışı doğrusundan en çok fazla olan öne gelir', (o) => {
    esit(o.calistir('var id = KM_VERI.slice(0, 4).map(v => v.oge); DURUM.tekrar = {}; [[3, 1], [0, 5], [1, 3], [2, 2]].forEach(([d, y], i) => { DURUM.tekrar[id[i]] = { k: 0, t: bugun(), d: d, y: y }; }); zayiflar().map(x => id.indexOf(x))'), [1, 2, 3, 0]);
  });
  sina('soru metinleri: ölçü sayısı, çalınan yön ve ipucu düğmesi doğru', () => {
    const o = yukle({}, { tohum: 9 });
    esit(o.calistir('[1, 2].map(n => /· (\\d+) ölçü/.exec(dqTartim({ dortluk: 0.6, sureler: [2, 4], ritim: { olculer: ["3/4"], olcuSay: n, desen: ["q"] }, ses: { kume: [28, 29, 30], bas: 28 } }).soru.metin)[1])'), ['1', '2']);
    esit(o.calistir('Array.from({ length: 20 }, () => { const q = kqDinleYon(CESNI["d-rast"], {}), L = q.dinle.parcalar[0].olaylar, y = L[0].k < L[L.length - 1].k ? "çıkıcı" : "inici"; return q.dogru === (y === "çıkıcı" ? "c" : "i") && q.aciklama.includes("(" + y + ")") && !q.aciklama.includes(y === "inici" ? "(çıkıcı)" : "(inici)"); }).every(Boolean)'), true);
    // “Ben kimim”: ilk iki ipucu ücretsiz, sonraki her biri yarım yıldız cezası; ipucu bitince düğme kapanır
    esit(o.calistir('turBaslat({ tip: "seviye", kalp: 3, sorular: [{ tip: "secim", soru: { metin: "Ben kimim?" }, ipuclari: ["i1", "i2", "i3"], siklar: [{ key: 1, metin: "a" }, { key: 2, metin: "b" }], dogru: 1 }] }); const b = TUR.q.ipucuBtn, R = [[!!b.disabled, TUR.ceza]]; for (let i = 0; i < 3; i++) { b.onclick(); R.push([!!b.disabled, TUR.ceza]); } R'), [[false, 0], [false, 0], [true, 0.5], [true, 0.5]]);
  });
};
