// Altın bilgi: kuram tabloları burada uygulamadan BAĞIMSIZ olarak ikinci kez yazılıdır.
// Uygulamanın verisi bozulursa testler bu tabloya göre yakalar. Uygulama kodundan hiçbir şey okumaz.
'use strict';
const DOGAL = [0, 9, 18, 22, 31, 40, 49];                        // Do Re Mi Fa Sol La Si (53 koma)
const ARIZA = { k: 1, bk: 4, km: 5, bm: 8 };
const YARIM = [0, 2, 4, 5, 7, 9, 11];
const HARF = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const koma = n => n.o * 53 + DOGAL[n.h] + (n.a ? (n.a[0] === '+' ? 1 : -1) * ARIZA[n.a.slice(1)] : 0);

// ad, oktav içindeki koma (Kaba Çargâh = 0)
const PERDE = [
  ['Kaba Çargâh', 0], ['Kaba Nim Hicaz', 4], ['Kaba Hicaz', 5], ['Kaba Dik Hicaz', 8], ['Yegâh', 9], ['Kaba Nim Hisar', 13], ['Kaba Hisar', 14], ['Kaba Dik Hisar', 17],
  ['Hüseyni Aşiran', 18], ['Acem Aşiran', 22], ['Dik Acem Aşiran', 23], ['Irak', 26], ['Geveşt', 27], ['Dik Geveşt', 30], ['Rast', 31], ['Nim Zirgüle', 35], ['Zirgüle', 36], ['Dik Zirgüle', 39],
  ['Dügâh', 40], ['Kürdi', 44], ['Dik Kürdi', 45], ['Segâh', 48], ['Bûselik', 49], ['Dik Bûselik', 52], ['Çargâh', 53], ['Nim Hicaz', 57], ['Hicaz', 58], ['Dik Hicaz', 61], ['Neva', 62],
  ['Nim Hisar', 66], ['Hisar', 67], ['Dik Hisar', 70], ['Hüseyni', 71], ['Acem', 75], ['Dik Acem', 76], ['Evç', 79], ['Mahur', 80], ['Dik Mahur', 83], ['Gerdâniye', 84], ['Nim Şehnaz', 88],
  ['Şehnaz', 89], ['Dik Şehnaz', 92], ['Muhayyer', 93], ['Sünbüle', 97], ['Dik Sünbüle', 98], ['Tiz Segâh', 101], ['Tiz Bûselik', 102], ['Tiz Çargâh', 106]
].map(([ad, k], i) => ({ ad, k: k + 4 * 53, sira: i, tam: DOGAL.includes(k % 53) }));
const perde = {}, komadan = {};
PERDE.forEach(p => { perde[p.ad] = p; komadan[p.k] = p; });
// Bir perdenin kabul edilen yazımları: tam perde tek yazım; ara perde alttaki tam sesten diyez, üsttekinden bemol
function yazimlar(k) {
  const L = [];
  for (let o = 3; o < 8; o++) for (let h = 0; h < 7; h++) {
    const b = o * 53 + DOGAL[h], d = k - b;
    if (d === 0) return [{ h, o, a: null }];
    const ara = Object.keys(ARIZA).find(x => ARIZA[x] === Math.abs(d));
    const komsu = d > 0 ? b < k && !HARF.some((_, j) => { const t = (o * 53 + DOGAL[j]); return t > b && t < k; }) && k - b < 9 : true;
    if (ara && komsu) L.push({ h, o, a: (d > 0 ? '+' : '-') + ara });
  }
  // aynı bölgede kalanlar: diyez alttaki, bemol üstteki komşu tam sesten olmalı
  const dogallar = []; for (let o = 3; o < 8; o++) DOGAL.forEach((t, h) => dogallar.push(o * 53 + t));
  const alt = Math.max(...dogallar.filter(x => x < k)), ust = Math.min(...dogallar.filter(x => x > k));
  return L.filter(n => { const b = n.o * 53 + DOGAL[n.h]; return b === alt || b === ust; });
}

