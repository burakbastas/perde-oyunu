// Bağımsız çözücü: her sorunun şıklarını denetim/bilgi.js'teki altın tabloya göre yeniden çözer.
// coz(q) → doğru sayılması gereken şık anahtarları (secim) ya da hata listesi (öbür tipler).
'use strict';
const B = require('./bilgi');
const { koma, perde, komadan, yazimlar, cesni, makam, usul, ahenk, HARF, YARIM } = B;
const adla = (T, ad) => Object.values(T).find(x => x.ad === ad);
const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fark = L => L.slice(1).map((x, i) => x - L[i]);
const notalar = s => (s.porte && s.porte.notalar) || [];
const komalari = s => notalar(s).map(koma);
const cAra = f => f.map(x => (x === 13 ? 12 : x)).join(',');
const sayiKume = L => [...new Set(L)];
const ISARET_AD = { k: 'koma', bk: 'bakiye', km: 'küçük mücenneb', bm: 'büyük mücenneb' };
const yazimAd = L => L.map(n => HARF[n.h] + (n.a ? ' ' + ISARET_AD[n.a.slice(1)] + (n.a[0] === '+' ? ' diyez' : ' bemol') : '')).join(' = ');
const pMetni = ad => yazimAd(yazimlar(perde[ad].k));
const sesK = p => p.olaylar.map(e => e.k);
const cikis = L => { const m = Math.max(...L), i = L.indexOf(m); return L[0] < L[1] ? L.slice(0, i + 1) : L.slice().reverse().slice(0, L.length - i + (L.length - 1 === i ? 1 : 0)); };
// Çalınan parçayı çıkıcı diziye çevir: çıkış, iniş ya da çıkış+iniş olabilir
function calinan(p) {
  const k = sayiKume(sesK(p)).sort((a, b) => a - b), t = sesK(p);
  const tepe = t.indexOf(Math.max(...t)), art = t.every((x, i) => i === 0 || (i <= tepe ? x > t[i - 1] : x <= t[i - 1])), az = t.every((x, i) => i === 0 || x < t[i - 1]);
  if (!art && !az) throw new Error('çalınan dizi düzensiz: ' + t);
  return k;
}
const calC = p => cAra(fark(calinan(p)));
const donanimAd = L => L.map(n => HARF[n.h] + n.a).sort();
const donanimEs = (L, m) => esit(donanimAd(L), m.donanim.slice().sort());
const yarimMod = x => ((x % 12) + 12) % 12;
const sesPc = ad => { const m = ad.match(/^(\S+)( diyez| bemol)?$/); return yarimMod(YARIM[HARF.indexOf(m[1])] + (m[2] ? (m[2] === ' diyez' ? 1 : -1) : 0)); };
// Batı sesine en yakın karşılık: perdenin Rast'tan yarım ses uzaklığı
const TAM_YARIM = { Rast: 0, Dügâh: 2, Bûselik: 4, Çargâh: 5, Neva: 7, Hüseyni: 9, Acem: 10, Gerdâniye: 12, Muhayyer: 14 };
const makamF = m => cAra(fark(m.komalar));

function usulSpec(spec, u, payda) {   // çizilen vuruşlar bu usulün bu mertebedeki yazımı mı
  const birim = 16 / payda;
  return spec.olaylar.length === u.vurus.length && spec.olaylar.every((e, i) => e.s === u.vurus[i].s && e.sap === u.vurus[i].sap && Math.abs(e.u - u.vurus[i].z * birim) < 1e-9);
}
const oranEs = (olaylar, u) => { const t = olaylar.reduce((a, e) => a + e.u, 0); return olaylar.length === u.vurus.length && olaylar.every((e, i) => e.s === u.vurus[i].s && Math.abs(e.u / t - u.vurus[i].z / u.zaman) < 1e-9); };
const MERTEBE = { nimsofyan: [2, 4, 8], semai: [2, 4, 8], sofyan: [2, 4, 8], turkaksagi: [4, 8], yuruksemai: [2, 4, 8], devrihindi: [4, 8], devrituran: [8, 16], duyek: [4, 8], musemmen: [8], aksak: [4, 8], evfer: [4, 8], oynak: [4, 8], raksaksagi: [8], curcuna: [16], aksaksemai: [4, 8, 16], mureknimsofyan: [8], mureksemai: [8], kapalicurcuna: [16], lenkfahte: [4, 8], cengiharbi: [4, 8], frenkcin: [4, 8], nimevsat: [4, 8], devrirevan: [4, 8], raksan: [8] };
const BIRIM = { 'ikilik (𝅗𝅥)': 2, 'dörtlük (♩)': 4, 'sekizlik (♪)': 8, onaltılık: 16 };
const BIRIM_AD = { 2: 'İkilik', 4: 'Dörtlük', 8: 'Sekizlik', 16: 'Onaltılık' };

// Genel bilgi sorularının cevapları (tek tek okunup onaylandı)
const BILGI = {
  '“Düüm” yazılışındaki uzatma neyi gösterir?': 'Vuruşun daha uzun sürdüğünü',
  '“Semai 3 zamanlıdır” sözündeki 3 neyi gösterir?': 'Bir devirdeki birim sayısını', 'Bir usulün baştan sona bir kez vurulmasına ne denir?': 'Devir', 'Usul notasında sapı aşağı olan vuruş nasıl vurulur?': 'Sol elle',
  'Usulün kuvvetli vuruşu çoğunlukla hangi heceyle söylenir?': 'Düm', 'Semai 3/4 yerine 3/8 yazılırsa ne değişir?': 'Yalnızca nota birimi', '“Düüüm” hecesi “düm”ün kaç katı sürer?': 'Üç katı',
  'Türk Aksağı (5 zaman) hangi iki usulün birleşimidir?': 'Nim Sofyan + Semai', 'Yürük Semai (6 zaman) neyden oluşur?': 'İki semai', 'Zamanları eşit gruplanmayan (ör. 2+2+2+3) usullere ne denir?': 'Aksak usuller',
  'Dokuz zamanlı usuller birbirinden neyle ayrılır?': 'Düm ve teklerin yeri ve uzunluğuyla',
  'Ahenkler adını neyden alır?': 'Ney çeşitlerinden', 'İki ahengin arasındaki ahenge ne denir?': 'Mâbeyin', 'Nısfiye ile aynı adlı ney arasındaki fark nedir?': 'Bir oktav',
  'Kız neyi, Kız nısfiyesine göre nasıl duyulur?': 'Bir oktav pest', 'Yeni adlandırmada Bolâhenk Nısfiye ahengine ne denir?': 'Yerinden', 'Notada Sol yazılan perdenin adı nedir?': 'Rast',
  'Kız ahenginde Rast hangi sesten duyulur?': 'La', 'Mansur nısfiyesinin yeni adı nedir?': 'Beşli pestten', 'Bir ney ne kadar uzunsa sesi nasıl olur?': 'O kadar pest',
  'Okuyucuya eser yüksek geliyorsa hangisi doğrudur?': 'Daha pest bir ahenk seçilir', 'Ahenk neyi değiştirir?': 'Seslerin duyulduğu yüksekliği'
};

