// Mutasyon testi: koda ve soru verisine bilerek tek bir hata eklenir; denetimler bunu yakalamalıdır.
//   node denetim/mutasyon.js [--say 600] [--tohum 1] [--dosya usul,makam] [--bas 0] [--isci 3] [--cikti dosya.json] [--sure dakika] [--esit 1]
// --sure: bu kadar dakika sonra yeni mutant başlatmaz. --esit 1: dosyalardan sırayla birer mutant alır (küçük dosyalar da tam taranır)
// Yakalanmayan (sağ kalan) mutant ya eksik bir denetimi ya da davranışı değiştirmeyen bir satırı gösterir.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), yol = require('path');
const { yukle, KOK } = require('./ortam');
const DOSYALAR = ['cekirdek', 'nota', 'perde', 'koma', 'cesni', 'makam', 'gocurme', 'bati', 'usul', 'tartim', 'ahenk', 'yeni', 'kulak', 'kulak-aralik', 'dikte', 'bdikte', 'tmdikte', 'adim', 'akor', 'usul-yeni', 'asma', 'makam-yeni', 'gecki', 'tadim', 'goster', 'motor', 'kalan', 'ortak', 'yazili', 'merdiven', 'hatakart'].map(f => 'js/' + f + '.js');
// Çizim, ses ve ekran düzeni sayıları (koordinat, süre, renk) bu testin konusu değildir: onlara ekran görüntüsüyle bakılır
const DISARI = /SVG|[Cc]iz|cizim|Dugme|dugme|Kart|kart|ders|Ders|ses|Ses|cal|Cal|Kur$|toast|modal|geri|Geri|hata|porteKirp|yerlestirici|klavye|panel|oto|Bas(lat|t[ıi]r)?$|kulakHazirla|^h$|^ekle$|kaliciDepolama|tampon|ertele|sallan|oynat|ritim|Pencere|Ekran/;

// ---------- Sözcüklere ayırma (yorum, metin ve düzenli ifadeleri tanır) ----------
function sozcukler(k) {
  const L = []; let i = 0, once = null;
  const it = (t, m, b) => { const x = { t, m, b }; L.push(x); if (t !== 'bos') once = x; };
  while (i < k.length) {
    const b = i, c = k[i];
    if (/\s/.test(c)) { while (/\s/.test(k[i] || '')) i++; continue; }
    if (c === '/' && k[i + 1] === '/') { while (i < k.length && k[i] !== '\n') i++; continue; }
    if (c === '/' && k[i + 1] === '*') { i = k.indexOf('*/', i) + 2; continue; }
    if (c === "'" || c === '"' || c === '`') { i++; while (k[i] !== c) i += k[i] === '\\' ? 2 : 1; i++; it('metin', k.slice(b, i), b); continue; }
    if (c === '/' && !(once && (/^(ad|sayi|metin)$/.test(once.t) && !/^(return|typeof|in|of|case)$/.test(once.m) || /^[)\]]$/.test(once.m)))) { let s = false; i++; while (k[i] !== '/' || s) { if (k[i] === '\\') i++; else if (k[i] === '[') s = true; else if (k[i] === ']') s = false; i++; } i++; while (/[a-z]/.test(k[i])) i++; it('duzenli', k.slice(b, i), b); continue; }
    if (/[0-9]/.test(c)) { while (/[0-9a-fA-FxX.]/.test(k[i] || '')) i++; it('sayi', k.slice(b, i), b); continue; }
    if (/[\p{L}_$]/u.test(c)) { while (/[\p{L}\p{N}_$]/u.test(k[i] || '')) i++; it('ad', k.slice(b, i), b); continue; }
    const op = ['===', '!==', '...', '=>', '<=', '>=', '&&', '||', '==', '!=', '++', '--', '+=', '-=', '*=', '/='].find(o => k.startsWith(o, i)) || c;
    i += op.length; it('isaret', op, b);
  }
  return L;
}
// Her sözcüğün içinde bulunduğu fonksiyon adı (en dıştaki ve en içteki adlı fonksiyon)
function yerler(L) {
  const Y = [], yigin = []; let ad = null, bekle = null, son = '';
  L.forEach((x, i) => {
    if (x.m === 'function' && L[i + 1].t === 'ad') bekle = L[i + 1].m;
    else if (x.m === 'function') bekle = L[i - 1] && L[i - 1].m === ':' ? L[i - 2].m : L[i - 1] && L[i - 1].m === '=' ? L[i - 2].m : '';
    if (!yigin.length && x.m === 'const' && L[i + 1].t === 'ad') son = L[i + 1].m;
    if (x.m === '{') { yigin.push(bekle); bekle = null; } else if (x.m === '}') yigin.pop();
    const y = yigin.filter(Boolean).concat(yigin.length && !yigin.some(Boolean) || !yigin.length ? [son] : []);
    y.islevde = yigin.some(z => z !== null);   // bir fonksiyonun içinde mi, yoksa yüklenirken mi çalışıyor
    Y.push(y);
  });
  return Y;
}
// Kuram verisi: aynı türden başka bir değerle değiştirilir (Neva → Hüseyni, TKS → KST gibi)
const ESLER = [
  ['Yegâh', 'Irak', 'Rast', 'Dügâh', 'Segâh', 'Bûselik', 'Çargâh', 'Neva', 'Hüseyni', 'Acem', 'Evç', 'Gerdâniye', 'Muhayyer'], ['T', 'K', 'S', 'B'], ['D', 'T', 'K'], ['u', 'd'],
  ['+k', '+bk', '+km', '+bm', '-k', '-bk', '-km', '-bm'], ['çıkıcı', 'inici', 'inici-çıkıcı'], ['nimsofyan', 'semai', 'sofyan', 'turkaksagi', 'aksak', 'duyek', 'curcuna'],
  ['d-cargah', 'd-buselik', 'd-kurdi', 'd-rast', 'd-ussak', 'd-hicaz'], ['b-cargah', 'b-buselik', 'b-kurdi', 'b-rast', 'b-huseyni', 'b-hicaz'], ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'], ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
  ['düm', 'tek', 'te', 'ke', 'düüm', 'teek'], ['van', 'izmir', 'gelibolu', 'ankara', 'karaman', 'terazi', 'bursa', 'sahur']];
