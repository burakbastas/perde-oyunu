// Ana yoldaki bütün seviyelerden soru üretir, her birini bağımsız çözücüyle yeniden çözer.
'use strict';
const { secimCoz, digerCoz } = require('./coz');
require('./coz-bati'); require('./coz-akor'); require('./coz-usul'); require('./coz-gecki'); require('./coz-goster');
const { ezgiKurali } = require('./coz-arac');
const { aciklamaDenet } = require('./aciklama'), { zarfDenet } = require('./zarf');
// Dörtten az şıklı soru yalnız cevabı doğası gereği az olan biçimlerde olabilir (iki el, üç seyir türü, üç kez çalan dizi…)
const AZ_SIK = [[2, /Doğru mu, yanlış mı|hangi elle|yazılan bu dizi mi|pestten tize mi|Kaç ses duydun|Dinle ve adını seç|İkisi aynı perdeden başlıyor|İkincisi başka bir perdeden|İki kez: önce karar|aynı perdeden çalıyor; yalnız|dizileri aynı perdeden|farklı\. (Hangisi|Kaçıncı|Hangi ölçü)|^İlk ses |Tek çalım/],
  [3, /akor hangi durumda|kaç zamanlı|Soru işaretli vuruş|portesini seç|aynı perdeden sırayla çalıyor|yalnız bir|çalıyor; ikisi aynı|eksik perde hangisi|hangi dizinin göçürülmüşü|makamın dizisi hangisi|Mavi nokta|Bu hangi karar|Bu anlatıma|seyrini hangi çizgi|Seyri nasıldır|başka bir ahenkte|İki ses çalıyor|hangi minör türü|yükseltilen ses|Duyduğun ritim|Aynı adlı/]];