// Kurallar: [soru/alt kalıbı, (q, şık, eşleşme, spec) → bu şık doğru mu]
const M = q => String((q.soru && q.soru.metin) || ''), T = s => String(s.metin);
const aralikBul = f => B.ARALIK.find(f);
const R = [];
const kural = (yer, re, f) => R.push({ yer, re, f });

// ---- Koma ----
const isaretten = c => { for (const ad in B.ISARET) { const i = B.ISARET[ad].indexOf(c); if (i >= 0) return { ar: aralikBul(x => x.ad === ad), yon: i ? '-' : '+' }; } };
const glif = x => x.glif.codePointAt(0);
kural('alt', /^Boyalı kutuları say\. Bu hangi aralık/, (q, s, m, sp) => aralikBul(x => x.ad === s.key && T(s) === x.ad && esit(sp(q.soru).cetvel, x.k.split(' - ').map(Number))));
kural('alt', /^Hangi aralıktır\?$/, (q, s) => aralikBul(x => x.ad === T(s) && x.k + ' koma' === M(q)));
kural('alt', /^Simgesi \(harfi\)/, (q, s) => aralikBul(x => x.kod === T(s) && x.ad === M(q)));
kural('alt', /^Bu simge hangi aralığı/, (q, s) => aralikBul(x => x.ad === T(s) && x.kod === M(q)));
kural('alt', /^Cetvelde hangisi/, (q, s, m, sp) => aralikBul(x => x.ad === M(q) && esit(sp(s).cetvel, x.k.split(' - ').map(Number))));
kural('alt', /^Kaç komadır\?$/, (q, s) => aralikBul(x => x.ad === M(q) && T(s) === x.k + ' koma'));
kural('alt', /^Boş hücreye ne gelir/, (q, s) => {
  const h = M(q).split(' · ');
  return aralikBul(x => { const t = [x.ad, x.k + ' koma', 'harf ' + x.kod], i = h.findIndex(y => /\?/.test(y)); return h.every((y, j) => j === i || y === t[j]) && t[i].replace(/^harf /, '') === T(s).replace(/^harf /, ''); });
});
kural('alt', /^Bu işaret hangi aralığı/, (q, s) => isaretten(glif(q.soru)).ar.ad === T(s));
kural('alt', /^Hangi işaret\?$/, (q, s) => { const m = M(q).match(/^(.*) (Diyez|Bemol)$/), i = isaretten(glif(s)); return i.ar.ad === m[1] && i.yon === (m[2] === 'Diyez' ? '+' : '-'); });
kural('alt', /^Bu işaret kaç komadır/, (q, s) => isaretten(glif(q.soru)).ar.k + ' koma' === T(s));
kural('alt', /^Bu işaretin simge harfi/, (q, s) => isaretten(glif(q.soru)).ar.kod === T(s));

// ---- Doğru/yanlış ve hata bulma ----
function iddia(t) {
  let m;
  if ((m = t.match(/^(.+?) (\d[\d -]*) komadır\.$/)) && aralikBul(x => x.ad === m[1])) return aralikBul(x => x.ad === m[1]).k === m[2];
  if ((m = t.match(/^(.+?)’?(?:nin|nın|nun|nün|in|ın|un|ün)? simge harfi (.+?)(?:’?[dt][ıiuü]r)?\.$/))) { const a = aralikBul(x => m[1].startsWith(x.ad)); if (a) return a.kod === m[2]; }
  if ((m = t.match(/^(.+) makamının (kararı|güçlüsü|yedeni) (.+)\.$/))) { const k = adla(makam, m[1]); return { 'kararı': k.karar, 'güçlüsü': k.guclu, 'yedeni': k.yeden }[m[2]] === m[3]; }
  if ((m = t.match(/^(.+) (\d+) zamanlıdır\.$/)) && adla(usul, m[1])) return adla(usul, m[1]).zaman === +m[2];
  if ((m = t.match(/^(.+?) = (.+?)\.?$/)) && perde[m[1]]) return pMetni(m[1]) === m[2];
  return undefined;
}
function satir(t) {   // "Hangi satırda hata var?" satırları doğru mu
  let m;
  if ((m = t.match(/^(.+) · (.+) koma · harf (.+)$/))) { const a = aralikBul(x => x.ad === m[1]); return a.k === m[2] && a.kod === m[3]; }
  if ((m = t.match(/^(.+): karar (.+), güçlü (.+), yeden (.+)$/))) { const k = adla(makam, m[1]); return k.karar === m[2] && k.guclu === m[3] && k.yeden === m[4]; }
  if ((m = t.match(/^(.+?) = (.+)$/)) && perde[m[1]]) return pMetni(m[1]) === m[2];
  if ((m = t.match(/^(.+): ([A-Z]( [A-Z])+)$/)) && adla(cesni, m[1])) return adla(cesni, m[1]).formul === m[2].replace(/ /g, '');
  if ((m = t.match(/^(.+): (.+)$/)) && adla(usul, m[1])) return adla(usul, m[1]).hece === m[2];
  return undefined;
}
kural('alt', /^Doğru mu, yanlış mı/, (q, s) => { const d = iddia(M(q)); if (d === undefined) throw new Error('iddia çözülemedi: ' + M(q)); return (s.key === 'D') === d; });
kural('soru', /^Hangi (satırda hata|satırdaki yazım|usulün hecelerinde|formül yanlış)/, (q, s) => { const d = satir(T(s)); if (d === undefined) throw new Error('satır çözülemedi: ' + T(s)); return !d; });

// ---- Perde ----
const pk = s => { const k = komalari(s); if (sayiKume(k).length !== 1) throw new Error('perde yazımları ayrı seslerde'); return k[0]; };
const pAd = (q, s) => s.porte ? pk(s) : perde[T(s)].k;
const pSoru = q => q.soru.porte ? pk(q.soru) : perde[M(q)].k;
const tamYazim = s => !s.porte || esit(notalar(s).map(n => n.h + (n.a || '')).sort(), yazimlar(pk(s)).map(n => n.h + (n.a || '')).sort());
kural('alt', /^(Doğru yazım hangisi|Bu hangi perde|Ayırt et: bu hangi perde|Ayırt et: hangi yazım)/, (q, s) => { if (/→/.test(M(q))) return gocDizi(q, s); return pAd(q, s) === pSoru(q) && (q.dogru !== s.key || (tamYazim(s) && tamYazim(q.soru))); });
kural('alt', /bir oktav (pesti|tizi)/i, (q, s) => pAd(q, s) === pSoru(q) + (/tizi/.test(q.alt) ? 53 : -53));
kural('alt', /^Hemen (altındaki|üstündeki)/, (q, s) => komadan[pAd(q, s)].sira === komadan[pSoru(q)].sira + (/üst/.test(q.alt) ? 1 : -1));
kural('alt', /^(Portede hangisi olur|Hangi perde olur)\?$/, (q, s) => { const m = M(q).match(/^(.+) ([+−]) (.+)$/), a = aralikBul(x => x.ad.toLocaleLowerCase('tr') === m[3]); return a.k.split(' - ').some(k => pAd(q, s) === perde[m[1]].k + (m[2] === '+' ? 1 : -1) * +k); });
kural('alt', /^Aynı perdenin öteki yazımı/, (q, s) => pk(s) === pk(q.soru) && !esit(notalar(s), notalar(q.soru)));