// Yalnız görünüşü (kutu genişliği, yazı boyu) ya da deneme döngüsünün sınırını ayarlayan değerler: soru ve cevap değişmez
const GORSEL = /^(enAz|aralik|kucuk|kirp|genis|sirali)$/, DENEME = /^(d|deneme)$/;
const onemsiz = (L, i) => (L[i - 1] || {}).m === ':' && GORSEL.test((L[i - 2] || {}).m) || /^[<=]$/.test((L[i - 1] || {}).m) && DENEME.test((L[i - 2] || {}).m) && L[i].t === 'sayi' || L[i].m === '<' && DENEME.test((L[i - 1] || {}).m) && (L[i + 1] || {}).t === 'sayi'
  || (L[i - 2] || {}).m === '?' && GORSEL.test((L[i - 5] || {}).m);
const ISLEC = { '===': '!==', '!==': '===', '<': '<=', '<=': '<', '>': '>=', '>=': '>', '&&': '||', '||': '&&', '*': '/', '/': '*', '-': '+' };
function mutantlar(dosya, kaynak) {
  const L = sozcukler(kaynak), Y = yerler(L), M = [];
  L.forEach((x, i) => {
    if (Y[i].some(a => DISARI.test(a)) || onemsiz(L, i)) return;
    const ek = (yeni, tur) => M.push({ dosya, b: x.b, eski: x.m, yeni, tur, yer: Y[i].join('.'), islevde: Y[i].islevde });
    const o = L[i - 1] || {}, s = L[i + 1] || {};
    if (x.t === 'isaret') {
      if (x.m === '||' && (s.m === '{' || s.m === '[' || s.m === "''" || s.m === 'null' || s.m === '0')) return;   // yalnız boş değere karşı önlem
      if (ISLEC[x.m]) { if ((x.m === '-' || x.m === '*' || x.m === '/') && !/^(ad|sayi)$/.test(o.t) && !/^[)\]]$/.test(o.m)) return; ek(ISLEC[x.m], 'işleç'); }
      if (x.m === '+' && (s.t === 'sayi' || o.t === 'sayi') && o.t !== 'metin' && s.t !== 'metin') ek('-', 'işleç');
      if (x.m === '!' && s.m !== '!' && o.m !== '!') ek('', 'işleç');
    } else if (x.t === 'sayi' && /^\d+$/.test(x.m)) ek(String(+x.m + 1), 'sayı');
    else if (x.m === 'true' || x.m === 'false') ek(x.m === 'true' ? 'false' : 'true', 'mantık');
    else if (x.t === 'metin') {
      const m = x.m.slice(1, -1), E = ESLER.filter(e => e.includes(m));
      if (E.length) { const e = E[E.length > 1 && /'[ud]'/.test(s.m + (L[i + 2] || {}).m) ? 1 : 0]; ek("'" + e[(e.indexOf(m) + 1) % e.length] + "'", 'veri'); }
      else if (/^[TKSBA]{3,5}$/.test(m)) ek("'" + m.slice(1) + m[0] + "'", 'veri');
    }
  });
  return M.map(m => Object.assign(m, { satir: kaynak.slice(0, m.b).split('\n').length }));
}
const uygula = (k, m) => k.slice(0, m.b) + m.yeni + k.slice(m.b + m.eski.length);

