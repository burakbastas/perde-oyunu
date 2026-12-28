// Usul, tartım, akor, Batı kuramı ve Batı diktesi: 0.54 mutasyon testinde sağ kalan hataları yakalayan ek sınamalar.
// Beklenen değerler kuramdan ya da kodda yazılı kuraldan elle yazılmıştır; uygulamanın çıktısından alınmamıştır.
'use strict';
module.exports = ({ sina, esit, dogru, B }) => {
  const uret = (o, ids, kac) => o.calistir(`${JSON.stringify(ids)}.flatMap(id => { const L = []; for (let i = 0; i < ${kac}; i++) L.push(...SEVIYE[id].uret(SEVIYE[id].soruSay)); return L; })`);

  // ---------- Tartım ----------
  sina('ölçüyü tamamla: açıklama ve ipucundaki sayılar ölçü rakamından gelir', (o) => {
    const L = uret(o, ['b13-say', 'b14-say', 'b15-say', 'b16-say', 'b17-say'], 6); dogru(L.length > 200);
    L.forEach(q => {
      const m = q.aciklama.match(/^(\d+)\/(\d+) ölçü (\S+) (sekizlik|dörtlük) sürer\. Yazılanlar (\S+) \4, eksik olan (\S+) \4: /); dogru(m, 'açıklama okunamadı: ' + q.aciklama);
      esit([m[4], +m[3]], [{ 4: 'dörtlük', 8: 'sekizlik' }[m[2]], +m[1]], q.aciklama); esit(Math.round((+m[5] + +m[6]) * 1000) / 1000, +m[1], q.aciklama);
      esit(q.ipucu.match(/^Ölçü (\S+) (\S+) sürer/).slice(1), [m[1], m[4]], q.ipucu);
    });
  });
  sina('tek vuruş dinletilen soruda kalıp tam bir vuruştur ve hiç susmaz', (o) => {
    const L = uret(o, ['b11-1', 'b12-1', 'b13-1', 'b15-1', 'b16-1'], 12).filter(q => /^Her vuruşta aynı kalıp/.test(q.alt)); dogru(L.length > 100);
    L.forEach(q => { const O = q.dinle.olaylar, t = O.reduce((a, e) => a + e.u, 0); dogru(O.some(e => e.s), 'sessiz soru: ' + q.dogru); esit(t, q.dinle.sayim.vurus * q.dinle.sayim.u, 'iki vuruş, bir ölçü: ' + q.dogru); });
  });
  sina('ölçü numarası sorulan ya da çok ölçülü yazımda ölçüler numaralıdır', (o) => {
    esit(o.calistir(`(function () { const K = {}, c0 = ritimCiz; ritimCiz = (R, x) => { son = [R.olcular.length, !!(x && x.numara)]; return c0(R, x); }; let son;
      ['b12-3', 'b13-boss', 'b13-yer', 'b13-2'].forEach(id => { for (let i = 0; i < 6; i++) SEVIYE[id].uret(8).forEach(q => { const f = q.vur ? q.vur.gorsel : /Hangi ölçü|soru işaretli/.test(q.alt) ? q.soru.svg : null; if (!f) return; f({}); if (son[0] > 1 && !son[1]) K[q.alt] = 1; }); });
      ritimCiz = c0; return Object.keys(K); })()`), []);
  });

  sina('4/4 ölçüde iki vuruşluk kalıp 1. ya da 3. vuruşta, daha uzunu ölçü başında başlar', (o) => {
    const K = o.calistir(`(function () { const K = {}; let iki = 0, uc = 0; for (let i = 0; i < 1500; i++) { let t = 0; olcuUret({ havuz: T2_UC }, '4/4').forEach(id => { const z = KALIP[id].uz; if (z > 12 && z < 36 && id !== 'senkop') { iki++; if (t % 24) K[id + '@' + t] = 1; } if (z >= 36) { uc++; if (t) K[id + '@' + t] = 1; } t += z; }); if (t !== 48) K['ölçü ' + t] = 1; } return [iki > 300, uc > 50, Object.keys(K)]; })()`);
    esit(K, [true, true, []]);
  });

  sina('ritim temposu: dörtlük saniyede bir çalınır, yalnız deşifre finali 1,2 kat hızlıdır', (o) => {
    const L = uret(o, ['b11-1', 'b12-boss', 'b13-2', 'b15-1', 'b16-boss', 'b17-boss', 'b18-1', 'b20-1'], 2), H = uret(o, ['b20-boss'], 2); dogru(L.length > 100);
    const sn = q => Math.round([q.dinle, q.vur].filter(Boolean)[0].onaltilikSn * 12 * 1000) / 1000;   // 12 tık = dörtlük
    esit([...new Set(L.filter(q => q.dinle || q.vur).map(sn))], [1], 'saniye'); esit([...new Set(H.map(sn))], [0.833], 'deşifre finali');
  });

  // ---------- Vurma sorusunun değerlendirmesi ----------
  const VUR = `var __vur = (function () {
    const S = { currentTime: 0 }; SES.ctx = S; sesBaglam = () => S; sesHazirla = () => {}; vurusCal = () => {}; ritimDur = () => {};
    let son = null; cevapla = d => { son = d; };
    return function (veri, f) { const q = { veri: veri, tip: 'vur' }, a = h('div'); TUR = { q: q }; vurCiz(a, veri, q); son = null; S.currentTime = 0;
      [...a.gez()].find(x => x.tagName === 'button' && /Başla/.test(x.textContent)).click();
      let t = q.vur.sayimBitis; const L = []; veri.vur.olaylar.forEach(e => { if (e.s) L.push({ z: t, pad: !veri.vur.ikiTus || e.sap === 'u' ? 'D' : 'T' }); t += e.u * veri.vur.onaltilikSn; });
      f(L, q.vur.sayimBitis).forEach(x => { S.currentTime = x.z; q.vur.tap(x.pad); }); q.vurDegerlendir(); return son; }; })();`;
  sina('usul vurma: doğru vuruş geçer; öbür el, kayan vuruş, eksik vuruş ve çok hızlı vuruş geçmez', (o) => {
    o.calistir(VUR);
    esit(o.calistir(`(function () { const K = []; USULLER.forEach(u => { const v = usulVurSorusu(u), n = u.olaylar.length, bir = v.vur.onaltilikSn, yer = (f) => (L, b) => L.map((x, i) => f(x, i, b));
      const D = { tam: yer(x => x), gec: yer(x => ({ z: x.z + 0.4, pad: x.pad })), yavas: yer((x, i, b) => ({ z: b + (x.z - b) * 1.5, pad: x.pad })) };
      const Y = { el: yer((x, i) => ({ z: x.z, pad: i === n - 1 ? (x.pad === 'D' ? 'T' : 'D') : x.pad })), eksik: L => L.slice(0, -1), hizli: yer((x, i, b) => ({ z: b + (x.z - b) / 1.6, pad: x.pad })), fazla: L => L.concat([1, 2].map(i => ({ z: L[n - 1].z + i, pad: 'D' }))) };
      if (n > 2) Y.kayma = yer((x, i) => ({ z: x.z + (i === 1 ? bir * u.olaylar[1].u * 0.9 : 0), pad: x.pad }));
      Object.keys(D).forEach(k => { if (__vur(v, D[k]) !== true) K.push(u.id + ' ' + k + ' geçmeli'); }); Object.keys(Y).forEach(k => { if (__vur(v, Y[k]) !== false) K.push(u.id + ' ' + k + ' geçmemeli'); }); }); return K; })()`), []);
  });

  // ---------- Usul ----------
  sina('yinelenen taş gereken dizme sorusunda taşlar yeniden kullanılabilir', (o) => {
    const K = o.calistir(`(function () { const K = {}; let say = 0; ['usul', 'bati'].forEach(d => gercekUniteler(d).forEach(u => u.seviyeler.forEach(s => { for (let i = 0; i < 2; i++) s.uret(s.soruSay).forEach(q => { if (q.tip !== 'dizi') return; const B = q.dizi.beklenen; if (new Set(B).size < B.length) { say++; if (!q.dizi.tekrarli) K[s.id + ' ' + q.soru.metin] = 1; } }); }))); return [say > 60, Object.keys(K)]; })()`);
    esit(K, [true, []]);
  });
  sina('hangi elle ve eksik vuruş sorularında usulün her vuruşu sorulabilir', (o) => {
    ['aksak', 'curcuna', 'raksan'].forEach(id => { const g = tip => o.calistir(`(function () { const K = new Set(), s0 = usulSVG; usulSVG = (u, x) => { K.add(x.vurgu == null ? x.gizli : x.vurgu); return s0(u, x); }; for (let i = 0; i < 160; i++) usulSoru('${tip}', USUL.${id}, USULLER).soru.svg(); usulSVG = s0; return K.size; })()`); const n = B.usul[id].vurus.length; esit([g('el'), g('eksik')], [n, n], id); });
  });
  sina('büyük usul adı sorulurken yanlış şıkların çoğu da büyük usuldür', (o) => {
    esit(o.calistir(`(function () { const K = {}, AD = ['Çifte Düyek', 'Fahte', 'Çember', 'Devr-i Kebîr', 'Muhammes', 'Hafif', 'Berefşan']; for (let i = 0; i < 80; i++) { const q = buyukSoru('ad', BUYUK_TUM, BUYUK_TUM), n = q.siklar.filter(x => AD.includes(x.metin)).length; if (n < 4) K[q.dogru] = n; } return K; })()`), {});
  });

  sina('büyük usulün yazıyla anlatımı parçalarını eksiksiz sayar', (o) => {
    const Z = { 'Nim Sofyan': 2, Semai: 3, Sofyan: 4, 'Türk Aksağı': 5, 'Yürük Semai': 6, 'Düyek': 8 };   // küçük usullerin zamanı
    Object.keys(B.buyuk).forEach(ad => { const m = o.calistir(`buyukAciklama(Object.values(BUYUK).find(u => u.ad === '${ad}'))`).split('<br>')[1].replace(/\.$/, '');
      esit(m.split(' + ').flatMap(x => { const r = x.match(/^(?:(\d+) )?(.+)$/); return Array(+(r[1] || 1)).fill(Z[r[2]]); }), B.buyuk[ad], ad + ': ' + m); });
  });

  // ---------- Akorlar ----------
  sina('akor sesi ipucu sorulan sesin kökten kaçıncı harf olduğunu söyler', (o) => {
    const L = o.calistir(`Array.from({ length: 40 }, () => akorSoru('ses', AKOR_UC))`); L.forEach(q => dogru(q.ipucu.startsWith(/^Üçlüsü/.test(q.alt) ? 'Kökten üç harf' : 'Kökten beş harf'), q.alt + ' ' + q.ipucu)); dogru(new Set(L.map(q => q.alt)).size === 2);
  });
  const AKOR = { 'majör': { I: 'Do majör', ii: 'Re minör', IV: 'Fa majör', V: 'Sol majör', vi: 'La minör' }, 'minör': { i: 'La minör', 'ii°': 'Si eksik', iv: 'Re minör', V: 'Mi majör', VI: 'Fa majör' } };
  sina('kadans açıklaması rakamların akorlarını doğru adlandırır; her kadansın bütün biçimleri sorulur', (o) => {
    Object.keys(AKOR).forEach(t => {
      const gor = new Set(); o.calistir(`(function () { const L = []; for (let i = 0; i < 160; i++) L.push(kadansSoru(i % 2 ? 'ad' : 'adRakam', ['${t}'], [0])); return L; })()`).forEach(q => {
        const P = q.aciklama.split('<br>')[1].replace(/\.$/, '').split(', ').map(x => x.split(' = ')); P.forEach(([r, ad]) => esit(ad, AKOR[t][r], t + ' ' + r)); gor.add(q.dogruMetin.split(' ')[0] + ' ' + P.map(x => x[0]).join('-'));
      });
      esit([...gor].sort(), (t === 'majör' ? ['Tam V-I', 'Yarım I-V', 'Yarım ii-V', 'Yarım IV-V', 'Plagal IV-I', 'Kırık V-vi'] : ['Tam V-i', 'Yarım i-V', 'Yarım ii°-V', 'Yarım iv-V', 'Plagal iv-i', 'Kırık V-VI']).sort(), t);
    });
  });
  sina('akor kökleri: yedi doğal sesin hepsi sorulur', (o) => {
    ['true', 'false'].forEach(d => esit(o.calistir(`[...new Set(Array.from({ length: 300 }, () => akRastgeleKok(${d})).filter(k => !k.a).map(k => k.h))].sort().join()`), '0,1,2,3,4,5,6', 'doğal: ' + d));
  });

  sina('dominant yedili akoru portede okunur yerde kalır: en çok iki ek çizgi', (o) => {
    const K = o.calistir(`(function () { const L = []; for (let s = -7; s <= 7; s++) { const x = yediliAkoru(s); if (x) L.push(x.map(adim)); } return L; })()`); dogru(K.length > 10);
    K.forEach(x => dogru(x[0] >= 26 && x[3] <= 42 && x.every((n, i) => !i || n === x[i - 1] + 2), 'porte yeri ' + x));   // Mi4 (alt çizgi) = 30, Fa5 (üst çizgi) = 38
  });

  // ---------- Batı kuramı ----------
  sina('çevrim açıklamasındaki sayılar aralıkların sayısıdır ve toplamları 9 eder', (o) => {
    const S = ['İkili', 'Üçlü', 'Dörtlü', 'Beşli', 'Altılı', 'Yedili'], N = { 'Büyük': 'Küçük', 'Küçük': 'Büyük', Tam: 'Tam', 'Artık': 'Eksik', Eksik: 'Artık' };
    ['cevrim', 'cevrimSayi', 'cevrimNitelik'].forEach(t => o.calistir(`Array.from({ length: 60 }, () => batiAralikSoru('${t}', TUM_KODLAR, 0.3))`).forEach(q => {
      const m = q.aciklama.match(/^(\S+) (\S+) çevrilince <b>(\S+) (\S+)<\/b> olur: (.*) \+ (.*) = 9; (\S+) ↔ (\S+)\.$/); dogru(m, 'okunamadı: ' + q.aciklama);
      esit([S.indexOf(m[2]) + 2, S.indexOf(m[4]) + 2].map(String), [m[5], m[6]], q.aciklama); esit([+m[5] + +m[6], m[3], m[7], m[8]], [9, N[m[1]], m[1].toLocaleLowerCase('tr'), m[3].toLocaleLowerCase('tr')], q.aciklama);
    }));
  });
  sina('ton seviyeleri adlarında söylenen en uç donanıma kadar sorar', (o) => {
    const uc = id => o.calistir(`(function () { let a = 9, b = -9; for (let i = 0; i < 40; i++) SEVIYE['${id}'].uret(10).forEach(q => { const m = String(q.oge).match(/^b:t:(-?\\d+)$/); if (m) { a = Math.min(a, +m[1]); b = Math.max(b, +m[1]); } }); return [a, b]; })()`);
    esit([uc('b6-1'), uc('b6-2'), uc('b7-1'), uc('b7-2'), uc('b7-boss')], [[0, 3], [0, 7], [-3, 0], [-7, 0], [-7, 7]]);
  });

  // ---------- Batı diktesi ----------
  sina('yarım sese geliş: yalnız adım, üçlü, tam dörtlü, tam beşli ya da aynı harften yarım ses', (o) => {
    const Y = [0, 2, 4, 5, 7, 9, 11], y = (s, a) => Math.floor(s / 7) * 12 + Y[s % 7] + (a === '#' ? 1 : a === 'b' ? -1 : 0), K = [];
    const R = o.calistir(`(function () { const L = []; for (let a = 24; a <= 38; a++) for (let b = 24; b <= 38; b++) ['#', 'b'].forEach(k => L.push([a, b, k, bdGelisUygun(a, null, b, k)])); return L; })()`);
    R.forEach(([a, b, k, r]) => { const n = Math.abs(b - a), d = (y(b, k) - y(a)) * (b === a ? (k === '#' ? 1 : -1) : Math.sign(b - a)), iyi = { 0: [1], 1: [1, 2], 2: [3, 4], 3: [5], 4: [7] }[n] || []; if (iyi.includes(d) !== r) K.push([a, b, k, r]); });
    esit(K, []);
  });
  sina('yarım ses tablosu: her işaretli ses klavyede siyah tuştur ve tonun bir sesine çözülür', (o) => {
    const Y = [0, 2, 4, 5, 7, 9, 11];
    const T = o.calistir('BD_KROMATIK'); Object.keys(T).forEach(id => ['major', 'minor'].forEach(t => Object.keys(T[id][t]).forEach(k => T[id][t][k].forEach(h => dogru(!Y.includes((Y[h] + (k === '#' ? 1 : -1) + 12) % 12), id + ' ' + t + ' ' + h + k)))));
    esit([T.y1.major['#'], T.y1.minor['#']], [[3], [4]], 'yedenler: Fa♯ ve Sol♯');
    // Kodda yazılı kural: Si♭ → La → Sol … Do, Fa♯ → Sol → La → Si → Do’
    const c = (s, a) => o.calistir(`bdCozulus(BD_TONLAR.major, ${s}, ${JSON.stringify(a)}).map(x => 'Do Re Mi Fa Sol La Si'.split(' ')[x.s % 7] + (x.a || '')).join(' ')`);
    esit([c(34, 'b'), c(31, '#'), c(29, null), c(34, null), c(28, null), c(35, null)], ['Sib La Sol Fa Mi Re Do', 'Fa# Sol La Si Do', 'Re Do', 'Si Do', 'Do', 'Do']);
  });
  sina('yarım sesli ezgide işaretli ses sayısı sınırı aşmaz, yan yana gelmez ve komşusuna çözülür', (o) => {
    ['y1', 'y2', 'y3', 'y4'].forEach(a => { const r = o.calistir(`(function () { const L = bdL({ ton: 'major', alan: '${a}' }), S = []; for (let i = 0; i < 60; i++) { try { S.push(dkEzgi(L).notalar.map(n => [n.s, n.a || null])); } catch (e) {} } return [L.kromatikSay, S]; })()`); dogru(r[1].length > 20, a);
      r[1].forEach(N => { const i = N.map((n, j) => n[1] ? j : -1).filter(j => j >= 0); dogru(i.length >= 1 && i.length <= r[0][1], a + ' işaretli ses ' + i.length); i.forEach(j => dogru(N[j + 1] && !N[j + 1][1] && N[j + 1][0] === N[j][0] + (N[j][1] === '#' ? 1 : -1), a + ' çözülmüyor ' + JSON.stringify(N))); }); });
  });
  sina('“Hangi nota?” alandaki bütün sesleri sorar', (o) => {
    [['5', 5], ['8', 8]].forEach(([a, n]) => ['major', 'minor'].forEach(t => esit(o.calistir(`new Set(Array.from({ length: 200 }, () => bqDerece(bdL({ ton: '${t}', alan: '${a}' })).dogru)).size`) >= n - 1, true, t + ' ' + a)));
  });
  sina('iki ses birlikte: üçlü, beşli, altılı ve oktavın dördü de sorulur', (o) => {
    esit(o.calistir(`[...new Set(Array.from({ length: 150 }, () => bqIkiAralik(bdL({ alan: 'iki' })).dogruMetin))].sort()`), ['Altılı', 'Beşli', 'Sekizli (oktav)', 'Üçlü'].sort());
  });
  sina('iki sesli ders örneği anlatılan kurallara uyar', (o) => {
    const { ust: U, alt: A } = o.calistir('BD_IKI_ORNEK'), d = U.map((u, i) => u - A[i]), n = U.length;
    esit([U.length, U.slice(-2), A.slice(-2)], [A.length, [34, 35], [29, 28]], 'Re–Si → Do–Do’'); dogru(d.every(x => [2, 4, 5, 7, 9].includes(x)), 'aralıklar ' + d);
    for (let i = 1; i < n; i++) dogru(!(d[i] === d[i - 1] && (d[i] === 4 || d[i] === 7)), 'koşut ' + i);
  });
};