const enAzSik = (s, q) => { const a = q.alt || (q.soru && q.soru.metin) || ''; for (const [n, re] of AZ_SIK) if (re.test(a)) return n; return /^db1|^u1/.test(s.id) ? 3 : s.kulak ? 3 : 4; };
// Çalınan her şey duyulabilir hızda ve ses alanında mı, olaylar sırayla mı ilerliyor
function calmaDenet(q) {
  const h = [], tempo = d => { const sn = typeof d.onaltilikSn === 'function' ? d.onaltilikSn() : d.onaltilikSn; if (sn != null && !(sn >= 0.02 && sn <= 0.5)) h.push('tempo: onaltılık ' + sn + ' sn'); if (d.devir != null && !(d.devir >= 1 && d.devir <= 4)) h.push('devir ' + d.devir); };
  [q.dinle, q.vur, q.vur && q.vur.dinle].filter(Boolean).forEach(tempo);
  ((q.dinle && q.dinle.parcalar) || []).forEach(p => {
    const L = (p.olaylar || []).filter(e => !e.tik);
    if (L.some((e, i) => i && e.t < L[i - 1].t)) h.push('sesler sırasız');
    if (L.some(e => e.hz != null && !(e.hz >= 80 && e.hz <= 1100))) h.push('ses alanı dışında: ' + L.map(e => Math.round(e.hz)).join());
    if (L.length > 1 && L[L.length - 1].t - L[0].t > 30) h.push('çok uzun ezgi');
  });
  return h;
}
// İpucu düşündürmeli: şıklardan yalnız doğru olanın adı ipucunda geçiyorsa cevabı söylüyordur. Ad benzerliği olan biçimler (Çargâh makamı, koma aralığı) dışında
const IPUCU_SERBEST = /hangi makamın|hangi aralığı|aralık hangisi|birleşim hangi|bir oktav|Simgesi|simge harfi|Hangi makam|donanımı/;
function ipucuSoyluyor(q) {
  if (q.tip !== 'secim' || !q.ipucu || IPUCU_SERBEST.test(q.alt || '')) return false;
  const k = x => String(x || '').replace(/<[^>]+>/g, '').toLocaleLowerCase('tr'), i = k(q.ipucu).replace(/acem aşiran/g, ''), gecen = q.siklar.filter(x => x.metin && new RegExp('(^|[^a-zçğıöşüâîû0-9])' + k(x.metin).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-zçğıöşüâîû0-9])').test(i));
  return gecen.length === 1 && gecen[0].key === q.dogru;
}
const DALLAR = ['koma', 'perde', 'usul', 'cesni', 'gocurme', 'makam', 'ahenk', 'tmd', 'bati'];
// Araçlar'daki antrenmanlar (kulak eğitimi, aralık kademeleri, Batı dikte aracı) da seviye gibi çözülür
const ARACLAR = `(function () {
  const L = [], ekle = (id, n, f) => L.push({ id: 'arac ' + id, soruSay: n, uret: f, arac: true, kulak: true });
  AR_KADEMELER.forEach(kd => ekle('aralık ' + kd.no, 10, () => arSorular(kd, 10)));
  BD_KADEMELER.forEach(kd => ekle('dikte ' + kd.no, kd.plan.length, () => bdSorular(bdKademeL(kd, { bd: { kadans: Math.random() < 0.5 } }), kd.plan)));
  [1, 2, 3, 4].forEach(z => ['cesni', 'makam', 'gocurme'].forEach(sk => KA_HAVUZ[sk].forEach(hv => KA_TUR[sk].forEach(tr => {
    const Z = K_ZORLUK[z], mk = sk === 'gocurme' && hv[0] === 'makam', gocur = sk === 'gocurme' ? (z >= 4 ? 'rastgele' : 'makam') : z >= 4 ? (sk === 'cesni' ? 'makam' : 'rastgele') : 'yok';
    if (mk && tr[0] !== 'karisik') return;
    ekle(sk + ' ' + hv[0] + ' ' + tr[0] + ' ' + z, 10, () => { const o = { havuz: hv[2], sik: Z.sik, minUzak: Z.minUzak, yon: Z.yon, gocur: gocur, adim: null }; if (sk === 'makam' || mk) o.makamHavuz = hv[2]; return kUretici(mk ? ['makamDizi'] : tr[2], o)(10); });
  }))));
  return L;
})()`;
// Sesli soru işareti (sessiz kipte çıkmaz, Tekrar'a girmez), çalım düğmelerinin numaraları, ipucu ve kurulan makamın yazısı
function ekDenet(q) {
  const H = [], sesli = /👂/.test((q.soru && q.soru.metin || '') + (q.alt || ''));
  if (sesli && !q.kulak) H.push('sesli soru kulak diye işaretlenmemiş');
  const no = q.dinle && Object.values(q.dinle).filter(Array.isArray).map(L => L.map(x => x && x.etiket)).find(L => L.length > 1 && L.every(x => /^\d+/.test(x || '')));
  if (no && no.some((x, i) => parseInt(x, 10) !== i + 1)) H.push('çalım numaraları yanlış: ' + no.join());
  const m = (q.alt || '').match(/makamın (karar|yeden) perdesi/);
  if (m && q.ipucu !== (m[1] === 'karar' ? 'Alt parçanın yeri' : 'Kararın hemen altındaki ses')) H.push('ipucu soruya uymuyor: ' + q.ipucu);
  if (/^Makamı kur: alt çeşni/.test(q.alt || '') && !(q.aciklama || '').includes(q.dogruMetin)) H.push('kurulacak makam yazısı açıklamayla tutmuyor: ' + q.dogruMetin);
  return H;
}
// "Doğru cevap: …" satırı seçilmesi gereken şıkla aynı şeyi söylemeli
const sade = x => String(x || '').replace(/<[^>]+>/g, '').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}♯♭♮+/]/gu, '');
function dogruMetinTutar(q) {
  const c = q.siklar.find(x => x.key === q.dogru); if (!c || c.metin == null) return true;
  const a = sade(c.metin), b = sade(q.dogruMetin); return !!b && (a.includes(b) || b.includes(a) || a.slice(0, 4) === b.slice(0, 4));
}
// tur: seviye başına kaç kez üretilsin. Dönüş: { soru, atla, hatalar: [[seviye, mesaj]], kurallar }
function sorulariCoz(o, tur, secenek) {
  secenek = secenek || {};
  const S = { soru: 0, atla: 0, hatalar: [], kurallar: {} }, cizim = o.calistir('__cizim');
  const birimler = o.calistir('(' + JSON.stringify(DALLAR) + ').map(d => gercekUniteler(d)).flat()');
  const hata = (s, q, m) => { if (S.hatalar.length < 400) S.hatalar.push([s.id, m + ' | ' + ((q.soru && q.soru.metin) || '(çizim)') + ' | ' + (q.alt || '')]); };
  if (secenek.arac !== false) birimler.push({ seviyeler: o.calistir(ARACLAR) });
  const cevap = {};   // aynı kalıptaki farklı soruların hepsinin cevabı aynıysa soru bir şey ölçmez
  for (const u of birimler) for (const s of u.seviyeler) {
    if (secenek.seviye && !secenek.seviye.test(s.id) || secenek.sec && !secenek.sec.includes(s.id)) continue;
    for (let t = 0; t < (s.arac ? Math.ceil(tur / 4) : tur); t++) {
      const L = s.uret(s.soruSay);
      if (L.length !== s.soruSay) hata(s, {}, 'soru sayısı ' + L.length + ' ≠ ' + s.soruSay);
      for (const q of L) {
        S.soru++;
        if (secenek.erken && S.hatalar.length) return S;
        const yazi = [q.soru && q.soru.metin, q.alt, q.dogruMetin, q.aciklama, q.ipucu, q.formul].concat((q.siklar || []).map(x => x.metin)).join(' ');
        if (/\?/.test(q.formul || '')) hata(s, q, 'formülde bilinmeyen aralık: ' + q.formul);
        const et = ((q.soru && q.soru.porte && q.soru.porte.etiketler) || []).filter(x => /^\d+$/.test(x));   // portede sıra numaraları
        if (et.length > 2 && et.some((x, i) => +x !== i + 1)) hata(s, q, 'sıra numaraları yanlış: ' + et.join());
        if (/undefined|NaN|\[object|\bnull\b/.test(yazi)) hata(s, q, 'bozuk metin: ' + yazi.slice(0, 80));
        calmaDenet(q).concat(ezgiKurali(q)).forEach(m => hata(s, q, m)); if (ipucuSoyluyor(q)) hata(s, q, 'ipucu cevabı söylüyor: ' + q.ipucu);
        if (secenek.zarf !== false) zarfDenet(s.id, q).forEach(m => hata(s, q, m));
        try {
          ekDenet(q).concat(aciklamaDenet(q)).forEach(m => hata(s, q, m));
          if (q.tip === 'secim' && q.soru.metin && q.alt && !s.arac) { const c = cevap[u.id + '|' + q.alt] = cevap[u.id + '|' + q.alt] || { s, q, n: 0, soru: new Set(), dogru: new Set() }; c.n++; c.soru.add(q.soru.metin); c.dogru.add(q.dogruMetin); }
          if (q.tip === 'secim') {
            const K = q.siklar.map(x => x.key);
            if (!K.includes(q.dogru)) hata(s, q, 'doğru cevap şıklarda yok');
            if (new Set(K).size !== K.length) hata(s, q, 'yinelenen şık');
            if (!dogruMetinTutar(q)) hata(s, q, 'doğru cevap yazısı şıkla tutmuyor: ' + q.dogruMetin);
            const met = q.siklar.map(x => x.metin).filter(x => x != null); if (new Set(met).size !== met.length) hata(s, q, 'aynı yazılı şık');
            if (K.length < (s.arac ? 2 : enAzSik(s, q))) hata(s, q, 'az şık: ' + K.length);
            if (K.length < 2 || K.length > (s.arac || /^👂.*farklı\. Hangisi/.test(q.alt || '') ? 16 : 4)) hata(s, q, 'şık sayısı ' + K.length);
            const no = met.map(x => (x.match(/^(\d+)\. (?:nota|ses|ölçü|vuruş|çalım)/) || [])[1]);   // sıra numaralı şıklar karıştırılmaz
            if (no.length > 1 && no.every(Boolean) && (!q.sirali || no.some((x, i) => i && +x <= +no[i - 1]))) hata(s, q, 'numaralı şıklar sırasız: ' + no.join());
            const r = secimCoz(q, cizim);
            if (r.yok) hata(s, q, 'çözücü kuralı yok');
            else if (r.atla) S.atla++;
            else { S.kurallar[r.kural] = (S.kurallar[r.kural] || 0) + 1; if (r.dogrular.length !== 1 || r.dogrular[0] !== q.dogru) hata(s, q, 'cevap ' + q.dogru + ', çözücü ' + JSON.stringify(r.dogrular) + ' şıklar ' + K.join(',')); }
          } else digerCoz(q, cizim).forEach(m => hata(s, q, m));
        } catch (e) { hata(s, q, 'çözücü: ' + e.message); }
      }
    }
    if (secenek.sonra) secenek.sonra(s.id);
  }
  Object.values(cevap).forEach(c => { if (c.n >= 25 && c.soru.size >= 4 && c.dogru.size === 1) hata(c.s, c.q, 'cevap hep aynı: ' + [...c.dogru][0]); });
  return S;
}
module.exports = { sorulariCoz, DALLAR, ARACLAR };