// ---- Usul ----
const uM = t => { const u = adla(usul, t); if (!u) throw new Error('usul yok: ' + t); return u; };
const uGor = sp => { const L = Object.values(usul).filter(u => sp.olcu ? usulSpec(sp, u, +sp.olcu.split('/')[1]) && u.zaman === +sp.olcu.split('/')[0] : oranEs(sp.olaylar, u)); return L; };
kural('alt', /^Doğru vuruş kalıbı/, (q, s, m, sp) => oranEs(sp(s).ritim.olaylar, uM(M(q))) && sp(s).ritim.olaylar.map(e => e.hece).join(' ') === uM(M(q)).hece);
kural('alt', /^Bu hangi usul\?$/, (q, s, m, sp) => uGor(sp(q.soru).ritim).some(u => u.ad === T(s)));
kural('alt', /mertebesinde yazılmış\. Bu hangi usul/, (q, s, m, sp) => { const r = sp(q.soru).ritim; if (!q.alt.startsWith(r.olcu)) throw new Error('ölçü yazısı tutmuyor'); return uGor(r).some(u => u.ad === T(s)); });
kural('alt', /^Doğru cevap hangisi/, (q, s) => { const d = BILGI[M(q)]; if (!d) throw new Error('bilgi sorusu onaylanmamış: ' + M(q)); return d === T(s); });
kural('alt', /^Kırmızı vuruş hangi elle/, (q, s, m, sp) => { const r = sp(q.soru).ritim; return uM(M(q)).vurus[r.vurgu].sap === s.key && T(s) === (s.key === 'u' ? 'Sağ el' : 'Sol el'); });
kural('alt', /^Vuruş heceleri hangisi/, (q, s) => uM(M(q)).hece === T(s));
kural('alt', /^Bir zaman = bir (.+?)\. Bu usul kaç/, (q, s, m, sp) => { const p = BIRIM[m[1]], t = sp(q.soru).ritim.olaylar.reduce((a, e) => a + e.u, 0); return t / (16 / p) === +T(s); });
kural('alt', /^Soru işaretli vuruş/, (q, s, m, sp) => uM(M(q)).vurus[sp(q.soru).ritim.gizli].s === { Düm: 'D', Tek: 'T', Ke: 'K' }[T(s)]);
kural('alt', /^(.+) (\d+)\/(\d+) yazılmış\. (\d+)\/(\d+) mertebesindeki/, (q, s, m, sp) => { const u = uM(m[1]); if (u.zaman !== +m[2] || u.zaman !== +m[4]) throw new Error('mertebe'); if (!usulSpec(sp(q.soru).ritim, u, +m[3])) throw new Error('soru notası tutmuyor'); return usulSpec(sp(s).ritim, u, +m[5]); });
kural('alt', /^Bu hecelerin notası/, (q, s, m, sp) => Object.values(usul).some(u => u.hece === M(q) && oranEs(sp(s).ritim.olaylar, u)));
kural('alt', /^Bu yazım hangi mertebede/, (q, s, m, sp) => { const [z, p] = T(s).split('/').map(Number), u = uM(M(q)); return z === u.zaman && usulSpec(sp(q.soru).ritim, u, p); });
kural('alt', /^Bu mertebede bir zaman/, (q, s) => T(s) === BIRIM_AD[M(q).split('/')[1]]);
kural('alt', /^Duyduğun vuruşların notası/, (q, s, m, sp) => { const u = Object.values(usul).filter(x => oranEs(q.dinle.olaylar, x)); return u.length && u.some(x => oranEs(sp(s).ritim.olaylar, x)); });
kural('alt', /^Duyduğun hangi usul/, (q, s) => oranEs(q.dinle.olaylar, uM(T(s))));
kural('alt', /^Duyduğun vuruşların heceleri/, (q, s) => Object.values(usul).some(u => u.hece === T(s) && oranEs(q.dinle.olaylar, u)));
kural('alt', /^Kaç zamanlı bir usul/, (q, s) => uM(M(q)).zaman + ' zamanlı' === T(s));
kural('alt', /^Hangi usulün hangi mertebesi/, (q, s) => B.MERTEBE_AD[M(q)] === T(s));
kural('alt', /^Bu mertebenin adı ne/, (q, s) => B.MERTEBE_AD[T(s)] === M(q).replace(' · ', ' '));
// Yürük Semai = Semai + Semai: en küçük parçalara açılınca aynı olan iki şık birden doğru sayılır, soru belirsiz çıkar
const acikBirlesim = m => m.split(' + ').map(a => uM(a).birlesim ? acikBirlesim(uM(a).birlesim) : a).join(' + ');
kural('alt', /^Hangi küçük usullerin/, (q, s) => acikBirlesim(T(s)) === acikBirlesim(uM(M(q)).birlesim));
kural('alt', /^Bu birleşim hangi usul/, (q, s) => acikBirlesim(uM(T(s)).birlesim || T(s)) === acikBirlesim(M(q)));
kural('alt', /^Bu mertebedeki doğru yazım/, (q, s, m, sp) => { const [ad, o] = M(q).split(' · '); return usulSpec(sp(s).ritim, uM(ad), +o.split('/')[1]); });

