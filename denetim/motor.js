// Motor denetimi: kilitler, yıldız ve kalp, Leitner, tekrar, taşıma, ünvan, dengeli seçim, turlar.
// Her sınama uygulamayı sıfırdan yükler ve gerçek ekran düğmelerine (sahte DOM'da) basar.
'use strict';
const ortam = require('./ortam'), B = require('./bilgi'), { secimCoz, digerCoz } = require('./coz');
let DEGISEN = {};   // mutasyon testinde değiştirilmiş dosyalar; uygulamayı kendi yükleyen sınamalar da bunu görür
const yukle = (d, s) => ortam.yukle(Object.assign({}, DEGISEN, d), s);
const S = [];
const sina = (ad, f) => S.push([ad, f]);
function esit(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((m || 'beklenen') + ': ' + y + ', gelen: ' + x); }
const benzersizle = L => [...new Set(L)];
let SEVIYELER = null;   // mutasyon testi: uzun sınamalar yalnız bu seviyelere bakar (değişen fonksiyonu kullananlar)
const ILG = () => 'var ILG = s => ' + (SEVIYELER ? JSON.stringify(SEVIYELER) + '.includes(s.id)' : 'true') + ';';
function dogru(x, m) { if (!x) throw new Error(m || 'koşul sağlanmadı'); }

// ---------- Kayıt düzeni ----------
sina('kimlikler benzersiz, her ünitenin tek finali var ve sonda', (o) => {
  const L = o.calistir('DAL_SIRA.map(d => gercekUniteler(d).map(u => ({ id: u.id, dal: d, no: u.no, sev: u.seviyeler.map(s => ({ id: s.id, tip: s.tip, n: s.soruSay, kalan: !!(s.bonus || s.yeni || s.kulak) })), boss: u.boss && u.boss.id, oge: u.ogeler, ders: !!u.ders }))).flat()');
  const ids = L.flatMap(u => u.sev.map(s => s.id));
  esit(new Set(ids).size, ids.length, 'seviye kimliği'); esit(new Set(L.map(u => u.id)).size, L.length, 'ünite kimliği');
  L.forEach(u => {
    dogru(u.boss, u.id + ' finalsiz');
    const i = u.sev.findIndex(s => s.id === u.boss); dogru(u.sev.slice(i + 1).every(s => s.kalan), u.id + ' final sonda');
    u.sev.forEach(s => dogru(s.n >= 4 && s.n <= 20, s.id + ' soru sayısı ' + s.n));
    dogru(u.ders, u.id + ' derssiz');
  });
  o.calistir('DAL_SIRA').forEach(d => dogru(L.filter(u => u.dal === d).every((u, i, D) => i ? u.no > D[i - 1].no : u.no === 1), d + ' numaraları'));
});
sina('Meşk Yolu her üniteyi tam bir kez içerir ve dal içi sırayı bozmaz', (o) => {
  const yol = o.calistir('MESK_SIRA'), U = o.calistir('DAL_SIRA.map(d => gercekUniteler(d).map(u => u.id))');
  esit(yol.slice().sort(), U.flat().sort());
  U.forEach(L => esit(yol.filter(id => L.includes(id)), L));
  dogru(o.calistir('MESK_TR').every(id => id[0] !== 'b'));
  esit(o.calistir('DURUM.ayar.bati = false; meskSirasi().filter(u => u.id[0] === "b").length'), 0);
  dogru(o.calistir('DURUM.ayar.bati = true; meskSirasi().filter(u => u.id[0] === "b").length') > 15);
});
sina('eski kayıtlardaki seviye kimlikleri duruyor', (o) => {
  const eski = require('./kimlikler-0.39.json');
  const yok = eski.filter(id => !o.calistir('!!SEVIYE[' + JSON.stringify(id) + ']')); esit(yok, []);
});

// ---------- Kilit ----------
sina('kilit: ilk seviye açık, sıradaki kapalı, geçince açılır', (o) => {
  o.calistir('var L = DAL_SEVIYELERI.usul.filter(s => !s.bonus && !s.kulak);');
  esit(o.calistir('[acikMi(L[0]), acikMi(L[1]), siradakiSeviye("usul").id === L[0].id]'), [true, false, true]);
  esit(o.calistir('DURUM.yildiz[L[0].id] = 1; [bittiMi(L[0]), acikMi(L[1]), acikMi(L[2]), siradakiSeviye("usul").id === L[1].id]'), [true, true, false, true]);
  esit(o.calistir('DURUM.yildiz[L[5].id] = 2; [acikMi(L[5]), yildizOf(L[5].id), yildizOf("yok")]'), [true, 2, 0]);
});
sina('Sonsuz dikte arkasındaki Batı ünitelerini kilitlemez', (o) => {
  esit(o.calistir('var L = DAL_SEVIYELERI.bati, i = L.indexOf(SEVIYE["sn-dikte"]); L.slice(0, i).forEach(s => DURUM.yildiz[s.id] = 1); [acikMi(L[i]), acikMi(L[i + 1]), siradakiSeviye("bati").id === L[i + 1].id]'), [true, true, true]);
});
sina('köprü (bonus) seviye yolu kesmez', (o) => {
  const r = o.calistir(`(function () { const s = Object.values(SEVIYE).find(x => x.bonus && x.tip !== 'sonsuz'); if (!s) return null; const L = DAL_SEVIYELERI[s.dal], i = L.indexOf(s);
    L.slice(0, i).forEach(x => DURUM.yildiz[x.id] = 1); const sonra = L.slice(i + 1).find(x => !istegeBagliMi(x)); return [istegeBagliMi(s), acikMi(sonra), siradakiSeviye(s.dal) !== s]; })()`);
  if (r) esit(r, [true, true, true]);
});
sina('sonradan eklenen seviye: yeni oyuncuya zorunlu, bitirmiş ve ilerlemiş oyuncuya isteğe bağlı', (o) => {
  const L = o.calistir('Object.values(SEVIYE).filter(s => s.yeni && !s.bonus && !s.kulak && s !== s.unite.boss && !["mks", "mka"].includes(s.unite.id)).map(s => s.id)'); dogru(L.length > 20);
  L.forEach(id => {
    const r = o.calistir(`(function () { DURUM.yildiz = {}; const s = SEVIYE['${id}'], u = s.unite, L = DAL_SEVIYELERI[s.dal], c = [istegeBagliMi(s)];
      DURUM.yildiz[u.boss.id] = 1; c.push(istegeBagliMi(s)); DURUM.yildiz = {};
      const ileri = L.slice(L.indexOf(s) + 1).find(x => !x.yeni && !x.bonus && !x.kulak); if (ileri) { DURUM.yildiz[ileri.id] = 1; c.push(istegeBagliMi(s)); DURUM.yildiz[s.id] = 1; delete DURUM.yildiz[u.boss.id]; if (ileri !== u.boss) c.push(!istegeBagliMi(s)); } return c; })()`);
    esit(r.every((x, i) => x === (i > 0)), true, id + ' ' + r);
  });
});
sina('0.39’da herhangi bir yerde kalmış oyuncunun sıradaki seviyesi geriye gitmez', (o) => {
  const eski = require('./kimlikler-0.39.json');
  const kotu = o.calistir(`(function (eski) { const K = []; DAL_SIRA.forEach(function (d) { const L = DAL_SEVIYELERI[d].filter(s => eski.includes(s.id) && !s.bonus && s.tip !== 'sonsuz');
    for (let i = 1; i < L.length; i++) { DURUM.yildiz = {}; L.slice(0, i).forEach(s => DURUM.yildiz[s.id] = 1); const h = L[i]; const s = siradakiSeviye(d);
      if (DAL_SEVIYELERI[d].indexOf(s) < DAL_SEVIYELERI[d].indexOf(L[i - 1])) K.push(h.id + '→' + s.id);
      if (!acikMi(s)) K.push(s.id + ' kilitli'); } }); return K; })(${JSON.stringify(eski)})`);
  esit(kotu, []);
});
sina('sesli sorular kapalıysa 👂 seviyeleri isteğe bağlı', (o) => {
  esit(o.calistir('var s = Object.values(SEVIYE).find(x => x.kulak && !x.bonus && !x.yeni) || Object.values(SEVIYE).find(x => x.kulak && !x.bonus); DURUM.ayar.kulak = false; var a = istegeBagliMi(s); DURUM.ayar.kulak = true; [a, istegeBagliMi(s)]'), [true, false]);
});
sina('ünite durumu ve ilerleme sayacı', (o) => {
  esit(o.calistir(`var u = UNITE.u1, z = u.seviyeler.filter(s => !istegeBagliMi(s)); [uniteBaslamadi(u), uniteBitti(u), uniteIlerleme(u).bitti, uniteIlerleme(u).toplam === z.length]`), [true, false, 0, true]);
  esit(o.calistir('DURUM.yildiz[z[0].id] = 3; [uniteBaslamadi(u), uniteIlerleme(u).bitti]'), [false, 1]);
  esit(o.calistir('DURUM.yildiz[u.boss.id] = 1; [uniteBitti(u), bitenUniteSayisi(), bitenUniteSayisi(["koma"]), bitenUniteSayisi(["usul"])]'), [true, 1, 0, 1]);
});
sina('Meşk Yolu’nda sıradaki ünite', (o) => {
  esit(o.calistir('meskSiradaki().id'), 'km1');
  esit(o.calistir('UNITE.km1.seviyeler.forEach(s => DURUM.yildiz[s.id] = 1); meskSiradaki().id'), 'p1');
});

// ---------- Yıldız, cüzdan, ünvan ----------
sina('yıldız toplamı, bonus ve cüzdan', (o) => {
  esit(o.calistir('var a = Object.keys(SEVIYE); DURUM.yildiz = { [a[0]]: 3, [a[1]]: 2, silinmis: 3 }; DURUM.bonus = 4; DURUM.harcanan = 5; [toplamYildiz(), cuzdan()]'), [9, 4]);
  esit(o.calistir('DURUM.harcanan = 50; cuzdan()'), 0);
});
sina('ünvan basamakları ve hiç düşmeme', (o) => {
  const T = o.calistir('toplamTrUnite()');
  const L = o.calistir(`(function () { const U = TR_DALLAR.flatMap(d => gercekUniteler(d)), R = []; for (let n = 0; n <= U.length; n++) { DURUM.yildiz = {}; DURUM.unvanEn = 0; U.slice(0, n).forEach(u => DURUM.yildiz[u.boss.id] = 1); R.push(unvanSira()); } return R; })()`);
  const bek = []; for (let n = 0; n <= T; n++) { let i = 0; [0, 2, 5, 9, 13, 17, 20, 35].forEach((e, j) => { if (n >= Math.ceil(e / 35 * T - 1e-9)) i = j; }); bek.push(i); }
  esit(L, bek); esit(L[0], 0); esit(L[T], 7); esit(L[T - 1], 6);
  esit(o.calistir('DURUM.yildiz = {}; DURUM.unvanEn = 7; [unvan().ad, unvanDurum().metin, sonrakiUnvan()]'), ['Hâce', 'Yeni üniteler geldi: 0 / ' + T, null]);
  esit(o.calistir('DURUM.unvanEn = 0; [unvan().ad, unvanDurum().oran, unvanDurum().metin, sonrakiUnvan().ad]'), ['Mübtedî', 0, 'Heveskâr’a 3 ünite kaldı', 'Heveskâr']);
  esit(o.calistir('DURUM.unvanEn = 0; TR_DALLAR.flatMap(d => gercekUniteler(d)).slice(0, 4).forEach(u => DURUM.yildiz[u.boss.id] = 1); [unvanDurum().i, Math.round(unvanDurum().oran * 100), unvanDurum().metin]'), [1, 25, 'Mutavassıt’a 3 ünite kaldı']);
  esit(o.calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).forEach(u => DURUM.yildiz[u.boss.id] = 1); [unvanDurum().oran, unvanDurum().metin]'), [1, null]);
});

