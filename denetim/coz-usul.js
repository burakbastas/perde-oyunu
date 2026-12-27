// Büyük usul, Zencir ve parçalardan kurma sorularının bağımsız çözücüsü: cevabı parçaların zamanlarından yeniden bulur
'use strict';
const { onceKural: kural, ekTip, M, T, uM } = require('./coz');
const { buyuk, ZENCIR, NIM, usul } = require('./bilgi');
const top = L => L.reduce((a, b) => a + b, 0), es = (a, b) => a.join() === b.join();
const bM = t => { if (!buyuk[t]) throw new Error('büyük usul yok: ' + t); return buyuk[t]; };
const AD = { 'Nim Sofyan': 2, Semai: 3, Sofyan: 4, 'Türk Aksağı': 5, 'Yürük Semai': 6, 'Düyek': 8 };
// Kaynaklarda geçen ikinci diziliş: Devr-i Kebîr 6+4+6+4+4+4 olarak da yazılır, yanlış şık olamaz
const kabul = ad => [bM(ad)].concat(ad === 'Devr-i Kebîr' ? [[6, 4, 6, 4, 4, 4]] : []);
const parcalar = t => buyuk[t] || (usul[Object.keys(usul).find(i => usul[i].ad === t)] || { birlesim: '' }).birlesim.split(' + ').map(x => AD[x] || 0);

kural('alt', /^Bu parçalar hangi usulü kurar/, (q, s, m, sp) => es(parcalar(T(s)), sp(q.soru).cubuk));
kural('alt', /^Parçalarının sırası hangisi/, (q, s, m, sp) => { const P = sp(s).cubuk; if (top(P) !== top(bM(M(q)))) throw new Error('şıkkın toplamı farklı'); return kabul(M(q)).some(K => es(K, P)); });
kural('alt', /^Soru işaretli yerde hangi küçük usul/, (q, s, m, sp) => {
  const [ad, z] = M(q).split(' · '), c = sp(q.soru), P = bM(ad); if (parseInt(z) !== top(P) || !es(P, c.cubuk)) throw new Error('çubuk usulün değil');
  return AD[T(s)] === top(P) - top(c.cubuk.filter((x, i) => i !== c.gizli));
});
kural('alt', /^Bu büyük usul kaç zamanlı/, (q, s) => top(bM(M(q))) + ' zamanlı' === T(s));
kural('alt', /^Zencir’in eksik halkası/, (q, s, m, sp) => { const c = sp(q.soru); if (!es(c.cubuk, ZENCIR.map(x => top(bM(x)))) || top(c.cubuk) !== 120) throw new Error('zincir çubuğu'); return ZENCIR.indexOf(T(s)) === c.gizli; });
kural('alt', /^Zencir’de bu usulden (sonra|önce)/, (q, s, m) => { const i = ZENCIR.indexOf(M(q)); if (i < 0) throw new Error('halka değil'); return ZENCIR[i + (m[1] === 'sonra' ? 1 : -1)] === T(s); });
kural('alt', /^(Nim )?(Çember|Evsat|Hafif|Berefşan|Sakil|Zencir) kaç zamanlıdır/, (q, s, m) => { const N = NIM[m[2]]; if (M(q) !== (m[1] ? m[2] + ' ' + N[1] : 'Nim ' + m[2] + ' ' + N[0]) + ' zamanlı') throw new Error('verilen zaman'); return N[m[1] ? 0 : 1] + ' zamanlı' === T(s); });

ekTip.unshift(q => {
  if (q.tip !== 'dizi' || !/^(Küçük usulleri sırayla diz|Beş halkayı)/.test(q.alt)) return null;
  const h = [], d = q.dizi, K = d.havuz.map(x => x.key), [ad, z] = M(q).split(' · ');
  if (d.uzunluk !== d.beklenen.length || !d.beklenen.every(k => K.includes(k)) || new Set(K).size !== K.length) h.push('taşlar');
  if (/^Beş/.test(q.alt)) {
    if (!es(d.havuz.length === 6 ? d.beklenen.map(k => d.havuz.find(x => x.key === k).metin) : [], ZENCIR)) h.push('halkaların sırası');
    if (z !== '120 zaman') h.push('zaman');
    return h;
  }
  const P = parcalar(ad), B = d.beklenen.map(k => AD[k]);
  if (!es(P, B)) h.push('beklenen diziliş'); if (top(P) !== parseInt(z)) h.push('zaman');
  if (!buyuk[ad] && uM(ad).zaman !== top(P)) h.push('usulün zamanı');
  d.havuz.forEach(x => { if (x.metin !== x.key + ' ' + AD[x.key]) h.push('taş yazısı: ' + x.metin); });
  const A = buyuk[ad] ? kabul(ad) : [P], G = (d.kabul || [d.beklenen]).map(L => L.map(k => AD[k]));
  if (G.map(String).sort().join('|') !== A.map(String).sort().join('|')) h.push('kabul edilen dizilişler');
  return h;
});