// ---------- Hangi fonksiyonu hangi seviye ve sınama çalıştırıyor ----------
// Mutant yalnız ona değen denetimlerden geçer: aynı sürede daha çok mutant, ilgili seviyelerde daha çok soru
const anahtar = (dosya, yer) => dosya + ':' + String(yer).split('.')[0];
function isaretle(dosya, kaynak) {   // her fonksiyon gövdesinin başına iz bırakan bir deyim ekler
  const L = sozcukler(kaynak), Y = yerler(L); let c = kaynak, ekler = [];
  L.forEach((x, i) => {
    if (x.m !== 'function') return;
    let j = i + 1, d = 0; for (; ; j++) { if (L[j].m === '(') d++; else if (L[j].m === ')' && --d === 0) break; }
    if (L[j + 1].m === '{') ekler.push([L[j + 1].b + 1, "globalThis.__iz && (globalThis.__iz['" + anahtar(dosya, Y[j + 1][0]) + "'] = 1);"]);
  });
  ekler.sort((a, b) => b[0] - a[0]).forEach(([b, m]) => { c = c.slice(0, b) + m + c.slice(b); });
  return c;
}
function izHaritasi() {
  const { veriDenetle } = require('./veri'), { motorDenetle } = require('./motor'), { sorulariCoz } = require('./sorular');
  const deg = {}; DOSYALAR.forEach(d => { deg[d] = isaretle(d, fs.readFileSync(yol.join(KOK, d), 'utf8')); });
  const iz = {}, H = {}, al = (tur, ad) => { Object.keys(iz).forEach(k => { const h = H[k] = H[k] || { yukle: false, veri: false, seviye: [], sinama: [] }; if (ad == null) h[tur] = true; else h[tur].push(ad); delete iz[k]; }); };
  yukle.iz = iz;
  const o = yukle(deg, { tohum: 7, kanca: true }); al('yukle');
  const y0 = Object.keys(H); veriDenetle(deg, { ortak: false, iz: false }); al('veri');
  sorulariCoz(o, 3, { sonra: id => al('seviye', id) });
  motorDenetle(deg, false, { sonra: ad => { y0.forEach(k => { delete iz[k]; }); al('sinama', ad); } });   // her sınama uygulamayı yeniden yükler: yükleme izleri sayılmaz
  yukle.iz = null;
  return H;
}