const ARALIK = [['Koma', 'F', '1'], ['Bakiye', 'B', '4'], ['Küçük Mücenneb', 'S', '5'], ['Büyük Mücenneb', 'K', '8'], ['Tanini', 'T', '9'], ['Artık İkili', 'A12 - A13', '12 - 13']]
  .map(([ad, kod, k]) => ({ ad, kod, k }));
// Bravura (SMuFL) Arel-Ezgi-Uzdilek işaretleri: [diyez, bemol]
const ISARET = { 'Koma': [0xE444, 0xE443], 'Bakiye': [0xE445, 0xE442], 'Küçük Mücenneb': [0xE446, 0xE441], 'Büyük Mücenneb': [0xE447, 0xE440], 'Tanini': [0xE263, 0xE264] };

const HK = { T: 9, K: 8, S: 5, B: 4, A: 12 };
const cesni = {};
`d-cargah|Çargâh Dörtlüsü|Çargâh|TTB
d-buselik|Bûselik Dörtlüsü|Dügâh|TBT
d-kurdi|Kürdi Dörtlüsü|Dügâh|BTT
d-rast|Rast Dörtlüsü|Rast|TKS
d-ussak|Uşşak Dörtlüsü|Dügâh|KST
d-hicaz|Hicaz Dörtlüsü|Dügâh|SAS
b-cargah|Çargâh Beşlisi|Çargâh|TTBT
b-buselik|Bûselik Beşlisi|Dügâh|TBTT
b-kurdi|Kürdi Beşlisi|Dügâh|BTTT
b-rast|Rast Beşlisi|Rast|TKST
b-huseyni|Hüseyni Beşlisi|Dügâh|KSTT
b-hicaz|Hicaz Beşlisi|Dügâh|SAST
d-segah|Segâh Dörtlüsü|Segâh|STK
d-mustear|Müstear Dörtlüsü|Segâh|TSK
d-saba|Saba Dörtlüsü|Dügâh|KSS
b-segah|Segâh Beşlisi|Segâh|STKT
b-mustear|Müstear Beşlisi|Segâh|TSKT
b-huzzam|Hüzzam Beşlisi|Segâh|STSA
b-nikriz|Nikriz Beşlisi|Rast|TSAS
b-ferahnak|Ferahnâk Beşlisi|Irak|STTK`.split('\n').forEach(s => { const [id, ad, yer, formul] = s.split('|'); cesni[id] = { id, ad, yer, formul, aralik: formul.split('').map(x => HK[x]) }; });