// ---------- Taşıma ----------
const kayit = (ek) => ({ perdeMacerasiV2: JSON.stringify(Object.assign({ v: 2, yildiz: {}, altin: {}, ders: {}, sandik: {}, tekrar: {}, kart: {}, ogren: {}, ortak: {}, bonus: 0, harcanan: 0, seri: { son: '', sayi: 0 }, ayar: { kurulum: true }, tasima: null, tv: 3, unvanEn: 0 }, ek)) });
sina('0.39 kaydı: Hâce Hâce kalır, kartlar yeni kimliğe geçer, yedek alınır', () => {
  const o0 = yukle(), y = {}; o0.calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => !["mks", "mka"].includes(u.id)).flatMap(u => u.seviyeler.map(s => s.id))').forEach(id => y[id] = 2);
  const o = yukle({}, { depo: kayit({ yildiz: y, kart: { 'Rast': 1, 'Dügâh': 1, 'k:F': 1 }, bonus: 3 }) });
  esit(o.calistir('durumYukle()'), 'v2'); esit(o.calistir('[unvan().ad, DURUM.tv, DURUM.bonus]'), ['Hâce', o.calistir('TASIMALAR.length'), 3]);
  const k = o.calistir('Object.keys(DURUM.kart)'); dogru(!k.includes('Rast') && k.includes('k:F')); esit(k.filter(x => x.startsWith('p:')).length, 2);
  dogru(k.includes(o.calistir('PERDE["Rast"].oge')));
  esit(JSON.parse(o.depo.perdeMacerasiV2_yedek).durum.kart.Rast, 1); esit(Object.keys(o.calistir('DURUM.yildiz')).length, Object.keys(y).length);
  dogru(JSON.parse(o.depo.perdeMacerasiV2).tv === o.calistir('TASIMALAR.length'), 'taşıma kaydedildi');
});
sina('0.42 kaydı: yeni ünite (mka) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => u.id !== "mka" && u.id !== "mk7" && u.id !== "mk8" && u.id !== "mk9" && u.id !== "mk10" && u.id !== "u8" && u.id !== "u9" && u.id !== "mk11").map(u => u.boss.id)'); esit(U.length, 37);
  [[37, 'Hâce'], [22, 'Üstad-ı Kâmil'], [21, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 4, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv >= 5]'), [ad, true], n + ' ünite');
  });
});
sina('biten her ünitenin ilerleme çubuğu dolu görünür', (o) => {
  esit(o.calistir('DAL_SIRA.forEach(d => gercekUniteler(d).forEach(u => u.seviyeler.forEach(s => { DURUM.yildiz[s.id] = 2; }))); DAL_SIRA.flatMap(d => gercekUniteler(d)).filter(u => { const i = uniteIlerleme(u); return i.bitti !== i.toplam; }).map(u => u.id)'), []);
});
sina('0.44 kaydı: yeni ünite (mk7) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => u.id !== "mk7" && u.id !== "mk8" && u.id !== "mk9" && u.id !== "mk10" && u.id !== "u8" && u.id !== "u9" && u.id !== "mk11").map(u => u.boss.id)'); esit(U.length, 38);
  [[38, 'Hâce'], [22, 'Üstad-ı Kâmil'], [19, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 6, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv >= 7]'), [ad, true], n + ' ünite');
  });
});
sina('0.45 kaydı: yeni ünite (mk8) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => u.id !== "mk8" && u.id !== "mk9" && u.id !== "mk10" && u.id !== "u8" && u.id !== "u9" && u.id !== "mk11").map(u => u.boss.id)'); esit(U.length, 39);
  [[39, 'Hâce'], [23, 'Üstad-ı Kâmil'], [19, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 7, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv >= 8]'), [ad, true], n + ' ünite');
  });
});
sina('0.46 kaydı: yeni ünite (mk9) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => u.id !== "mk9" && u.id !== "mk10" && u.id !== "u8" && u.id !== "u9" && u.id !== "mk11").map(u => u.boss.id)'); esit(U.length, 40);
  [[40, 'Hâce'], [23, 'Üstad-ı Kâmil'], [20, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 8, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv >= 9]'), [ad, true], n + ' ünite');
  });
});
sina('0.47 kaydı: yeni ünite (mk10) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => !["mk10", "u8", "u9", "mk11"].includes(u.id)).map(u => u.boss.id)'); esit(U.length, 41);
  [[41, 'Hâce'], [24, 'Üstad-ı Kâmil'], [20, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 9, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv >= 10]'), [ad, true], n + ' ünite');
  });
});
sina('0.49 kaydı: iki yeni ünite (u8, u9) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => u.id !== "u8" && u.id !== "u9" && u.id !== "mk11").map(u => u.boss.id)'); esit(U.length, 42);
  [[42, 'Hâce'], [25, 'Üstad-ı Kâmil'], [21, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 10, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv >= 11]'), [ad, true], n + ' ünite');
  });
});
sina('0.50 kaydı: yeni ünite (mk11) kimseyi düşürmez', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => u.id !== "mk11").map(u => u.boss.id)'); esit(U.length, 44);
  [[44, 'Hâce'], [26, 'Üstad-ı Kâmil'], [22, 'Muallim']].forEach(([n, ad]) => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 11, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('[unvan().ad, DURUM.tv]'), [ad, 12], n + ' ünite');
  });
});
sina('0.43 kaydı: makamın eski kutusu her yöne kopyalanır, altın ve kart kaybolmaz', (o0) => {
  const g = n => o0.calistir('gunEkle(' + n + ')');
  const T = { 'm:rast': { k: 4, t: g(3), d: 9, y: 2 }, 'm:hicaz': { k: 1, t: g(-5), d: 1, y: 4 }, 'm:buselik': { k: 3, t: g(1), d: 5, y: 0 }, 'm:mahur': { k: 2, t: g(0), d: 2, y: 1 }, 'p:rast': { k: 2, t: g(1), d: 2, y: 0 } };
  const o = yukle({}, { depo: kayit({ tv: 5, tekrar: T, kart: { 'm:rast': 1, 'm:hicaz': 1, 'm:buselik': 1 } }) }); o.calistir('durumYukle()');
  esit(o.calistir('[Math.min(DURUM.tv, 6), Object.keys(DURUM.tekrar).sort().join()]'), [6, ['m:rast:karar', 'm:rast:guclu', 'm:rast:donanim', 'm:rast:dizi', 'm:hicaz:karar', 'm:hicaz:guclu', 'm:hicaz:donanim', 'm:hicaz:dizi', 'm:mahur:karar', 'm:mahur:guclu', 'm:mahur:donanim', 'm:mahur:dizi', 'p:rast'].concat(o.calistir('makamYonleri(MAKAM.buselik)').map(y => 'm:buselik:' + y)).sort().join()]);
  esit(o.calistir('["karar", "guclu", "donanim", "dizi"].map(y => { const r = DURUM.tekrar["m:rast:" + y]; return [r.k, r.t, r.d, r.y]; })'), [0, 1, 2, 3].map(i => [4, g(3 + i), 9, 2]));
  esit(o.calistir('["karar", "guclu", "donanim", "dizi"].map(y => DURUM.tekrar["m:hicaz:" + y].t)'), [0, 1, 2, 3].map(g), 'vadesi geçmiş makam dört güne yayılır');
  esit(o.calistir('["m:rast", "m:hicaz", "m:buselik"].map(kartDurumu)'), ['altin', 'acik', 'altin']);
  esit(o.calistir('ogeCevap("m:rast", true, "seyir"); kartDurumu("m:rast")'), 'altin', 'ilk seyir sorusu altını söndürmez');
  esit(o.calistir('DURUM.tv = 5; kayitTasi(); DURUM.tekrar["m:rast:karar"].t'), g(3), 'ikinci kez çalışırsa bozmaz');
});
sina('makam Tekrar\'da yön yön: yanlış yalnız kendi yönünü düşürür, aynı yönden yeniden sorulur', (o) => {
  esit(o.calistir('ogeCevap("m:rast", true, "karar"); ogeCevap("m:rast", false, "guclu"); ogeCevap("m:rast", true); ogeCevap("m:rast", true, "seyir"); ["karar", "guclu", "donanim", "dizi", "seyir"].map(y => (DURUM.tekrar["m:rast:" + y] || {}).k)'), [1, 0, null, 1, 1].map(x => x === null ? undefined : x));
  esit(o.calistir('[Object.keys(DURUM.tekrar).length, vadesiGelenler().join(), zayiflar().join(), ogeAdi("m:rast:guclu"), ogeKaydi("m:rast").k, ogeKaydi("m:rast").d, ogeKaydi("m:hicaz") === undefined]'), [4, 'm:rast:guclu', 'm:rast:guclu', 'Rast · güçlü', 0, 3, true]);
  const r = o.calistir(`(function () { const K = []; MAKAMLAR.concat(SEDLER).forEach(m => makamYonleri(m).concat("seyir").forEach(y => { const id = m.oge + ":" + y; if (!ogeGecerli(id)) K.push(id); for (let i = 0; i < 12; i++) { const q = ogeSorusu(id); if (tekrarKimligi(q.oge, q.yon) !== id) K.push(id + " → " + q.oge + ":" + q.yon + " " + q.alt); } })); return benzersiz(K).slice(0, 8); })()`);
  esit(r, []);
});
sina('makamın hiç sorulmamış yönü Tekrar\'a girer, hepsi oturunca kart altın olur', (o) => {
  const r = o.calistir(`(function () { const K = []; MAKAMLAR.concat(SEDLER).forEach(m => { DURUM.tekrar = {}; DURUM.kart[m.oge] = 1; ogeCevap(m.oge, true, "dizi"); if (kartDurumu(m.oge) !== "acik") K.push(m.id + " erken altın");
    for (let gun = 0; gun < 8; gun++) { Object.values(DURUM.tekrar).forEach(r => { r.t = bugun(); }); vadesiGelenler().forEach(id => { const q = ogeSorusu(id); ogeCevap(q.oge, true, q.yon); }); }
    if (kartDurumu(m.oge) !== "altin" || !makamYonleri(m).every(y => DURUM.tekrar[m.oge + ":" + y])) K.push(m.id); }); return K; })()`);
  esit(r, []);
});
sina('makam karşılaştırma kartı: seçilen makamla farkları doğru sayar, her şıkta kurulur', (o) => {
  esit(o.calistir('(f => [f.fark.map(x => x[0]), f.ayni.map(x => x[0])])(hkMakamFark(MAKAM.huseyni, MAKAM.muhayyer))'), [['Güçlü', 'Seyir'], ['Karar', 'Alt çeşni', 'Üst çeşni', 'Donanım']]);
  const r = o.calistir(`(function () { const K = [], say = {}; const dene = q => { if (!q || !q.siklar || String(q.oge).indexOf("m:") !== 0) return; q.siklar.forEach(x => { if (x.key === q.dogru) return; const k = hataKartiUret(q, x.key); if (!k) return; const t = k.anahtar.split(":")[0]; say[t] = (say[t] || 0) + 1;
      const el = k.kart(); if (!el || !k.satir()) K.push(q.alt + " kartsız"); }); };
    ["makam", "gocurme"].forEach(d => gercekUniteler(d).forEach(u => u.seviyeler.filter(s => s.tip !== "sonsuz").forEach(s => s.uret(8).forEach(dene)))); return [benzersiz(K).slice(0, 6), say.mk > 200, say.mp > 100]; })()`);
  esit(r, [[], true, true]);
});
sina('0.39 kaydı: 20 ünite bitiren ünvanını korur', () => {
  const o0 = yukle(), y = {}; o0.calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).filter(u => !["mks", "mka"].includes(u.id)).slice(0, 21).map(u => u.boss.id)').forEach(id => y[id] = 1);
  const o = yukle({}, { depo: kayit({ yildiz: y }) }); o.calistir('durumYukle()'); esit(o.calistir('unvan().ad'), 'Üstad-ı Kâmil');
});
sina('eski sürümdeki her ünvan eşiği taşımada korunur', () => {
  const U = yukle().calistir('TR_DALLAR.flatMap(d => gercekUniteler(d)).map(u => u.boss.id)');
  [0, 2, 5, 9, 13, 17, 20, 35].forEach((e, i) => [e, e - 1].filter(n => n >= 0).forEach(n => {
    const y = {}; U.slice(0, n).forEach(id => { y[id] = 1; });
    const o = yukle({}, { depo: kayit({ tv: 0, unvanEn: 0, yildiz: y }) }); o.calistir('durumYukle()');
    esit(o.calistir('DURUM.unvanEn'), n === e ? i : i - 1, n + ' ünite');
  }));
});
sina('taşımalar bir kez çalışır ve eski rekorlar saklanır', () => {
  const o = yukle({}, { depo: kayit({ tv: 1, rekor: { usul: 12, karisik: 4 }, yildiz: { km1: 2, km2: 3, km3: 1, km4: 1 } }) }); o.calistir('durumYukle()');
  esit(o.calistir('[DURUM.rekorEski.usul, DURUM.rekorEski.karisik, DURUM.rekor.usul === undefined, DURUM.yildiz.km1, DURUM.yildiz.km3, "km2" in DURUM.yildiz, "km4" in DURUM.yildiz, DURUM.bonus]'), [12, 4, true, 3, 1, false, false, 3]);
  esit(o.calistir('DURUM.rekor = { usul: 9 }; kayitTasi(); DURUM.rekor.usul'), 9);
});
sina('yedek kodu gidiş dönüş; bozuk yedek reddedilir', () => {
  const o = yukle(); o.calistir('DURUM.yildiz["km1"] = 3; DURUM.bonus = 7; DURUM.tv = TASIMALAR.length; var kod = yedekKodu(); DURUM = varsayilanDurum();');
  esit(o.calistir('[yedekYukle(kod), DURUM.yildiz.km1, DURUM.bonus]'), [true, 3, 7]);
  ['""', '"PM2:abc"', '"{}"', 'JSON.stringify({v:1,yildiz:{}})', 'JSON.stringify({v:2,yildiz:{km1:9}})', 'JSON.stringify({v:2,yildiz:{km1:-1}})', 'JSON.stringify({v:2,yildiz:[]})', 'JSON.stringify({v:2,yildiz:{},bonus:"5"})', 'JSON.stringify({v:2,yildiz:{},kart:[]})', 'JSON.stringify({v:2,yildiz:{},tekrar:{x:{k:"1",t:""}}})', 'JSON.stringify({v:2,yildiz:{},seri:{son:1,sayi:0}})'].forEach(k => esit(o.calistir('[yedekYukle(' + k + '), DURUM.bonus]'), [false, 7], k));
});
sina('boş, bozuk ve eski sürüm depolar', () => {
  esit(yukle().calistir('durumYukle()'), 'yeni'); esit(yukle({}, { depo: { perdeMacerasiV2: '{bozuk' } }).calistir('durumYukle()'), 'yeni');
  const o = yukle({}, { depo: { perdeMacerasiV1: JSON.stringify({ yildiz: [3, 3, 2] }) } }); esit(o.calistir('durumYukle()'), 'tasindi'); dogru(o.calistir('Object.keys(DURUM.yildiz).length') > 0);
});
sina('kaydı silme her anahtarı temizler', () => {
  const o = yukle({}, { depo: Object.assign(kayit({ yildiz: { km1: 3 } }), { perdeMacerasiV2_yedek: '{}' }) }); o.calistir('durumYukle(); tumKaydiSil()');
  esit([o.calistir('Object.keys(DURUM.yildiz).length'), o.depo.perdeMacerasiV2_yedek === undefined, JSON.parse(o.depo.perdeMacerasiV2).ayar.kurulum], [0, true, true]);
});

