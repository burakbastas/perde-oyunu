// Cevaptan sonra gösterilen açıklamaların denetimi: metindeki her iddia (koma, perde, formül, makam, usul,
// ahenk, aralık, ton) altın tabloya göre yeniden sınanır. Yanlış açıklama yanlış cevap kadar zararlıdır.
'use strict';
const B = require('./bilgi'), { TON } = require('./coz-bati');
const { perde, komadan, cesni, makam, usul, ahenk, HARF, YARIM } = B;
const adla = (T, ad) => Object.values(T).find(x => x.ad === ad);
const kur = L => L.map(x => x.replace(/[()+]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|');
const P = kur(Object.keys(perde)), C = kur(Object.values(cesni).map(x => x.ad)), MK = kur(Object.values(makam).map(x => x.ad)), U = kur(Object.values(usul).map(x => x.ad)), AH = kur(Object.values(ahenk).map(x => x.ad)), AR = kur(B.ARALIK.map(x => x.ad));
const bosluksuz = s => s.replace(/ /g, '');
const kucuk = s => s.toLocaleLowerCase('tr');
const DIYEZ = ['Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si'];
const pc = ad => { const m = ad.match(/^(Do|Re|Mi|Fa|Sol|La|Si)(.*)$/); return YARIM[HARF.indexOf(m[1])] + ({ '♯': 1, '♭': -1, ' diyez': 1, ' bemol': -1, '𝄪': 2, '𝄫': -2, '♯♯': 2, '♭♭': -2 }[m[2]] || 0); };
const NIT = { 2: { 0: 'Eksik', 1: 'Küçük', 2: 'Büyük', 3: 'Artık' }, 3: { 2: 'Eksik', 3: 'Küçük', 4: 'Büyük', 5: 'Artık' }, 4: { 4: 'Eksik', 5: 'Tam', 6: 'Artık' }, 5: { 6: 'Eksik', 7: 'Tam', 8: 'Artık' }, 6: { 7: 'Eksik', 8: 'Küçük', 9: 'Büyük', 10: 'Artık' }, 7: { 9: 'Eksik', 10: 'Küçük', 11: 'Büyük', 12: 'Artık' } };
const SAYI = [null, null, 'ikili', 'üçlü', 'dörtlü', 'beşli', 'altılı', 'yedili'];
const BIRIM = { ikilik: 2, dörtlük: 4, sekizlik: 8, onaltılık: 16 };
const arizaSay = t => { if (t === 'arızasız') return 0; const m = t.match(/^(\d) (diyez|bemol)/); return m && (m[2] === 'diyez' ? 1 : -1) * +m[1]; };
const tonAd = ad => TON[ad] || Object.values(TON).find(t => t.ad === ad);
const R = [];
const iddia = (kalip, f) => R.push({ re: new RegExp(kalip, 'gu'), f, n: 0, ad: kalip.slice(0, 60) });

iddia(`(${AR}) = ([\\d– -]+) koma(?: ·|,) simge harfi ([A-Z0-9 -]+)`, m => { const a = adla(B.ARALIK, m[1]); return bosluksuz(a.k) === bosluksuz(m[2]) && bosluksuz(a.kod).startsWith(bosluksuz(m[3])); });
iddia(`(${AR}) (Diyez|Bemol): sesi ([\\d– -]+) koma (tizleştirir|pestleştirir)`, m => bosluksuz(adla(B.ARALIK, m[1]).k) === bosluksuz(m[3]) && (m[2] === 'Diyez') === (m[4] === 'tizleştirir'));
iddia(`(?:(${P})(?: = |: )[^+−\\n]*\\n?)?(${P}) \\+ (?:(${kucuk(AR)}) )?\\(?(\\d+) koma\\)?(?: · (${P}) − (?:(${kucuk(AR)}) )?\\(?(\\d+) koma\\)?)?`, m => {
  const k = perde[m[2]].k + +m[4], ad = (x, n) => !x || adla(B.ARALIK.map(a => ({ ad: kucuk(a.ad), k: a.k })), x).k === String(n);
  return !!komadan[k] && (!m[1] || perde[m[1]].k === k) && ad(m[3], m[4]) && (!m[5] || (perde[m[5]].k - +m[7] === k && ad(m[6], m[7])));
});
iddia(`(${C})(?: ·| =|:|) \\(?((?:[TKSBA] )+[TKSBA])`, m => adla(cesni, m[1]).formul === bosluksuz(m[2]));
iddia(`(${C}): ([TKSBA]{3,4})(?![A-Za-zğüşıöç])`, m => adla(cesni, m[1]).formul === m[2]);
iddia(`(${C}) · [TKSBA ]+ · yeri: (${P})`, m => adla(cesni, m[1]).yer === m[2]);
iddia('([TKSBA]) = (tanini|büyük mücenneb|küçük mücenneb|bakiye|artık ikili) \\(([\\d–]+)\\)', m => ({ T: 'tanini9', K: 'büyük mücenneb8', S: 'küçük mücenneb5', B: 'bakiye4', A: 'artık ikili12–13' })[m[1]] === m[2] + m[3]);
iddia(`(?:^|\\n)(${MK})(?: =|:) (${C}) \\((${P})\\) \\+ (${C}) \\((${P})\\)`, m => { const x = adla(makam, m[1]); return cesni[x.alt].ad === m[2] && x.altYer === m[3] && cesni[x.ust].ad === m[4] && x.ustYer === m[5]; });
iddia(`(?:^|\\n)(${MK}) = [^\\n]*\\n?Karar: (${P}) · Güçlü: (${P}) · Yeden: (${P})`, m => { const x = adla(makam, m[1]); return x.karar === m[2] && x.guclu === m[3] && x.yeden === m[4]; });
iddia(`(?:^|\\n)(${MK}): [^\\n]*\\. Karar (${P}), güçlü (${P})(?:, yeden (${P}))?`, m => { const x = adla(makam, m[1]); return x.karar === m[2] && x.guclu === m[3] && (!m[4] || x.yeden === m[4]); });
iddia(`(${MK}): (?:yarım karar güçlüde) \\((${P})\\), tam karar kararda \\((${P})\\)`, m => { const x = adla(makam, m[1]); return x.guclu === m[2] && x.karar === m[3]; });
iddia(`(${MK}): güçlü (${P})`, m => adla(makam, m[1]).guclu === m[2]);
iddia(`(${MK})(?: ·|:) (inici-çıkıcı|çıkıcı|inici)(?: seyir)?`, m => adla(makam, m[1]).seyir === m[2]);
iddia('(inici-çıkıcı|çıkıcı|inici) seyir: (Karar|Güçlü|Tiz)', m => ({ 'çıkıcı': 'Karar', 'inici': 'Tiz', 'inici-çıkıcı': 'Güçlü' })[m[1]] === m[2]);
iddia(`(${C}) \\([^)]*\\) (${MK}) dizisinin (\\d)\\. sesinden, (${P}) perdesinden`, m => { const x = adla(makam, m[2]), i = +m[3] - 1, c = adla(cesni, m[1]); return perde[m[4]].k === x.komalar[i] && c.aralik.every((a, j) => Math.abs(x.komalar[i + j + 1] - x.komalar[i + j] - a) <= (c.formul[j] === 'A' ? 1 : 0)); });
iddia(`(${MK}) ile (${MK}) dizileri yalnız (\\d)\\. seste ayrılır: (${P}) / (${P})`, m => { const a = adla(makam, m[1]), b = adla(makam, m[2]), i = +m[3] - 1; return a.komalar.every((k, j) => (k === b.komalar[j]) === (j !== i)) && a.komalar[i] === perde[m[4]].k && b.komalar[i] === perde[m[5]].k; });
iddia(`(${U}) · (\\d+) zamanlı \\((\\d+)/(\\d+)\\) · ([a-zçğıöşüâ ]+)`, m => { const u = adla(usul, m[1]); return u.zaman === +m[2] && u.zaman === +m[3] && m[5].trim() === u.hece; });
iddia(`Doğrusu: (${U}): ([a-zçğıöşüâ ]+)`, m => adla(usul, m[1]).hece === m[2].trim());
iddia(`(${U}) (\\d+) zaman \\((\\d+)/`, m => adla(usul, m[1]).zaman === +m[2] && m[2] === m[3]);
iddia('(\\d+)/(\\d+) → (\\d+)/(\\d+): her nota (\\d+) kat (uzar|kısalır)', m => m[1] === m[3] && (m[6] === 'uzar' ? +m[2] / +m[4] : +m[4] / +m[2]) === +m[5] && +m[5] > 1);
iddia('/(\\d+)(?: mertebesinde)?(?::| →) bir zaman = bir (ikilik|dörtlük|sekizlik|onaltılık)', m => BIRIM[m[2]] === +m[1]);
iddia(`(${U}) \\((\\d+)\\) = ((?:(?:${U}) \\(\\d+\\)(?: \\+ )?)+)`, m => { const u = adla(usul, m[1]), L = m[3].split(' + ').map(x => x.match(/^(.+) \((\d+)\)$/)); return u.zaman === +m[2] && L.every(x => adla(usul, x[1]).zaman === +x[2]) && L.reduce((t, x) => t + +x[2], 0) === u.zaman && L.map(x => x[1]).join(' + ') === u.birlesim; });
iddia('(\\d+)/(4|8) ölçü (\\d+) (dörtlük|sekizlik) sürer\\. Yazılanlar (\\d+) \\4, eksik olan (\\d+) \\4', m => +m[1] === +m[3] && (m[2] === '8') === (m[4] === 'sekizlik') && +m[5] + +m[6] === +m[3]);
iddia(`((?:(?:${U}) \\+ )+(?:${U})) = (${U}) \\((\\d+) zaman\\)`, m => { const u = adla(usul, m[2]); return u.birlesim === m[1] && u.zaman === +m[3]; });
iddia('Sapı (yukarı|aşağı) olan vuruş (sağ|sol) el, sapı (yukarı|aşağı) olan (sağ|sol) el', m => m[1] + m[2] === 'yukarısağ' && m[3] + m[4] === 'aşağısol');
iddia(`(${P})(?: \\([^)]*\\))? → bir oktav (tizi|pesti): (${P})`, m => perde[m[3]].k - perde[m[1]].k === (m[2] === 'tizi' ? 53 : -53));
iddia(`(${P}) → (${P}): (\\d+) koma (tiz|pest)`, m => perde[m[2]].k - perde[m[1]].k === (m[4] === 'tiz' ? 1 : -1) * +m[3]);
iddia(`(${P}) [+−] [^=\\n]+ \\((\\d+) koma\\) = (${P})`, m => Math.abs(perde[m[3]].k - perde[m[1]].k) === +m[2] && (perde[m[3]].k > perde[m[1]].k) === / \+ /.test(m[0]));
iddia(`yazıda (${P}), çalınan (${P}) \\((\\d+) koma (tiz|pest)\\)`, m => perde[m[2]].k - perde[m[1]].k === (m[4] === 'tiz' ? 1 : -1) * +m[3]);
iddia(`ses (${P}) yerine (${P}): (\\d+) koma (tizleşti|pestleşti)`, m => perde[m[2]].k - perde[m[1]].k === (m[4] === 'tizleşti' ? 1 : -1) * +m[3]);
iddia(`Rast ile (${P}) arası (\\d+) koma`, m => Math.abs(perde[m[1]].k - perde.Rast.k) === +m[2]);
iddia(`(${P}) ile (${P}) arasında 1 koma \\(yaklaşık 23 sent\\) var; (${P}) daha pest`, m => { const a = perde[m[1]].k, b = perde[m[2]].k; return Math.abs(a - b) === 1 && perde[m[3]].k === Math.min(a, b); });
iddia(`(${AH}) = ([^\\n(]+?)(?: \\((\\d sesten)\\))?\\n?Rast perdesi (\\S+) sesinden duyulur( \\(nısfiyeye göre bir oktav pest\\))?`, m => { const a = adla(ahenk, m[1]); return a.yeni === m[2] && (a.halk || '') === (m[3] || '') && a.rast === m[4] && a.ney === !!m[5]; });
iddia(`(${AH}) ahenginde Rast (\\S+) sesinden duyulur\\. (${P}), Rast’tan (\\d)\\. ses olduğu için aynı aralıkla kayar: ([^.]+)\\.`, m => {
  const a = adla(ahenk, m[1]), i = ['Rast', 'Dügâh', 'Bûselik', 'Çargâh', 'Neva', 'Hüseyni', 'Acem', 'Gerdâniye'].indexOf(m[3]), y = [0, 2, 4, 5, 7, 9, 10, 12][i];
  return a.rast === m[2] && i + 1 === +m[4] && (pc(a.rast) + y) % 12 === (pc(m[5]) + 12) % 12;
});
iddia('(\\S+) – (\\S+): ([A-Za-z-]+) = (\\d) harf → (\\S+)\\. Aralarında (\\d+) yarım ses → (\\S+) (\\S+?)\\.', m => { const h = m[3].split('-'), n = h.length, i0 = HARF.indexOf(h[0]); return n === +m[4] && SAYI[n] === m[5] && h.every((x, i) => x === HARF[(i0 + i) % 7]) && m[1].startsWith(h[0]) && m[2].startsWith(h[n - 1]) && ((pc(m[2]) - pc(m[1])) % 12 + 12) % 12 === +m[6] % 12 && NIT[n][+m[6]] === m[7] && kucuk(m[8]) === SAYI[n]; });
iddia('([A-Za-z-]+) = (\\d) harf\\. Saymaya alt notadan', m => { const h = m[1].split('-'), i0 = HARF.indexOf(h[0]); return h.length === +m[2] && h.every((x, i) => x === HARF[(i0 + i) % 7]); });
iddia('(\\S+ \\S+) çevrilince (\\S+ \\S+) olur: (\\d) \\+ (\\d) = 9; (\\S+) ↔ (\\S+)\\.', m => { const E = { Eksik: 'Artık', Artık: 'Eksik', Küçük: 'Büyük', Büyük: 'Küçük', Tam: 'Tam' }, [a, b] = m[1].split(' '), [c, d] = m[2].split(' '); return E[a] === c && SAYI.indexOf(kucuk(b)) === +m[3] && SAYI.indexOf(kucuk(d)) === +m[4] && +m[3] + +m[4] === 9 && m[5] === kucuk(a) && m[6] === kucuk(c); });
iddia('((?:Do|Re|Mi|Fa|Sol|La|Si)(?: diyez| bemol)?) majör ve ilgili minörü ((?:Do|Re|Mi|Fa|Sol|La|Si)(?: diyez| bemol)?) minör: (arızasız|\\d (?:diyez|bemol) \\(([^)]+)\\))', m => { const a = tonAd(m[1] + ' majör'), b = tonAd(m[2] + ' minör'), s = arizaSay(m[3]); if (a.s !== s || b.s !== s) return false; const L = s > 0 ? DIYEZ.slice(0, s).map(x => x + '♯') : DIYEZ.slice().reverse().slice(0, -s).map(x => x + '♭'); return !s || L.join(' ') === m[4]; });
iddia('((?:Do|Re|Mi|Fa|Sol|La|Si)(?: diyez| bemol)?) majör: (arızasız|\\d (?:diyez|bemol))\\. Aynı adlı minör \\(([^)]+)\\) 3 arıza bemol yönündedir: (arızasız|\\d (?:diyez|bemol))', m => tonAd(m[1] + ' majör').s === arizaSay(m[2]) && m[3] === m[1] + ' minör' && tonAd(m[3]).s === arizaSay(m[4]));
iddia('([^\\n:·]+ minör)(?: · doğal minörde değişiklik yok; armonikte 7\\. derece yükselir \\((\\S+)\\); melodikte \\(çıkarken\\) 6\\. ve 7\\. dereceler yükselir \\((\\S+), (\\S+)\\)|: armonikte 7\\. derece \\((\\S+)\\), melodikte \\(çıkarken\\) 6\\. ve 7\\. dereceler \\((\\S+) ve (\\S+)\\))', m => { const k = pc(m[1].trim().replace(/ minör$/, '')), y = [m[2] || m[5], m[3] || m[6], m[4] || m[7]].map(x => (pc(x.replace('♮', '')) - k + 24) % 12); return y.join() === '11,9,11'; });
iddia('saat yönün(de|ün tersine) \\(tam beşli (yukarı|aşağı), bir (diyez|bemol) fazla', m => (m[1] === 'de') === (m[2] === 'yukarı') && (m[2] === 'yukarı') === (m[3] === 'diyez'));
iddia('(\\d+) [−-] (\\d+) = ([+−-]?\\d+)', m => +m[1] - +m[2] === +m[3].replace('−', '-'));
iddia('((?:Do|Re|Mi|Fa|Sol|La|Si)) → ((?:Do|Re|Mi|Fa|Sol|La|Si)): doğal aralık (tanini|bakiye) \\((\\d)\\)', m => { const i = HARF.indexOf(m[1]); return HARF[(i + 1) % 7] === m[2] && ({ tanini: 9, bakiye: 4 })[m[3]] === +m[4] && ((B.DOGAL[(i + 1) % 7] - B.DOGAL[i]) % 53 + 53) % 53 === +m[4]; });
iddia('Gereken ([TKSBA]) \\(([^,]+), (\\d+)\\)', m => ({ T: 'tanini9', K: 'büyük mücenneb8', S: 'küçük mücenneb5', B: 'bakiye4', A: 'artık ikili12' })[m[1]] === m[2] + m[3] || (m[1] === 'A' && m[3] === '13'));
iddia('(\\d+) \\+ (\\d+) = (\\d+)(?=[;.]| )', m => +m[1] + +m[2] === +m[3]);
iddia(`(${U}): (\\d+)/8 = ([\\d +]+)\\.`, m => m[3].split('+').reduce((a, b) => a + +b, 0) === +m[2] && adla(usul, m[1]).zaman === +m[2]);
// Yarım ses ünitesi
const YN = '(?:Do|Re|Mi|Fa|Sol|La|Si)[♯♭]?', ynS = t => ({ Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 })[t.replace(/[♯♭]| diyez| bemol/g, '')] + (/♯|diyez/.test(t) ? 1 : /♭|bemol/.test(t) ? -1 : 0), yn12 = x => ((x % 12) + 12) % 12;
iddia(`(${YN}) – (${YN}): (yarım ses|tam ses \\(2 yarım ses\\))`, m => yn12(ynS(m[2]) - ynS(m[1])) === (m[3] === 'yarım ses' ? 1 : 2));
iddia(`(${YN}) tuşundan (bir|iki) tuş (sağa|sola): (${YN})\\.`, m => yn12(ynS(m[1]) + (m[2] === 'bir' ? 1 : 2) * (m[3] === 'sağa' ? 1 : -1)) === yn12(ynS(m[4])));
iddia('(\\S+ (?:diyez|bemol)): (\\S+) tuşunun hemen (sağındaki|solundaki) tuş', m => ynS(m[1]) === ynS(m[2]) + (m[3] === 'sağındaki' ? 1 : -1));
iddia('(\\S+ (?:diyez|bemol)) ile (\\S+ (?:diyez|bemol)) aynı siyah tuştur: (\\S+) ile (\\S+) arasındaki tuş', m => ynS(m[1]) === ynS(m[2]) && ynS(m[3]) + 1 === ynS(m[1]) && ynS(m[4]) - 1 === ynS(m[1]));
iddia(`((?:${YN} ){7}${YN})\\nMajör dizinin sırası: tam, tam, yarım, tam, tam, tam, yarım\\. Yarım sesler 3–4 ve 7–8 arasında`, m => { const L = m[1].split(' ').map(ynS); return L.every((x, i) => yn12(x - L[0]) === [0, 2, 4, 5, 7, 9, 11, 0][i]); });
iddia('dahil (\\d) adım: (.+)\\.', m => m[2] === ({ 1: 'yarım ses', 2: 'tam ses (2 yarım ses)' }[m[1]] || m[1] + ' yarım ses'));
iddia('Alt parça bir (dörtlü|beşli): .+ ilk ses, (\\d)\\. sesi bul', m => +m[2] === (m[1] === 'beşli' ? 5 : 4));
iddia('Sıra: tam, tam, (\\S+), tam, tam, tam, (\\S+)', m => m[1] === 'yarım' && m[2] === 'yarım');
iddia(`→ (?:${P}): (\\d+) koma [^\\n]*\\nAradaki fark (\\d+) koma`, m => m[1] === m[2]);
iddia(`(${P}) → (${P}):[^\\n]*\\nAynı harf ve aynı işaret, bir oktav (yukarıda|aşağıda)`, m => perde[m[2]].k - perde[m[1]].k === (m[3] === 'yukarıda' ? 53 : -53));
iddia('ama (Do|Re|Mi|Fa|Sol|La|Si) (\\d) koma (yükseltilmiş|alçaltılmış) → arada (\\d) ([−+]) (\\d) = (\\d+)', m => (m[3] === 'yükseltilmiş') === (m[5] === '−') && m[2] === m[6] && +m[4] + (m[5] === '−' ? -1 : 1) * +m[6] === +m[7]);
iddia(`nota yazıda (${P}), çalınan (${P}) \\((\\d+) koma (tiz|pest)\\)`, m => perde[m[2]].k - perde[m[1]].k === (m[4] === 'tiz' ? 1 : -1) * +m[3]);
iddia('(Do|Re|Mi|Fa|Sol|La|Si)(?:[♯♭]| diyez| bemol)?[’\']? \\((Do|Re|Mi|Fa|Sol|La|Si)(?:[♯♭]| diyez| bemol)? (majör|minör), (?:(yükseltilmiş|alçaltılmış) )?(\\d)\\. derece\\)', m => (HARF.indexOf(m[1]) - HARF.indexOf(m[2]) + 7) % 7 + 1 === +m[5]);
iddia('Çalınan: [^\\n]*?, (pestten tize|tizden peste) \\((çıkıcı|inici)\\)', m => (m[1] === 'pestten tize') === (m[2] === 'çıkıcı'));

const duz = t => String(t || '').replace(/<br\s*\/?>|<\/(div|li|p|h\d|summary)>|<(details|ol|ul)[^>]*>/g, '\n').replace(/<span class="ad[^>]*>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/ /g, ' ').replace(/\n\s*\n+/g, '\n').replace(/ {2,}/g, ' ');
function aciklamaDenet(q) {
  const H = []; const t = duz(q.aciklama) + '\n' + duz(q.ipucu);
  for (const r of R) for (const m of t.matchAll(r.re)) { r.n++; let ok = false; try { ok = r.f(m); } catch (e) { ok = false; } if (!ok) H.push('açıklama yanlış: ' + m[0].replace(/\n/g, ' / ')); }
  if (q.cember && /saat yön/.test(t) && /saat yönünde/.test(t) !== (q.cember.hedef > q.cember.verilen)) H.push('çember yönü sorulan tona uymuyor');
  const dm = String(q.dogruMetin || '').match(/^(\d) (diyez|bemol): (.+)$/);
  if (dm && dm[3] !== (dm[2] === 'diyez' ? DIYEZ : DIYEZ.slice().reverse()).slice(0, +dm[1]).map(x => x + (dm[2] === 'diyez' ? '♯' : '♭')).join(' ')) H.push('doğru cevap yazısı yanlış: ' + q.dogruMetin);
  if (q.ikiI && /Aralıklar: /.test(t)) { const b = q.ikiI.ust.map((u, i) => ({ 2: 'Üçlü', 4: 'Beşli', 5: 'Altılı', 7: 'Sekizli', 9: 'Onlu' })[u - q.ikiI.alt[i]]).join(' · '); if (t.match(/Aralıklar: ([^\n]*)/)[1].trim() !== b) H.push('iki sesin aralıkları yanlış, olmalı: ' + b); }
  const ip = duz(q.ipucu), yon = /^(Diyez sırası: Fa Do|Son diyezin)/.test(ip) ? 'diyez' : /^(Bemol sırası: Si Mi|Sondan bir önceki bemol)/.test(ip) ? 'bemol' : null;
  const sor = duz((q.soru && q.soru.metin) || '') + ' ' + duz(q.alt), tn = q.soru && q.soru.metin && tonAd(duz(q.soru.metin).trim());
  if (/^Sadece 7\. derece$/.test(ip) && !/armonik/i.test(sor)) H.push('ipucu armonik diyor, soru demiyor: ' + sor);
  if (/^6\. ve 7\. dereceler$/.test(ip) && !/melodik/i.test(sor)) H.push('ipucu melodik diyor, soru demiyor: ' + sor);
  if (yon && tn && tn.s && (tn.s > 0) !== (yon === 'diyez')) H.push('ipucu tona uymuyor: ' + sor + ' | ' + ip);
  const alt = duz(q.alt).toLocaleLowerCase('tr'), dom = /alt dominant/.test(alt) ? -1 : /dominant/.test(alt) ? 1 : 0;
  if (dom && ((/^(Tam beşli yukarı|Dominant:)/.test(ip) && dom < 0) || (/^(Tam beşli aşağı|Alt dominant:)/.test(ip) && dom > 0))) H.push('ipucu dominantı karıştırıyor: ' + sor + ' | ' + ip);
  if (/^bu donanımın .*karar sesine klavyede/.test(alt) && /minör/.test(alt) !== /^Önce majör tonu bul/.test(ip)) H.push('ipucu öbür tonu anlatıyor: ' + sor + ' | ' + ip);
  const dizi = duz((q.soru && q.soru.metin) || '').match(/^(.+ majör) dizisi/), di = dizi && tonAd(dizi[1]);
  if (di && di.s && /(Diyez|Bemol) sırası/.test(ip) && (di.s > 0) !== /Diyez sırası/.test(ip)) H.push('ipucu öbür işaretlerin sırasını veriyor: ' + sor);
  if (/Bolâhenk’te Rast = Re/.test(ip) && /Bolâhenk Neyi/.test(sor)) H.push('ipucu öbür ahengi anlatıyor: ' + sor);
  if (/beşli mü\?|dörtlü mi\?/.test(sor)) H.push('soru eki yanlış: ' + sor);
  if (yon && !new RegExp('\\d ' + yon).test(duz(q.aciklama))) H.push('ipucu öbür işaretlerden söz ediyor: ' + ip);
  return H;
}
module.exports = { aciklamaDenet, duz, kurallar: () => R.map(r => [r.n, r.ad]) };