// makam: ad | alt çeşni@yer | üst çeşni@yer | güçlü | öbür güçlüler | yeden | seyir | dizinin aralıkları | donanım (Türk müziği yazımı)
const makam = {};
`cargah|Çargâh|b-cargah@Çargâh|d-cargah@Gerdâniye|Gerdâniye||Bûselik|çıkıcı|TTBTTTB|
rast|Rast|b-rast@Rast|d-rast@Neva|Neva||Irak|çıkıcı|TKSTTKS|Si-k Fa+bk
ussak|Uşşak|d-ussak@Dügâh|b-buselik@Neva|Neva||Rast|çıkıcı|KSTTBTT|Si-k
kurdi|Kürdi|d-kurdi@Dügâh|b-buselik@Neva|Neva||Rast|çıkıcı|BTTTBTT|Si-km
huseyni|Hüseyni|b-huseyni@Dügâh|d-ussak@Hüseyni|Hüseyni||Rast|inici-çıkıcı|KSTTKST|Si-k Fa+bk
buselik|Bûselik|b-buselik@Dügâh|d-hicaz@Hüseyni|Hüseyni||Nim Zirgüle|çıkıcı|TBTTSAS|
hicaz|Hicaz|d-hicaz@Dügâh|b-rast@Neva|Neva||Rast|inici-çıkıcı|SASTKST|Si-bk Do+bk Fa+bk
humayun|Hümayun|d-hicaz@Dügâh|b-buselik@Neva|Neva||Rast|inici-çıkıcı|SASTBTT|Si-bk Do+bk
uzzal|Uzzal|b-hicaz@Dügâh|d-ussak@Hüseyni|Hüseyni||Rast|inici-çıkıcı|SASTKST|Si-bk Do+bk Fa+bk
zirguleli|Zirgüleli Hicaz|b-hicaz@Dügâh|d-hicaz@Hüseyni|Hüseyni||Nim Zirgüle|inici-çıkıcı|SASTSAS|Si-bk Do+bk Fa+k Sol+bk
karcigar|Karcığar|d-ussak@Dügâh|b-hicaz@Neva|Neva||Rast|inici-çıkıcı|KSTSAST|Si-k Mi-bk Fa+bk
suzinak|Sûzinâk|b-rast@Rast|d-hicaz@Neva|Neva||Irak|inici-çıkıcı|TKSTSAS|Si-k Mi-bk Fa+bk
acemasiran|Acemaşiran|b-cargah@Acem Aşiran|d-cargah@Çargâh|Çargâh|Acem,Dügâh|Hüseyni Aşiran|inici|TTBTTTB|Si-km
muhayyer|Muhayyer|b-huseyni@Dügâh|d-ussak@Hüseyni|Muhayyer|Hüseyni|Rast|inici|KSTTKST|Si-k Fa+bk
muhayyerkurdi|Muhayyerkürdi|d-kurdi@Dügâh|b-buselik@Neva|Muhayyer|Hüseyni,Neva|Rast|inici|BTTTBTT|Si-k Fa+bk
acemkurdi|Acemkürdi|d-kurdi@Dügâh|b-buselik@Neva|Acem|Çargâh,Neva|Rast|inici|BTTTBTT|Si-km
saba|Saba|d-saba@Dügâh|d-hicaz@Çargâh|Çargâh||Rast|çıkıcı|KSSAS|Si-k Re-bk
segah|Segâh|b-segah@Segâh|d-ussak@Neva|Neva||Kürdi|çıkıcı|STKST|Si-k Mi-k Fa+bk
huzzam|Hüzzam|b-huzzam@Segâh|d-hicaz@Neva|Neva||Kürdi|inici-çıkıcı|STSAS|Si-k Mi-bk Fa+bk
beyati|Beyâtî|d-ussak@Dügâh|b-buselik@Neva|Neva||Rast|inici-çıkıcı|KSTTBTT|Si-k
neva|Neva|d-ussak@Dügâh|b-rast@Neva|Neva||Rast|inici-çıkıcı|KSTTKST|Si-k Fa+bk
tahir|Tahir|d-ussak@Dügâh|b-rast@Neva|Muhayyer|Neva|Rast|inici|KSTTKST|Si-k Fa+bk
nikriz|Nikriz|b-nikriz@Rast|d-rast@Neva|Neva||Irak|inici-çıkıcı|TSASTKS|Si-bk Do+bk Fa+bk
mustear|Müstear|b-mustear@Segâh|d-ussak@Neva|Neva||Kürdi|çıkıcı|TSKST|Si-k Mi-k Fa+bk
ferahnak|Ferahnâk|b-ferahnak@Irak|b-rast@Dügâh|Neva|Evç|Acem Aşiran|inici|STTKST|Fa+bk Do+bk
acem|Acem|d-ussak@Dügâh|b-buselik@Neva|Acem|Neva|Rast|inici|KSTTBTT|Si-k
sehnaz|Şehnaz|d-hicaz@Dügâh|b-rast@Neva|Muhayyer|Hüseyni|Rast|inici|SASTKST|Si-bk Do+bk
evic|Eviç|d-segah@Irak|d-ussak@Dügâh|Evç|Dügâh|Acem Aşiran|inici|STKSTTK|Si-k Fa+bk
bestenigar|Bestenigâr|d-segah@Irak|d-saba@Dügâh|Çargâh|Dügâh,Segâh|Acem Aşiran|inici-çıkıcı|STKSSAS|Si-k Re-bk
zsuzinak|Zirgüleli Sûzinâk|b-hicaz@Rast|d-hicaz@Neva|Neva||Irak|inici-çıkıcı|SASTSAS|La-bk Si-k Mi-bk Fa+bk
sedaraban|Şedarabân|b-hicaz@Yegâh|d-hicaz@Dügâh|Neva|Rast|Kaba Nim Hicaz|inici|SASTSAS|Si-bk Mi-bk Fa+bk Do+bk
suzidil|Sûzidil|b-hicaz@Hüseyni Aşiran|d-hicaz@Bûselik|Hüseyni|Bûselik|Kaba Nim Hisar|inici|SASTBGS|Fa+k Sol+bk Re+bk
evcara|Evcârâ|b-hicaz@Irak|d-hicaz@Nim Hicaz|Evç|Nim Hicaz|Acem Aşiran|inici|SGBTSGB|Si-k Fa+bk Do+bk La+bk Mi+bk
mahur|Mahur|b-cargah@Rast|d-cargah@Neva|Gerdâniye|Neva|Geveşt|inici|TTBTTTB|Fa+km|cargah
hicazkar|Hicazkâr|b-hicaz@Rast|d-hicaz@Neva|Gerdâniye|Neva|Irak|inici|SASTSAS|La-bk Si-k Mi-bk Fa+bk|zirguleli
kurdilihicazkar|Kürdîlihicazkâr|d-kurdi@Rast|b-buselik@Çargâh|Gerdâniye|Çargâh,Neva|Acem Aşiran|inici|BTTTBTT|Si-km Mi-km La-km|kurdi
nihavend|Nihâvend|b-buselik@Rast|d-kurdi@Neva|Neva||Irak|inici-çıkıcı|TBTTBTT|Si-km Mi-km|buselik
sultaniyegah|Sultânîyegâh|b-buselik@Yegâh|d-hicaz@Dügâh|Neva|Dügâh|Kaba Nim Hicaz|inici|TBTTSAS|Si-bk Do+bk|buselik`.split('\n').forEach(s => {
  const [id, ad, alt, ust, guclu, g2, yeden, seyir, dizi, donanim, kaynak] = s.split('|');
  const [ac, ay] = alt.split('@'), [uc, uy] = ust.split('@');
  const komalar = [perde[ay].k];
  if (dizi) dizi.split('').forEach(x => komalar.push(komalar[komalar.length - 1] + (x === 'G' ? 13 : HK[x])));
  makam[id] = { id, ad, alt: ac, altYer: ay, ust: uc, ustYer: uy, karar: ay, guclu, gucluler: [guclu].concat(g2 ? g2.split(',') : []), yeden, seyir, formul: dizi, komalar, donanim: donanim ? donanim.split(' ').sort() : [], kaynak: kaynak || null };
});