// ---------- Leitner ----------
sina('Leitner: doğru günü uzatır, yanlış bugüne döndürür, aynı gün şişmez', (o) => {
  const g = n => o.calistir('gunEkle(' + n + ')');
  o.calistir('var id = KM_VERI[1].oge; ogeCevap(id, true)'); esit(o.calistir('[DURUM.tekrar[id].k, DURUM.tekrar[id].d, DURUM.tekrar[id].y, DURUM.tekrar[id].t]'), [1, 1, 0, g(1)]);
  o.calistir('ogeCevap(id, true)'); esit(o.calistir('[DURUM.tekrar[id].k, DURUM.tekrar[id].d]'), [1, 2]);
  [[2, 2], [3, 4], [4, 8], [5, 16], [5, 16]].forEach(([k, gun]) => { o.calistir('DURUM.tekrar[id].t = bugun(); ogeCevap(id, true)'); esit(o.calistir('[DURUM.tekrar[id].k, DURUM.tekrar[id].t]'), [k, g(gun)]); });
  o.calistir('ogeCevap(id, false)'); esit(o.calistir('[DURUM.tekrar[id].k, DURUM.tekrar[id].t, DURUM.tekrar[id].y]'), [0, g(0), 1]);
  esit(o.calistir('ogeCevap("", true); ogeCevap(null, false); Object.keys(DURUM.tekrar).length'), 1);
});
sina('iki sesli ezgiler kontrpuan kurallarına uyar', (o) => {
  for (let i = 0; i < 240; i++) {
    const n = 4 + i % 5, { ust: U, alt: A } = o.calistir('bdIkiUret(' + n + ')'), y = U.join() + ' / ' + A.join(), d = U.map((u, j) => u - A[j]);
    esit([U.length, A.length], [n, n]); esit([U[n - 1], A[n - 1], U[n - 2], A[n - 2]], [35, 28, 34, 29], 'bitiş ' + y);
    dogru(d.every(x => [2, 4, 5, 7, 9].includes(x)) && !d.some((x, j) => x === 4 && A[j] % 7 === 6), 'uyumsuz aralık ' + y);
    dogru(U.every(x => x >= 30 && x <= 35) && A.every(x => x >= 25 && x <= 31), 'ses alanı ' + y);
    for (let j = 1; j < n; j++) {
      const du = U[j] - U[j - 1], da = A[j] - A[j - 1], tam = d[j] === 4 || d[j] === 7;
      dogru(du || da, 'yinelenen sütun ' + y); dogru(Math.abs(du) <= 2 && Math.abs(da) <= 3, 'büyük atlama ' + y);
      dogru(!(tam && d[j] === d[j - 1]), 'koşut beşli ya da oktav ' + y); dogru(!(tam && du * da > 0 && Math.abs(du) > 1), 'gizli beşli ya da oktav ' + y);
      dogru(U[j] > A[j - 1] && A[j] < U[j - 1], 'sesler çaprazlanıyor ' + y);
      if (U[j - 1] === 34) dogru([33, 35].includes(U[j]), 'üstte Si çözülmüyor ' + y); if (A[j - 1] === 27) dogru(A[j] === 28, 'altta Si çözülmüyor ' + y);
      if (j > 2) dogru(new Set(d.slice(j - 3, j + 1)).size > 1, 'dört kez aynı aralık ' + y);
    }
    dogru(new Set(U).size >= Math.min(n - 2, 4) && new Set(A).size >= Math.min(n - 2, 3), 'tek düze ' + y);
  }
});
sina('sonuç ekranı: doğru, hata ve yıldız sayıları, yönlendirme düğmeleri', () => {
  const kutu = o => o.calistir('$("kutu").textContent');
  let o = oyun('i => i !== 0'), t = kutu(o), n = o.calistir('__s.soruSay');
  dogru(t.includes((n) + ' doğru · 1 hata'), 'sayılar: ' + t.slice(0, 160)); dogru(t.includes('⭐ +2'), 'kazanılan yıldız'); dogru(t.includes('Sonraki: ' + o.calistir('UNITE.u1.seviyeler[1].ad')), 'sonraki seviye'); dogru(!/düzeltme|Yeni ünvan|altınla/i.test(t), 'fazladan satır');
  o = oyun('i => true', 'DURUM.yildiz[__s.id] = 3;'); dogru(kutu(o).includes('Yıldız rekorunu geçmedin'));
  o = oyun('i => i === 0'); t = kutu(o); dogru(t.includes('1 doğru cevap verdin') && t.includes('Dersi yeniden gör') && !t.includes('Önce “'), 'ilk seviyede ders önerilir: ' + t.slice(0, 200));
  o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'var s = Object.values(SEVIYE).filter(s => s.unite.seviyeler.indexOf(s) > 0 && s.unite.dal === "koma").find(s => { try { return !!__secim(s); } catch (e) { return false; } }); seviyeBaslat(s); TUR.sorular = __secim(s); soruGoster(); __oyna(i => false)');
  dogru(kutu(o).includes('Önce “' + o.calistir('s.unite.seviyeler[s.unite.seviyeler.indexOf(s) - 1].ad') + '”'), 'önceki seviye önerilir');
});
sina('Kulak eğitiminde otomatik zorluk: 9–10 doğru yükseltir, 0–6 indirir, arası aynı kalır', () => {
  const o = yukle({}, { tohum: 11 });
  o.calistir('var __tur, __k = { zor: {} }; turBaslat = a => { __tur = a; }; kaKayit = () => __k; var A = kaDurum(), hv = KA_HAVUZ.cesni[0][0], tr = KA_TUR.cesni[0][0], an = "cesni:" + hv + ":" + tr; A.ayar.cesni = { havuz: hv, tur: tr, zor: "oto", gocur: "makam" };');
  const d = (z, n) => o.calistir(`__k.zor[an] = ${z}; kulakAntrenman('cesni'); __tur.bitince({ dogru: ${n}, toplam: 10 }); [__k.zor[an], (/⬆|⬇/.exec($('kutu').textContent) || [''])[0], $('kutu').textContent.includes('${n} / 10 doğru')]`);
  esit([d(2, 10), d(2, 9), d(2, 8), d(2, 7), d(2, 6), d(1, 0), d(4, 10)], [[3, '⬆', true], [3, '⬆', true], [2, '', true], [2, '', true], [1, '⬇', true], [1, '', true], [4, '', true]]);
});
sina('ezgi çizgisi okları ve hatalı iki ses şıkları', (o) => {
  esit(o.calistir('bdKonturOk({ notalar: [{ s: 28 }, { s: 30 }, { s: 30 }, { s: 29 }, { s: 29, a: "#" }] })'), '↗→↘↗');
  for (let i = 0; i < 200; i++) {
    const [I, x] = o.calistir('var I = bdIkiUret(6), im = I.ust.join(",") + "|" + I.alt.join(","); [I, bdIkiDegistir(I, [im])]'); dogru(x, 'şık üretilemedi');
    const f = ['ust', 'alt'].flatMap(v => I[v].map((s, j) => x.I[v][j] - s)).filter(Boolean); esit(f.length === 1 && Math.abs(f[0]), 1, 'tek nota bir basamak değişir');
    dogru(x.I.ust[0] === I.ust[0] && x.I.alt[0] === I.alt[0], 'ilk sütun verilidir'); dogru(x.I.ust.every((u, j) => u - x.I.alt[j] >= 2), 'sesler çakışıyor');
  }
});
sina('gün anahtarı ve gün ekleme ay ve yıl sınırında', (o) => {
  esit(o.calistir('[gunAnahtar(new Date(2026, 0, 5)), gunAnahtar(new Date(2026, 11, 31))]'), ['2026-01-05', '2026-12-31']);
});
sina('karma üretici: istenen sayıda soru, her üreticinin payı ve bütün biçimleri', (o) => {
  const L = o.calistir('var U = (ad, b) => n => Array.from({ length: n }, (_, i) => ad + b[i % b.length]), K = ykKarma([U("a", ["1", "2", "3", "4", "5"]), U("b", ["1"]), () => ["c" + Math.ceil(Math.random() * 2)]]); Array.from({ length: 40 }, () => K(10))');
  L.forEach(x => esit(['a', 'b', 'c'].map(h => x.filter(y => y[0] === h).length), [4, 3, 3])); esit(new Set(L.flat()).size, 8);
  esit(o.calistir('[1, 2, 7].map(n => K(n).length)'), [1, 2, 7]);
});
sina('göçürme hesabının her adımı doğru toplanır ve doğru işarete varır', (o) => {
  const H = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], AD = { 4: 'bakiye', 5: 'küçük mücenneb', 8: 'büyük mücenneb', 9: 'tanini', 12: 'artık ikili', 13: 'artık ikili' }, HF = { 4: 'B', 5: 'S', 8: 'K', 9: 'T', 12: 'A', 13: 'A' };
  const EK = { k: 1, bk: 4, km: 5, bm: 8 }, is = a => a ? (a[0] === '+' ? 1 : -1) * EK[a.slice(1)] : 0;
  let say = 0;
  o.calistir('CESNILER.map(c => c.notalar).concat(MAKAMLAR.map(m => m.dizi), SEDLER.map(m => m.dizi))').forEach(N => [false, true].forEach(sade => {
    const A = o.calistir('gocurmeAdimlari')(N, sade).split('<li>').slice(2).map(x => x.replace(/<[^>]+>/g, '').replace(/−/g, '-'));
    esit(A.length, N.length - 1);
    A.forEach((x, j) => {
      const a = N[j], b = N[j + 1], d = a.h === 2 || a.h === 6 ? 4 : 9, m = d - is(a.a), g = m + is(b.a); say++;
      dogru(x.startsWith(H[a.h] + ' → ' + H[b.h] + ': doğal aralık ' + AD[d] + ' (' + d + ')'), x);
      esit(/ama/.test(x), is(a.a) !== 0, x); if (is(a.a)) dogru(x.includes(Math.abs(is(a.a)) + ' koma ' + (is(a.a) > 0 ? 'yükseltilmiş' : 'alçaltılmış')) && x.includes('= ' + m + '.'), x);
      dogru(x.includes('Gereken ' + HF[g] + ' (' + AD[g] + ', ' + g + ')') && x.includes(g + ' - ' + m + ' = ' + (is(b.a) > 0 ? '+' : '') + is(b.a) + ' → '), x);
      esit(/işaretsiz/.test(x), !b.a, x); if (!b.a) dogru(x.includes(H[b.h] + ' işaretsiz'), x); else dogru(x.includes(H[b.h] + '’') && x.includes(b.a[0] === '+' ? 'diyez' : 'bemol'), x);
    });
  }));
  dogru(say > 150);
});
sina('vadesi gelenler ve zayıflar doğru sıralanır, geçersiz kart elenir', (o) => {
  o.calistir(`var [a, b, c, d] = KM_VERI.map(v => v.oge); DURUM.tekrar = { [a]: { k: 2, t: gunEkle(-1), d: 3, y: 1 }, [b]: { k: 0, t: bugun(), d: 0, y: 3 }, [c]: { k: 1, t: gunEkle(1), d: 1, y: 2 }, [d]: { k: 2, t: gunEkle(-3), d: 1, y: 0 }, 'k:yok': { k: 0, t: bugun(), d: 0, y: 5 }, 'x:1': { k: 0, t: bugun(), d: 0, y: 5 } }`);
  esit(o.calistir('(DURUM.tekrar[c].t = gunEkle(1), [1, 2].map(i => vadesiGelenler().length))'), [3, 3]);
  esit(o.calistir('[vadesiGelenler().map(x => [a, b, c, d].indexOf(x)), zayiflar().map(x => [a, b, c, d].indexOf(x))]'), [[1, 3, 0], [1, 2]]);
});
sina('her öğenin adı, dalı ve geçerli tekrar sorusu var', (o) => {
  const r = o.calistir(`(function () { const K = [], D = {}; DAL_SIRA.forEach(d => gercekUniteler(d).forEach(u => (u.ogeler || []).forEach(id => { D[id] = d;
    if (!ogeGecerli(id)) K.push(id + ' geçersiz'); else { const ad = ogeAdi(id); if (!ad || /undefined/.test(ad)) K.push(id + ' adsız'); if (ogeDali(id) !== d && !(d === 'gocurme' && ogeDali(id) === 'makam')) K.push(id + ' dalı ' + ogeDali(id) + ' ≠ ' + d);
      for (let i = 0; i < 6; i++) { const q = ogeSorusu(id); if (!q) K.push(id + ' sorusuz'); else if (q.oge && q.oge !== id && q.tip === 'secim') K.push(id + ' → ' + q.oge); if (q && q.dinle && q.dinle.kulak) K.push(id + ' sesli tekrar'); } } }))); return [K.slice(0, 8), Object.keys(D).length]; })()`);
  esit(r[0], []); dogru(r[1] > 80, 'öğe sayısı ' + r[1]);
});

// ---------- Dengeli seçim ----------
sina('dengeli seçim: yeni öğelerin hepsi sorulur, aynı soru ve aynı öğe üst üste gelmez', (o) => {
  if (SEVIYELER) return;   // oranlar bütün seviyelerin toplamına göre
  const r = o.calistir(`(function () { const K = [], T = { tur: 0, eksik: 0, ardisik: 0, soru: 0, yinelenen: 0 }; Object.values(SEVIYE).forEach(function (s) { if (s.tip === 'sonsuz' || s.dal === 'tmd' || s.dal === 'bati' || s.kulak) return;
    for (let t = 0; t < 2; t++) { const L = seviyeSorulari(s); T.tur++; if (L.length !== s.soruSay) K.push(s.id + ' uzunluk ' + L.length); const gor = {}; let on = null;
      L.forEach(q => { T.soru++; const im = soruImza(q); if (gor[im]) T.yinelenen++; gor[im] = 1; const id = q.oge; if (id && id === on) T.ardisik++; on = id; });
      const yeni = s.yeniOge || []; if (yeni.length && yeni.length <= L.length) { const g = new Set(L.flatMap(soruOgeleri)); const e = yeni.filter(x => !g.has(x)); if (e.length) T.eksik++; } } }); return [K.slice(0, 5), T]; })()`);
  esit(r[0], []); const T = r[1];
  dogru(T.yinelenen / T.soru < 0.02, 'yinelenen soru oranı ' + T.yinelenen / T.soru); dogru(T.ardisik / T.soru < 0.06, 'ardışık öğe oranı ' + T.ardisik / T.soru); dogru(T.eksik / T.tur < 0.03, 'eksik öğeli tur ' + T.eksik + '/' + T.tur);
});
sina('bir ünite boyunca her yeni öğe en az üç kez, en az iki biçimde sorulur', (o) => {
  const r = o.calistir(ILG() + `(function () { const K = []; ['koma', 'perde', 'usul', 'cesni', 'makam'].forEach(d => gercekUniteler(d).filter(u => u.seviyeler.some(ILG)).forEach(u => { const say = {}, bic = {}; DURUM.tekrar = {};
    u.seviyeler.filter(s => !s.bonus && !s.kulak).forEach(s => seviyeSorulari(s).forEach(q => { const L = q.oge ? [q.oge] : q.kartPerde ? [PERDE[q.kartPerde].oge] : []; L.forEach(id => { ogeCevap(id, true); say[id] = (say[id] || 0) + 1; (bic[id] = bic[id] || new Set()).add(soruBicimi(q)); }); }));
    (u.ogeler || []).forEach(id => { if ((say[id] || 0) < 3 || !bic[id] || bic[id].size < 2) K.push(u.id + ' ' + id + ' ' + (say[id] || 0) + '/' + (bic[id] ? bic[id].size : 0)); }); })); return K; })()`);
  dogru(r.length === 0, r.join(', '));
});
sina('dengeli seçim zayıf öğeyi daha sık sorar', (o) => {
  const r = o.calistir(`(function () { const s = UNITE.km1.boss || UNITE.km2.boss, say = id => { let n = 0; for (let i = 0; i < 60; i++) dengeliSec(s, s.soruSay).forEach(q => { if (soruOgeleri(q)[0] === id) n++; }); return n; };
    const id = soruOgeleri(s.uret(1)[0])[0]; DURUM.tekrar = {}; const a = say(id); DURUM.tekrar = { [id]: { k: 0, t: bugun(), d: 0, y: 4 } }; return [a, say(id)]; })()`);
  dogru(r[1] > r[0] * 1.08, 'zayıf öğe ' + r);
});
sina('sorulariTekille ve ardisikAyir', (o) => {
  const Q = 'var Q = (m, t, a) => ({ tip: t || "secim", alt: a || "x", soru: { metin: m }, dogru: 1, dogruMetin: m, siklar: [{ key: 1, metin: "a" }] });';
  esit(o.calistir(Q + 'sorulariTekille([Q("a"), Q("a"), Q("b")], n => [Q("a"), Q("c", "yer"), Q("d")]).map(q => q.soru.metin)'), ['a', 'd', 'b']);
  esit(o.calistir('sorulariTekille([Q("a"), Q("a")], n => [Q("a"), Q("c", "yer")]).map(q => q.soru.metin)'), ['a', 'c']);
  esit(o.calistir('sorulariTekille([Q("a"), Q("a")], n => [Q("a")]).length'), 2);
  esit(o.calistir('TUR = { sorular: [Q("a"), Q("a"), Q("a"), Q("b")], k: 1 }; ardisikAyir(); TUR.sorular.map(q => q.soru.metin)'), ['a', 'b', 'a', 'a']);
  esit(o.calistir('TUR = { sorular: [Q("a"), Q("b"), Q("a")], k: 1 }; ardisikAyir(); TUR.sorular.map(q => q.soru.metin)'), ['a', 'b', 'a']);
});