// ---------- Bir mutantı denetimlerden geçir ----------
function dene(m) {
  const { veriDenetle } = require('./veri'), { motorDenetle } = require('./motor'), { sorulariCoz } = require('./sorular');
  const deg = { [m.dosya]: uygula(fs.readFileSync(yol.join(KOK, m.dosya), 'utf8'), m) };
  const h = m.islevde && workerData && workerData.harita ? workerData.harita[anahtar(m.dosya, m.yer)] || { bos: true } : null, tam = !h || h.yukle;
  if (h && h.bos) return 'ULAŞILMAYAN';
  let o;
  try { o = yukle(deg, { tohum: 7, kanca: true }); } catch (e) { return 'yükleme: ' + e.message; }
  if (o.uyarilar.length) return 'yükleme: ' + o.uyarilar[0];
  try {
    if (tam || h.veri) { const v = veriDenetle(deg, { ortak: false, iz: false }); if (v.length) return 'veri: ' + v[0]; }
    if (tam || h.seviye.length) { const s = sorulariCoz(o, tam ? 3 : h.seviye.length > 30 ? 4 : 12, { erken: true, sec: tam ? null : h.seviye }); if (s.hatalar.length) return 'soru: ' + s.hatalar[0].join(': '); }
    if (o.uyarilar.length) return 'soru: uyarı ' + o.uyarilar[0];
    const k = motorDenetle(deg, true, { sec: tam ? null : h.sinama, seviye: h && h.seviye.length > 120 ? null : h && h.seviye.length ? h.seviye : tam ? ['km1'] : null }); if (k.length) return 'motor: ' + k[0].join(': ');
    if (tam) { const y = veriDenetle(deg, { ortak: false, kuram: false }); if (y.length) return 'yapı izi: ' + y[0]; }
  } catch (e) { return 'çökme: ' + e.message; }
  return null;
}
if (!isMainThread) parentPort.on('message', m => parentPort.postMessage(dene(m)));
else if (require.main === module) {
  const A = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? v : process.argv[i + 1]; };
  const say = +A('say', 600), isci = +A('isci', 3), sec = A('dosya', ''), cikti = A('cikti', '');
  let t = +A('tohum', 1) | 0; const rast = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  let M = DOSYALAR.filter(d => !sec || sec.split(',').includes(d.slice(3, -3))).flatMap(d => mutantlar(d, fs.readFileSync(yol.join(KOK, d), 'utf8')));
  if (A('liste', '')) { const L = JSON.parse(fs.readFileSync(A('liste', ''), 'utf8')); M = M.filter(m => L.some(x => x.dosya === m.dosya && x.b === m.b && x.eski === m.eski && x.yeni === m.yeni)); }
  const toplam = M.length; for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; }
  if (+A('esit', 0)) { const G = {}; M.forEach(m => { (G[m.dosya] = G[m.dosya] || []).push(m); }); const Q = Object.values(G); M = []; while (Q.some(q => q.length)) Q.forEach(q => { if (q.length) M.push(q.shift()); }); }
  const bas = +A('bas', 0); M = M.slice(bas, bas + say);
  const S = [], harita = izHaritasi(), yeniIsci = () => new Worker(__filename, { workerData: { harita } }); let sira = 0, bitti = 0;
  const bitis = +A('sure', 0) ? Date.now() + A('sure', 0) * 60000 : Infinity;
  const isle = () => {
    let w = yeniIsci(), m, z, n = 0;
    const sonraki = () => { if (sira >= M.length || Date.now() > bitis) { w.terminate(); if (++bitti === Math.min(isci, 99)) rapor(); return; } m = M[sira++]; if (++n % 40 === 0) { w.terminate(); w = yeniIsci(); bagla(); }   // bellek şişmesin
      z = setTimeout(() => { son('zaman aşımı (sonsuz döngü)'); w.terminate(); w = yeniIsci(); bagla(); sonraki(); }, 40000); w.postMessage(m); };
    const son = r => { clearTimeout(z); S.push(Object.assign({ sonuc: r }, m)); if (S.length % 20 === 0) { console.log(S.length + '/' + M.length); if (cikti) fs.writeFileSync(cikti, JSON.stringify(S)); } };
    const bagla = () => { w.on('message', r => { son(r); sonraki(); }); w.on('error', e => { son('çökme: ' + e.message); w = yeniIsci(); bagla(); sonraki(); }); };
    bagla(); sonraki();
  };
  const rapor = () => {
    const ulas = S.filter(x => x.sonuc === 'ULAŞILMAYAN'); ulas.forEach(x => { S.splice(S.indexOf(x), 1); });
    const sag = S.filter(x => !x.sonuc), D = {};
    console.log('Hiçbir denetimin çalıştırmadığı (ekran) kodunda: ' + ulas.length + ' · ' + [...new Set(ulas.map(x => anahtar(x.dosya, x.yer)))].join(' '));
    S.forEach(x => { const d = D[x.dosya] = D[x.dosya] || [0, 0]; d[1]++; if (x.sonuc) d[0]++; });
    console.log('Mutant: ' + S.length + ' denendi (havuzda ' + toplam + '), ' + (S.length - sag.length) + ' yakalandı: %' + (100 * (S.length - sag.length) / S.length).toFixed(1));
    Object.keys(D).sort().forEach(d => console.log('  ' + d.padEnd(18) + D[d][0] + '/' + D[d][1]));
    const T = {}; S.forEach(x => { const k = x.sonuc ? x.sonuc.split(':')[0] : 'sağ kalan'; T[k] = (T[k] || 0) + 1; }); console.log(JSON.stringify(T));
    if (cikti) fs.writeFileSync(cikti, JSON.stringify(S, null, 1)); else sag.forEach(x => console.log('  sağ: ' + x.dosya + ':' + x.satir + ' [' + x.yer + '] ' + x.eski + ' → ' + x.yeni));
  };
  for (let i = 0; i < isci; i++) isle();
}
module.exports = { mutantlar, DOSYALAR };
