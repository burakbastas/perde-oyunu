// Veri denetimi: uygulamadaki kuram tabloları altın tabloyla (bilgi.js), ortak ders içeriği yapı ve
// parmak iziyle, sürüm numaraları birbiriyle karşılaştırılır.
'use strict';
const fs = require('fs'), yol = require('path'), kripto = require('crypto');
const { yukle, KOK } = require('./ortam'), B = require('./bilgi');
const IZ = yol.join(__dirname, 'ortak-iz.json');
const oku = f => fs.readFileSync(yol.join(KOK, f), 'utf8');

function kuram(o, H) {
  const es = (a, b, m) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) H.push(m + ': ' + x + ' ≠ ' + y); };
  const al = k => JSON.parse(o.calistir('JSON.stringify(' + k + ')'));
  es(al('PERDELER.map(p => [p.ad, p.koma, !!p.tam])'), B.PERDE.map(p => [p.ad, p.k, p.tam]), 'perdeler');
  al('PERDELER.map(p => [p.ad, p.parcalar])').forEach(([ad, L]) => es(L.map(B.koma).every(k => k === B.perde[ad].k) && L.length === B.yazimlar(B.perde[ad].k).length, true, 'yazım ' + ad));
  es(al('KM_VERI.map(v => [v.ad, v.kod.split(" - ")[0], v.koma])'), B.ARALIK.map(a => [a.ad, a.kod.split(' - ')[0], a.k.split(' - ').map(Number)]), 'koma tablosu');
  es(al('CESNILER.map(c => [c.id, c.ad, c.yer, c.formul, c.araliklar])').sort(), Object.values(B.cesni).map(c => [c.id, c.ad, c.yer, c.formul, c.aralik]).sort(), 'çeşniler');
  al('CESNILER.map(c => [c.id, c.yer, c.notalar])').forEach(([id, yer, L]) => { const c = B.cesni[id]; let k = B.perde[yer].k; es(L.map(B.koma), [k].concat(c.aralik.map(x => (k += x))), 'çeşni notaları ' + id); });
  es(al('Object.values(MAKAM).map(m => m.id)').sort(), Object.keys(B.makam).sort(), 'makam listesi');
  al('Object.values(MAKAM).map(m => [m.id, m.ad, m.alt, m.ust, m.karar, m.guclu, m.yeden, m.seyir, (m.sed ? m.donanimNota.map(n => HARF_AD[n.h] + n.a[0] + n.a.slice(1)) : m.donanim), MAKAM_GUCLU2[m.id] || []])').forEach(([id, ad, alt, ust, karar, guclu, yeden, seyir, don, g2]) => {
    const m = B.makam[id]; if (!m) return;
    es([ad, alt, ust, karar, guclu, yeden, seyir || m.seyir], [m.ad, [m.alt, m.altYer], [m.ust, m.ustYer], m.karar, m.guclu, m.yeden, m.seyir], 'makam ' + id);
    es([guclu].concat(g2).sort(), m.gucluler.slice().sort(), 'güçlüler ' + id);
    es((don || []).map(x => x.replace(/^(\D+)\d/, '$1')).sort(), m.donanim, 'donanım ' + id);
  });
  es(al('Object.keys(ASMA).map(id => [id, ASMA[id].map(a => [a[0], (a[1] ? [a[1]] : []).concat(a[2] || [])])])').sort(), Object.keys(B.asma).map(id => [id, B.asma[id].map(a => [a.perde, a.cesni])]).sort(), 'asma kararlar');
  Object.keys(B.asma).forEach(id => { const m = B.makam[id]; B.asma[id].forEach(a => {
    es([m.karar].concat(m.guclu).includes(a.perde), false, 'asma karar perdesi karar ya da güçlü: ' + id + ' ' + a.perde);
    (a.cesni.length ? a.cesni : [null]).forEach(c => es(B.sigar(m, a.perde, c, true), true, 'asma karar çeşnisi makamın seslerine oturmuyor: ' + id + ' ' + a.perde + ' ' + c)); }); });
  es(['Rast', 'Neva', 'Segâh', 'Dügâh', 'Çargâh', 'Yegâh', 'Irak', 'Nim Hicaz', 'Dik Kürdi', 'Hüseyni', 'Muhayyer', 'Acem', 'Acem Aşiran', 'Gerdâniye'].map(p => al('perdeDe(' + JSON.stringify(p) + ')').split('’')[1]), ['ta', 'da', 'ta', 'ta', 'ta', 'ta', 'ta', 'da', 'de', 'de', 'de', 'de', 'da', 'de'], 'perde adlarının eki');
  es(al('USULLER.map(u => [u.id, u.ad, u.zaman, u.olaylar.map(v => [v.s, v.u / u.birim, v.sap]), u.olaylar.map(v => v.hece).join(" "), (u.birlesim || []).map(b => USUL[b].ad).join(" + ")])').sort(), Object.values(B.usul).map(u => [u.id, u.ad, u.zaman, u.vurus.map(v => [v.s, v.z, v.sap]), u.hece, u.birlesim]).sort(), 'usuller');
  es(al('Object.values(MAKAM).filter(m => m.ust2).map(m => [m.id, m.ust2, !!m.donanimYazilmaz])'), [['buselik', ['d-kurdi', 'Hüseyni'], true]], 'ikinci diziler');
  es(al('Object.values(AHENK).map(a => [a.id, AH_YARIM[a.id]])').sort(), Object.values(B.ahenk).map(a => [a.id, a.yarim]).sort(), 'ahenkler');
  const KOMA7 = { Do: 0, Re: 9, Mi: 18, Fa: 22, Sol: 31, La: 40, Si: 49 };   // Bolâhenk'te Rast Re'den duyulur; öbürleri o kadar koma pest
  es(al('Object.entries(AH_KOMA)').sort(), Object.values(B.ahenk).filter(a => al('AH_KOMA')[a.id] !== undefined).map(a => [a.id, (KOMA7.Re - KOMA7[a.rast] + 53) % 53]).sort(), 'ahenk örneklerinin koması');
  es(al('HARF_ARALIK_TABLOSU').replace(/<[^>]+>/g, ' ').match(/\d+/g).map(Number), [9, 9, 4, 9, 9, 9, 4], 'harfler arası koma tablosu');
  es(al('HARF_ARALIK_TABLOSU').match(/<b>[^<]+/g).map(x => x.slice(3)), ['Do–Re', 'Re–Mi', 'Mi–Fa', 'Fa–Sol', 'Sol–La', 'La–Si', 'Si–Do'], 'harfler arası koma tablosu adları');
  es(Object.values(B.cesni).every(c => al('CESNI_KARARLAR').includes(c.yer)), true, 'çeşni yerleri şıklarda');
  es(al('SERIT_KOMA'), { T: 9, K: 8, S: 5, B: 4, A: 12, F: 1 }, 'şerit genişlikleri');
  es(al('Object.entries(KULAK_SAPMA)').every(([m, c]) => +m >= 48 && +m <= 74 && Math.abs(c) <= 10) && al('Object.keys(KULAK_SAPMA)').length, 27, 'gitar örnekleri');
  // Donanım işaretleri portenin içinde ya da hemen üstünde: Mi4 (30) ile Sol5 (39) arası
  Object.entries(al('TD_DON_OKTAV')).forEach(([y, L]) => es(L.every((o_, h) => o_ * 7 + h >= 31 && o_ * 7 + h <= 39), true, 'donanım yeri ' + y));
  es(al('SEDLER.map(s => [s.id, s.kaynak])').filter(([id, k]) => B.makam[id] && B.makam[id].kaynak !== k), [], 'şed kaynakları');
  // Batı kadansları: her akorun sesleri doğru derecenin üçlüsünden (I-IV-V-I; minörde V'in üçlüsü diyezli)
  al('Object.values(BD_TONLAR).map(t => [t.id, t.karar, t.akor, t.kadans])').forEach(([id, karar, akor, K]) => {
    es(akor.map(x => x - karar), [0, 2, 4, 7], 'karar akoru ' + id); es(K.length, 4, 'kadans boyu ' + id);
    [0, 3, 4, 0].forEach((kok, i) => {
      const d = K[i].map(n => ((n[0] - karar) % 7 + 7) % 7), uc = [0, 2, 4].map(x => (kok + x) % 7);
      es([...new Set(d)].sort(), uc.slice().sort(), 'kadans akoru ' + id + ' ' + (i + 1)); es(d[0], kok, 'kadans bası ' + id + ' ' + (i + 1));
      K[i].forEach((n, j) => es(n[1] || null, id === 'minor' && kok === 4 && d[j] === 6 ? '#' : null, 'kadans işareti ' + id + ' ' + (i + 1)));
    });
  });
  es(al('BD_KADEMELER.map(k => k.no)'), al('BD_KADEMELER').map((k, i) => i + 1), 'Batı dikte kademeleri');
  es(al('KULAK_AHENK.map(a => [a.id, a.kaydir])'), [['kiz', 0], ['sipurde', 13], ['bolahenk', 22]], 'çalınan ahenkler');   // Kız La, Sipürde Do, Bolâhenk Re
  es(al('AH_TAM.map(a => [a[0], HARF_AD[a[1]]])'), [['Rast', 'Sol'], ['Dügâh', 'La'], ['Bûselik', 'Si'], ['Çargâh', 'Do'], ['Neva', 'Re'], ['Hüseyni', 'Mi'], ['Acem', 'Fa'], ['Gerdâniye', 'Sol']], 'tam perdelerin harfleri');
  [['-k', ['Si', 'Mi', 'La', 'Re', 'Sol', 'Do', 'Fa']], ['+bk', ['Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si']]].forEach(([isaret, sira]) =>
    es(al("tdDonanim([0, 1, 2, 3, 4, 5, 6, 0].map(h => ({ h, o: 5, a: '" + isaret + "' }))).map(n => HARF_AD[n.h])"), sira, 'donanım sırası ' + isaret));
  es(al("tdDonanim([{ h: 3, o: 5, a: '+bk' }, { h: 6, o: 4, a: '-k' }]).map(n => HARF_AD[n.h])"), ['Si', 'Fa'], 'donanımda bemol önce');
}
// Yapı izi: seviye listesi, soru sayıları, türler ve öğeler. Kayıtlı ilerleme bunlara bağlıdır; bilerek değişince --iz-yaz
function yapi(o) { return JSON.parse(o.calistir(`JSON.stringify(DAL_SIRA.map(d => DALLAR[d].uniteler.map(u => [u.id, u.no, u.ad, u.ogeler, u.seviyeler.map(s => [s.id, s.tip, s.ad, s.soruSay, s.sure || 0, !!s.kulak, !!s.yeni, !!s.bonus, s.yeniOge || []])])))`)); }
function ortakIcerik(o) {
  return JSON.parse(o.calistir(`JSON.stringify(Object.values(ORTAK).map(d => ({ id: d.id, final: !!d.final, uniteler: d.uniteler.map(u => ({ no: u.no, ad: u.ad, ozet: u.ozet, sorular: u.sorular || [], test: u.test || [], olaylar: u.olaylar || [], kavram: u.kavram || [], acik: u.acik || [], diger: Object.keys(u).filter(k => !['no','ad','ozet','sorular','test','olaylar','kavram','acik','ders'].includes(k)).map(k => [k, u[k]]) })) })))`));
}
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const parmak = x => kripto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
function ortakDersler(o, H, izBak) {
  const D = ortakIcerik(o), iz = {};
  D.forEach(d => {
    const metinler = {}; let uzun = 0, say = 0;
    d.uniteler.forEach(u => {
      const yer = d.id + ' ' + u.no + ': ';
      if (!u.ozet.length) H.push(yer + 'özet yok'); if (u.sorular.length + u.test.length + u.acik.length === 0) H.push(yer + 'soru yok');
      u.sorular.concat(u.test).forEach(([s, dogru, yanlis]) => {
        say++;
        if (metinler[s + dogru]) H.push(yer + 'yinelenen soru: ' + s); metinler[s + dogru] = 1;
        const L = [dogru].concat(yanlis); if (yanlis.length !== 3) H.push(yer + 'şık sayısı: ' + s); if (new Set(L.map(x => x.trim().toLocaleLowerCase('tr'))).size !== L.length && d.id !== 'td') H.push(yer + 'aynı şık: ' + s);
        if (new Set(L).size !== L.length) H.push(yer + 'aynı şık: ' + s);
        if (L.some(x => !x || x !== x.trim()) || !s.trim()) H.push(yer + 'boş ya da boşluklu: ' + s);
        const en = Math.max(...yanlis.map(x => x.length)); if (dogru.length > en * 1.6 && dogru.length > en + 14) H.push(yer + 'doğru cevap uzunluğuyla belli: ' + s); if (dogru.length > en) uzun++;
      });
      u.olaylar.forEach(([key, tarih, olay]) => { const p = key.split('-'); if (!tarih.includes(p[0]) || (p[1] && !tarih.includes(AY[p[1] - 1])) || (p[2] && !new RegExp('(^|\\D)' + (+p[2]) + '(\\D|$)').test(tarih)) || !olay) H.push(yer + 'olay tarihi ' + key + ' ' + tarih); });
    });
    if (say && uzun / say > 0.4) H.push(d.id + ' doğru cevap çok sık en uzun: %' + Math.round(uzun / say * 100));
    iz[d.id] = parmak(d);
  });
  if (izBak) { const eski = JSON.parse(fs.readFileSync(IZ, 'utf8')); Object.keys(iz).forEach(k => { if (iz[k] !== eski[k]) H.push('PARMAK İZİ ' + k + ': içerik son okumadan beri değişmiş (bilerek yapıldıysa: node denetim/veri.js --iz-yaz)'); }); }
  return iz;
}
function surumler(H) {
  const html = oku('index.html'), sw = oku('sw.js'), ck = oku('js/cekirdek.js'), v = /const SURUM = '([^']+)'/.exec(ck)[1];
  if (!sw.includes("const SURUM = '" + v + "'")) H.push('sw.js sürümü farklı');
  [...html.matchAll(/\?v=([\d.]+)/g)].forEach(m => { if (m[1] !== v) H.push('index.html sürümü ' + m[1]); });
  if (!oku('js/arayuz.js').includes(v)) H.push('Yenilikler’de ' + v + ' yok');
  const js = [...html.matchAll(/(?:src|href)="((?:js|css|fonts)\/[^"?]+)/g)].map(m => m[1]);
  js.forEach(f => { if (!fs.existsSync(yol.join(KOK, f))) H.push('dosya yok: ' + f); if (!sw.includes('./' + f)) H.push('çevrimdışı listede yok: ' + f); });
  [...sw.matchAll(/'\.\/([^'?]+)[?']/g)].map(m => m[1]).filter(f => /\./.test(f) && f !== 'ses/gitar/g').forEach(f => { if (!fs.existsSync(yol.join(KOK, f))) H.push('çevrimdışı listedeki dosya yok: ' + f); });
}
function veriDenetle(degisen, secenek) {
  const H = [], o = yukle(degisen, { tohum: 2 }); secenek = secenek || {};
  if (o.uyarilar.length) H.push('açılış uyarısı: ' + o.uyarilar[0]);
  if (secenek.kuram !== false) kuram(o, H);
  if (secenek.iz !== false && JSON.parse(fs.readFileSync(IZ, 'utf8')).yapi !== parmak(yapi(o))) H.push('YAPI İZİ: ünite ve seviye tablosu değişmiş (bilerek yapıldıysa: node denetim/veri.js --iz-yaz)');
  if (secenek.ortak !== false) ortakDersler(o, H, secenek.iz !== false);
  if (!degisen) surumler(H);
  return H;
}
module.exports = { veriDenetle };
if (require.main === module) {
  if (process.argv.includes('--iz-yaz')) { fs.writeFileSync(IZ, JSON.stringify(Object.assign(ortakDersler(yukle(), [], false), { yapi: parmak(yapi(yukle())) }), null, 1) + '\n'); console.log('parmak izi yazıldı'); }
  const H = veriDenetle(); H.forEach(h => console.log('✗ ' + h)); console.log(H.length ? H.length + ' sorun' : 'veri temiz'); process.exit(H.length ? 1 : 0);
}