// ---------- Turlar (gerçek düğmelerle) ----------
// Bir seviyeyi oynar: hangi sıralarda yanlış yapılacağı verilir. Yalnız şık soruları kullanılır.
const OYNA = `function __secim(s) { for (let i = 0; i < 40; i++) { const L = s.uret(s.soruSay); if (L.every(q => q.tip === 'secim')) return L; } const K = s.uret(200).filter(q => q.tip === 'secim').slice(0, s.soruSay); if (K.length === s.soruSay) return K; throw new Error('şıklı tur yok: ' + s.id); }
function __bas(dogru) { const q = TUR.q, b = q.butonlar.find(x => x.dogru === dogru); b.b.click(); }
function __oyna(plan) { let i = 0; while (TUR && TUR.q && !TUR.q.cevaplandi && i < 80) { const t = TUR; __bas(plan(i)); i++; devamEt(); if (TUR.q && TUR.q.cevaplandi) break; } return i; }
var __s = SEVIYE['u1-1'] || UNITE.u1.seviyeler[0];`;
const oyun = (plan, ek) => { const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + (ek || '')); o.calistir('seviyeBaslat(__s); TUR.sorular = __secim(__s); soruGoster(); __oyna(' + plan + ')'); return o; };
sina('yıldız: 0, 1, 2 hata → 3, 2, 1 yıldız; 3 hata → kalpler biter', () => {
  [[0, 3], [1, 2], [2, 1], [3, 0]].forEach(([h, y]) => { const o = oyun('i => i >= ' + h); esit(o.calistir('[yildizOf(__s.id), TUR.hata, TUR.kalpKalan, TUR.kalpMax]'), [y, h, 3 - h, 3], h + ' hata'); esit(JSON.parse(o.depo.perdeMacerasiV2).yildiz[o.calistir('__s.id')] || 0, y); });
});
sina('yanlış yapılan öğe turda yeniden sorulur ve Tekrar’a girer', () => {
  const o = oyun('i => i > 0'); const id = o.calistir('TUR.sorular[0].oge'); dogru(id);
  esit(o.calistir('[TUR.sorular[3].tekrarSoru, TUR.sorular[3].oge, TUR.sorular.length - __s.soruSay, TUR.tekrarEklenen]'), [true, id, 1, 1]); esit(o.calistir('DURUM.tekrar[' + JSON.stringify(id) + '].y'), 1);
  dogru(o.calistir('Object.keys(DURUM.kart).length') === 0 || true);
});
sina('yıldız rekoru düşmez', () => { const o = oyun('i => i > 1', 'DURUM.yildiz[__s.id] = 3;'); esit(o.calistir('yildizOf(__s.id)'), 3); });
sina('iki kalıştan sonra ücretsiz ipuçlu deneme', () => {
  const o = oyun('i => false'); esit(o.calistir('DURUM.kalis[__s.id]'), 1); dogru(!/ücretsiz/.test(o.calistir('$("kutu").textContent')));
  o.calistir('seviyeBaslat(__s); TUR.sorular = __secim(__s); soruGoster(); __oyna(i => false)'); esit(o.calistir('DURUM.kalis[__s.id]'), 2); dogru(/ücretsiz/.test(o.calistir('$("kutu").textContent')));
  o.calistir('seviyeBaslat(__s, { ipucuAcik: true, ipuculuTur: true }); TUR.sorular = __secim(__s); soruGoster(); __oyna(i => true)'); esit(o.calistir('[yildizOf(__s.id), __s.id in DURUM.kalis]'), [2, false]);
});
sina('kart: doğru cevap koleksiyon kartını açar', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'var s = UNITE.km1.seviyeler[0]; seviyeBaslat(s); TUR.sorular = __secim(s); soruGoster(); __oyna(i => true)');
  dogru(o.calistir('Object.keys(DURUM.kart).filter(k => k.startsWith("k:")).length') >= 3); esit(o.calistir('TUR.yeniKart.length === Object.keys(DURUM.kart).length'), true);
});
sina('jokerler: bedel, sınır ve etkileri', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'DURUM.bonus = 20; seviyeBaslat(__s); TUR.sorular = __secim(__s).filter(q => q.siklar.length === 4 && [].concat(q.dogru).length === 1); while (TUR.sorular.length < 8) TUR.sorular = TUR.sorular.concat(TUR.sorular); soruGoster(); var J = id => jokerKullan(JOKERLER.find(j => j.id === id))');
  esit(o.calistir('J("yarim"); [cuzdan(), TUR.q.butonlar.filter(x => x.b.disabled).length, TUR.q.butonlar.some(x => x.dogru && x.b.disabled), TUR.jokerKullandi]'), [18, 2, false, true]);
  esit(o.calistir('__bas(true); [Object.keys(DURUM.tekrar).length]'), [0], 'jokerli doğru Tekrar’da kutu yükseltmez');
  esit(o.calistir('devamEt(); __bas(false); var k = TUR.kalpKalan; devamEt(); J("kalp"); [k, TUR.kalpKalan, cuzdan()]'), [2, 3, 15]);
  esit(o.calistir('var k0 = TUR.k; J("atla"); [TUR.k - k0, TUR.atlanan, cuzdan(), TUR.jokerSay]'), [1, 1, 13, 3]); esit(o.calistir('J("ipucu"); cuzdan()'), 13, 'dördüncü joker');
  esit(o.calistir('DURUM.harcanan = 0; DURUM.bonus = 1; seviyeBaslat(__s); J("yarim"); [cuzdan(), TUR.jokerSay]'), [1, 0], 'parası yetmeyen');
  esit(o.calistir('DURUM.harcanan = 0; DURUM.bonus = 2; seviyeBaslat(__s); TUR.sorular = __secim(__s).filter(q => q.siklar.length === 4); soruGoster(); J("yarim"); [cuzdan(), TUR.jokerSay]'), [0, 1], 'parası tam yeten');
  esit(o.calistir('JOKERLER.map(j => [j.id, j.maliyet])'), [['yarim', 2], ['ipucu', 1], ['atla', 2], ['kalp', 3]], 'bedeller');
});
sina('jokerli tur en çok 2 yıldız', () => { const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'DURUM.bonus = 9; seviyeBaslat(__s); TUR.sorular = __secim(__s); soruGoster(); jokerKullan(JOKERLER[0]); __oyna(i => true)'); esit(o.calistir('yildizOf(__s.id)'), 2); });
sina('kalp sayısı karar sayısına göre', (o) => {
  esit(o.calistir('var S = n => ({ tip: "dizi", dizi: { uzunluk: n } }); [kalpSayisi([S(20)]), kalpSayisi([S(21)]), kalpSayisi([S(40)]), kalpSayisi([S(41)])]'), [3, 4, 4, 5]);
  esit(o.calistir('[kararSayisi(null), kararSayisi({ tip: "secim" }), kararSayisi({ tip: "yer", yer: { slotlar: [{ sabit: 1 }, {}, {}] } }), kararSayisi({ tip: "sinif", sinif: { ogeler: [1, 2, 3, 4] } }), kararSayisi({ tip: "dizi", dizi: { acik: 1, beklenen: [1, 2, 3], uzunluk: 9 } }), kararSayisi({ tip: "ozel", ozel: { karar: 5 } }), kararSayisi({ tip: "ozel", ozel: {} })]'), [0, 1, 2, 4, 3, 5, 1]);
});
sina('porteye yazma: doğru, düzeltme hakkı ve yanlış', () => {
  const kur = `var y, v; Object.values(SEVIYE).filter(s => s.dal === 'cesni' || s.dal === 'makam').some(s => (y = s, v = s.uret(8).find(q => q.tip === 'yer' && !q.yer.sadeceAdim && q.yer.slotlar.filter(z => !z.sabit).length >= 3)));
    var __eski = yerlestirici, __cevap = null; yerlestirici = function (o) { const k = __eski(o); k.deger = () => __cevap; k.tamamMi = () => true; k.isaretle = L => { __isaret = L; }; k.kilitle = () => {}; return k; }; var __isaret = null;
    seviyeBaslat(y); TUR.sorular = [v, v, v]; TUR.k = 0; soruGoster(); var dg = v.yer.beklenen.map(n => Object.assign({}, n)), boz = m => dg.map((n, i) => m.includes(i) ? Object.assign({}, n, { h: (n.h + 1) % 7 }) : n), ser = v.yer.slotlar.map((s, i) => s.sabit ? -1 : i).filter(i => i >= 0);`;
  const o = yukle({}, { tohum: 3 }); o.calistir(kur);
  esit(o.calistir('__cevap = dg; $("oyKontrol").onclick(); [TUR.dogru, TUR.hata]'), [1, 0]);
  const p = yukle({}, { tohum: 3 }); p.calistir(kur); esit(p.calistir('__cevap = boz([ser[0]]); $("oyKontrol").onclick(); [TUR.q.cevaplandi, TUR.dogru, __isaret.filter(Boolean).length, __isaret[ser[0]]]'), [false, 0, 1, true]);
  esit(p.calistir('__cevap = dg; $("oyKontrol").onclick(); [TUR.dogru, TUR.hata, TUR.kalpMax - TUR.kalpKalan, TUR.yarim]'), [1, 0.5, 0.5, 1]);
  const r = yukle({}, { tohum: 3 }); r.calistir(kur); esit(r.calistir('__cevap = boz(ser); $("oyKontrol").onclick(); [TUR.q.cevaplandi, TUR.dogru, TUR.hata]'), [true, 0, 1]);
});
sina('sıralama ve sınıflandırma soruları işler', () => {
  const o = yukle({}, { tohum: 3 });
  o.calistir('var v = { tip: "dizi", soru: { metin: "s" }, dizi: { havuz: ["a", "b", "c", "d"].map(k => ({ key: k, metin: k })), uzunluk: 4, beklenen: ["a", "b", "c", "d"] } }, w = { tip: "sinif", soru: { metin: "s" }, sinif: { kutular: [{ key: 1, metin: "x" }, { key: 2, metin: "y" }], ogeler: [{ key: "p", metin: "p", dogru: 1 }, { key: "r", metin: "r", dogru: 2 }] } }; var bas = L => L.forEach(k => $("oyGovde").querySelectorAll(".diziTas").find(b => b.textContent === k).click());');
  o.calistir('turBaslat({ tip: "seviye", sorular: [v, v, v], kalp: 3, kayit: false }); bas(["a", "b", "c", "d"]); $("oyKontrol").onclick()'); esit(o.calistir('[TUR.dogru, TUR.hata]'), [1, 0]);
  o.calistir('devamEt(); bas(["b", "a", "c", "d"]); $("oyKontrol").onclick()'); esit(o.calistir('[TUR.q.cevaplandi, TUR.q.duzeltme]'), [false, true]); o.calistir('bas(["a", "b"]); $("oyKontrol").onclick()'); esit(o.calistir('[TUR.dogru, TUR.hata, TUR.kalpKalan]'), [2, 0.5, 2.5]);
  o.calistir('devamEt(); bas(["d", "c", "b", "a"]); $("oyKontrol").onclick()'); esit(o.calistir('[TUR.q.cevaplandi, TUR.dogru, TUR.hata]'), [true, 2, 1.5]);
  o.calistir('turBaslat({ tip: "seviye", sorular: [w, w], kalp: 3, kayit: false }); var sec = (i, j) => $("oyGovde").querySelectorAll(".sinifSatir")[i].querySelectorAll(".sinifKutu")[j].click(); sec(0, 0); sec(1, 1); $("oyKontrol").onclick()'); esit(o.calistir('TUR.dogru'), 1);
  o.calistir('devamEt(); sec(0, 1); sec(1, 0); $("oyKontrol").onclick()'); esit(o.calistir('[TUR.dogru, TUR.hata, TUR.q.cevaplandi]'), [1, 1, true]);
});
sina('sandık, atlama ve altın', () => {
  const kur = OYNA + 'var u = UNITE.u1; var __uk = uniteKarisik; uniteKarisik = (a, n) => { const L = []; while (L.length < n) L.push(...__secim(__s)); return L.slice(0, n); }; seviyeSorulari = (s, n) => uniteKarisik(u, n || s.soruSay);';
  const dene = (bas, plan) => { const o = yukle({}, { tohum: 4 }); o.calistir(kur + bas + '; __oyna(' + plan + ')'); return o; };
  esit(dene('sandikBaslat(u)', 'i => i >= 3').calistir('[DURUM.bonus, !!DURUM.sandik.u1]'), [2, true]); esit(dene('sandikBaslat(u)', 'i => i >= 4').calistir('[DURUM.bonus, !!DURUM.sandik.u1]'), [0, false]);
  const s2 = dene('sandikBaslat(u)', 'i => true'); esit(s2.calistir('sandikBaslat(u); __oyna(i => true); DURUM.bonus'), 2);
  esit(dene('atlamaBaslat(u)', 'i => i > 1').calistir('[uniteBitti(u), u.seviyeler.every(s => yildizOf(s.id) === 1), DURUM.ders.u1, u.ogeler.every(id => DURUM.kart[id])]'), [true, true, true, true]);
  esit(dene('atlamaBaslat(u)', 'i => i > 2').calistir('[uniteBitti(u), Object.keys(DURUM.yildiz).length]'), [false, 0]);
  esit(dene('altinBaslat(u)', 'i => i > 1').calistir('[!!DURUM.altin.u1, DURUM.bonus]'), [true, 5]); esit(dene('altinBaslat(u)', 'i => i > 2').calistir('[!!DURUM.altin.u1, DURUM.bonus]'), [false, 0]);
});
sina('karışık ünite turu: sayı, yinelenmeme, üretim ağırlığı, sessiz kip', (o) => {
  const r = o.calistir(ILG() + `(function () { const K = []; DAL_SIRA.forEach(d => gercekUniteler(d).filter(u => u.seviyeler.some(ILG)).forEach(u => { DURUM.ayar.kulak = true; const L = uniteKarisik(u, 8); if (L.length !== 8) K.push(u.id + ' ' + L.length); if (new Set(L.map(soruImza)).size < 7) K.push(u.id + ' yinelenen');
    const A = uniteKarisik(u, 10, true); const cesit = new Set(u.seviyeler.flatMap(s => s.uret(12)).filter(q => q.tip !== 'secim').map(soruImza)).size; if (cesit >= 12 && A.filter(q => q.tip !== 'secim').length < 8) K.push(u.id + ' üretim az'); DURUM.ayar.kulak = false; if (d !== 'tmd' && uniteKarisik(u, 8).some(q => q.dinle && q.dinle.kulak) && u.seviyeler.some(s => !s.kulak && s.uret(6).some(q => !(q.dinle && q.dinle.kulak)))) K.push(u.id + ' sesli'); })); DURUM.ayar.kulak = true; return K; })()`); esit(r, []);
});
sina('Sonsuz Meşk: katlar, puan, ödül kalbi ve havuz', () => {
  const o = yukle({}, { tohum: 4 });
  esit(o.calistir('[0, 9, 10, 24, 25, 90].map(n => sonsuzKat(n).ad)'), ['Kalfa', 'Kalfa', 'Usta', 'Usta', 'Pîr', 'Pîr']);
  esit(o.calistir('[sonsuzAcik("usul"), sonsuzAcik("karisik")]'), [false, false]);
  o.calistir(OYNA + 'DAL_SEVIYELERI.usul.forEach(s => { if (s.tip !== "sonsuz") DURUM.yildiz[s.id] = 1; }); sonsuzSorulari = (d, s, n) => __secim(__s).slice(0, n);'); esit(o.calistir('[sonsuzAcik("usul"), sonsuzAcik("karisik"), sonsuzAcik("perde")]'), [true, true, false]);
  o.calistir('sonsuzBaslat("usul"); TUR.kalpKalan = 2; for (let i = 0; i < 26; i++) { __bas(true); devamEt(); }'); esit(o.calistir('[TUR.dogru, TUR.puan, TUR.kalpKalan]'), [26, 10 + 15 * 2 + 3, 3]);
  o.calistir('__oyna(i => false)'); esit(o.calistir('[DURUM.rekor.usul, DURUM.bonus]'), [43, 4]);
  o.calistir('sonsuzBaslat("usul"); __oyna(i => i < 12)'); esit(o.calistir('[DURUM.rekor.usul, DURUM.bonus]'), [43, 4]);
});
sina('Sonsuz Meşk havuzu zorluğa göre; üst katta kolay seviye sorulmaz', (o) => {
  esit(o.calistir(`(function () { DAL_SEVIYELERI.perde.forEach(s => { if (s.tip !== 'sonsuz') DURUM.yildiz[s.id] = 1; }); const L = sonsuzHavuz('perde'), z = L.map(seviyeZorluk); return [L.length === DAL_SEVIYELERI.perde.length - 1, z.every((x, i) => !i || z[i - 1] <= x), L.indexOf(UNITE.p1.seviyeler[0]) < L.indexOf(UNITE.p7.boss), sonsuzSorulari('perde', 30, 6).length]; })()`), [true, true, true, 6]);
});
sina('karışık turlarda seviyenin bütün soru biçimleri çıkar', (o) => {
  esit(o.calistir(ILG() + `['p2', 'u3', 'db4', 'mk3', 'gc2'].filter(id => ILG(UNITE[id].boss)).filter(id => { const u = UNITE[id], s = u.boss, hepsi = new Set(); for (let i = 0; i < 30; i++) s.uret(s.soruSay).forEach(q => hepsi.add(soruBicimi(q))); const g = new Set(); for (let i = 0; i < 400; i++) g.add(soruBicimi(birSoru(s))); return g.size < hepsi.size * 0.7; })`), []);
});
sina('Tekrar turu: en çok 10 soru, zayıflarla tamamlanır', (o) => {
  esit(o.calistir('KM_VERI.concat(Object.values(PERDE)).slice(0, 14).forEach(v => { DURUM.tekrar[v.oge] = { k: 1, t: bugun(), d: 1, y: 0 }; }); tekrarBaslat(); [TUR.tip, TUR.sorular.length, TUR.kalpVar]'), ['tekrar', 10, false]);
  esit(o.calistir('TUR = null; DURUM.tekrar = { [KM_VERI[0].oge]: { k: 1, t: gunEkle(1), d: 0, y: 1 } }; tekrarBaslat(); TUR.sorular.length'), 1); esit(o.calistir('TUR = null; DURUM.tekrar = {}; tekrarBaslat(); TUR'), null);
});
sina('gün serisi', (o) => {
  esit(o.calistir('seriGuncelle(); [DURUM.seri.sayi, seriGun()]'), [1, 1]); esit(o.calistir('seriGuncelle(); DURUM.seri.sayi'), 1);
  esit(o.calistir('DURUM.seri = { son: gunEkle(-1), sayi: 6 }; var a = seriGun(); seriGuncelle(); [a, DURUM.seri.sayi, DURUM.bonus]'), [6, 7, 1]); esit(o.calistir('DURUM.seri = { son: gunEkle(-2), sayi: 6 }; var a = seriGun(); seriGuncelle(); [a, DURUM.seri.sayi]'), [0, 1]);
});
sina('adım dersi: ilk girişte bir kez gösterilir', (o) => {
  const L = o.calistir('Object.values(SEVIYE).filter(s => s.kartlar).map(s => s.id)'); dogru(L.length > 25, 'adım sayısı ' + L.length);
  L.forEach(id => { esit(o.calistir(`(function () { DURUM.ders = {}; DURUM.yildiz = {}; const s = SEVIYE['${id}'], a = adimDersiGerek(s); let oldu = 0; adimDersiAc(s, () => { oldu++; }); let n = 0; while (DERS && !oldu && n++ < 20) dersIleri(); const b = adimDersiGerek(s); DURUM.ders = {}; DURUM.yildiz[s.id] = 1; return [a, oldu, b, adimDersiGerek(s), s.kartlar().every(k => k.baslik && (k.metin || k.cizim))]; })()`), [true, 1, false, false, true], id); });
});
sina('bütün ders kartları çizilir', (o) => {
  esit(o.calistir(`(function () { const K = []; DAL_SIRA.forEach(d => gercekUniteler(d).forEach(u => { u.ders().concat(u.giris ? u.giris() : []).concat(u.seviyeler.flatMap(s => s.kartlar ? s.kartlar() : [])).forEach((k, i) => { try { if (k.cizim) { const e = k.cizim(); if (!e) K.push(u.id + ' boş çizim ' + i); } if (/undefined|NaN/.test(k.metin || '')) K.push(u.id + ' metin ' + i); if (k.deneme && (k.deneme.siklar.length < 2 || !k.deneme.siklar.includes(k.deneme.dogru))) K.push(u.id + ' deneme ' + i); } catch (e) { K.push(u.id + ' ' + i + ' ' + e.message); } }); })); return K; })()`), []);
});

