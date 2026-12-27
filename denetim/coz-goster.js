// "Göster" sorularının bağımsız çözücüsü: cetveldeki hedefi ve dokunulacak neyi bilgi tablosundan yeniden bulur
'use strict';
const { onceKural: kural, ekTip, M, T } = require('./coz');
const { ARALIK, ISARET, ahenk } = require('./bilgi');
const es = (a, b) => JSON.stringify(a) === JSON.stringify(b), kom = x => x.k.split(' - ').map(Number);
const bul = (ad, t) => { const x = ARALIK.find(y => y[ad] === t); if (!x) throw new Error('aralık yok: ' + t); return x; };

kural('alt', /^Boyalı kutuları say\. Simge harfi/, (q, s, m, sp) => es(sp(q.soru).cetvel, kom(bul('kod', T(s)))));
// Yanlış boyanan cetvel: üstündeki ad ile boyalı kutu sayısı tutmaz
kural('soru', /^Hangi cetvel yanlış boyanmış/, (q, s, m, sp) => { const c = sp(s).adli; if (c.ad !== s.key) throw new Error('cetvelin adı'); return kom(bul('ad', c.ad))[0] !== c.n; });

ekTip.unshift(q => {
  if (q.tip !== 'ozel') return null;
  const a = q.alt || '', h = [];
  if (q.cetvel) {
    const c = q.cetvel; let x, yon = null;
    if (/^Bu işaret notayı nereye/.test(a)) {
      const g = q.soru.glif.codePointAt(0), ad = Object.keys(ISARET).find(k => ISARET[k].includes(g)); x = bul('ad', ad); yon = ISARET[ad].indexOf(g) ? '-' : '+';
      if (q.dogruMetin !== x.k + ' koma ' + (yon === '+' ? 'tize' : 'peste')) h.push('cevap metni: ' + q.dogruMetin);
    } else {
      if (!/^Bu (aralığı|simgenin aralığını) cetvelde göster$/.test(a)) return ['tanınmayan cetvel sorusu: ' + a];
      x = bul(/simgenin/.test(a) ? 'kod' : 'ad', M(q)); if (q.dogruMetin !== x.k + ' koma') h.push('cevap metni: ' + q.dogruMetin);
      if (/\d/.test(M(q))) h.push('soru sayıyı söylüyor');
    }
    if (!es(c.hedef, kom(x)) || c.yon !== yon) h.push('hedef'); if (Math.max(...c.hedef) > c.toplam) h.push('cetvele sığmıyor');
    if (new RegExp('\\b(' + kom(x).join('|') + ')\\b').test(q.ipucu || '')) h.push('ipucu sayıyı söylüyor');
    return h;
  }
  if (q.neyler) {
    const L = q.neyler.liste.map(x => ahenk[x.id]), d = ahenk[q.neyler.hedef], tam = y => y.yeni + (y.halk ? ' (' + y.halk + ')' : ''); let uygun, r;
    if (!L.every((x, i) => !i || x.yarim > L[i - 1].yarim)) h.push('neyler boy sırasında değil');
    if (/Bu ahengin neyine dokun$/.test(a)) uygun = L.filter(x => x.ad === M(q));
    else if (/Bu adla anılan neye dokun$/.test(a)) uygun = L.filter(x => tam(x) === M(q));
    else if ((r = a.match(/Rast’ı (\S+) sesinden veren nısfiyeye dokun$/))) { uygun = L.filter(x => x.rast === r[1]); if (M(q) !== 'Rast → ' + r[1]) h.push('ses adı'); }
    else return ['tanınmayan ney sorusu: ' + a];
    if (uygun.length !== 1 || uygun[0] !== d) h.push('dokunulacak ney tek değil ya da yanlış'); if (L.length < 4) h.push('ney az'); return h;
  }
  return null;
});