// ---- Çeşni ----
const cPorte = s => { const k = komalari(s); return cAra(fark(k)); };
const cAd = t => { const c = adla(cesni, t); if (!c) throw new Error('çeşni yok: ' + t); return c; };
kural('alt', /^Doğru porte hangisi/, (q, s) => { const c = cAd(M(q)); return cPorte(s) === cAra(c.aralik) && komalari(s)[0] === perde[c.yer].k; });
kural('alt', /^Bu porte hangi dörtlü/, (q, s) => { const c = cAd(T(s)); return cPorte(q.soru) === cAra(c.aralik); });
kural('alt', /^Sesler pestten tize/, (q, s) => { const t = sesK(q.dinle.parcalar[0]); return (s.key === 'c') === (t[1] > t[0]); });
kural('alt', /Duyduğun, yazılan bu dizi mi/, (q, s) => (s.key === 'E') === (calC(q.dinle.parcalar[0]) === cAra(cAd(M(q)).aralik)));
kural('alt', /^Dinle ve adını seç/, (q, s) => calC(q.dinle.parcalar[0]) === cAra(cAd(T(s)).aralik));
kural('alt', /^Tek çalım; fark 1 koma/, (q, s) => { if (Math.abs(q.siklar.map(x => cAd(T(x)).aralik).reduce((a, b) => { let m = 0, x = 0, y = 0; a.forEach((v, i) => { x += v; y += b[i]; m = Math.max(m, Math.abs(x - y)); }); return m; })) !== 1) throw new Error('fark 1 koma değil'); return calC(q.dinle.parcalar[0]) === cAra(cAd(T(s)).aralik); });
kural('alt', /^Dinle, sonra portesini/, (q, s) => esit(calinan(q.dinle.parcalar[0]), komalari(s)));
kural('alt', /^Karar sesi \(yeri\)/, (q, s) => cAd(M(q)).yer === T(s));
kural('alt', /^Aralık dizilişi nedir/, (q, s, m, sp) => cAd(M(q)).formul === (sp(s).serit || T(s).replace(/ /g, '')));
kural('alt', /^Bu aralık dizilişi hangi/, (q, s) => cAd(T(s)).formul === M(q).replace(/ /g, ''));
kural('alt', /^Kaç ses duydun/, (q, s) => (s.key === 'b' ? 5 : 4) === calinan(q.dinle.parcalar[0]).length);
kural('soru', /^👂 Aynı (dörtlü|beşli)/, (q, s) => (s.key === 'A') === (calC(q.dinle.parcalar[0]) === calC(q.dinle.parcalar[1])));
kural('soru', /^👂 Hangi (dörtlü|beşli)/, (q, s) => calC(q.dinle.parcalar[0]) === cAra(cAd(T(s)).aralik));
kural('soru', /^👂 Hangisi (farklı)\?/, (q, s) => { const L = q.dinle.parcalar.map(calC), i = +s.key.slice(1); return L.filter(x => x === L[i]).length === 1; });
kural('soru', /^👂 Hangisi (.+)\?$/, (q, s, m) => {
  const p = q.dinle.parcalar[+s.key.slice(1)];
  if (adla(cesni, m[1])) return calC(p) === cAra(cAd(m[1]).aralik);
  const kr = q.alt.match(/karar \((.+?)\)/);
  if (kr) { const k = sesK(p); return (k[k.length - 1] - k[0]) === perde[m[1]].k - perde[kr[1]].k; }
  if (adla(makam, m[1])) return calC(p) === makamF(adla(makam, m[1]));
  throw new Error('hangisi: ' + m[1]);
});
kural('soru', /^👂 İkincide kaçıncı ses/, (q, s) => { const [a, b] = q.dinle.parcalar.map(p => sayiKume(sesK(p))), i = +T(s).split('.')[0] - 1; return a[i] !== b[i]; });
kural('alt', /eksik perde hangisi/, (q, s) => { const t = M(q).split(' · '), k = calinan(q.dinle.parcalar[0]); if (!t.every((x, i) => x === '❓' || perde[x].k === k[i])) throw new Error('görünen perdeler çalınanla tutmuyor'); return perde[T(s)].k === k[t.indexOf('❓')]; });
kural('alt', /^Farkı bul: hangi aralıkta/, (q, s) => { const [a, b] = M(q).split(' ile ').map(cAd); const L = a.formul.split('').map((x, i) => x !== b.formul[i] ? i + 1 : 0).filter(Boolean); return (T(s) === 'Bütün aralıklarda' ? a.formul.split('').map((x, i) => i + 1) : T(s).match(/\d/g).map(Number)).join() === L.join(); });
const cesniHata = (q, s) => { const c = cAd(M(q)), k = calinan(q.dinle.parcalar[0]), i = +T(s).split('.')[0] - 1; let t = 0; c.aralik.slice(0, i).forEach(x => { t += x; }); return k[i] - k[0] !== t; };
kural('alt', /yazılandan bir notada farklı/, cesniHata);
kural('alt', /dizisi · Renkli (\d) ses hangi/, (q, s) => { const L = notalar(q.soru).filter(n => n.renk).map(koma); return cAra(fark(L)) === cAra(cAd(T(s)).aralik); });
kural('alt', /dizisinde (.+) kaçıncı sesten/, (q, s) => { const ad = q.alt.match(/^(.+) dizisinde (.+) kaçıncı/), c = cAd(ad[2]), k = komalari(q.soru), i = +T(s).split('.')[0] - 1; return cAra(fark(k.slice(i, i + c.aralik.length + 1))) === cAra(c.aralik); });
kural('soru', /^👂 İki çeşni hangi perdede/, (q, s) => { const m = adla(makam, q.alt.match(/^(.+) dizisi/)[1]); if (calC(q.dinle.parcalar[0]) !== makamF(m)) throw new Error('çalınan başka makam'); return perde[T(s)].k === perde[m.ustYer].k; });
kural('soru', /^👂 Bu dizinin (alt|üst)/, (q, s, m) => { const k = calinan(q.dinle.parcalar[0]), f = fark(k), c = cAd(T(s)), kes = m[1] === 'alt' ? f.slice(0, c.aralik.length) : f.slice(-c.aralik.length); return cAra(kes) === cAra(c.aralik); });

// ---- Göçürme ----
kural('alt', /^Aynı sesten başlayan dört yazım/, (q, s) => { const c = adla(cesni, M(q)), k = komalari(s); return cAra(fark(k)) === (c ? cAra(c.aralik) : makamF(adla(makam, M(q).replace(/ makamı dizisi$/, '')))); });
kural('soru', /^👂 Hangi makamın dizisi/, (q, s) => calC(q.dinle.parcalar[0]) === makamF(adla(makam, T(s))));
const gocKaynak = t => { const [a, p] = t.split(' → '); const c = adla(cesni, a); return { f: c ? c.aralik : makamF(adla(makam, a.replace(/ makamı dizisi$/, ''))).split(',').map(Number), bas: perde[p].k, m: c ? null : adla(makam, a.replace(/ makamı dizisi$/, '')) }; };
const gocSes = (g, n) => g.f.slice(0, n - 1).reduce((a, b) => a + b, g.bas);
function gocDizi(q, s) { const g = gocKaynak(M(q)), k = komalari(s); return k[0] === g.bas && cAra(fark(k)) === cAra(g.f); }
kural('alt', /^(?:Renkli ses \((\d)\.\) .+ göçürülünce portede|(\d)\. ses hangi perde olur|Güçlü perdesi \((\d)\. ses\))/, (q, s, m) => {
  const g = gocKaynak(M(q)), n = +(m[1] || m[2] || m[3]); if (m[3] && g.m && perde[g.m.guclu].k !== g.m.komalar[n - 1]) throw new Error('güçlü derecesi yanlış');
  return pAd(q, s) === gocSes(g, n);
});
kural('soru', /^👂 (.+) hangi perdeden başlıyor/, (q, s, m) => { const [r, d] = q.dinle.parcalar; if (sesK(r)[0] % 53 !== perde.Rast.k % 53 && sesK(r)[0] !== 243) throw new Error('kılavuz ses Rast değil'); if (calC(d) !== cAra(cAd(m[1]).aralik)) throw new Error('çalınan başka'); return perde[T(s)].k === sesK(d)[0]; });