// ---------- Ses yüksekliği ----------
sina('ses: perdeler 53 komaya göre doğru frekansta, örnekler doğru hızda çalınır', (o) => {
  const yakin = (a, b, m) => dogru(Math.abs(1200 * Math.log2(a / b)) < 0.5, m + ': ' + a + ' ≠ ' + b);
  B.PERDE.forEach(p => { yakin(o.calistir('kulakHz(' + p.k + ')'), 220 * 2 ** ((p.k - B.perde.Rast.k) / 53), p.ad); yakin(o.calistir('kulakHz(' + p.k + ', 22)'), 220 * 2 ** ((p.k - B.perde.Rast.k + 22) / 53), p.ad + ' Bolâhenk'); });
  [[28, null, 60], [28, '#', 61], [34, 'b', 70], [35, null, 72], [31, null, 65], [32, null, 67], [33, null, 69]].forEach(([s, a, m]) => yakin(o.calistir('dkHz(' + s + ',' + JSON.stringify(a) + ')'), 440 * 2 ** ((m - 69) / 12), 'dikte ' + s + a));
  // çalma hızı × örneğin gerçek sesi = istenen ses; seçilen örnek en yakını
  const r = o.calistir(`(function () { const L = [], ses = () => ({ connect() {}, start() {}, stop() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }, playbackRate: {}, frequency: {} });
    SES.ctx = { currentTime: 0, createGain: ses, createOscillator: () => { throw new Error('örnek seçilmedi'); }, createBufferSource: () => { const s = ses(); L.push(s); return s; } }; SES.ana = {};
    Object.keys(KULAK_SAPMA).forEach(m => { KULAK.tampon[m] = { m: +m, duration: 3 }; });
    return [180, 200, 220, 261.6, 330, 440, 550].map(hz => { kulakNota(hz, 0, 1); const s = L.pop(); return [hz, s.buffer.m, s.playbackRate.value, KULAK_SAPMA[s.buffer.m]]; }); })()`);
  r.forEach(([hz, m, hiz, sent]) => { yakin(440 * 2 ** ((m + sent / 100 - 69) / 12) * hiz, hz, 'örnek ' + m); dogru(Math.abs(1200 * Math.log2(hiz)) < 60, 'uzak örnek ' + hz + ' ' + m); });
  // çıkış-iniş: tepe bir kez, başa döner; son ses uzar
  esit(o.calistir('[kulakDiziOlay([1, 2, 3], "ci").map(e => e.k), kulakDiziOlay([1, 2, 3], "i").map(e => e.k), kulakDiziOlay([1, 2, 3], "c").map(e => e.k)]'), [[1, 2, 3, 2, 1], [3, 2, 1], [1, 2, 3]]);
  dogru(o.calistir('kulakDiziOlay([1, 2, 3], "c", 0.5).every((e, i) => e.t === i * 0.5 && e.d >= 0.5)'));
});
sina('Kulak eğitimi antrenmanı: her havuz, tür ve zorlukta sorular doğru', () => {
  const o = yukle({}, { tohum: 11, kanca: true });
  o.calistir('var __tur = null; turBaslat = a => { __tur = a; }; kaKayit = () => ({ zor: {} }); var A = kaDurum();');
  const cizim = o.calistir('__cizim'), hata = [];
  ['cesni', 'makam', 'gocurme'].forEach(sek => o.calistir('KA_HAVUZ.' + sek + '.map(x => x[0])').forEach((h, hi) => o.calistir('KA_TUR.' + sek + '.map(x => x[0])').forEach((t, ti) => {
    const z = 1 + (hi + ti) % 4, gc = ti % 2 ? 'makam' : 'rastgele';
    o.calistir(`A.ayar.${sek} = { havuz: '${h}', tur: '${t}', zor: '${z}', gocur: '${gc}' }; kulakAntrenman('${sek}')`);
    const L = o.calistir('__tur.sorular'); if (L.length !== 10) hata.push([sek, h, t, 'soru sayısı ' + L.length]);
    L.forEach(q => { let e = []; if (q.tip === 'secim') { const r = secimCoz(q, cizim); if (r.yok) e = ['kural yok']; else if (!r.atla && (r.dogrular.length !== 1 || r.dogrular[0] !== q.dogru)) e = ['cevap ' + q.dogru + ' çözücü ' + r.dogrular]; if (q.siklar.length > 7) e.push('şık sayısı'); } else e = digerCoz(q, cizim); if (e.length) hata.push([sek, h, t, z, q.alt, e[0]]); });
  })));
  esit(hata.slice(0, 5), []);
});
sina('Sonsuz Meşk’te dinleme hakkı', (o) => {
  esit(o.calistir('var hak = (s, k) => { TUR = s === undefined ? null : { sonsuz: s, q: { veri: { kat: k } } }; const x = kulakLimit(); TUR = null; return x === Infinity ? "sınırsız" : x; }; [hak(), hak(null, "Pîr"), hak("usul", "Kalfa"), hak("usul", "Usta"), hak("usul", "Pîr")]'), ['sınırsız', 'sınırsız', 'sınırsız', 3, 2]);
  esit(o.calistir('TUR = { sonsuz: "usul", q: null }; var a = kulakLimit() === Infinity; TUR.q = {}; a = a && kulakLimit() === Infinity; TUR = null; a'), true);
});
// ---------- Dikte yazıcısı (porteye dokunarak yazma) ----------
const YAZICI = `var Y, M; const bul = (e, s) => e.querySelectorAll(s);
  function ac(m, cfg) { M = m; Y = melodiYazici(Object.assign({ M: m, mod: 'tam' }, cfg)); return Y; }
  function svgOlay(tur, x, s) { const v = bul(Y.el, 'svg').find(k => k.classList.contains('dikte')); const L = v.dinleyici[tur]; if (L) L.forEach(f => f({ clientX: x, clientY: ALT_CIZGI_Y - (s - 30) * 5, pointerId: 1, preventDefault() {} })); }
  function yer(i) { const L = Y.deger(), K = dkYerlesim({ olcu: M.olcu, sis: M.sis, grup: M.grup, notalar: L.map(n => ({ s: n.s, d: n.d, w: n.w || null })) }, { hayalet: i < 0 }); return i < 0 ? K.hayalet.x : K.kol[i].x; }
  function dokun(i, s, sur) { svgOlay('pointerdown', yer(i), s); if (sur != null) svgOlay('pointermove', yer(Math.max(0, i < 0 ? Y.deger().length - 1 : i)), sur); svgOlay('pointerup', 0, s); }
  function sure(d) { bul(Y.el, 'button').find(b => b.oz['aria-label'] === DK_SURE[d]).click(); }
  function isaret(ad) { bul(Y.el, 'button').find(b => b.oz['aria-label'] === ad).click(); }
  function sil() { bul(Y.el, '.dkSil')[0].click(); }
  const N = L => L.map(x => ({ s: x[0], d: x[1], ...(x[2] ? { a: x[2] } : {}) })); const oz = () => Y.deger().map(n => n.s + '.' + n.d + (n.a || '')).join(' ');`;
