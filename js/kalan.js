// =====================================================
// KALANLAR (0.54): bitirilmiş üniteye sonradan eklenen seviyeleri oyuncuya tamamlatır.
// Hiçbir şey yeniden kilitlenmez, ünite bitmiş sayılmayı sürdürür. Kalan seviyeler Meşk Yolu'nda ve Dallar'da
// görünür, sırayla oynanır; ünitenin son kalanı da geçilince bir kez ödül verilir.
// Kayıtta ayrı bir liste tutulmaz: kalanlar her seferinde yıldızlardan bulunur, ileride eklenen seviyeler de kendiliğinden girer.
// arayuz.js'ten sonra yüklenir.
// =====================================================
'use strict';

const KALAN_ODUL = 3;

// Bitmiş ünitede yapılmamış ya da oyuncu ilerisini geçtikten sonra araya girmiş seviye.
// Köprü ve Sonsuz seviyeleri herkese isteğe bağlıdır, sayılmaz; sesli sorular kapalıysa 👂 seviyeleri de sayılmaz.
function kalanMi(s) {
  if (bittiMi(s) || s.bonus || s.tip === 'sonsuz' || (s.kulak && DURUM.ayar.kulak === false)) return false;
  return uniteBitti(s.unite) || (!!s.yeni && ilerisiGecildi(s));
}
function uniteKalan(u) { return u.seviyeler.filter(kalanMi); }
// Önerilen sırayla; dal verilirse yalnız o dal
function kalanUniteler(dal) {
  return MESK_SIRA.map(function (id) { return UNITE[id]; }).filter(function (u) { return u && (!dal || u.dal === dal) && uniteKalan(u).length; });
}
function kalanlar(dal) { return kalanUniteler(dal).reduce(function (L, u) { return L.concat(uniteKalan(u)); }, []); }
// Kalanları yaparken sıradaki: önce aynı ünite, sonra yolun başından
function sonrakiKalan(s) { return uniteKalan(s.unite)[0] || kalanlar()[0] || null; }

// ---------- Görünüm ----------
function kalanBandi(dal) {
  const n = kalanlar(dal).length;
  if (!n) return null;
  return h('button', { class: 'kalanBant', type: 'button', onclick: function () { kalanListesi(dal); } },
    h('span', null, '✨ ' + n + ' yeni seviye seni bekliyor'), h('b', null, 'Tamamla ›'));
}
function kalanListesi(dal, duyuru) {
  const U = kalanUniteler(dal), L = kalanlar(dal);
  if (!L.length) { modalKapat(); return; }
  const gorunen = duyuru && U.length > 5 ? U.slice(0, 4) : U;   // açılışta kısa liste: “Sonra” düğmesi görünür kalsın
  const basla = function (s) { modalKapat(); seviyeGiris(s); };
  modalAc(h('div', { class: 'kalanSayfa' },
    h('h2', null, duyuru ? '✨ Bitirdiğin yerlere yenileri geldi' : '✨ Kalan yeni seviyeler'),
    h('p', null, U.length + ' ünitede ' + L.length + ' seviye seni bekliyor. Yolun kilitlenmez, yıldızların ve ünvanın durur.'),
    dugme('Sıradakini yap: ' + L[0].ad, function () { basla(L[0]); }),
    h('div', { class: 'kalanListe' }, gorunen.map(function (u) {
      const K = uniteKalan(u), d = DALLAR[u.dal], bitti = uniteBitti(u);
      return h('div', { class: 'kalanSatir', style: { '--dal': d.renk } },
        h('button', { class: 'kalanUnite', type: 'button', onclick: function () { basla(K[0]); } },
          h('b', null, d.ikon + ' ' + u.ad),
          h('small', null, bitti ? K.length + ' yeni seviye' : uniteBaslamadi(u) ? 'Yeni ünite · ' + K.length + ' seviye' : K.length + ' seviye kaldı')),
        h('button', { class: 'cip', type: 'button', onclick: function () { modalKapat(); if (bitti) kalanSinavSor(u); else atlamaSor(u); } }, '⏩ Biliyorum'));
    })),
    gorunen.length < U.length ? dugme('Hepsini gör (' + (U.length - gorunen.length) + ' ünite daha)', function () { kalanListesi(dal); }, 'ikincil') : null,
    dugme(duyuru ? 'Sonra' : 'Kapat', modalKapat, 'gri')));
}
// Açılışta bir kez: listede daha önce duyurulmamış seviye varsa
function kalanDuyur() {
  const L = kalanlar(), G = DURUM.kalanGoruldu = DURUM.kalanGoruldu || {};
  if (!L.some(function (s) { return !G[s.id]; })) return false;
  L.forEach(function (s) { G[s.id] = 1; });
  kaydet();
  kalanListesi(null, true);
  return true;
}

// ---------- Biliyorum: yalnız kalan seviyelerden kısa sınav ----------
function kalanSinavSorulari(u) {
  const K = uniteKalan(u), n = Math.max(8, K.length), L = [];
  for (let i = 0, deneme = 0; L.length < n && deneme < 200; deneme++) {
    const q = birSoru(K[i % K.length]);   // her kalan seviyeden en az bir soru
    if (deneme < 150 && L.some(function (y) { return soruImza(y) === soruImza(q); })) continue;
    L.push(q); i++;
  }
  return karistir(L);
}
function kalanSinavSor(u) {
  modalAc(h('div', null,
    h('h2', null, '⏩ Yenileri biliyor musun?'),
    h('p', null, '“' + u.ad + '” ünitesine eklenen seviyelerden ' + Math.max(8, uniteKalan(u).length) + ' soru gelecek. En fazla 2 hata yapabilirsin.'),
    h('p', { class: 'soluk' }, 'Geçersen bu seviyeler 1 ⭐ ile tamamlanmış sayılır; dilediğinde dönüp yıldızlarını artırabilirsin.'),
    dugme('Sınava başla', function () { modalKapat(); kalanSinavBaslat(u); }),
    dugme('Vazgeç', modalKapat, 'gri')));
}
function kalanSinavBaslat(u) {
  const K = uniteKalan(u);
  turBaslat({
    tip: 'atlama', sorular: kalanSinavSorulari(u), kalp: 3, joker: false, kayit: true,
    bitince: function (r) {
      if (r.basari) { K.forEach(function (s) { DURUM.yildiz[s.id] = Math.max(1, yildizOf(s.id)); }); kaydet(); }
      const s = kalanlar()[0];
      modalAc(h('div', { class: 'sonuc' },
        h('div', { class: 'sonucMaskot', html: bulbulSVG(r.basari ? 'mutlu' : 'uzgun') }),
        h('h2', null, r.basari ? '⏩ Yeniler geçildi!' : 'Bu sefer olmadı'),
        h('p', null, r.basari ? K.length + ' seviye 1 ⭐ ile tamamlandı.' : r.dogru + ' doğru verdin. Yeni seviyeleri tek tek oynayarak tamamlayabilirsin.'),
        s ? dugme('✨ Sıradaki yeni: ' + s.ad, function () { modalKapat(); seviyeGiris(s); }) : null,
        dugme(yolaDonMetni(), function () { modalKapat(); turdanCik(false); }, 'gri')), { kapatilamaz: true });
    }
  });
}