// ---- Makam ----
const mk = t => { const m = adla(makam, t); if (!m) throw new Error('makam yok: ' + t); return m; };
kural('alt', /göçürülmüşüdür \(şeddi\)/, (q, s) => makamF(mk(M(q))) === makamF(mk(T(s))) || makam[mk(M(q)).kaynak].ad === T(s));
kural('alt', /^Bu dizi hangi dizinin göçürülmüşü/, (q, s) => { const a = komalari(q.soru), b = komalari(s), src = makam[mk(M(q)).kaynak]; return cAra(fark(a)) === cAra(fark(b)) || (b[0] === src.komalar[0] && cAra(fark(b)) === makamF(src)); });
kural('alt', /^(.+?)( makamı)? dizisi(nin)? hangi perdeye göçürülmüş/, (q, s, m) => { if (makam[mk(M(q)).kaynak].ad !== m[1]) throw new Error('kaynak'); return pAd(q, s) === perde[mk(M(q)).karar].k; });
kural('alt', /^Bu makamın (yeden|karar|güçlü) perdesi/, (q, s, m) => { const k = mk(M(q)), a = pAd(q, s); return m[1] === 'güçlü' ? k.gucluler.some(g => perde[g].k === a) : a === perde[m[1] === 'karar' ? k.karar : k.yeden].k; });
kural('alt', /^(Donanımı hangisi|Bu makamın donanımı|Türk müziği donanımı)/, (q, s) => donanimEs(s.porte.donanim || [], mk(M(q))));
kural('alt', /^Bu donanım hangi makamın/, (q, s) => donanimEs(q.soru.porte.donanim || [], mk(T(s))));
kural('alt', /^(Doğru dizi hangisi|Bu makamın dizisi hangisi)/, (q, s) => { const m = mk(M(q)), k = komalari(s); return esit(k, m.komalar); });
kural('alt', /^Bu birleşim hangi makamın/, (q, s) => { const [a, b] = M(q).split(' + ').map(x => x.match(/^(.+) \((.+)\)$/)), m = mk(T(s)); return cesni[m.alt].ad === a[1] && m.altYer === a[2] && cesni[m.ust].ad === b[1] && m.ustYer === b[2]; });
kural('alt', /^Bu dizi hangi makamın/, (q, s) => { const m = mk(T(s)), k = komalari(q.soru); return esit(k, m.komalar); });
kural('alt', /ipucu/i, (q, s) => {
  const m = mk(T(s));
  return q.ipuclari.every(x => { let r; const t = x.replace(/<[^>]+>/g, '');
    if ((r = t.match(/^Kararım (.+) perdesi/))) return m.karar === r[1];
    if ((r = t.match(/^Güçlüm (.+) perdesi/))) return m.gucluler.includes(r[1]);
    if ((r = t.match(/^(Alt|Üst) parçam: (.+) \((.+)\)/))) return r[1] === 'Alt' ? cesni[m.alt].ad === r[2] && m.altYer === r[3] : cesni[m.ust].ad === r[2] && m.ustYer === r[3];
    if ((r = t.match(/^Yedenim (.+?)( perdesi)?\.?$/))) return m.yeden === r[1];
    throw new Error('ipucu çözülemedi: ' + t); });
});
kural('alt', /^Farkı bul: dizileri nerede/, (q, s) => { const [a, b] = M(q).split(' ile ').map(mk); if (esit(a.komalar, b.komalar)) throw new Error('dizileri ayrılmıyor: ' + M(q)); const al = a.alt + a.altYer !== b.alt + b.altYer, us = a.ust + a.ustYer !== b.ust + b.ustYer; return T(s) === (al && us ? 'İkisinde de' : al ? 'Alt çeşnide' : us ? 'Üst çeşnide' : 'Hiç ayrılmaz'); });
kural('alt', /^(Donanımı bu|Donanıma işaret yazılmıyor)\. Hangi makam/, (q, s) => {
  const r = M(q).match(/^Karar: (.+) · Güçlü: (.+)$/), m = mk(T(s)), d = (q.soru.porte && q.soru.porte.donanim) || [];
  return m.karar === r[1] && m.gucluler.includes(r[2]) && donanimEs(d, m);
});
kural('alt', /^Hangi makam\?$/, (q, s) => { const r = M(q).match(/^Karar (.+) · güçlü (.+) · (.+) seyir$/), m = mk(T(s)); return m.karar === r[1] && m.gucluler.includes(r[2]) && m.seyir === r[3]; });
kural('alt', /^Diziye, güçlüye ve seyre bak/, (q, s) => {
  const r = M(q).match(/^Güçlü (.+?)(?: · ikinci güçlü (.+))? · (\S+) seyir$/), m = mk(T(s));
  return esit(komalari(q.soru), m.komalar) && m.guclu === r[1] && (!r[2] || m.gucluler.includes(r[2])) && m.seyir === r[3];
});
kural('alt', /^Hangi perde yalnız (.+) dizisinde var/, (q, s, e) => {
  const [a, b] = M(q).split(' ile ').map(mk), k = perde[T(s)].k % 53, V = m => m.komalar.some(x => x % 53 === k);
  if (a.ad !== e[1] || a.karar === undefined) throw new Error('makam uyuşmuyor');
  return V(a) && !V(b);
});
// Bölümlü makamlar: portedeki bölümün adı, bölümlerden makam
const bolumler = Object.values(B.bolum).flat();
kural('alt', /^Portede bu makamın bir bölümü var/, (q, s) => {
  const k = komalari(q.soru), b = bolumler.find(x => x.ad === T(s));
  if (!b) throw new Error('bölüm yok: ' + T(s)); if (!B.bolum[M(q)].some(x => esit(x.komalar, k))) throw new Error('porte bu makamın bölümü değil');
  return esit(b.komalar, k);
});
// Aynı aralıklar (yazıda bir komalık kayma sayılmaz), verilen perdeden
kural('alt', /^Buraya göçürülünce hangi makam olur/, (q, s) => { const m = M(q).match(/^(.+) dizisi (.+) perdesinde$/), a = fark(mk(m[1]).komalar), x = mk(T(s)); return x.karar === m[2] && fark(x.komalar).every((y, i) => Math.abs(y - a[i]) <= 1); });
kural('alt', /^Bu bölümler hangi makamı verir/, (q, s) => { mk(T(s)); return (B.bolum[T(s)] || []).map(b => b.ad).join(', sonra ') === M(q); });
kural('alt', /^Mavi nokta başlangıç/, (q, s, m, sp) => sp(q.soru).seyir === T(s));
kural('alt', /^Bu anlatıma uyan çizgi/, (q, s, m, sp) => ({ 'Karar civarından başlar, güçlüye ve tize doğru yükselir, sonunda karara iner.': 'çıkıcı', 'Tiz bölgeden başlar, aşağı doğru inerek karara varır.': 'inici', 'Güçlü civarından başlar, iki yana gezinir, sonunda karara iner.': 'inici-çıkıcı' }[M(q)] === sp(s).seyir));
kural('alt', /^Bu makamın seyrini hangi çizgi/, (q, s, m, sp) => mk(M(q)).seyir === sp(s).seyir);
kural('alt', /^Ezgi hangi perdede (yarım|tam) karar/, (q, s, m) => m[1] === 'tam' ? mk(M(q)).karar === T(s) : mk(M(q)).gucluler.includes(T(s)));
kural('alt', /^Çizgide “(karar|güçlü)” yazan yer/, (q, s, m) => m[1] === 'karar' ? mk(M(q)).karar === T(s) : mk(M(q)).gucluler.includes(T(s)));
kural('alt', /^Ezgi nereden başlar/, (q, s) => { const m = mk(M(q).split(' · ')[0]); return B.SEYIR[m.seyir].test(T(s)) && (m.seyir === 'inici' || T(s).includes('(' + (m.seyir === 'çıkıcı' ? m.karar : m.guclu) + ')')); });
kural('alt', /^Seyri nasıldır/, (q, s) => mk(M(q)).seyir === T(s));
// Asma karar: durulan perdenin karar türü, perdesi, çeşnisi
const kararTuru = (m, p) => p === m.karar ? 'Tam karar' : p === m.guclu ? 'Yarım karar' : (B.asma[m.id] || []).some(a => a.perde === p) ? 'Asma karar' : null;
const cesniKok = id => cesni[id].ad.replace(/ (Dörtlüsü|Beşlisi)$/, '');
const eksiz = t => t.replace(/’[dt][ae]$/, '');
// “Segâh’ta Hüzzam çeşnisiyle asma karar” → { perde, cesni }
const asmaOku = t => { const r = t.match(/^(.+?’[dt][ae])(?: (.+) çeşnisiyle)? asma karar$/); if (!r) throw new Error('asma karar okunamadı: ' + t); return { perde: eksiz(r[1]), cesni: r[2] || null }; };
const asmaVar = (m, a) => (B.asma[m.id] || []).some(x => x.perde === a.perde && (a.cesni ? x.cesni.some(c => cesniKok(c) === a.cesni) : !x.cesni.length));
kural('alt', /^Bu hangi karar/, (q, s) => { const r = M(q).match(/^(.+) makamında ezgi (.+) durdu$/), t = kararTuru(mk(r[1]), eksiz(r[2])); if (!t) throw new Error('makamda böyle bir durak yok: ' + M(q)); return t === T(s); });
kural('alt', /^Ezgi hangi perdede asma karar/, (q, s) => { const m = mk(M(q)), t = kararTuru(m, T(s)); if (!t && B.sigar(m, T(s), null)) throw new Error('çeldirici makamın kendi sesi: ' + T(s)); return t === 'Asma karar'; });
kural('alt', /^Bu asma kararda hangi çeşni/, (q, s) => {
  const m = mk(M(q)), k = komalari(q.soru), f = fark(k), c = Object.values(cesni).filter(x => esit(x.aralik, f));
  const a = B.asma[m.id].find(x => perde[x.perde].k === k[0]);
  if (!a || !c.some(x => a.cesni.includes(x.id))) throw new Error('portedeki çeşni bu makamın asma kararı değil');
  return Object.values(cesni).some(x => cesniKok(x.id) === T(s) && x.aralik.slice(0, f.length).join() === f.slice(0, x.aralik.length).join());
});
kural('alt', /^Bu duraklar hangi makamın/, (q, s) => {
  const r = M(q).match(/^Tam karar (.+) · yarım karar (.+) · (.+)$/), m = mk(T(s)), a = asmaOku(r[3]);
  if (m.karar !== r[1] || !m.gucluler.includes(r[2])) return false;
  return asmaVar(m, a) || Object.values(cesni).some(c => cesniKok(c.id) === a.cesni && B.sigar(m, a.perde, c.id)) || (!a.cesni && B.sigar(m, a.perde, null));
});
kural('soru', /^👂 Bu ezgi hangi makamda/, () => null);   // SymbTr ezgileri: kulak-seyir.js denetiminde bakılır