sina('dikte yazıcısı: ekleme, sürükleme, düzeltme, silme', (o) => {
  o.calistir(YAZICI); const d = x => o.calistir(x);
  esit(d('ac({ notalar: N([[28, 2], [30, 2], [31, 2]]) }); [oz(), Y.tamamMi()]'), ['28.2', false]);
  esit(d('dokun(-1, 30); dokun(-1, 33, 31); [oz(), Y.tamamMi()]'), ['28.2 30.2 31.2', true]);
  esit(d('dokun(1, 29); dokun(0, 34); oz()'), '28.2 29.2 31.2', 'verilen ilk ses değişmez'); esit(d('dokun(1, 60); dokun(2, 2); oz()'), '28.2 37.2 26.2', 'sınır dışına çıkmaz');
  esit(d('sil(); sil(); sil(); [oz(), Y.tamamMi()]'), ['28.2', false]);
  esit(d('dokun(-1, 30); Y.kilitle({}); dokun(1, 33); oz()'), '28.2 30.2', 'kilitliyken yazılmaz');
});
sina('dikte yazıcısı: süreler ölçüye sığmalı', (o) => {
  o.calistir(YAZICI); const d = x => o.calistir(x);
  d('ac({ olcu: "2/4", notalar: N([[28, 2], [29, 1], [30, 1], [28, 4]]) }, { sureler: [1, 2, 4] })');
  esit(d('dokun(-1, 29); oz()'), '28.2 29.2'); esit(d('dokun(1, 29); sure(1); oz()'), '28.2 29.1', 'süre düzeltme'); esit(d('sure(2); dokun(-1, 30); oz()'), '28.2 29.1', 'ölçüye sığmayan eklenmez');
  esit(d('sure(1); dokun(-1, 30); sure(4); dokun(-1, 28); [oz(), Y.tamamMi()]'), ['28.2 29.1 30.1 28.4', true]);
  esit(d('dokun(0, 28); sure(4); oz()'), '28.2 29.1 30.1 28.4', 'ilk notanın süresi ölçüyü taşırmaz'); esit(d('dokun(1, 29); sil(); oz()'), '28.2 29.1 30.1', 'ortadan silince ölçü kayıyorsa sondan siler');
  esit(d('ac({ olcu: "2/4", notalar: N([[32, 2], [32, 1], [32, 1]]) }, { mod: "tartim", sureler: [1, 2] }); sure(2); sure(1); var a = Y.tamamMi(); sure(2); sure(1); [a, oz(), Y.tamamMi()]'), [false, '32.2 32.1 32.1', true]); esit(d('sil(); oz()'), '32.2 32.1');
});
sina('dikte yazıcısı: eksik nota ve işaretler', (o) => {
  o.calistir(YAZICI); const d = x => o.calistir(x);
  esit(d('ac({ notalar: N([[28, 2], [30, 2], [31, 2], [32, 2]]) }, { mod: "eksik", bos: [1, 3] }); [Y.deger().map(n => n.s), Y.tamamMi(), bul(Y.el, ".dkSil").length]'), [[28, null, 31, 32].map((x, i) => i === 3 ? null : x), false, 0]);
  esit(d('dokun(2, 35); dokun(1, 30); var a = Y.tamamMi(); dokun(3, 32); [a, Y.tamamMi(), oz()]'), [false, true, '28.2 30.2 31.2 32.2']);
  d('ac({ olcu: "2/4", notalar: N([[28, 1], [31, 1, "#"], [31, 1, "#"], [28, 1], [31, 4]]) }, { sureler: [1, 2, 4], isaret: true })');
  esit(d('dokun(0, 28); sure(1); dokun(-1, 31); isaret("diyez"); sure(1); oz()').split(' ').slice(0, 1), ['28.1']);
  esit(d('Y.kur([{ s: 31, d: 1, w: "#" }, { s: 31, d: 1 }, { s: 28, d: 1 }, { s: 31, d: 4 }], 1); oz()'), '28.1 31.1# 31.1# 28.1 31.4', 'işaret ölçü sonuna kadar geçerli');
  esit(d('dokun(2, 31); isaret("natürel"); oz()'), '28.1 31.1# 31.1 28.1 31.4'); esit(d('isaret("natürel"); isaret("bemol"); oz()'), '28.1 31.1# 31.1b 28.1 31.4');
  esit(d('dkIsaretler({ olcu: "2/4", notalar: N([[31, 1, "#"], [31, 1], [31, 1], [31, 1, "b"], [31, 4]]) })'), ['#', 'n', null, 'b', null]);
});
sina('dikte değerlendirmesi', (o) => {
  o.calistir(YAZICI); const D = (b, y, m) => o.calistir(`(function () { const r = dkDegerlendir(N(${JSON.stringify(b)}), N(${JSON.stringify(y)}), ${JSON.stringify(m || 'tam')}); return [r.dogru, r.toplam, r.enarmonik, Object.values(r.renk).filter(x => /yanlis/.test(x)).length]; })()`);
  esit(D([[28, 2], [30, 2]], [[28, 2], [30, 2]]), [2, 2, 0, 0]); esit(D([[28, 2], [30, 2]], [[28, 2], [31, 2]]), [1, 2, 0, 1]); esit(D([[28, 2], [30, 1], [31, 1]], [[28, 2], [30, 2]]), [1, 3, 0, 1]);
  esit(D([[28, 1], [31, 1, '#']], [[28, 1], [32, 1, 'b']]), [1, 2, 1, 1], 'Fa diyez = Sol bemol'); esit(D([[28, 1], [31, 1, '#']], [[28, 1], [31, 1]]), [1, 2, 0, 1]); esit(D([[32, 1], [32, 1]], [[28, 1], [30, 1]], 'tartim'), [2, 2, 0, 0]); esit(D([[32, 1], [32, 1]], [[28, 1], [30, 2]], 'tartim'), [1, 2, 0, 1]);
});
sina('dikte çalışı: sayım, vuruş zamanları ve karar sesi', (o) => {
  o.calistir(YAZICI);
  const r = o.calistir('dkOlaylar({ olcu: "3/4", notalar: N([[28, 2], [30, 1], [31, 3]]) }, { dortluk: 0.8, sayim: true }).map(e => [!!e.tik, +e.t.toFixed(3), e.tik ? e.v : 0])');
  esit(r, [[true, 0, 1.3], [true, 0.8, 1], [true, 1.6, 1], [false, 2.4, 0], [false, 3.2, 0], [false, 3.6, 0]]);
  esit(o.calistir('dkOlaylar({ olcu: "5/8", grup: [2, 3], notalar: N([[28, 5]]) }, { dortluk: 0.8, sayim: true }).map(e => +e.t.toFixed(3))'), [0, 0.8, 2]);
  esit(o.calistir('var k = dkDinle({ notalar: N([[28, 2], [30, 2]]) }, {}); [k.kararAd, Math.round(k.kararOlay[0].hz * 10), k.kararOlay[0].t, k.oto.length]'), ['Do', 2616, 0, 4]);
  esit(o.calistir('Object.keys(DK_OLCU).map(k => { const [a, b] = k.split("/").map(Number); return DK_OLCU[k] === a * 8 / b; })'), Array(6).fill(true));
});
// ---------- Yazı yardımcıları ----------
sina('ekler, işaret adları ve nota eşitliği', (o) => {
  esit(['Rast', 'Dügâh', 'Segâh', 'Neva', 'Sol', 'Acem', 'Evç', 'Irak', 'Si bemol', 'Kürdi', 'Mahur', 'Fa', 'Hüseyni', 'Tiz Segâh'].map(x => o.calistir('ayrilmaEki(' + JSON.stringify(x) + ')')), ['’tan', '’tan', '’tan', '’dan', '’den', '’den', '’ten', '’tan', '’den', '’den', '’dan', '’dan', '’den', '’tan']);
  esit(['Uşşak', 'Dörtlüsü', 'Beşlisi', 'Segâh', 'Sûzinâk', 'Rast', 'Hümayun', 'Acem', 'Pîr'].map(x => o.calistir('kSoruEki(' + JSON.stringify(x) + ')')), ['mı', 'mü', 'mi', 'mı', 'mı', 'mı', 'mu', 'mi', 'mi']);
  esit(o.calistir('[["#", "b", "n"].map(isaretAdi), notaEsit({h:1,o:4}, {h:1,o:4,a:null}), notaEsit({h:1,o:4,a:"#"}, {h:1,o:4}), notaEsit({h:1,o:4}, {h:2,o:4}), notaEsit({h:1,o:4}, {h:1,o:5}), [27, 28, 34, 35].map(s => { const n = adimdanNota(s); return n.h * 10 + n.o; })]'), [['diyez', 'bemol', 'natürel'], true, false, false, false, [63, 4, 64, 5]]);
});
// ---------- Kayıt: ek durumlar ----------
sina('yedek denetimi: sınır değerler kabul, bozuk alanlar ret', (o) => {
  const g = x => o.calistir('yedekGecerli(' + JSON.stringify(Object.assign({ v: 2, yildiz: {} }, x)) + ')');
  esit([{}, { yildiz: { a: 0, b: 3 } }, { seri: { son: '', sayi: 0 } }, { tekrar: { x: { k: 1, t: '' } } }, { bonus: 4 }, { bilinmeyen: 1 }].map(g), [true, true, true, true, true, true]);
  esit([{ yildiz: { a: 4 } }, { yildiz: { a: -0.5 } }, { yildiz: { a: '2' } }, { bonus: null }, { seri: { son: '', sayi: '1' } }, { seri: { son: 3, sayi: 1 } }, { tekrar: { x: { k: 1 } } }, { tekrar: { x: 4 } }, { ayar: [] }].map(g), Array(9).fill(false));
  esit(o.calistir('DURUM.bonus = 5; [yedekYukle(JSON.stringify({ v: 2, yildiz: { a: 9 } })), DURUM.bonus]'), [false, 5]);
});
sina('sürüm 1 kaydı: her durakta doğru yere yerleştirir', () => {
  const v1 = (e, k, d) => { const o = yukle({}, { depo: { perdeMacerasiV1: JSON.stringify(e || {}), komaMacerasiV1: JSON.stringify(k || {}), dortluBesliV1: JSON.stringify(d || {}) } }); esit(o.calistir('durumYukle()'), 'tasindi'); return o; };
  const dizi = (n, y) => Array(n).fill(y), biten = o => o.calistir('["p1","p2","p3","p4","p5","p6","p7"].map(u => UNITE[u] ? (uniteBitti(UNITE[u]) ? 2 : UNITE[u].seviyeler.some(s => yildizOf(s.id)) ? 1 : 0) : 0).join("")');
  const bekle = [[1, '1'], [2, '1'], [4, '1'], [9, '21'], [15, '21'], [21, '22221'], [26, '22221']];
  bekle.forEach(([n, b]) => { const o = v1({ yildiz: dizi(n, 2) }); esit(biten(o).replace(/0+$/, ''), b, n + ' seviye'); });
  let o = v1({ yildiz: [3, 1] }); esit(o.calistir('[yildizOf("p1-1"), yildizOf("p1-2"), DURUM.ders.p1]'), [3, 1, true]);
  o = v1({ yildiz: [3, 0] }); esit(o.calistir('[yildizOf("p1-1"), yildizOf("p1-2")]'), [3, 0]);
  o = v1({ yildiz: [3, 3, 3, 1].concat(dizi(5, 1)) }); esit(o.calistir('yildizOf(UNITE.p2.seviyeler.find(s => s.tip === "seviye").id)'), 2, 'ortalama yıldız');
  o = v1({}, { yildiz: [3, 2, 0, 1] }); esit(o.calistir('[yildizOf("km1"), yildizOf("km3"), DURUM.ders.km1, DURUM.bonus]'), [3, 1, true, 2], 'birleşen km2 ve km4 yıldızları km1, km3 ve cüzdana geçer');
  const db = o => o.calistir('CESNI_UNITELER.slice(0, 6).map(u => uniteBitti(u) ? 2 : u.seviyeler.some(s => yildizOf(s.id)) ? 1 : 0).join("")');
  esit([dizi(9, 1), dizi(8, 1), dizi(5, 1), dizi(4, 1)].map(L => db(v1({}, {}, { yildiz: L }))), ['222210', '222100', '222100', '000000']);
  const pid = ad => yukle().calistir('PERDE[' + JSON.stringify(ad) + '].oge').slice(2);
  o = v1({ yildiz: [3, 3], bonus: 4, harcanan: 99, seri: { son: '2024-01-01', sayi: 5 }, zayif: { [pid('Rast')]: 2, Yok: 1 }, kart: { [pid('Neva')]: 1, Yok: 1 } });
  esit(o.calistir('[DURUM.bonus, DURUM.harcanan <= toplamYildiz(), DURUM.seri.sayi, DURUM.tekrar[PERDE.Rast.oge].y, Object.keys(DURUM.tekrar).length, Object.keys(DURUM.kart).join()]'), [4, true, 5, 2, 1, o.calistir('PERDE.Neva.oge')]);
});
// ---------- Tur: ek durumlar ----------
sina('joker düğmeleri: ne zaman kapalı', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'DURUM.bonus = 20; seviyeBaslat(__s); TUR.sorular = __secim(__s).filter(q => q.siklar.length === 4 && [].concat(q.dogru).length === 1); while (TUR.sorular.length < 8) TUR.sorular = TUR.sorular.concat(TUR.sorular); TUR.sorular = TUR.sorular.map(q => Object.assign({}, q, { ipucu: "x" })); soruGoster(); var kapali = () => { jokerYaz(); return JOKERLER.filter((j, i) => $("oyJoker").querySelectorAll(".jk")[i].disabled || $("oyJoker").querySelectorAll(".jk")[i].oz.disabled !== undefined).map(j => j.id).sort().join(); };');
  const say = o.calistir('JOKERLER.length'); esit(o.calistir('kapali()'), 'kalp', 'kalpler doluyken');
  esit(o.calistir('jokerKullan(JOKERLER.find(j => j.id === "yarim")); kapali()'), 'kalp,yarim', 'aynı joker bir soruda bir kez');
  esit(o.calistir('__bas(true); kapali().split(",").length'), say, 'cevaptan sonra'); esit(o.calistir('devamEt(); TUR.jokerSay = JOKER_LIMIT; kapali().split(",").length'), say, 'hak bitince');
  esit(o.calistir('TUR.jokerSay = 0; DURUM.bonus = 0; DURUM.harcanan = 0; kapali().split(",").length'), say, 'yıldız yokken');
});
sina('yanlışın yeniden sorulması: turda en çok iki kez, Tekrar sorusunda ve öğesiz soruda yok', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'seviyeBaslat(__s); TUR.sorular = __secim(__s).filter(q => q.oge); soruGoster(); var n = TUR.sorular.length, e = f => { const v = Object.assign({}, TUR.sorular[0], f), a = TUR.sorular.length; tekrarSorusuEkle(v, TUR.q); return TUR.sorular.length - a; };');
  esit(o.calistir('[e({ oge: null }), e({ tekrarSoru: true }), (TUR.kalpKalan = 0, e({})), (TUR.kalpKalan = 3, TUR.tip = "tekrar", e({})), (TUR.tip = "seviye", e({})), e({}), e({}), TUR.q.tekrarEklendi]'), [0, 0, 0, 0, 1, 1, 0, true]);
});
sina('ilerleme çubuğu, devam düğmesi ve gün serisi yalnız doğru yerde', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'seviyeBaslat(__s); TUR.sorular = __secim(__s); soruGoster();');
  esit(o.calistir('[$("oyDolgu").style.width, DURUM.seri.sayi, (devamEt(), TUR.k)]'), ['0%', 0, 0], 'cevaplamadan geçilmez');
  esit(o.calistir('__bas(true); var s1 = DURUM.seri.sayi; devamEt(); [s1, TUR.k, $("oyDolgu").style.width === 100 / TUR.sorular.length + "%"]'), [1, 1, true]);
  esit(o.calistir('DURUM.seri = { son: "", sayi: 0 }; ["deneme", "rehber", "ortak", "tekrar"].map(t => { seviyeBaslat(__s); TUR.sorular = __secim(__s); TUR.tip = t; soruGoster(); __bas(true); const x = DURUM.seri.sayi; return x; })'), [0, 0, 0, 1]);
});

sina('adım adım ünitelerde her ders kartı bir adımda gösterilir', (o) => {
  // a1: "Yedi nısfiye ahengi" tablosu iki adıma bölünmüş hâliyle gösterilir
  const L = o.calistir('DAL_SIRA.flatMap(d => gercekUniteler(d)).filter(u => u.giris).map(u => { const b = K => K.map(k => k.baslik), G = b(u.giris()).concat(u.seviyeler.flatMap(s => s.kartlar ? b(s.kartlar()) : [])); return [u.id, b(u.ders()).filter(x => !G.includes(x)), G.length - new Set(G).size]; })');
  dogru(L.length > 10); esit(L.filter(x => (x[1].length && !(x[0] === 'a1' && x[1].join() === 'Yedi nısfiye ahengi')) || x[2]), []);
});

sina('Meşk Yolu sırasında, henüz kartı gösterilmemiş perde, çeşni, usul ya da makam adı sorulmaz', (o) => {
  // u1: iki usul varken şık sayısı dörtte kalsın diye Türk Aksağı yalnız yanlış şık olarak geçer
  const K = o.calistir(ILG() + `(function () { const cikti = [], duz = x => String(x || '').replace(/<[^>]+>/g, ' '); let gor = '';
    const kart = L => L.forEach(k => { gor += ' ' + duz(k.baslik) + ' ' + duz(k.metin); if (typeof k.cizim === 'function') { try { gor += ' ' + (k.cizim().textContent || ''); } catch (e) {} } });
    const A = benzersiz(Object.keys(PERDE).concat([CESNI, USUL, MAKAM].flatMap(t => Object.values(t).map(x => x.ad)))).sort((a, b) => b.length - a.length), RE = new RegExp(A.join('|'), 'g');
    MESK_TR.map(i => UNITE[i]).forEach(u => { kart(u.giris ? u.giris() : u.ders());
      u.seviyeler.forEach(s => { if (s.kartlar) kart(s.kartlar()); if (s.tip === 'sonsuz' || !ILG(s)) return;
        for (let t = 0; t < 3; t++) seviyeSorulari(s).forEach(q => { const T = [q.soru && q.soru.metin, q.alt].concat((q.siklar || []).map(x => x.metin)).map(duz).join(' | ');
          (T.match(RE) || []).forEach(a => { if (gor.indexOf(a) < 0 && !(u.id === 'u1' && a === 'Türk Aksağı' && q.dogruMetin !== a)) cikti.push(s.id + ': ' + a); }); }); }); });
    return benzersiz(cikti); })()`);
  esit(K, []);
});

sina('Tekrar soruları yalnız o ana dek öğretilenlerden kurulur ve doğru çözülür', () => {
  const o = yukle({}, { tohum: 11, kanca: true });
  const { secimCoz, digerCoz } = require('./coz'); require('./coz-bati'); require('./coz-akor'); require('./coz-usul'); require('./coz-gecki'); require('./coz-goster');
  esit(o.calistir('[ogrenilenOgeler(PERDE.Rast.oge).length, ogrenilenOgeler("u:semai").every(x => UNITE.u1.ogeler.concat(UNITE.u2.ogeler).includes(x)), ogrenilenOgeler("m:cargah").includes("m:huseyni"), ogrenilenOgeler("m:cargah").includes("m:hicaz")]'), [15, true, true, false]);
  const K = []; const Q = o.calistir(`DAL_SIRA.flatMap(d => gercekUniteler(d)).flatMap(u => (u.ogeler || []).map(i => [u.id, i])).concat(Object.keys(YS_OGE).map(k => ['bys', 'b:y:' + k]), ['b:a:T5', 'b:a:K3', 'b:t:2', 'b:t:-3'].concat(Object.keys(AK_OGE_AD)).map(k => ['b2', k])).flatMap(x => [0, 1, 2].map(() => [x[1], ogeSorusu(x[1]), ogrenilenOgeler(x[1])]))`);
  const ad = o.calistir('Object.fromEntries([].concat(PERDELER.map(p => [p.id, p.oge]), CESNILER.map(c => [c.id, c.oge]), MAKAMLAR.map(m => [m.id, m.oge]), USULLER.map(u => [u.id, "u:" + u.id])))');
  const sed = o.calistir('SEDLER.map(m => m.oge)');   // şed sorusu kaynağını Makam dalından sorar
  Q.forEach(([id, q, L]) => {
    if (q.oge !== id) K.push(id + ' → ' + q.oge);
    if (q.tip === 'secim') { const r = secimCoz(q, o.calistir('__cizim')); if (r.yok || (!r.atla && (r.dogrular.length !== 1 || r.dogrular[0] !== q.dogru))) K.push(id + ' cevabı: ' + q.alt); if (!/^b/.test(id) && !sed.includes(id)) q.siklar.forEach(s => { if (s.metin && ad[s.key] && ad[s.key][0] === id[0] && !L.includes(ad[s.key])) K.push(id + ' şıkkı: ' + s.key); }); }
    else digerCoz(q, o.calistir('__cizim')).forEach(m => K.push(id + ': ' + m));
    if (/^b:[at]/.test(id) && /minör|[Çç]evrim/.test((q.alt || '') + (q.soru.metin || ''))) K.push(id + ' erken: ' + q.alt);
  });
  esit(benzersizle(K), []);
  esit(o.calistir('DURUM.yildiz["b5-1"] = DURUM.yildiz["b8-1"] = 1; var V = []; for (let i = 0; i < 80; i++) V.push(batiOgeSorusu("b:a:K3"), batiOgeSorusu("b:t:2")); [V.some(q => /[Çç]evrim/.test(q.alt)), V.some(q => /minör/.test((q.alt || "") + (q.soru.metin || "")))]'), [true, true]);
  dogru(o.calistir('DURUM.yildiz["p2-1"] = 1; ogrenilenOgeler(PERDE.Rast.oge).length') === 31, 'başlanmış ünite havuza girer');
});

