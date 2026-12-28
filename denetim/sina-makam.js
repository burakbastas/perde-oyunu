// Makam alanının ek sınamaları (0.54 mutasyon testi): yanlış cevap kartları, makam kartları, asma karar ve geçki yardımcıları.
// Beklenen değerler bilgi.js'teki altın tablodan ya da kuraldan hesaplanır; uygulamanın çıktısından kopyalanmaz.
'use strict';
module.exports = ({ sina, esit, dogru, yukle, ILG, B }) => {
  const J = JSON.stringify, M = Object.values(B.makam), mod = k => ((k % 53) + 53) % 53;
  const ISARET_AD = { '-k': 'koma bemolü', '-bk': 'bakiye bemolü', '-km': 'küçük mücenneb bemolü', '+k': 'koma diyezi', '+bk': 'bakiye diyezi', '+km': 'küçük mücenneb diyezi' };
  const donanim = m => m.id === 'buselik' ? 'yazılmaz' : m.donanim.map(x => { const r = x.match(/^(\D+?)([+-].*)$/); return r[1] + ' ' + ISARET_AD[r[2]]; }).sort().join(', ') || 'yok';
  const cesniYeri = (c, y) => B.cesni[c].ad + ' (' + y + ')';
  const bilgi = m => ({ 'Karar': m.karar, 'Güçlü': m.guclu, 'Alt çeşni': cesniYeri(m.alt, m.altYer), 'Üst çeşni': cesniYeri(m.ust, m.ustYer), 'Donanım': donanim(m), 'Seyir': m.seyir });
  const sirala = t => t.split(', ').sort().join(', ');

  // ---------- Yanlış cevap kartları ----------
  sina('yanlış kartı: iki makamın farkı ve ortak yönleri bütün çiftlerde altın tabloya uyar', (o) => {
    const L = o.calistir('Object.values(MAKAM).flatMap(a => Object.values(MAKAM).filter(b => b !== a).map(b => [a.id, b.id, hkMakamFark(a, b)]))');
    esit(L.length, M.length * (M.length - 1));
    L.forEach(([a, b, F]) => {
      const A = bilgi(B.makam[a]), C = bilgi(B.makam[b]), K = Object.keys(A), ad = a + ' / ' + b;
      esit(F.fark.map(x => [x[0], sirala(x[1]), sirala(x[2])]), K.filter(k => A[k] !== C[k]).map(k => [k, A[k], C[k]]), 'fark ' + ad);
      esit(F.ayni.map(x => x[0]), K.filter(k => A[k] === C[k]), 'ortak ' + ad);
    });
  });
  const KUR = 'var __P = [], __p0 = porteSVG; porteSVG = function (s) { __P.push(s); return __p0(s); }; var __sinif = (e, c) => e.querySelectorAll("." + c).map(x => x.textContent);';
  sina('yanlış kartı: makam karşılaştırmasında yalnız öteki makamda olmayan sesler renkli, etiketler doğru makamın', (o) => {
    o.calistir(KUR);
    [['rast', 'nikriz'], ['ussak', 'karcigar'], ['hicaz', 'huseyni'], ['mahur', 'rast'], ['evcara', 'evic'], ['huseyni', 'muhayyer']].forEach(([a, b]) => [true, false].forEach(secim => {
      const r = o.calistir(`(function () { __P = []; const e = hkMakamKarti(MAKAM.${a}, MAKAM.${b}, ${secim}); return { et: __sinif(e, 'hkEtiket'), P: __P.map(s => s.notalar.map(n => [komaOf(n), n.renk || null])), not: __sinif(e, 'hkNot'), fark: e.querySelectorAll('.hkFark').map(f => f.children.map(x => x.textContent)) }; })()`);
      const A = B.makam[a], C = B.makam[b], boya = (x, y, renk) => x.komalar.map(k => [k, y.komalar.some(j => mod(j) === mod(k)) ? null : renk]), ad = a + '/' + b + ' ' + secim;
      esit(r.et, secim ? [A.ad + ' · doğru', C.ad + ' · senin seçimin'] : [A.ad, C.ad], ad);
      esit(r.P, [boya(A, C, secim ? 'var(--dogru)' : 'var(--kobalt)'), boya(C, A, secim ? 'var(--yanlis)' : 'var(--vurgu)')], ad);
      const X = bilgi(A), Y = bilgi(C), f = Object.keys(X).filter(k => X[k] !== Y[k]), ay = Object.keys(X).filter(k => X[k] === Y[k]);
      esit(r.fark.length, 1, ad); esit(r.fark[0].slice(0, 3), ['', A.ad, C.ad]); esit(r.fark[0].slice(3).filter((_, i) => i % 3 === 0), f, ad); esit(r.fark[0].slice(3).filter((_, i) => i % 3 === 1).map(sirala), f.map(k => X[k]), ad); esit(r.fark[0].slice(3).filter((_, i) => i % 3 === 2).map(sirala), f.map(k => Y[k]), ad);
      esit(r.not, ay.length ? ['İkisinde de aynı: ' + ay.join(', ').toLocaleLowerCase('tr') + '.'] : [], ad);
    }));
  });
  sina('yanlış kartı: karar ve güçlü sorusunda dizide doğru perde yeşil, seçilen kırmızı ve sırası doğru', (o) => {
    o.calistir(KUR);
    M.forEach(m => [['karar', 'karar'], ['guclu', 'güçlü']].forEach(([yon, ad]) => ['Rast', 'Çargâh', 'Muhayyer', 'Evç'].filter(p => p !== m[yon]).forEach(sec => {
      const r = o.calistir(`(function () { __P = []; const e = hkMakamPerdeKarti(MAKAM.${m.id}, ${J(m[yon])}, ${J(sec)}, ${J(ad)}); return { bas: __sinif(e, 'hkBas'), not: __sinif(e, 'hkNot'), et: __P[0].etiketler, renk: __P[0].notalar.map(n => n.renk || null), k: __P[0].notalar.map(komaOf) }; })()`);
      const d = m.komalar.indexOf(B.perde[m[yon]].k), s = m.komalar.indexOf(B.perde[sec].k), t = m.id + ' ' + yon + ' ' + sec; dogru(d >= 0, t);
      esit(r.bas, [m.ad + ' dizisi']); esit(r.k, m.komalar, t);
      esit(r.et, m.komalar.map((_, i) => i === d ? ad : i === s ? 'seçimin' : ''), t); esit(r.renk, m.komalar.map((_, i) => i === d ? 'var(--dogru)' : i === s ? 'var(--yanlis)' : null), t);
      esit(r.not, [s < 0 ? sec + ' perdesi bu dizide yok.' : sec + ' dizinin ' + (s + 1) + '. sesi, ' + ad + ' ise ' + (d + 1) + '. sesi (' + m[yon] + ').'], t);
    })));
    esit(o.calistir('hkMakamPerdeKarti(MAKAM.rast, "Hisar", "Neva", "güçlü")'), null, 'doğru perde dizide değilse kart yok');
  });
  sina('yanlış kartı: hangi makam sorusunda hangi kart çıkar', (o) => {
    const b = (veri, sec) => o.calistir(`(function () { const k = hataKartiUret(${J(veri)}, ${J(sec)}); return k && [k.anahtar, k.satir().replace(/<[^>]+>/g, '')]; })()`);
    esit(b({ oge: 'm:rast', yon: 'dizi', dogru: 'rast' }, 'ussak'), ['mk:rast|ussak', '⚖️ Rast · sen Uşşak dedin']);
    esit(b({ oge: 'm:rast', yon: 'guclu', dogru: 'Neva' }, 'Çargâh'), ['mp:rast:guclu', '🧭 Rast: güçlü Neva · sen Çargâh dedin']);
    esit(b({ oge: 'm:rast', yon: 'karar', dogru: 'y0:Rast' }, 'y2:Neva'), ['mp:rast:karar', '🧭 Rast: karar Rast · sen Neva dedin'], 'şık numarası ayıklanır');
    esit(b({ oge: 'm:neva', yon: 'dizi', dogru: 'y0:Evç', kartMakam: ['neva', 'ussak'] }, 'y1:Acem'), ['mk:neva|ussak', '⚖️ Neva ile Uşşak']);
    esit(b({ oge: 'm:neva', yon: 'dizi', kartMakam: ['neva', 'ussak'] }, null), ['mk:neva|ussak', '⚖️ Neva ile Uşşak'], 'şıksız soruda da');
    [[{ oge: 'm:rast', yon: 'karar', dogru: 'Irak' }, 'Neva', 'yeden sorusunda karar kartı çıkmaz'], [{ oge: 'm:rast', yon: 'seyir', dogru: 'Segâh' }, 'Neva', 'asma karar'], [{ oge: 'm:rast', yon: 'guclu', dogru: 'Neva' }, 'yok', 'bilinmeyen perde'],
      [{ oge: 'm:rast', yon: 'dizi', dogru: 'rast' }, 'constructor', 'makam olmayan ad'], [{ oge: 'm:rast', yon: 'dizi', dogru: 'rast' }, 'rast', 'aynı şık'], [{ oge: 'm:rast', yon: 'guclu', dogru: 'Neva' }, null, 'seçimsiz'], [{ oge: 'm:yok', yon: 'guclu', dogru: 'Neva' }, 'Rast', 'olmayan makam'],
      [{ oge: 'u:semai', dogru: 'a' }, 'b', 'usul'], [{ dogru: 'a' }, 'b', 'öğesiz'], [{ oge: 'p:yok', dogru: 'a' }, 'b', 'olmayan perde'], [{ oge: 'k:yok', dogru: 'a' }, 'b', 'olmayan aralık']].forEach(([v, s, ad]) => esit(b(v, s), null, ad));
    const et = (veri, sec) => o.calistir(`hataKartiUret(${J(veri)}, ${J(sec)}).kart().querySelectorAll('.hkEtiket').map(x => x.textContent)`);
    esit([et({ oge: 'm:rast', yon: 'dizi', dogru: 'rast' }, 'ussak'), et({ oge: 'm:neva', kartMakam: ['neva', 'ussak'] }, 'x')], [['Rast · doğru', 'Uşşak · senin seçimin'], ['Neva', 'Uşşak']], 'karşılaştırma sorusunda kimse yanlış sayılmaz');
    esit(o.uyarilar, []);
  });
  sina('yanlış kartı: perde merdiveni doğru iki tam perde arasında, renkler ve koma sayıları doğru', (o) => {
    const T = B.PERDE.filter(p => p.tam), arasi = p => { const a = T.filter(t => t.k <= p.k).pop(), u = T.find(t => t.k > p.k); return u ? [a, u] : [T[T.length - 2], a]; };   // en tiz tam perde: altındaki merdiven
    const L = o.calistir(`PERDELER.filter(Boolean).flatMap((p, i, A) => [A[i - 1], A[i + 1], A[i + 9], p, null].filter(s => s !== undefined).map(s => { const e = hkPerdeKarti(p, s); return [p.ad, s && s.ad, e && { bas: __s(e, 'hkBas'), k: e.querySelectorAll('.hkSatir').map(x => [x.className, x.children[0].textContent, x.children[1].children[0].textContent, x.children[2].textContent]),
      boya: e.querySelectorAll('circle').filter(c => /^hk/.test(c.getAttribute('class'))).map(c => [c.getAttribute('class'), +c.getAttribute('cx')]) }]; }))`.replace(/__s\(e, 'hkBas'\)/, "e.querySelectorAll('.hkBas').map(x => x.textContent)"));
    dogru(L.length > 180); dogru(L.every(x => x[2]), 'kartsız perde yok');
    L.forEach(([pa, sa, e]) => {
      const p = B.perde[pa], s = sa && sa !== pa ? B.perde[sa] : null, r = arasi(p), t = pa + ' / ' + sa;
      if (!r) { esit(e, null, t); return; }
      const [a, u] = r, x = k => 86 + (300 - 26 - 86) * (k - a.k) / (u.k - a.k), ic = q => q && q.k > a.k && q.k < u.k, ayni = s && arasi(s) && arasi(s)[0] === a, say = q => q.k === a.k ? '0' : '+' + (q.k - a.k);
      esit(e.bas, [a.ad + ' → ' + u.ad + ' merdiveni'], t);
      esit(e.k, [['hkSatir d', say(p), pa, 'doğru']].concat(s ? [['hkSatir y', ayni ? say(s) : '✕', sa, 'senin seçimin']] : []), t);
      esit(e.boya.map(([c, y]) => [c, Math.round(y)]).sort(), [ic(p) && ['hkDogru', Math.round(x(p.k))], ic(s) && ['hkYanlis', Math.round(x(s.k))]].filter(Boolean), t);
    });
    esit(o.calistir('[["Segâh", "Kürdi"], ["Rast", "Neva"]].map(x => hataKartiUret({ oge: PERDE[x[0]].oge }, PERDE[x[1]].id).satir().replace(/<[^>]+>/g, ""))'), ['🪜 Segâh = Dügâh +8 · sen Kürdi dedin', '🪜 Rast · sen Neva dedin']);
    esit(o.calistir('[hataKartiUret({ oge: PERDE.Rast.oge, kartPerde: "Segâh" }).satir(), hataKartiUret({ oge: PERDE["Segâh"].oge }, PERDE["Segâh"].id).satir()].map(x => x.replace(/<[^>]+>/g, ""))'), ['🪜 Segâh = Dügâh +8', '🪜 Segâh = Dügâh +8']);
  });
  sina('yanlış kartı: aralık kartında ad, koma, harf ve iki işaret; sorulan yüz vurgulu', (o) => {
    const oku = kod => o.calistir(`(function () { const e = ${kod}; return e && { et: e.querySelectorAll('.hkEtiket').map(x => x.textContent), g: e.querySelectorAll('.hkIzgara').map(g => [g.className, g.children.map(c => [c.className, c.children[0].textContent, c.children[1].textContent])]) }; })()`);
    const YUZ = ['ad', 'koma', 'harf', 'diyez', 'bemol'], BAS = ['Ad', 'Koma', 'Harf', 'Diyez', 'Bemol'];
    const satir = (a, vur) => { const I = a.ad === 'Artık İkili' ? null : B.ISARET[a.ad]; return YUZ.map((y, i) => [y === vur ? 'vur' : '', BAS[i], [a.ad, a.k.replace(/ /g, ''), a.kod.replace(/ /g, ''), I ? String.fromCodePoint(I[0]) : '–', I ? String.fromCodePoint(I[1]) : '–'][i]]); };
    const duz = r => r.g.map(([c, L]) => [c.trim(), L.map(x => [x[0] || '', x[1], x[2].replace(/ /g, '').replace('Artıkİkili', 'Artık İkili').replace('KüçükMücenneb', 'Küçük Mücenneb').replace('BüyükMücenneb', 'Büyük Mücenneb')])]);
    B.ARALIK.forEach((a, i) => { YUZ.forEach(y => {
      let r = oku(`hkKomaKarti(KM_VERI[${i}], '${y}', null)`); esit(r.et, [a.ad]); esit(duz(r), [['hkIzgara', satir(a, y)]], a.ad + ' ' + y);
      const b = B.ARALIK[(i + 1) % 6]; r = oku(`hkKomaKarti(KM_VERI[${i}], '${y}', { v: KM_VERI[${(i + 1) % 6}] })`); esit(r.et, [a.ad, 'Senin seçimin: ' + b.ad]); esit(duz(r), [['hkIzgara', satir(a, y)], ['hkIzgara yan', satir(b, y)]], a.ad + ' ' + y);
    }); });
    // aynı aralığın ters yönlü işareti seçildiyse iki kart da kalır, seçilen yön vurgulanır; aynı aralık yönsüzse seçim gösterilmez
    esit([oku("hkKomaKarti(KM_VERI[1], 'diyez', { v: KM_VERI[1], yon: '-' })"), oku("hkKomaKarti(KM_VERI[1], 'bemol', { v: KM_VERI[1], yon: '+' })")].map(r => duz(r).map(x => x[1].find(y => y[0] === 'vur')[1])), [['Diyez', 'Bemol'], ['Bemol', 'Diyez']]);
    esit(oku("hkKomaKarti(KM_VERI[1], 'ad', { v: KM_VERI[1] })").et, ['Bakiye']);
    const s = (v, x) => o.calistir(`hataKartiUret(${J(v)}, ${J(x)}).satir().replace(/<[^>]+>/g, '')`), oge = o.calistir('KM_VERI[1].oge');
    esit([s({ oge, kmKart: { yuz: 'koma', tur: 'koma' } }, '9'), s({ oge, kmKart: { yuz: 'diyez', tur: 'sembol' } }, 'Bakiye-'), s({ oge, kmKart: { yuz: 'ad', tur: 'ad' } }, 'Bakiye'), s({ oge }, 'x')],
      ['📏 Bakiye = 4 koma · harf B · sen Tanini dedin', '📏 Bakiye = 4 koma · harf B · sen Bakiye dedin', '📏 Bakiye = 4 koma · harf B', '📏 Bakiye = 4 koma · harf B']);
  });
  sina('yanlış kartı: ilk hatada açık kart, ikincide tek satır; finalde sona kalır ve yinelenmez', (o) => {
    o.calistir('var v = { oge: "m:rast", yon: "guclu", dogru: "Neva" }, w = { oge: "m:rast", yon: "dizi", dogru: "rast" }; var dene = (tip, L) => { TUR = { tip: tip }; return L.map(([v, s, ek]) => { const ic = h("div"); const r = yanlisKarti(ic, v, Object.assign({ secilen: s }, ek)); return [r === true, ic.children.map(c => c.className)]; }); };');
    const KART = 'hkKart hkMakam';
    esit(o.calistir('dene("seviye", [[v, "Rast"], [v, "Segâh"], [w, "ussak", { tekrarEklendi: true }], [{ oge: null }, "x"]])'), [[true, [KART]], [false, ['hkKucuk']], [true, [KART, 'hkNot']], [false, []]]);
    esit(o.calistir('["deneme", "ortak"].map(t => dene(t, [[v, "Rast"]])[0][1].length)'), [0, 0]);
    esit(o.calistir('TUR = null; yanlisKarti(h("div"), v, { secilen: "Rast" }) === undefined'), true, 'tur yokken');
    esit(o.calistir('dene("seviye", [[{ oge: PERDE["Tiz Çargâh"].oge }, PERDE.Rast.id]])'), [[true, ['hkKart']]], 'en tiz perdede altındaki merdiven gösterilir (0.55)');
    // tek satırın düğmesi kartı açar
    esit(o.calistir('dene("tekrar", [[v, "Rast"]]); var ic = h("div"); yanlisKarti(ic, v, { secilen: "Rast" }); var once = ic.children[0].className; ic.querySelectorAll("button")[0].click(); [once, ic.children.map(c => c.className)]'), ['hkKucuk', [KART]]);
    esit(o.calistir('[dene("boss", [[v, "Rast"], [v, "Segâh"], [w, "ussak"]]).map(x => x[1].length), hataKartlariBolumu(TUR)].map((x, i) => i ? [x.children[0].textContent, x.children.length - 1] : x)'), [[0, 0, 0], ['🔍 Hatalarını gözden geçir (2)', 2]]);
    esit(o.calistir('[hataKartlariBolumu(null), hataKartlariBolumu({}), hataKartlariBolumu({ hataKartlari: [] }), hataKartlariBolumu({ hataKartlari: [{ anahtar: "a", kart: () => null }] })]'), [null, null, null, null]);
  });

  // ---------- Makam, asma karar ve geçki ----------
  const adlar = m => m.komalar.map(k => B.komadan[k].ad);
  const URET = 'var __hepsi = (d, n) => gercekUniteler(d).flatMap(u => u.seviyeler.filter(s => s.tip !== "sonsuz").flatMap(s => s.uret(n)));';
  sina('makam: dizme sorusunda taş sayısı cevap kadar, taşlar birbirinden farklı ve cevabın hepsi havuzda', (o) => {
    o.calistir(URET);
    const L = o.calistir('["makam", "cesni"].filter(d => DAL_SIRA.includes(d)).flatMap(d => __hepsi(d, 12)).concat(...Array(6).fill(0).map(() => SEVIYE["db2-rast"].uret(10))).filter(q => q.tip === "dizi" && !q.dizi.acik).map(q => [q.alt, q.dizi.uzunluk, q.dizi.beklenen, q.dizi.havuz.map(x => x.key), !!q.dizi.tekrarli])');
    dogru(L.length > 60, 'soru az: ' + L.length);
    L.forEach(([alt, n, bek, hv, tek]) => { esit(n, bek.length, alt); dogru(bek.every(k => hv.includes(k)), alt + ' cevap havuzda yok'); if (!tek) { esit(new Set(hv).size, hv.length, alt + ' yinelenen taş ' + hv); dogru(hv.length > n, alt + ' çeldiricisiz'); } });
  });
  sina('makam: diziyi yazma sorusunda yalnız ilk ses verilir, o da karardır', (o) => {
    o.calistir('Object.values(MAKAM).map(m => makamSoru("diziYaz", m, MAKAMLAR)).map(q => [q.soru.metin, q.yer.slotlar.map(s => s.sabit ? komaOf(s.sabit) : null), q.yer.beklenen.map(komaOf)])').forEach(([ad, S, bek]) => {
      const m = M.find(x => x.ad === ad); esit(S, m.komalar.map((k, i) => i ? null : B.perde[m.karar].k), ad); esit(bek, m.komalar, ad); });
  });
  sina('makam: ders portesinde karar ve güçlü yazıları kendi perdelerinin altında', (o) => {
    M.forEach(m => {
      const [et, vurgu] = o.calistir(`(p => [p.etiketler, p.notalar.map(n => !!n.renk)])(makamDiziPorte(MAKAM.${m.id}))`), g = m.komalar.indexOf(B.perde[m.guclu].k);
      esit(et, m.komalar.map((_, i) => i === 0 ? 'karar' : i === g ? 'güçlü' : ''), m.id); esit(vurgu, m.komalar.map((_, i) => i === g), m.id);
    });
  });
  sina('asma karar: ders portesinde her durağın adı ve rengi kendi perdesinde, pest duraklar başa eklenir', (o) => {
    Object.keys(B.asma).forEach(id => {
      const m = B.makam[id], A = B.asma[id].map(a => B.perde[a.perde].k), k0 = m.komalar[0], k = A.filter(x => x < k0).sort((a, b) => a - b).concat(m.komalar);
      const et = k.map(x => x === k0 ? 'karar' : x === B.perde[m.guclu].k ? 'güçlü' : A.includes(x) ? 'asma' : '');
      esit(o.calistir(`(p => [p.notalar.map(komaOf), p.etiketler, p.notalar.map(n => n.renk || null)])(asmaPorte(MAKAM.${id}))`), [k, et, et.map(e => e === 'asma' ? 'var(--kobalt)' : e === 'güçlü' ? 'var(--vurgu)' : null)], id);
    });
  });
  sina('Zirgüleli Hicaz’ın göçürülmüşleri: sınıflamada dört ayrı karar perdesi', (o) => {
    o.calistir('Array(60).fill(0).map(() => mkKararSinifSorusu()).map(q => [q.sinif.kutular.map(k => k.key), q.sinif.ogeler.map(x => [x.key, x.dogru])])').forEach(([K, L]) => {
      esit([K.length, new Set(K).size, L.length], [4, 4, 4]); L.forEach(([id, d]) => { esit(d, B.makam[id].karar, id); dogru(K.includes(d)); }); });
  });
  sina('Rast tadımlığı: açıklamalar ve ders kartı Rast’ın perdelerini doğru sayar', (o) => {
    const R = adlar(B.makam.rast), DIZI = 'Rast beşlisi (' + R.slice(0, 5).join(' – ') + ') ve Rast dörtlüsü (' + R.slice(4).join(' – ') + ')';
    const [A, kart] = o.calistir('(t => [SEVIYE["db2-rast"].uret(10).map(q => t(q.aciklama)), t(SEVIYE["db2-rast"].kartlar()[0].metin)])(x => x.replace(/<[^>]+>/g, ""))');
    esit(A.length, 10); esit([A[1], A[3], A[8]], ['Rast beşlisi: ' + R.slice(0, 5).join(' – ') + '.', 'Rast makamının dizisi: ' + DIZI + '.', 'Rast makamının dizisi: ' + DIZI + '.']); dogru(A[9].startsWith('Rast makamının dizisi: ' + DIZI));
    dogru(kart.includes('dizisi: ' + R.join(' – ') + '.'), kart);
  });
  sina('göçürme: “kaçıncı ses hangi perde olur” sorusunda bütün sesler sorulur', (o) => {
    const L = o.calistir('Array(150).fill(0).map(() => gocurmeSorusu("makam", "perde", false)).map(q => (q.alt.match(/\\d(?=\\.)/) || [])[0])');
    esit([...new Set(L)].sort(), ['2', '3', '4', '5', '6', '7', '8']);
  });
  sina('geçki ezgisi: kararı değişen çiftte ilk yarı kendi kararında, sonu yeni kararda uzun sesle biter', (o) => {
    const L = o.calistir('GK_GOREV_YON.concat(GK_KIMLIK_YON).flatMap(x => [2, 3, 4, 5].map(k => [x.a, x.b, k, (M => [M.k, M.olculer.map(O => [komaOf(O[O.length - 1].n), O[O.length - 1].d])])(gkEzgi(x, k))]))');
    L.forEach(([a, b, k, [K, son]]) => {
      const A = B.makam[a], C = B.makam[b], t = a + '>' + b + ' ' + k, kar = m => [B.perde[m.karar].k, 2];
      esit(son[5], kar(C), t); esit(K, A.karar !== C.karar ? 4 : k, t); if (A.karar !== C.karar) esit(son[2], kar(A), t + ' ilk yarı');
      son.forEach(([x, d], i) => { if (d === 1) dogru(x !== B.perde[(i + 1 < K ? A : C).guclu].k, t + ' ' + (i + 1) + '. ölçü kısa sesle güçlüde bitiyor'); });
    });
  });
  sina('geçki dersi: her çiftin başlığı ve gelen sesleri doğru; notada ölçü numaraları yazılı', (o) => {
    const t = o.calistir('UNITE.mk11.ders().map(c => c.metin).join("\\n")').split(/<br>|<p>|<\/p>/).map(x => x.replace(/<[^>]+>/g, ''));
    const yeni = (a, b) => [...new Set(B.makam[b].komalar.filter(k => !B.makam[a].komalar.some(j => mod(j) === mod(k))).map(k => B.komadan[k].ad))].join(', ');
    [['ussak', 'karcigar', 'Uşşak’tan Karcığar’a'], ['rast', 'suzinak', 'Rast’tan Sûzinâk’a'], ['ussak', 'kurdi', 'Uşşak’tan Kürdi’ye'], ['ussak', 'humayun', 'Uşşak’tan Hümayun’a'], ['huseyni', 'uzzal', 'Hüseyni’den Uzzal’a'], ['rast', 'nikriz', 'Rast’tan Nikriz’e']]
      .forEach(([a, b, ad]) => dogru(t.includes(ad + ': ' + yeni(a, b)), ad + ': ' + yeni(a, b)));
    ['olcu', 'guclu'].forEach(tip => esit(o.calistir(`gkSorusu('${tip}', ${tip === 'olcu' ? 'GK_KIMLIK_YON' : 'GK_GOREV_YON.filter(x => MAKAM[x.a].karar === MAKAM[x.b].karar)'}).soru.svg().querySelectorAll('text').map(x => x.textContent).filter(x => /^[1-6]$/.test(x)).join('')`), '123456', tip));
  });

  sina('farkı bul (dörtlü-beşli, makam) ve seyir sorularında hep dört ayrı şık vardır', (o) => {
    const L = o.calistir('[() => dbFarkSorusu(D_TEMEL.concat(B_TEMEL)), () => dbFarkSorusu(D_TEMEL), () => dbFarkSorusu(C_ILERI.concat(B_TEMEL)), () => mkFarkSorusu(MK_TUM12), () => mkSesFarkiSorusu([["nikriz", "rast"]]), () => akPerdeSorusu(AK_TUM), () => akMakamSorusu(AK_TUM), () => akCesniSorusu(AK_TUM), () => skBolge(MK_TUM12), () => skDurak(MK_TUM12), () => skCizgiPerde(MK_TUM12), () => mkGocmusSorusu(), () => mkKimlikYeniSorusu(makamlar(MK_YENI7)), () => mkBolumMakamSorusu(MK_BOLUMLU4, MK_BOLUM8), () => mkBolumPorteSorusu(MK_BOLUMLU4, MK_BOLUM8)].map(f => Array(60).fill(0).map(() => new Set(f().siklar.map(x => x.metin)).size))');
    L.forEach((x, i) => esit([...new Set(x)], [4], i + '. tür'));
  });
  sina('ahenk klavyesinde verilen tuş Rast’ın duyulduğu sestir', (o) => {
    const Y = { Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 };
    o.calistir('Array(60).fill(0).map(() => ahHesapTus()).map(q => [q.soru.metin.split(": ")[0], q.klavye.verilen])').forEach(([ad, V]) => {
      const a = Object.values(B.ahenk).find(x => x.ad === ad); dogru(a, ad); esit(V.map(v => [v.etiket, ((v.y % 12) + 12) % 12]), [['Rast', Y[a.rast]]], ad); });
  });

  sina('geçki notası: ezgi iki ses arasında takılmaz, her nota kendi ölçüsünün içinde ve iki satır aynı yerde biter', (o) => {
    const L = o.calistir('GK_GOREV_YON.concat(GK_KIMLIK_YON).flatMap(x => [2, 3, 4, 5].map(k => { const M = gkEzgi(x, k), Y = gkYerlesim(M); return [x.a + ">" + x.b, M.olculer.map(O => O.map(e => komaOf(e.n))), Y.W, Y.don.length, Y.satir.map((s, i) => [s.cizgi, s.no.map(n => n[1]), Y.kol.filter(c => c.satir === i).map(c => c.x)])]; }))');
    L.forEach(([ad, O, W, don, S]) => {
      O.forEach(x => { for (let i = 3; i < x.length; i++) dogru(!(x[i] === x[i - 2] && x[i - 1] === x[i - 3]), ad + ' gidip gelme: ' + x); });
      esit(S.flatMap(s => s[1]), [1, 2, 3, 4, 5, 6], ad); dogru(Math.abs(S[0][0][2] - S[1][0][2]) < 0.01 && S[0][0][2] <= W, ad + ' satır sonu');
      S.forEach(([cizgi, , X], i) => { let n = 0; [0, 1, 2].forEach(j => O[i * 3 + j].forEach(() => { const x = X[n++], bas = j ? cizgi[j - 1] : 50 + don * 12, son = cizgi[j]; dogru(x > bas + 4 && x < son - 4, ad + ' nota ölçüsünün dışında: ' + [x, bas, son]); }));
        for (let k = 1; k < X.length; k++) dogru(X[k] - X[k - 1] > 15, ad + ' notalar üst üste'); });
    });
  });
  sina('makam: porteye yazılacak her ses yazma alanının içinde; tek yere dokunulan soruda tek seçim yapılır', (o) => {
    o.calistir(URET);
    const Q = o.calistir('__hepsi("makam", 10).concat(__hepsi("gocurme", 4), SEVIYE["db2-rast"].uret(10)).map(q => q.tip === "yer" ? [q.alt, q.yer.smin || null, q.yer.smax || null, q.yer.beklenen.map(adim)] : q.dokun && q.dokun.hedef ? [q.alt, q.dokun.coklu, q.dokun.hedef.length] : null).filter(Boolean)');
    dogru(Q.filter(x => x.length === 4).length > 60 && Q.filter(x => x.length === 3).length > 15, 'soru az');
    Q.forEach(x => { if (x.length === 3) esit(x.slice(1), [false, 1], x[0]); else dogru(x[3].every(a => (!x[1] || a >= x[1]) && (!x[2] || a <= x[2])), x[0] + ' ' + x.slice(1)); });
  });

  sina('bölümlerden makam: bölümlerde adı geçen tek dizili makam şıkta, adı geçmeyen tek dizili makam şıkta değil', (o) => {
    const BOL = Object.keys(B.bolum);
    o.calistir('Array(150).fill(0).map(() => mkBolumMakamSorusu(MK_BOLUM8.concat(["sedaraban", "suzidil", "evcara"]), MK_BOLUM8.concat(["sedaraban", "suzidil", "evcara"]))).map(q => [q.soru.metin, q.siklar.map(x => x.metin), q.dogruMetin])').forEach(([metin, S, d]) => {
      const adli = M.filter(m => !BOL.includes(m.ad) && m.ad !== d && metin.includes(m.ad + ' dizisi')).map(m => m.ad), tekli = S.filter(x => !BOL.includes(x));
      dogru(tekli.every(x => adli.includes(x)), d + ' ilgisiz şık: ' + tekli); esit(tekli.length, adli.length ? 1 : 0, d + ' ' + S);
    });
  });

  sina('yarım ses sayma sorusu klavyenin her yerinden başlar, işaretli iki tuşun arası cevap kadardır', (o) => {
    const L = o.calistir('var __k0 = klavye, __V = null; klavye = c => { __V = c.verilen.map(v => v.y); return __k0(c); }; Array(120).fill(0).map(() => { const q = ysKacSorusu(); q.soru.svg(); return [__V, q.dogru]; })');
    L.forEach(([[a, b], d]) => esit(d, 'n' + (b - a))); dogru(new Set(L.map(x => x[0][0])).size > 8, 'hep aynı tuştan başlıyor');
  });

  sina('aynı dizili makamlar: açıklama yalnız gerçekten aynı sesleri kullananları sayar, ikizler şıklarda öne alınır', (o) => {
    const H = ['ussak', 'huseyni', 'muhayyer', 'karcigar', 'rast', 'kurdi'], Y = ['beyati', 'neva', 'tahir'];
    o.calistir(`Array(80).fill(0).map(() => mkIkizSorusu(${J(Y)}, ${J(H)})).map(q => [q.dogru, q.siklar.map(x => x.key), q.aciklama.replace(/<br>/g, '\\n').replace(/<[^>]+>/g, '')])`).forEach(([d, S, ac]) => {
      const m = B.makam[d], ikiz = H.concat(Y).filter(x => x !== d && J(B.makam[x].komalar) === J(m.komalar));
      const r = ac.match(/kullananlar: (.*)\.$/); esit((r ? r[1].split(/\), /).map(x => x.replace(/ \(.*/, '')) : []).sort(), ikiz.map(x => B.makam[x].ad).sort(), d);
      esit(S.filter(x => ikiz.includes(x)).length, Math.min(3, ikiz.length), d + ' ' + S); esit(S.length, 4);
    });
  });
  sina('asma kararda çeşni: durulan perdenin adını taşıyan çeşni cevap değilse hep şıktadır', (o) => {
    const AD = ['cargah', 'buselik', 'kurdi', 'rast', 'huseyni', 'hicaz', 'segah', 'huzzam', 'nikriz'].map(x => B.cesni['b-' + x]), kisa = c => c.ad.replace(/ (Dörtlüsü|Beşlisi)$/, '');
    let n = 0; o.calistir('Array(200).fill(0).map(() => akCesniSorusu(AK_TUM)).map(q => [q.aciklama.replace(/<[^>]+>/g, " "), q.dogruMetin, q.siklar.map(x => x.metin)])').forEach(([ac, d, S]) => {
      const perde = ac.match(/: ([^’]+)’/)[1], c = Object.values(B.cesni).find(x => ac.includes(x.ad + ' ')), b = AD.find(x => kisa(x) === perde); dogru(c && kisa(c) === d, ac);
      if (b && perde !== d && !b.formul.startsWith(c.formul) && !c.formul.startsWith(b.formul)) { n++; dogru(S.includes(perde), perde + ' yok: ' + S); } }); dogru(n > 10, 'örnek az');
  });
  sina('eksiğini tamamla: boş bırakılan notanın öteki yazımı da kabul edilir, verilen notayı değiştiren cevap edilmez', (o) => {
    const N = { A: { h: 6, o: 4, a: '-k' }, A2: { h: 5, o: 4, a: '+bm' }, D: { h: 0, o: 5, a: '+bk' }, D2: { h: 1, o: 5, a: '-km' } };   // Segâh ve Nim Hicaz, ikişer yazımla
    for (let i = 0; i < 12; i++) {
      const [S, K] = o.calistir(`(N => { const q = ykEksik({ tip: 'yer', alt: '', yer: { slotlar: [{}, {}], beklenen: [N.A, N.D], kabul: [[N.A, N.D], [N.A2, N.D], [N.A, N.D2]] } }, 'tek'); return [q.yer.slotlar.map(s => !!s.sabit), q.yer.kabul]; })(${J(N)})`);
      esit(S.filter(Boolean).length, 1); esit(K, S[0] ? [[N.A, N.D], [N.A, N.D2]] : [[N.A, N.D], [N.A2, N.D]]);
    }
  });
};