// ---- Ahenk ----
const ah = t => { const a = adla(ahenk, t); if (!a) throw new Error('ahenk yok: ' + t); return a; };
const ahYeni = a => a.yeni + (a.halk ? ' (' + a.halk + ')' : '');
kural('alt', /^Yeni adı/, (q, s) => ahYeni(ah(M(q))) === T(s));
kural('alt', /^Bu hangi ahenk\?$/, (q, s) => ahYeni(ah(T(s))) === M(q));
kural('alt', /^Bu ahenkte Rast perdesi/, (q, s) => ah(M(q)).rast === T(s));
kural('alt', /^Rast perdesi (.+) sesinden duyuluyor/, (q, s, m) => ah(T(s)).rast === m[1] && !ah(T(s)).ney);
kural('alt', /^Sarı tuş yazılan Rast/, (q, s, m, sp) => { const v = sp(q.soru).tuslar; if (v[0].y !== 7) throw new Error('yazılan tuş Sol değil'); return !ah(T(s)).ney && 2 - ah(T(s)).yarim === v[1].y; });
kural('alt', /İşaretli olan hangi ahenk/, (q, s, m, sp) => { const n = sp(q.soru).ney; return ahenk[n.vurgu] === ah(T(s)) && neySira(n); });
kural('alt', /Bu ahengin neyi hangisi/, (q, s, m, sp) => { const n = sp(s).ney; return ahenk[n.vurgu] === ah(M(q)) && neySira(n); });
function neySira(n) { const y = n.liste.slice().sort((a, b) => a.sira - b.sira).map(x => ahenk[x.id].yarim); if (!y.every((v, i) => !i || v > y[i - 1])) throw new Error('ney sırası'); return true; }
kural('alt', /^Halk arasında böyle anılan (ney|nısfiye)/, (q, s, m) => { const a = ah(T(s)); return a.halk && '“' + a.halk + '”' === M(q) && a.ney === (m[1] === 'ney'); });
kural('alt', /^Önce Bolâhenk’te/, (q, s) => { const [a, b] = q.dinle.parcalar.map(p => sesK(p)[0]); return Math.abs((a - b) * 12 / 53 - ah(T(s)).yarim) < 0.35; });
kural('alt', /^Hesapla: Rast bu ahenkte (.+) sesinden/, (q, s, m) => { const r = M(q).match(/^(.+): (.+) hangi sesten/), a = ah(r[1]); if (a.rast !== m[1]) throw new Error('rast'); return sesPc(T(s)) === yarimMod(YARIM[HARF.indexOf(a.rast)] + TAM_YARIM[r[2]]); });