// asma kararlar: makam: perde çeşni[/aynı yerde duyulabilen], - çeşnisiz demektir
const asma = {};
`rast: Segâh=b-segah/b-ferahnak, Dügâh=d-ussak, Yegâh=b-rast
ussak: Segâh=b-segah/b-ferahnak, Rast=b-rast
huseyni: Çargâh=b-cargah, Segâh=b-segah/b-ferahnak, Neva=b-rast/b-buselik, Rast=b-rast
kurdi: Rast=b-buselik, Çargâh=b-cargah
buselik: Çargâh=b-cargah/b-nikriz, Neva=d-hicaz
hicaz: Rast=b-nikriz, Nim Hicaz=-, Dik Kürdi=-, Hüseyni=d-ussak/d-hicaz
humayun: Rast=b-nikriz, Nim Hicaz=-, Dik Kürdi=-, Hüseyni=d-ussak/d-hicaz
uzzal: Rast=b-nikriz, Nim Hicaz=-, Dik Kürdi=-, Neva=b-rast/b-buselik
zirguleli: Rast=b-nikriz, Nim Hicaz=-, Dik Kürdi=-, Neva=b-nikriz/b-rast/b-buselik
karcigar: Segâh=b-huzzam, Çargâh=b-nikriz, Rast=b-rast
suzinak: Segâh=b-huzzam, Çargâh=b-nikriz, Dügâh=d-ussak
acemasiran: Kürdi=b-cargah, Neva=b-buselik
muhayyer: Neva=b-rast/b-buselik, Çargâh=b-cargah, Segâh=b-segah/b-ferahnak
muhayyerkurdi: Çargâh=b-cargah
acemkurdi: Kürdi=b-cargah
saba: Segâh=-, Rast=d-rast
segah: Çargâh=b-rast, Dügâh=d-ussak, Rast=b-rast
huzzam: Çargâh=b-nikriz, Dügâh=d-ussak, Rast=b-rast
beyati: Segâh=b-segah/b-ferahnak, Çargâh=b-nikriz
neva: Evç=d-segah, Çargâh=b-cargah
tahir: Neva=b-rast/b-buselik, Evç=d-segah, Segâh=b-segah/b-ferahnak, Çargâh=b-cargah
nikriz: Dügâh=d-hicaz, Segâh=b-segah/b-ferahnak, Nim Hicaz=-, Dik Kürdi=-, Hüseyni=d-ussak
mustear: Çargâh=b-rast, Dügâh=d-ussak, Rast=b-rast
ferahnak: Dügâh=b-rast, Segâh=b-ferahnak, Yegâh=b-rast
acem: Segâh=b-segah/b-ferahnak, Çargâh=b-nikriz
sehnaz: Hüseyni=d-hicaz/d-ussak, Neva=b-nikriz/b-rast/b-buselik, Rast=b-nikriz, Nim Hicaz=-, Dik Kürdi=-
evic: Dügâh=d-ussak, Neva=b-rast/b-buselik, Rast=b-rast
bestenigar: Dügâh=d-saba, Segâh=-, Rast=d-rast
zsuzinak: Segâh=b-huzzam, Çargâh=b-nikriz
sedaraban: Rast=b-nikriz/b-buselik, Dügâh=d-hicaz
suzidil: Dügâh=b-buselik, Bûselik=d-hicaz
evcara: Nim Hicaz=d-hicaz, Segâh=b-nikriz`.split('\n').forEach(s => {
  const [id, L] = s.split(': ');
  asma[id] = L.split(', ').map(x => { const [p, c] = x.split('='); return { perde: p, cesni: c === '-' ? [] : c.split('/') }; });
});
// Çeşni o perdede makamın sesleriyle kuruluyor mu. Evç yerine Acem alışılmış değişimdir; EK: seyirde kullanılan, dizide olmayan sesler
const EK = { sedaraban: ['Kürdi', 'Çargâh'], suzidil: ['Neva'], acem: ['Dik Hisar', 'Hisar'], sehnaz: ['Dik Acem', 'Nim Şehnaz'], nikriz: ['Segâh', 'Çargâh', 'Dik Hisar'], mustear: ['Dügâh', 'Çargâh'], ferahnak: ['Segâh', 'Çargâh'], beyati: ['Dik Hisar', 'Hisar'], tahir: ['Dik Hisar'], rast: ['Dik Hisar'], ussak: ['Dik Hisar'], huseyni: ['Dik Hisar'], muhayyer: ['Dik Hisar'], buselik: ['Hisar', 'Gerdâniye'], zirguleli: ['Gerdâniye'], saba: ['Rast'], segah: ['Dügâh'], huzzam: ['Dügâh'], acemasiran: ['Nim Hisar'], acemkurdi: ['Nim Hisar'], hicaz: ['Dik Acem', 'Nim Şehnaz'], humayun: ['Dik Acem', 'Nim Şehnaz'] };
// Bölümlü makamlar: tizden karara. 'çeşni@perde' ya da makamın kendi yerindeki dizisi
const bolum = {
  'Acem': 'b-cargah@Acem beyati', 'Şehnaz': 'd-hicaz@Hüseyni hicaz', 'Eviç': 'd-segah@Evç b-rast@Neva ussak d-segah@Irak', 'Bestenigâr': 'saba d-segah@Irak',
  'Acemaşiran': 'b-cargah@Acem beyati acemasiran', 'Acemkürdi': 'b-cargah@Acem beyati kurdi', 'Muhayyerkürdi': 'muhayyer kurdi', 'Ferahnâk': 'b-rast@Neva b-rast@Dügâh b-ferahnak@Irak',
  'Şedarabân': 'b-hicaz@Neva b-nikriz@Rast sedaraban', 'Sûzidil': 'b-hicaz@Hüseyni b-buselik@Dügâh suzidil', 'Evcârâ': 'd-segah@Evç evcara'
};
const KENDI = { acemasiran: 'Çargâh dizisi (Acem Aşiran)', sedaraban: 'Zirgüleli Hicaz dizisi (Yegâh)', suzidil: 'Zirgüleli Hicaz dizisi (Hüseyni Aşiran)', evcara: 'Zirgüleli Hicaz dizisi (Irak)' };
Object.keys(bolum).forEach(ad => { bolum[ad] = bolum[ad].split(' ').map(b => {
  const [c, p] = b.split('@');
  if (!p) return { ad: KENDI[c] || makam[c].ad + ' dizisi (' + makam[c].karar + ')', komalar: makam[c].komalar };
  const k = [perde[p].k]; cesni[c].aralik.forEach(x => k.push(k[k.length - 1] + x)); return { ad: cesni[c].ad + ' (' + p + ')', komalar: k };
}); });
const mod53 = k => ((k % 53) + 53) % 53;
// Yazıda bir koma kayan Hicaz sesleri (artık ikili 13 yazılır, 12 basılır)
const EK_KOMA = { suzidil: [1], evcara: [21] };
function sigar(m, p, c, ek) {
  const S = new Set(m.komalar.concat(['Acem', 'Evç'].concat(ek ? EK[m.id] || [] : []).map(x => perde[x].k), ek ? EK_KOMA[m.id] || [] : []).map(mod53)); let k = perde[p].k;
  return [0].concat(c ? cesni[c].aralik : []).every(x => S.has(mod53(k += x)));
}