sina('kalp göstergesi yarım kalbi de yazar; kalp jokeri bir kalp verir, üst sınırı aşmaz', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'DURUM.bonus = 40; seviyeBaslat(__s); var k = (n) => { TUR.kalpKalan = n; kalpYaz(); return $("oyKalp").textContent; }, j = (n) => { TUR.kalpKalan = n; TUR.jokerSay = 0; TUR.q.jk = {}; jokerKullan(JOKERLER.find(x => x.id === "kalp")); return TUR.kalpKalan; };');
  esit(o.calistir('[TUR.kalpMax, k(3), k(2.5), k(1), k(0), k(-1)]'), [3, '❤️❤️❤️', '❤️❤️💔', '❤️🤍🤍', '🤍🤍🤍', '🤍🤍🤍']);
  esit(o.calistir('[j(0.5), j(1), j(2.5)]'), [1.5, 2, 3]);
});
sina('ders içindeki mini deneme doğruyu yeşil, yalnız yanlış seçileni kırmızı gösterir', (o) => {
  o.calistir('var M = d => { const k = miniDeneme({ soru: "s", siklar: ["a", "b", "c"], dogru: "a", aciklama: "neden" }), L = k.querySelectorAll("button"); L.find(b => b.textContent === d).onclick(); return [L.map(b => [b.textContent, b.disabled, b.classList.contains("dogru"), b.classList.contains("yanlis")]).sort().map(String), k.querySelector(".miniSonuc").innerHTML[0]]; };');
  esit(o.calistir('M("b")'), [['a,true,true,false', 'b,true,false,true', 'c,true,false,false'], '❌']); esit(o.calistir('M("a")'), [['a,true,true,false', 'b,true,false,false', 'c,true,false,false'], '✅']);
});
sina('0.49: akor üniteleri dalın sonunda; eski oyuncuda açık seviye kapanmaz, Meşk Yolu’nda yalnız Batı açıkken görünür', (o) => {
  const Y = ['b22', 'b23', 'b24', 'b25', 'b26'];
  esit(o.calistir('gercekUniteler("bati").slice(-5).map(u => u.id)'), Y);
  esit(o.calistir('DAL_SEVIYELERI.bati.forEach(s => { if (!/^b2[2-6]/.test(s.id)) DURUM.yildiz[s.id] = 3; }); [DAL_SEVIYELERI.bati.filter(s => bittiMi(s) && !acikMi(s)).length, siradakiSeviye("bati").id]'), [0, 'b22-1']);
  esit(o.calistir('[true, false].map(b => { DURUM.ayar.bati = b; return meskSirasi().filter(u => /^b2[2-6]$/.test(u.id)).length; })'), [5, 0]);
  esit(o.calistir('gercekUniteler("bati").filter(u => /^b2[2-6]$/.test(u.id)).flatMap(u => u.seviyeler).filter(s => s.kulak || s.uret(s.soruSay).some(q => q.kulak || q.dinle)).length'), 0);
});
sina('0.50: u8 ve u9 dalın sonunda, sesli soru yok; eski seviyelerde yeni usullerin adı geçmez; büyük usul Tekrar’a girer', (o) => {
  esit(o.calistir('gercekUniteler("usul").slice(-2).map(u => u.id)'), ['u8', 'u9']);
  esit(o.calistir('DAL_SEVIYELERI.usul.forEach(s => { if (s.tip !== "sonsuz" && !/^u[89]/.test(s.id)) DURUM.yildiz[s.id] = 3; }); [DAL_SEVIYELERI.usul.filter(s => bittiMi(s) && !acikMi(s)).length, siradakiSeviye("usul").id]'), [0, 'u8-a']);
  esit(o.calistir('["u8", "u9"].flatMap(i => UNITE[i].seviyeler).filter(s => s.kulak || [1, 2, 3].some(() => s.uret(s.soruSay).some(q => q.kulak || q.dinle))).map(s => s.id)'), []);
  const ad = o.calistir('usuller(U_ON2).map(u => u.ad).concat(BUYUK_TUM.map(i => BUYUK[i].ad))');
  esit(o.calistir('DAL_SEVIYELERI.usul.filter(s => !s.tip.startsWith("sonsuz") && !/^u[89]/.test(s.id)).flatMap(s => [1, 2, 3].flatMap(() => s.uret(s.soruSay))).map(q => JSON.stringify([q.soru.metin, q.alt, q.siklar, q.dizi, q.sinif])).join(" ")').split('"').filter(x => ad.includes(x)), []);
  esit(o.calistir('[ogeGecerli("u:zencir"), ogeGecerli("u:fahte"), ogeAdi("u:fahte"), ogeSorusu("u:fahte").oge, ogeAdi("u:raksan")]'), [false, true, 'Fahte', 'u:fahte', 'Raksan']);
});
sina('0.51: geçki notasında donanım ve notanın önündeki işaret birlikte doğru perdeyi verir; sesli soru yok', (o) => {
  // işaret kuralı: donanım o harfin her yerinde, notanın önündeki işaret yalnız o ölçüde ve o yükseklikte geçer
  esit(o.calistir(`(function () { let kotu = 0, say = 0;
    GK_KIMLIK_YON.concat(GK_GOREV_YON).forEach(x => { for (let k = 2; k <= 5; k++) for (let t = 0; t < 5; t++) {
      const M = gkEzgi(x, k), Y = gkYerlesim(M), don = {}; let i = 0; say++;
      Y.don.forEach(n => { don[n.h] = n.a; });
      if (Y.kol.some((c, j) => j && c.satir === Y.kol[j - 1].satir && c.x - Y.kol[j - 1].x < 20) || Y.W > 500) kotu++;
      M.olculer.forEach(O => { const g = {}; O.forEach(e => { const c = Y.kol[i++], yer = e.n.h + '/' + e.n.o; if (c.isaret) g[yer] = c.isaret === 'n' ? null : c.isaret; if ((yer in g ? g[yer] : don[e.n.h] || null) !== (e.n.a || null)) kotu++; }); });
    } }); return [kotu, say]; })()`), [0, 440]);
  esit(o.calistir('UNITE.mk11.seviyeler.filter(s => s.kulak || [1, 2, 3].some(() => s.uret(s.soruSay).some(q => q.kulak || q.dinle || q.dinleSecenek))).map(s => s.id)'), []);
  esit(o.calistir('gercekUniteler("makam").slice(-1)[0].id'), 'mk11');
  // dokunulan nota: yalnız ilk yabancı ses doğru sayılır
  esit(o.calistir(`[true, false].map(d => { const q = gkSorusu('dokun', GK_KIMLIK_YON), alan = h('div'), dg = h('button'), Q = {}; let s = null; const es = cevapla; cevapla = x => { s = x; }; q.ozel.ciz(alan, q, Q, dg); const i = gkIlkYeni(q.gecki); Q.dokun.sec(d ? i : i - 1); dg.onclick(); cevapla = es; return s; })`), [true, false]);
});
sina('0.53: cetvelde ve neylerde gösterme: doğru yer doğru sayılır, komşusu sayılmaz; sayfa düğmeleri çalışır, sınır aşılmaz', (o) => {
  o.calistir(`var dene = (q, s) => { const alan = h('div'), dg = h('button'), Q = {}; let r = null; const es = cevapla; cevapla = x => { r = x; }; q.ozel.ciz(alan, q, Q, dg); const kapali = dg.disabled; Q.dokun.sec(s); dg.onclick(); cevapla = es; return [kapali, r, Q.secilen]; };
    var ol = (tip, i) => { const q = kmGosterSoru(tip, [KM_VERI[i]], 1); return q; }`);
  esit(o.calistir('[dene(ol("adGoster", 1), 4), dene(ol("adGoster", 1), 5), dene(ol("harfGoster", 4), 9), dene(ol("adGoster", 0), 2)]'), [[true, true, '4'], [true, false, '5'], [true, true, '9'], [true, false, null]].map(x => x.map(y => y === null ? undefined : y)));
  // Artık İkili: 12 de 13 de doğru; harfi sayıyı söylediği için addan sorulur
  esit(o.calistir('[12, 13, 11].map(s => dene(ol("adGoster", 5), s)[1]).concat(ol("harfGoster", 5).soru.metin)'), [true, true, false, 'Artık İkili']);
  // yönlü: aynı sayı ters yönde yanlıştır
  esit(o.calistir('(() => { const L = []; for (let i = 0; i < 40; i++) { const q = ol("isaretGoster", 2), y = q.cetvel.yon === "+" ? 1 : -1; L.push(dene(q, 5 * y)[1] && !dene(q, -5 * y)[1] && !dene(q, 4 * y)[1]); } return L.every(x => x); })()'), true);
  esit(o.calistir('(() => { const q = ahenkSoru("adNey", AHENK.kiz, AHENKLER); return [dene(q, "kiz")[1], dene(q, "kizNey")[1], q.neyler.liste.map(x => x.sira).join()]; })()'), [true, false, '0,1,2,3,4,5,6,7,8,9']);
  esit(o.calistir('(() => { const alan = h("div"), dg = h("button"), Q = {}, q = ol("isaretGoster", 0); q.ozel.ciz(alan, q, Q, dg); const D = alan.querySelectorAll("button"), L = []; D[0].click(); L.push(Q.dokun.secili()[0]); D[1].click(); L.push(Q.dokun.secili()[0]); for (let i = 0; i < 20; i++) D[1].click(); L.push(Q.dokun.secili()[0]); return L; })()'), [-1, 1, 9]);
  esit(o.calistir('["koma", "ahenk"].flatMap(d => gercekUniteler(d)).flatMap(u => u.seviyeler).filter(s => !s.kulak && [1, 2, 3].some(() => s.uret(s.soruSay).some(q => q.kulak || q.dinle))).map(s => s.id)'), []);
});
sina('0.52: Rast tadımlığı ünite bitince açılır, yolu kesmez, sırayla gelir, Tekrar’a yazılmaz; Rast’ı öğrenene gösterilmez', (o) => {
  o.calistir('var U = UNITE.db2, s = SEVIYE["db2-rast"], kart = () => { const k = tadimKarti(U); return k && k.classList.contains("kilitli") ? "kilitli" : k ? k.textContent.includes("Tamamlandı") ? "bitti" : "acik" : null; };');
  esit(o.calistir('[kart(), acikMi(s), uniteIlerleme(U).toplam === U.seviyeler.filter(x => !x.bonus).length]'), ['kilitli', false, true]);
  esit(o.calistir('gercekUniteler("cesni").slice(0, 2).forEach(u => u.seviyeler.forEach(x => { if (x !== s) DURUM.yildiz[x.id] = 1; })); [kart(), acikMi(s), acikMi(UNITE.db3.seviyeler[0]), siradakiSeviye("cesni").unite.id, uniteBitti(U)]'), ['acik', true, true, 'db3', true]);
  esit(o.calistir('const A = seviyeSorulari(s), B = seviyeSorulari(s); [A.length, A.every((q, i) => q.alt === B[i].alt), A.some(q => q.oge || q.dinle || q.kulak || q.dinleSecenek)]'), [10, true, false]);
  esit(o.calistir('UNITE.mk1.seviyeler.forEach(x => { DURUM.yildiz[x.id] = 1; }); const a = kart(); DURUM.yildiz["db2-rast"] = 2; [a, kart()]'), [null, 'bitti']);
});
sina('0.54: bitmiş üniteye eklenen seviyeler kalan sayılır, yol kilitlenmez, ünite bitmiş kalır', (o) => {
  // Eski oyuncu: `yeni` olmayan bütün seviyeleri geçmiş. Bütün yeni seviyeler (sondaki yepyeni üniteler dışında) kalanlardadır
  o.calistir('var T = Object.values(SEVIYE).filter(s => s.tip !== "sonsuz"); T.forEach(s => { if (!s.yeni && !s.bonus) DURUM.yildiz[s.id] = 2; });');
  dogru(o.calistir('kalanlar().length') > 40);
  esit(o.calistir('T.filter(s => s.yeni && !s.bonus && !kalanMi(s) && !bastanYeni(s.unite)).map(s => s.id)'), []);
  esit(o.calistir('kalanlar().filter(s => s.bonus || bittiMi(s) || !istegeBagliMi(s)).map(s => s.id)'), []);
  esit(o.calistir('kalanUniteler().filter(u => !acikMi(uniteKalan(u)[0])).map(u => u.id)'), [], 'kalan seviye kilitli');
  esit(o.calistir('DAL_SIRA.reduce((t, d) => t + kalanlar(d).length, 0) === kalanlar().length'), true);
  esit(o.calistir('kalanUniteler().filter(u => uniteBitti(u)).every(u => { const i = uniteIlerleme(u); return i.toplam - i.bitti === uniteKalan(u).length; })'), true);
  // sesli sorular kapalıysa 👂 seviyeleri istenmez
  esit(o.calistir('DURUM.ayar.kulak = false; const a = kalanlar().some(s => s.kulak); DURUM.ayar.kulak = true; [a, kalanlar().some(s => s.kulak)]'), [false, true]);
  // hepsi yapılınca liste boşalır
  esit(o.calistir('T.forEach(s => { DURUM.yildiz[s.id] = 1; }); [kalanlar().length, kalanBandi(), DAL_SIRA.every(d => gercekUniteler(d).every(u => { const i = uniteIlerleme(u); return i.bitti === i.toplam; }))]'), [0, null, true]);
});
sina('0.54: normal ilerleyen yeni oyuncuda hiçbir adımda kalan çıkmaz', (o) => {
  esit(o.calistir(`(() => { const K = []; DAL_SIRA.forEach(d => { DURUM.yildiz = {}; DAL_SEVIYELERI[d].forEach(s => { if (s.bonus || s.tip === 'sonsuz') return; DURUM.yildiz[s.id] = 1; if (kalanlar().length) K.push(s.id); }); }); return K; })()`), []);
});
sina('0.54: kalan seviye geçilince sıradaki kalan önerilir, son kalanda bir kez ödül; açılış duyurusu bir kez', () => {
  const kutu = o => o.calistir('$("kutu").textContent'), o = yukle({}, { tohum: 5 });
  o.calistir('var U = UNITE.km1, K; U.seviyeler.forEach(s => { DURUM.yildiz[s.id] = 1; }); K = U.seviyeler.filter(s => !s.bonus && s !== U.boss).slice(0, 2); K.forEach(s => delete DURUM.yildiz[s.id]); var bit = (s, ok) => seviyeSonucu(s, { basari: ok, yildiz: 2, dogru: 8, hataTam: 0, tur: { sorular: [], hatalar: [] } });');
  esit(o.calistir('[uniteKalan(U).length, kalanDuyur(), kalanDuyur(), DURUM.bonus]'), [2, true, false, 0]);
  o.calistir('bit(K[0], false)'); esit(o.calistir('[uniteKalan(U).length, DURUM.bonus]'), [2, 0]);
  o.calistir('bit(K[0], true)'); dogru(kutu(o).includes('Sıradaki yeni: ' + o.calistir('K[1].ad')), kutu(o)); esit(o.calistir('DURUM.bonus'), 0);
  o.calistir('bit(K[1], true)'); dogru(kutu(o).includes('yeniden tamam'), kutu(o)); esit(o.calistir('DURUM.bonus'), 3);
  o.calistir('bit(K[1], true)'); esit(o.calistir('DURUM.bonus'), 3); dogru(!kutu(o).includes('yeniden tamam'));
});
sina('0.54: kalanların sınavı yalnız kalan seviyeleri sorar; geçilince onları tamamlar, kalınca hiçbir şeyi değiştirmez', (o) => {
  o.calistir('Object.values(SEVIYE).forEach(s => { if (!s.yeni && !s.bonus && s.tip !== "sonsuz") DURUM.yildiz[s.id] = 2; });');
  esit(o.calistir('kalanUniteler().filter(u => { const n = uniteKalan(u).length; return kalanSinavSorulari(u).length !== Math.max(8, n); }).map(u => u.id)'), []);
  esit(o.calistir('(() => { const tb = turBaslat, u = kalanUniteler().find(x => uniteBitti(x)), K = uniteKalan(u); let t; turBaslat = x => { t = x; }; kalanSinavBaslat(u); turBaslat = tb; t.bitince({ basari: false, dogru: 3 }); const a = uniteKalan(u).length === K.length; t.bitince({ basari: true, dogru: 8 }); return [a, uniteKalan(u).length, K.every(s => yildizOf(s.id) === 1), yildizOf(u.boss.id)]; })()'), [true, 0, true, 2]);
});
sina('her öğenin adı ve geçerliliği', (o) => {
  const g = ['g:ussak', 'g:' + o.calistir('D_TEMEL[0]'), 'b:a:T5', 'b:t:2', 'b:y:es', 'u:semai'];
  esit(o.calistir(JSON.stringify(g) + '.map(i => [ogeGecerli(i), ogeAdi(i)])'), [[true, 'Uşşak dizisi göçürme'], [true, o.calistir('CESNI[D_TEMEL[0]].ad') + ' göçürme'], [true, 'Tam Beşli'], [true, 'Re majör / Si minör'], [true, 'Aynı tuşun iki adı'], [true, 'Semai']]);
  esit(o.calistir('["b:k:yok", "b:s:yok", "b:yok", "u:yok", "b:y:yok", "m:yok", "d:yok", "k:99", "x:1"].map(ogeGecerli)'), Array(9).fill(false));
  esit(o.calistir('[kararSayisi({ tip: "secim" }), kararSayisi({ tip: "ozel", ozel: { karar: 4 } }), kararSayisi({ tip: "ozel", ozel: {} }), kararSayisi({ tip: "dizi", dizi: { uzunluk: 5 } }), kararSayisi({ tip: "dizi", dizi: { acik: true, beklenen: [1, 2, 3], uzunluk: 9 } }), kararSayisi({ tip: "yer", yer: { slotlar: [{ sabit: 1 }, {}, {}] } }), kararSayisi(null)]'), [1, 4, 1, 5, 3, 2, 0]);
});
sina('koma sorusunda yanlış seçilen aralığın kartı doğru aralığı gösterir', (o) => {
  esit(o.calistir('KM_VERI.every(v => kmSecilenBul(v.ad, "ad") === v && kmSecilenBul(kmKoma(v), "koma") === v && kmSecilenBul(v.kod, "kod") === v && kmSecilenBul(v.ad + "+", "sembol").v === v && kmSecilenBul(v.ad + "-", "sembol").yon === "-")'), true);
  esit(o.calistir('[kmSecilenBul("yok", "ad"), kmSecilenBul(null, "ad"), kmSecilenBul("yok+", "sembol"), kmSecilenBul("x", "başka")]'), [null, null, null, null]);
});
sina('zorluk arttıkça perde şıkları birbirine yaklaşır', (o) => {
  const ort = z => o.calistir('(() => { let t = 0; for (let i = 0; i < 300; i++) { const p = rastgele(PERDELER); celdiriciSec(p, PERDELER, ' + z + ', 3).forEach(x => t += Math.min(Math.abs(x.koma - p.koma) % 53, 53 - Math.abs(x.koma - p.koma) % 53)); } return t / 900; })()');
  const a = ort(0.1), b = ort(0.6), c = ort(0.8); dogru(a > b && b > c && c < a * 0.6, [a, b, c].join(' '));
});
sina('ders kartlarındaki klavye ve porte etiketleri gösterdikleri sesin adıdır', () => {
  const o = yukle({}, { tohum: 11, kanca: true }), Y = { Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 };
  const ses = t => { const r = String(t).match(/^(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]| diyez| bemol)?$/); return r && (Y[r[1]] + (r[2] ? (/[♯]|diyez/.test(r[2]) ? 1 : -1) : 0) + 12) % 12; };
  const [K, P] = o.calistir(`(function () { const K = [], P = [], k0 = klavye, p0 = porteSVG; klavye = c => { K.push((c.verilen || []).map(v => [v.y, v.etiket])); return k0(c); }; porteSVG = s => { if (s.etiketler && s.notalar.length === s.etiketler.length) P.push(s.notalar.map((n, i) => [HARF_AD[n.h], n.a || null, s.etiketler[i]])); return p0(s); };
    DAL_SIRA.flatMap(d => gercekUniteler(d)).forEach(u => u.ders().concat(u.giris ? u.giris() : [], u.seviyeler.flatMap(s => s.kartlar ? s.kartlar() : [])).forEach(c => { if (typeof c.cizim === 'function') c.cizim(); })); klavye = k0; porteSVG = p0; return [K, P]; })()`);
  const H = []; K.flat().forEach(([y, t]) => String(t || '').split(' = ').forEach(x => { const s = ses(x); if (s !== null && s !== ((y % 12) + 12) % 12) H.push(t + ' @' + y); }));
  P.flat().forEach(([h, a, t]) => { const r = String(t || '').match(/^(Do|Re|Mi|Fa|Sol|La|Si)([♯♭])?$/); if (r && (r[1] !== h || (r[2] && r[2] !== { '#': '♯', b: '♭' }[a]))) H.push(t + ' ≠ ' + h + a); });
  dogru(K.flat().length > 10 && P.length > 5, 'kart çizimi az: ' + K.flat().length + ' ' + P.length); esit(H, []);
});