// ---- Seçim dışı tipler: hata listesi döndürür ----
const yKarsi = (q, hedefler) => {   // hedefler: kabul edilmesi gereken yazım listeleri
  const y = q.yer, L = y.kabul || [y.beklenen], im = x => JSON.stringify(x.map(n => [n.h, n.o, n.a || null]));
  const h = [], K = L.map(im).sort(), H = hedefler.map(im).sort();
  if (!esit(K, H)) h.push('kabul edilen yazımlar ' + K + ' ≠ ' + H);
  if (!L.map(im).includes(im(y.beklenen))) h.push('beklenen kabul listesinde yok');
  if (y.slotlar.length !== y.beklenen.length) h.push('slot sayısı');
  y.slotlar.forEach((s, i) => { if (s.sabit && im([s.sabit]) !== im([y.beklenen[i]])) h.push('verilen nota beklenenle tutmuyor'); });
  if (!y.slotlar.some(s => !s.sabit)) h.push('doldurulacak nota yok');
  if (y.beklenen.some((n, i) => n.a && !y.slotlar[i].sabit) && !y.palet) h.push('işaret paleti yok');
  return h;
};
// Ardışık harflerle yazım: ilk notadan başlayıp her ses bir sonraki harfe
function harfliYazim(bas, f) {
  const L = [bas]; let k = koma(bas), a = bas.o * 7 + bas.h;
  f.forEach(x => { k += x; a++; const o = Math.floor(a / 7), h = a % 7, d = k - (o * 53 + B.DOGAL[h]); const t = Object.keys(B.ARIZA).find(z => B.ARIZA[z] === Math.abs(d)); L.push({ h, o, a: d === 0 ? null : t ? (d > 0 ? '+' : '-') + t : '!' + d }); });
  return L;
}
function digerCoz(q, sp) {
  for (const f of module.exports.ekTip) { const r = f(q, sp); if (r) return r; }
  const h = [], m = M(q), alt = q.alt || '';
  if (q.tip === 'yer') {
    if (q.kartPerde) {
      const Y = yazimlar(perde[q.kartPerde].k), r = alt.match(/^(.+): (.+?)’\S+ (\d+) koma tiz/);
      if (m !== q.kartPerde) h.push('kart perdesi');
      if (r) { const altK = perde[r[2]]; if (!altK.tam || perde[q.kartPerde].k - altK.k !== +r[3]) h.push('koma uzaklığı yanlış: ' + alt); }
      return h.concat(yKarsi(q, [Y]));
    }
    if (perde[m] && !/Eksik|İlk ses/.test(alt)) {
      let k = perde[m].k; if (/pestini/.test(alt)) k -= 53; if (/tizini/.test(alt)) k += 53;
      const Y = yazimlar(k);
      if (/İki yazımını/.test(alt)) return yKarsi(q, [Y]);
      if (/^Diyezli/.test(alt)) return yKarsi(q, [[Y.find(n => n.a[0] === '+')]]);
      if (/^Bemollü/.test(alt)) return yKarsi(q, [[Y.find(n => n.a[0] === '-')]]);
      if (/iki yazımdan biri/.test(alt) !== (Y.length === 2)) h.push('yönerge yazım sayısına uymuyor');
      return h.concat(yKarsi(q, Y.map(n => [n])));
    }
    const b = q.yer.beklenen; let f = null;
    if (q.kulak) { const k = calinan(q.dinle.parcalar[0]); f = fark(k); if (koma(b[0]) !== k[0]) h.push('ilk ses çalınanla aynı değil'); }
    else if (/→/.test(m)) { const g = gocKaynak(m); f = g.f; if (koma(b[0]) !== g.bas) h.push('başlangıç perdesi'); }
    else if (adla(cesni, m)) { const c = cAd(m); f = c.aralik; if (!/Aynı aralıklarla/.test(alt) && koma(b[0]) !== perde[c.yer].k) h.push('çeşni yerinde değil'); }
    else { const M_ = adla(makam, m.replace(/ makamı dizisi$/, '')); if (!M_) return ['tanınmayan yer sorusu: ' + m]; f = makamF(M_).split(',').map(Number); if (/Makamın dizisini/.test(alt) && koma(b[0]) !== M_.komalar[0]) h.push('karar'); }
    const y = harfliYazim(b[0], f.map((x, i) => koma(b[i + 1] || b[0]) - koma(b[i]) === 13 && x === 12 ? 13 : x));
    if (y.some(n => /!/.test(n.a || ''))) h.push('yazılamayan nota');
    if (!esit(cAra(fark(b.map(koma))), cAra(f))) h.push('aralıklar yanlış');
    return h.concat(yKarsi(Object.assign({}, q, { yer: Object.assign({}, q.yer, { kabul: [q.yer.beklenen] }) }), [y]));
  }
  if (q.tip === 'sinif') {
    const coz = {
      'Alttaki tam perdeden kaç koma tiz?': t => { const p = perde[t]; let a = null; B.PERDE.forEach(x => { if (x.tam && x.k < p.k) a = x; }); return String(p.k - a.k); },
      'Her aralığı koma sayısıyla eşleştir': t => aralikBul(x => x.ad === t || x.ad.replace('Mücenneb', 'Müc.') === t).k,
      'Her usul kaç zamanlı?': t => String(uM(t).zaman), 'Her büyük usul kaç zamanlı?': t => String(B.buyuk[t].reduce((a, b) => a + b, 0)), 'Her çeşni hangi perdede kurulur?': t => cAd(t).yer, 'İlk aralığı hangisi?': t => cAd(t).formul[0],
      'Her makamın güçlüsü hangi perde?': t => mk(t).guclu, 'Her makamı seyrine göre yerleştir': t => mk(t).seyir,
      'Aynı dizi, dört ayrı perde: hangi makam nerede karar verir?': t => mk(t).karar
    }[m] || (/: hangi perdede hangi karar yapılır\?$/.test(m) ? t => kararTuru(mk(m.split(': ')[0]), t) : null);
    const K = q.sinif.kutular.map(k => k.key);
    if (new Set(K).size !== K.length) h.push('yinelenen kutu');
    q.sinif.ogeler.forEach(o => {
      let d;
      if (/^Her işareti/.test(m)) { const i = isaretten(glif(o)); d = /simge harfiyle/.test(m) ? i.ar.kod : i.ar.ad; }
      else if (coz) d = coz(o.metin); else { h.push('tanınmayan sınıflama: ' + m); return; }
      if (d !== String(o.dogru)) h.push((o.metin || o.key) + ' → ' + o.dogru + ' (doğrusu ' + d + ')');
      if (!K.includes(String(o.dogru))) h.push('kutusu yok: ' + o.dogru);
    });
    if (q.sinif.ogeler.length < 3) h.push('öğe az');
    return h;
  }
  if (q.tip === 'dizi') {
    const d = q.dizi, b = d.beklenen, hav = d.havuz.map(x => x.key);
    if (b.length !== d.uzunluk) h.push('uzunluk');
    b.forEach(x => { if (!hav.includes(x)) h.push('havuzda yok: ' + x); });
    if (new Set(hav).size !== hav.length) h.push('havuzda yinelenen taş');
    if (!d.tekrarli && new Set(b).size !== b.length) h.push('tek kullanımlık taş iki kez gerekiyor');
    const metin = k => d.havuz.find(x => x.key === k).metin;
    if (h.length) return h;
    if (/^Heceleri sırayla/.test(alt)) { if (uM(m.split(' · ')[0]).hece !== b.map(metin).join(' ')) h.push('heceler'); }
    else if (/^Aralıkları sırayla/.test(alt)) { if (cAd(m).formul !== b.join('')) h.push('formül'); }
    else if (/aralık taşlarını/.test(alt)) { if (cAra(b.map(x => B.HK[x])) !== calC(q.dinle.parcalar[0])) h.push('çalınan aralıklar'); }
    else if (/önce alt parça/.test(alt)) { const x = mk(m); if (!esit(b.map(metin), [cesni[x.alt].ad + ' · ' + x.altYer, cesni[x.ust].ad + ' · ' + x.ustYer])) h.push('parçalar'); }
    else if (/^Makamı kur/.test(alt)) { const x = mk(m); if (!esit(b.map(metin), [cesni[x.alt].ad, x.altYer, cesni[x.ust].ad, x.ustYer])) h.push('kurgu'); }
    else if (/^Seyri sırala/.test(alt)) {
      const [ad, s] = m.split(' · '), x = mk(ad), t = b.map(metin);
      if (x.seyir !== s) h.push('seyir türü');
      const bas = { 'çıkıcı': x.karar + ' civarından başla', 'inici': 'Tiz bölgeden başla', 'inici-çıkıcı': x.guclu + ' civarından başla' }[s], durak = (y, tur) => eksiz(y.replace(' ' + tur, '')) === (tur === 'tam karar' ? x.karar : x.guclu) && y.endsWith(tur);
      if (t[0] !== bas || !durak(t[1], 'yarım karar') || !durak(t[3], 'tam karar') || !asmaVar(x, asmaOku(t[2]))) h.push('sıra');
      if (!d.kabul.some(k => esit(k, b)) || d.kabul.length !== 2) h.push('kabul listesi');
      if (d.havuz.length !== 6) h.push('yanlış adım eksik');
      if (d.havuz.filter(z => !b.includes(z.key)).some(z => /asma karar/.test(z.metin))) h.push('ikinci asma karar taşı');
      d.havuz.filter(z => !b.includes(z.key)).forEach(z => { if (t.includes(z.metin)) h.push('yanlış adım doğruyla aynı'); });
    }
    else if (/^Bölümlerinden kur/.test(alt)) {
      if (!esit(b.map(metin), B.bolum[m].map(x => x.ad))) h.push('bölümler');
      if (d.havuz.length < b.length + 2) h.push('yanlış bölüm az'); if (d.havuz.some(z => !bolumler.some(x => x.ad === z.metin))) h.push('tanınmayan bölüm');
    }
    else if (/^En tiz ahenk önce/.test(alt)) { const y = b.map(k => ahenk[k].yarim); if (!y.every((v, i) => !i || v > y[i - 1])) h.push('sıra'); }
    else h.push('tanınmayan dizi sorusu: ' + m + ' | ' + alt);
    return h;
  }
  if (q.tip === 'vur') { const u = uM(m); return oranEs(q.vur.olaylar, u) && q.vur.olaylar.every((e, i) => e.sap === u.vurus[i].sap) ? h : ['vuruşlar']; }
  if (q.tip === 'ozel' && q.klavye && /^Sarı tuş bu ahenkte Rast/.test(alt)) {
    const r = m.match(/^(.+): (.+) hangi tuştan/), a = ah(r[1]), f = TAM_YARIM[r[2]], K = q.klavye;
    if (K.verilen[0].y !== 2 - a.yarim) h.push('Rast tuşu'); if (K.hedefY !== 2 - a.yarim + f || K.hedefPc !== yarimMod(YARIM[HARF.indexOf(a.rast)] + f)) h.push('tuş');
    if (sesPc(K.hedefEtiket) !== K.hedefPc || !q.aciklama.includes(' ' + f + ' yarım ses')) h.push('açıklama'); if (!(K.bas <= K.verilen[0].y && K.hedefY <= K.son)) h.push('klavye dışında'); return h;
  }
  if (q.tip === 'ozel' && q.klavye) { const a = ah(m); if (q.klavye.hedefPc !== yarimMod(YARIM[HARF.indexOf(a.rast)])) h.push('tuş'); if (q.klavye.hedefY !== 2 - a.yarim) h.push('tuş yeri'); if (q.klavye.verilen[0].y !== 7) h.push('yazılan tuş'); return h; }
  if (q.tip === 'ozel' && q.dokun) {
    const x = mk(m), k = q.dokun.notalar.map(koma), D = q.dokun.hedef;
    if (!/^Dizide (birinci )?güçlü perdeye dokun$/.test(alt)) return ['tanınmayan dokunma sorusu: ' + alt];
    if (!esit(k, x.komalar)) h.push('dizi yanlış');
    if (D.length !== 1 || k[D[0]] !== perde[x.guclu].k) h.push('dokunulacak nota yanlış');
    // dizide ikinci güçlü de varsa soru hangisini istediğini söylemeli
    if (x.gucluler.filter(p => k.includes(perde[p].k)).length > 1 && !/birinci/.test(alt)) h.push('dizide iki güçlü var, soru belirsiz');
    return h;
  }
  return ['tanınmayan tip ' + q.tip];
}
function secimCoz(q, sp) {
  for (const r of R) {
    const m = String(r.yer === 'alt' ? (q.alt || '') : M(q)).match(r.re);
    if (!m) continue;
    const L = q.siklar.map(s => r.f(q, s, m, sp));
    if (L.every(x => x === null)) return { atla: true };
    return { dogrular: q.siklar.filter((s, i) => L[i]).map(s => s.key), kural: String(r.re) };
  }
  return { yok: true };
}
module.exports = { secimCoz, digerCoz, BILGI, onceKural: (yer, re, f) => R.unshift({ yer, re, f }), ekTip: [], kuralSayisi: () => R.length, calinan, cesniHata, oranEs, M, T, cAd, mk, uM };