// usul: ad | zaman | vuruşlar (ses + zaman) | el | heceler | küçük usuller
const usul = {};
`nimsofyan|Nim Sofyan|2|D1 T1|ud|düm tek|
semai|Semai|3|D1 T1 T1|udd|düm tek tek|
sofyan|Sofyan|4|D2 T1 K1|uud|düüm te ke|Nim Sofyan + Nim Sofyan
turkaksagi|Türk Aksağı|5|D2 T2 T1|udd|düüm teek tek|Nim Sofyan + Semai
yuruksemai|Yürük Semai|6|D1 T1 T1 D1 T2|uddud|düm tek tek düm teek|Semai + Semai
devrihindi|Devr-i Hindî|7|D1 T1 T1 D2 T2|uddud|düm tek tek düüm teek|Semai + Sofyan
devrituran|Devr-i Turan|7|D2 T2 T3|udd|düüm teek teeek|Sofyan + Semai
duyek|Düyek|8|D1 T2 T1 D2 T2|uddud|düm teek tek düüm teek|Sofyan + Sofyan
musemmen|Müsemmen|8|D3 T2 T3|udd|düüüm teek teeek|Semai + Türk Aksağı
aksak|Aksak|9|D2 T1 K1 D2 T2 T1|uududd|düüm te ke düüm teek tek|Sofyan + Türk Aksağı
evfer|Evfer|9|D2 T1 K1 D2 T1 T2|uududd|düüm te ke düüm tek teek|Sofyan + Türk Aksağı
oynak|Oynak|9|D1 T1 T1 D2 T2 T2|uddudd|düm tek tek düüm teek teek|Semai + Yürük Semai
raksaksagi|Raks Aksağı|9|D2 T3 D2 T2|udud|düüm teeek düüm teek|Türk Aksağı + Sofyan
curcuna|Curcuna|10|D2 T1 K2 D2 T2 T1|uududd|düüm te kaa düüm teek tek|
aksaksemai|Aksak Semai|10|D2 T1 K2 D2 T2 T1|uududd|düüm te kaa düüm teek tek|Türk Aksağı + Türk Aksağı
mureknimsofyan|Mürekkeb Nim Sofyan|6|D3 T3|ud|düüüm teeek|Semai + Semai
mureksemai|Mürekkeb Semai|9|D3 T3 T3|udd|düüüm teeek teeek|Semai + Semai + Semai
kapalicurcuna|Kapalı Curcuna|10|D5 D2 T3|uud|düüüüüm düüm teeek|Türk Aksağı + Türk Aksağı
lenkfahte|Lenk Fâhte|10|D2 T3 D1 T2 T1 K1|ududud|düüm teeek düm teek te ke|Yürük Semai + Sofyan
cengiharbi|Çeng-i Harbî|10|D1 T1 D1 T1 D1 T1 T1 D1 T1 T1|udududdudd|düm tek düm tek düm tek tek düm tek tek|Nim Sofyan + Nim Sofyan + Semai + Semai
frenkcin|Frenkçin|12|D1 D2 D1 D2 T1 K1 T1 K1 T1 K1|uuuuududud|düm düüm düm düüm te ke te ke te ke|Semai + Semai + Nim Sofyan + Nim Sofyan + Nim Sofyan
nimevsat|Nim Evsat|13|T1 K1 T1 K2 D4 D4|ududuu|te ke te kaa düüüüm düüüüm|Türk Aksağı + Sofyan + Sofyan
devrirevan|Devr-i Revan|14|D3 D2 T2 D3 T2 T2|uududd|düüüm düüm teek düüüm teek teek|Semai + Sofyan + Semai + Sofyan
raksan|Raksan|15|D1 T1 T1 D2 T1 K2 D2 T2 T1 K2|udduududud|düm tek tek düüm te kaa düüm teek te kaa|Semai + Türk Aksağı + Sofyan + Semai`.split('\n').forEach(s => {
  const [id, ad, zaman, v, el, hece, birlesim] = s.split('|');
  usul[id] = { id, ad, zaman: +zaman, vurus: v.split(' ').map((x, i) => ({ s: x[0], z: +x.slice(1), sap: el[i] })), hece, birlesim };
});
// büyük usul: küçük usullerin zamanları sırayla; ZENCIR: halkaları
const buyuk = { 'Çifte Düyek': [8, 8], Fahte: [4, 6, 6, 4], 'Çember': [4, 4, 6, 6, 4], 'Devr-i Kebîr': [6, 4, 4, 6, 4, 4], Muhammes: Array(8).fill(4), Hafif: Array(8).fill(4), 'Berefşan': [6, 6, 4, 4, 4, 4, 4] };
const ZENCIR = ['Çifte Düyek', 'Fahte', 'Çember', 'Devr-i Kebîr', 'Berefşan'];
const NIM = { 'Çember': [12, 24], Evsat: [13, 26], Hafif: [16, 32], 'Berefşan': [16, 32], Sakil: [24, 48], Zencir: [60, 120] };
const MERTEBE_AD = { 'Ağır Düyek': 'Düyek 8/4', 'Ağır Aksak': 'Aksak 9/4', 'Ağır Aksak Semai': 'Aksak Semai 10/4' };