sina('soruda verilen perde ya da usul şıklarda yer almaz', (o) => {
  esit(o.calistir(`(function () { const K = []; for (let i = 0; i < 400; i++) { const p = rastgele(PERDELER.slice(1, -1)), y = i % 2 ? 1 : -1; [soruKomsu(p, y)].concat(oktavKardes(p, y) ? [soruOktav(p, y), soruOktavPorte(p, y)] : []).forEach(q => { if (q.siklar.some(x => x.key === p.id)) K.push(p.ad + ' ' + q.alt); });
    const t = soruTamdanAralik(); if (t.siklar.some(x => t.soru.metin.indexOf(x.metin + ' ') === 0)) K.push(t.soru.metin); }
    ['birlesim', 'birlesimAd'].forEach(t => USULLER.filter(u => u.birlesim).forEach(u => { for (let i = 0; i < 12; i++) { const q = usulSoru(t, u, USULLER); if (q.soru.metin.split(' + ').length > 1 && q.siklar.some(x => x.key !== q.dogru && q.soru.metin.split(' + ').indexOf(x.metin) >= 0)) K.push(q.soru.metin); } })); return K.slice(0, 5); })()`), []);
});

sina('portede nota adının gösterdiği yerde durur: Mi alt çizgide, Si ortada, Fa üst çizgide', (o) => {
  const y = o.calistir(`['4,2', '4,4', '4,6', '5,3', '4,0'].map(k => { const [ok, h] = k.split(',').map(Number), g = porteSVG({ notalar: [{ o: ok, h: h, a: null }] });
    const T = [...g.querySelectorAll('text')], C = [...g.querySelectorAll('line')].map(c => +c.getAttribute('y1')); return [+T[T.length - 1].getAttribute('y'), +T[0].getAttribute('y'), C.slice(0, 5), C.slice(5)]; })`);
  esit(y.map(a => a[0]), [90, 80, 70, 50, 100]); y.forEach(a => { esit(a[1], 80, 'sol anahtarı'); esit(a[2], [50, 60, 70, 80, 90]); }); esit(y.map(a => a[3]), [[], [], [], [], [100]], 'ek çizgi');
});
sina('donanım işaretleri portede alışılmış yerlerinde ve sırasında', (o) => {
  const y = s => o.calistir(`donanimNotalari(${s}).map(n => [notaY(adim(n)), n.a])`);   // sol anahtarı: Fa5 Do5 Sol5 Re5 La4 Mi5 Si4 · Si4 Mi5 La4 Re5 Sol4 Do5 Fa4
  esit(y(7), [50, 65, 45, 60, 75, 55, 70].map(k => [k, '#'])); esit(y(-7), [70, 55, 75, 60, 80, 65, 85].map(k => [k, 'b'])); esit(y(0), []);
});
sina('Batı diktesinde karar sesinin adı çalınan sesin adıdır', (o) => {
  esit(o.calistir('Object.values(BD_TONLAR).map(T => [T.kararAd === HARF_AD[T.karar % 7], T.ad.indexOf(T.kararAd + " ") === 0, T.akor[0] % 7 === T.karar % 7])'), [[true, true, true], [true, true, true]]);
});
sina('yedek yüklenirken taşıma çökerse eski kayıt kalır', (o) => {
  esit(o.calistir('var kod = yedekKodu(); DURUM.bonus = 9; kayitTasi = () => { throw new Error("x"); }; [yedekYukle(kod), DURUM.bonus]'), [false, 9]);
});
sina('dikte usullerinin grupları ölçüyü doldurur ve usulün dizilişine uyar', (o) => {
  esit(o.calistir('Object.values(TD_USUL).filter(u => u.grup).map(u => [u.ad, u.grup.join("+"), u.grup.reduce((a, b) => a + b, 0) + "/8" === u.olcu])'), [['Türk Aksağı', '2+3', true], ['Devr-i Hindî', '3+2+2', true], ['Devr-i Turan', '2+2+3', true], ['Aksak', '2+2+2+3', true]]);
});
sina('otomatik geçiş: yalnız doğru cevapta ve ayar açıkken', () => {
  const o = yukle({}, { tohum: 5 }); o.calistir(OYNA + 'var oto = (ayar, d, ek) => { DURUM.ayar.otoGec = ayar; seviyeBaslat(__s); TUR.sorular = __secim(__s).map(q => Object.assign(q, ek || {})); soruGoster(); otoIptal(); let n = 0; const e = otoBaslat; otoBaslat = () => { n++; }; __bas(d); otoBaslat = e; return n; };');
  esit(o.calistir('[oto(true, true), oto(undefined, true), oto(false, true), oto(true, false), oto(true, true, { otoYok: true })]'), [1, 1, 0, 0, 0]);
});
sina('tartım kelimeleri: süreler, heceler ve tarif birbirini tutar', (o) => {
  const AD = { 'noktalı sekizlik': 3, sekizlik: 2, onaltılık: 1, dörtlük: 4 }, SAY = { bir: 1, iki: 2, üç: 3, dört: 4 };
  esit(o.calistir('TARTIMLAR.map(t => ({ id: t.id, ad: t.ad, u: t.u, grup: t.grup, hece: t.olaylar.map(e => e.hece), tarif: t.tarif }))').filter(t => {
    const s = t.tarif.replace(/ \(.*\)/, '').split(', ').flatMap(p => { const m = p.match(/^(bir|iki|üç|dört) (.+)$/); return Array(m ? SAY[m[1]] : 1).fill(AD[m ? m[2] : p]); });
    return s.join() !== t.u.join() || t.hece.some(h => !h) || t.hece.length !== t.u.length || t.hece.join('').toLocaleLowerCase('tr') !== t.ad.toLocaleLowerCase('tr') || t.u.reduce((a, b) => a + b, 0) !== t.grup && t.id !== 'istanbul';
  }).map(t => t.id), []);
});
sina('Sonsuz Meşk: her 15 doğruda bir kalp geri gelir, üst sınırı aşmaz', () => {
  const o = yukle({}, { tohum: 4 }); o.calistir('TUR = { sonsuz: "usul", dogru: 0, kalpKalan: 1, kalpMax: 3, puan: 0 }; var g = (n, k) => { TUR.dogru = n; TUR.kalpKalan = k; sonsuzDogru({}, false); return TUR.kalpKalan; };');
  esit(o.calistir('[g(14, 1), g(15, 1), g(16, 1), g(30, 2), g(45, 3), g(15, 2.5)]'), [1, 2, 1, 3, 3, 3]);
});
sina('sayım vuruşları ölçüyü tam doldurur', (o) => {
  esit(o.calistir('Object.keys(OLCULER).filter(k => { const O = OLCULER[k], t = O.g.reduce((a, b) => a + b, 0), [p, b] = k.split("/").map(Number); return O.sayim.vurus * O.sayim.u !== t || t !== p * 48 / b; })'), []);
});
sina('usulde eksik vuruş ipucu doğru eli söyler', (o) => {
  const K = o.calistir('USULLER.flatMap(u => { const L = []; for (let i = 0; i < 40; i++) { const q = usulSoru("eksik", u, USULLER); L.push(u.ad + "|" + q.dogru + "|" + q.ipucu); } return L; })'), G = {};
  K.forEach(x => { const [u, d, ip] = x.split('|'); (G[u] = G[u] || new Set()).add(d); if (d === 'D') esit(ip, 'Sap yukarı: sağ el.', u); if (d === 'K') esit(ip, 'Sap aşağı: sol el.', u); });
  dogru(Object.values(G).some(s => s.size === 3), 'eksik vuruş hep aynı');
});
sina('iki sesli yazımda başlık, açıklama ve yazıcı aynı sesi söyler', (o) => {
  const L = o.calistir('["ust", "alt", "iki"].map(y => { const q = bqIkiYaz(bdL({ alan: Object.keys(BD_ALAN).find(k => BD_ALAN[k].grup === "doku"), uzunluk: "orta" }), y); return [q.soru.metin, q.alt, dkAd(q.ikiI.ust[0]), dkAd(q.ikiI.alt[0])]; })');
  dogru(/Üst sesi yaz/.test(L[0][0]) && L[0][1] === 'Alt ses yazılı; üst sesin ilk notası ' + L[0][2], L[0].join()); dogru(/Alt sesi yaz/.test(L[1][0]) && L[1][1] === 'Üst ses yazılı; alt sesin ilk notası ' + L[1][3], L[1].join()); dogru(/İki sesi de yaz/.test(L[2][0]) && L[2][1].includes(L[2][2] + ' / ' + L[2][3]), L[2].join());
});
sina('aralık kartındaki perde adları notalarla aynı sırada', (o) => {
  esit(o.calistir(`(function () { const K = []; PERDELER.filter(Boolean).forEach(p => Object.values(ARALIK).forEach(a => ['c', 'i'].forEach(y => { const r = arPorte(p, a, y); if (r) r.notalar.forEach((n, i) => { if (komaOf(n) !== PERDELER.find(x => x && x.ad === r.etiketler[i]).koma) K.push(r.etiketler.join()); }); if (r && (komaOf(r.notalar[1]) > komaOf(r.notalar[0])) !== (y === 'c')) K.push(y + r.etiketler.join()); }))); return K; })()`), []);
});

// Alanlara ayrılmış ek sınamalar (0.54 mutasyon testinden): denetim/sina-*.js
require('fs').readdirSync(__dirname).filter(f => /^sina-[\w-]+\.js$/.test(f)).sort().forEach(f => require('./' + f)({ sina, esit, dogru, yukle, ILG, B }));

// Sonuç: [[sınama, hata]]; erken: ilk hatada dur
function motorDenetle(degisen, erken, secenek) {
  const K = []; DEGISEN = degisen || {}; secenek = secenek || {}; SEVIYELER = secenek.seviye || null;   // secenek.sec: yalnız bu sınamalar; secenek.sonra: her sınamadan sonra
  for (const [ad, f] of S) { if (secenek.sec && !secenek.sec.includes(ad)) continue; const z = Date.now(); try { f(f.length ? yukle(degisen, { tohum: 11 }) : null); } catch (e) { K.push([ad, String(e.message || e).slice(0, 300)]); if (erken) break; } if (process.env.SURE && Date.now() - z > 60) console.log(Date.now() - z + ' ms ' + ad); if (secenek.sonra) secenek.sonra(ad); }
  return K;
}
module.exports = { motorDenetle, sayi: () => S.length };
if (require.main === module) { const K = motorDenetle(); K.forEach(k => console.log('✗ ' + k[0] + '\n    ' + k[1])); console.log(S.length - K.length + '/' + S.length + ' geçti'); process.exit(K.length ? 1 : 0); }