// ahenk: ad | yeni ad | halk arasında | Rast'ın sesi | Bolâhenk'e göre kaç yarım ses pest
const ahenk = {};
`bolahenk|Bolâhenk Nısfiye|Yerinden||Re|0
sipurde|Sipürde (Mehtâbiye) Nısfiyesi|Büyük ikili pestten|1 sesten|Do|2
mustahsen|Müstahsen Nısfiyesi|Küçük üçlü pestten||Si|3
kiz|Kız Nısfiyesi|Dörtlü pestten|4 sesten|La|5
mansur|Mansur Nısfiyesi|Beşli pestten|5 sesten|Sol|7
sah|Şah Nısfiyesi|Büyük altılı pestten||Fa|9
davud|Davud Nısfiyesi|Küçük yedili pestten||Mi|10
bolahenkNey|Bolâhenk Neyi|Sekizli pestten||Re|12
kizNey|Kız Neyi|Onbirli pestten|4 sesten|La|17
mansurNey|Mansur Neyi|Onikili pestten|5 sesten|Sol|19`.split('\n').forEach(s => { const [id, ad, yeni, halk, rast, y] = s.split('|'); ahenk[id] = { id, ad, yeni, halk, rast, yarim: +y, ney: /Ney$/.test(id) }; });
const SEYIR = { 'çıkıcı': /^Karar \(/, 'inici': /^Tiz bölgeden/, 'inici-çıkıcı': /^Güçlü \(/ };
module.exports = { DOGAL, ARIZA, YARIM, HARF, HK, koma, PERDE, perde, komadan, yazimlar, ARALIK, ISARET, cesni, makam, asma, bolum, sigar, usul, buyuk, ZENCIR, NIM, MERTEBE_AD, ahenk, SEYIR };
