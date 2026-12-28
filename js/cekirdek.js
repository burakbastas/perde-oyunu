// =====================================================
// ÇEKİRDEK: yardımcılar, kayıt, eski kayıt taşıma, modal, toast, geri tuşu
// =====================================================
'use strict';

const SURUM = '0.55';
const WHATSAPP_NO = '905307302798';
const UYGULAMA_ADRESI = 'https://burakbastas.github.io/perde-oyunu/';
const ANAHTAR = 'perdeMacerasiV2';
// Test sürümünde ayrı anahtar kullanılır; ilk açılışta asıl kaydın KOPYASI alınır (asıl kayda yazılmaz)
const KOPYA_KAYNAGI = null;

// ---------- DOM ----------
const $ = function (id) { return document.getElementById(id); };

// h('div', {class:'x', onclick: fn, html:'..'}, child1, 'metin', ...)
function h(etiket, ozellik) {
  const e = document.createElement(etiket);
  if (ozellik) {
    for (const k in ozellik) {
      const v = ozellik[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') {
        for (const sk in v) { if (sk.slice(0, 2) === '--') e.style.setProperty(sk, v[sk]); else e.style[sk] = v[sk]; }
      }
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
  }
  for (let i = 2; i < arguments.length; i++) ekle(e, arguments[i]);
  return e;
}
function ekle(e, c) {
  if (c === null || c === undefined || c === false) return;
  if (Array.isArray(c)) { c.forEach(function (x) { ekle(e, x); }); return; }
  e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
}
function bosalt(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
function kacis(s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
}

// ---------- Rastgelelik ----------
function karistir(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = b[i]; b[i] = b[j]; b[j] = t;
  }
  return b;
}
function rastgele(a) { return a[Math.floor(Math.random() * a.length)]; }
function benzersiz(a, anahtar) {
  const gor = {}, s = [];
  a.forEach(function (x) { const k = anahtar ? anahtar(x) : x; if (!gor[k]) { gor[k] = 1; s.push(x); } });
  return s;
}

// ---------- Tarih ----------
function gunAnahtar(d) {
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function bugun() { return gunAnahtar(new Date()); }
function gunSonra(gun, n) { const p = gun.split('-').map(Number); return gunAnahtar(new Date(p[0], p[1] - 1, p[2] + n)); }
function gunEkle(n) { const d = new Date(); d.setDate(d.getDate() + n); return gunAnahtar(d); }

// ---------- Kayıt ----------
function varsayilanDurum() {
  return {
    v: 2,
    yildiz: {},      // seviyeId -> 0..3
    altin: {},       // uniteId -> true (ustalık)
    ders: {},        // uniteId -> true (ders görüldü)
    sandik: {},      // uniteId -> true (sandık ödülü alındı)
    tekrar: {},      // ogeId -> {k, t, d, y}  (Leitner)
    kart: {},        // ogeId -> 1 (koleksiyon kartı açık)
    ogren: {},       // modulId -> true
    ortak: {},       // ortak dersler: dersId -> { u: { no: { oz, en } }, vize, final, kron }
    kalanGoruldu: {},   // seviyeId -> 1 (sonradan eklenen seviye açılışta duyuruldu; kalan.js)
    bonus: 0, harcanan: 0,
    seri: { son: '', sayi: 0 },
    ayar: { tema: 'oto', bati: false, kurulum: false, otoGec: true, ortakGizli: false },
    tasima: null,    // eski kayıttan taşındıysa özet
    tv: 0,           // kayıt taşıma sürümü (motor.js'teki TASIMALAR)
    unvanEn: 0       // ulaşılmış en yüksek ünvanın sırası; ünvan hiç düşmez
  };
}

let DURUM = varsayilanDurum();
let KAYIT_UYARI = false;

function kaydet() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(DURUM)); }
  catch (e) {
    if (!KAYIT_UYARI) { KAYIT_UYARI = true; toast('⚠️ İlerleme kaydedilemedi. Tarayıcı depolaması kapalı olabilir.', 4000); }
  }
}

// Taşımadan önce kaydın bir kopyası ayrı bir anahtarda saklanır; sorun çıkarsa geri dönülür
function tasimaYedegi() {
  try { localStorage.setItem(ANAHTAR + '_yedek', JSON.stringify({ surum: SURUM, tarih: bugun(), durum: DURUM })); } catch (e) {}
}
function tasimaYedeginiGeriYukle() {
  const y = okuJSON(ANAHTAR + '_yedek');
  if (!y || !y.durum || y.durum.v !== 2) return false;
  DURUM = Object.assign(varsayilanDurum(), y.durum);
  DURUM.ayar = Object.assign(varsayilanDurum().ayar, y.durum.ayar || {});
  kaydet();
  return true;
}

function okuJSON(anahtar) {
  try { return JSON.parse(localStorage.getItem(anahtar)); } catch (e) { return null; }
}

function durumYukle() {
  let k = okuJSON(ANAHTAR);
  if (!k && KOPYA_KAYNAGI) k = okuJSON(KOPYA_KAYNAGI);
  if (k && k.v === 2) {
    DURUM = Object.assign(varsayilanDurum(), k);
    DURUM.ayar = Object.assign(varsayilanDurum().ayar, k.ayar || {});
    guncelKayitDuzelt(k);
    if (typeof gocurmeTasi === 'function') gocurmeTasi();
    if (typeof kayitTasi === 'function') kayitTasi();
    return 'v2';
  }
  const eski = okuJSON('perdeMacerasiV1'), km = okuJSON('komaMacerasiV1'), db = okuJSON('dortluBesliV1');
  if ((eski && Array.isArray(eski.yildiz)) || (km && Array.isArray(km.yildiz)) || (db && Array.isArray(db.yildiz))) {
    DURUM = varsayilanDurum();
    eskiKayitTasi(eski || {}, km || {}, db || {});   // motor.js içinde (seviye kimlikleri orada)
    DURUM.ayar.kurulum = true;
    if (typeof kayitTasi === 'function') kayitTasi();   // 0.55: taşımalar hemen biter; ikinci açılışta yeni rekorlara dokunmaz
    kaydet();
    return 'tasindi';
  }
  tasimaGuncelle();
  return 'yeni';
}
// 0.55: yeni kayıt zaten güncel düzendedir, eski kayıt taşımaları onda çalışmaz (Sonsuz Meşk rekorunu siliyordu)
function tasimaGuncelle() { if (typeof TASIMALAR !== 'undefined') DURUM.tv = TASIMALAR.length; }
// 0.54'te açılmış yeni kayıtta taşıma sürümü 0 kalmıştı: kalanGoruldu alanı 0.54'ten önce yoktu, kaydın yeni olduğunu gösterir
function guncelKayitDuzelt(k) { if (!k.tv && k.kalanGoruldu && !k.tasima) tasimaGuncelle(); }

function tumKaydiSil() {
  ['perdeMacerasiV1', 'komaMacerasiV1', 'dortluBesliV1', ANAHTAR, ANAHTAR + '_yedek'].forEach(function (a) {   // 3.3.2: taşıma yedeği de silinir
    try { localStorage.removeItem(a); } catch (e) {}
  });
  DURUM = varsayilanDurum();
  DURUM.ayar.kurulum = true;
  tasimaGuncelle();
  kaydet();
}

// ---- Yedekle / geri yükle ----
function yedekKodu() {
  const json = JSON.stringify(DURUM);
  return 'PM2:' + btoa(unescape(encodeURIComponent(json)));
}
function yedekYukle(kod) {
  kod = String(kod || '').trim();
  let veri = null;
  try {
    if (kod.indexOf('PM2:') === 0) veri = JSON.parse(decodeURIComponent(escape(atob(kod.slice(4)))));
    else veri = JSON.parse(kod);
  } catch (e) { return false; }
  if (!yedekGecerli(veri)) return false;
  // 3.3.2: yeni kayıt sorunsuz yerleşene kadar eskisi elde tutulur
  const onceki = DURUM;
  try {
    DURUM = Object.assign(varsayilanDurum(), veri);
    DURUM.ayar = Object.assign(varsayilanDurum().ayar, veri.ayar || {});
    guncelKayitDuzelt(veri);
    if (typeof gocurmeTasi === 'function') gocurmeTasi();
    if (typeof kayitTasi === 'function') kayitTasi();
  } catch (e) { DURUM = onceki; return false; }
  kaydet();
  return true;
}
// Yedek kodundaki alanların türü doğru mu? (elle değiştirilmiş ya da yarım kopyalanmış kod kaydı bozmasın)
function yedekGecerli(veri) {
  const nesne = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
  if (!nesne(veri) || veri.v !== 2 || !nesne(veri.yildiz)) return false;
  const v = varsayilanDurum();
  for (const k in v) {
    if (!(k in veri)) continue;
    if (nesne(v[k]) && !nesne(veri[k])) return false;
    if (typeof v[k] === 'number' && (typeof veri[k] !== 'number' || !isFinite(veri[k]))) return false;
  }
  for (const id in veri.yildiz) { const y = veri.yildiz[id]; if (typeof y !== 'number' || y < 0 || y > 3) return false; }
  if (veri.seri && (typeof veri.seri.son !== 'string' || typeof veri.seri.sayi !== 'number')) return false;
  for (const id in (veri.tekrar || {})) { const r = veri.tekrar[id]; if (!nesne(r) || typeof r.k !== 'number' || typeof r.t !== 'string') return false; }
  // 0.55: ekranları açılmaz hâle getirebilen alanlar
  const tamSayi = function (x, ust) { return x === undefined || (Math.floor(x) === x && x >= 0 && x <= ust); };
  if (typeof UNVANLAR !== 'undefined' && !tamSayi(veri.unvanEn, UNVANLAR.length - 1)) return false;
  if (!tamSayi(veri.tv, 1000)) return false;
  if (veri.tasima && !(nesne(veri.tasima) && Array.isArray(veri.tasima.ozet) && veri.tasima.ozet.every(function (x) { return typeof x === 'string'; }))) return false;
  for (const d in (veri.ortak || {})) if (!nesne(veri.ortak[d]) || (veri.ortak[d].u !== undefined && !nesne(veri.ortak[d].u))) return false;
  for (const ad of ['rekor', 'rekorEski']) {
    if (veri[ad] === undefined) continue;
    if (!nesne(veri[ad])) return false;
    for (const d in veri[ad]) if (typeof veri[ad][d] !== 'number' || !isFinite(veri[ad][d])) return false;
  }
  return true;
}

// Kalıcı depolama iste (iOS/Android tarayıcının veriyi silmesini zorlaştırır)
function kaliciDepolamaIste() {
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  } catch (e) {}
}

// ---------- Toast ----------
function toast(m, ms) {
  const t = $('toast');
  t.textContent = m;
  t.classList.add('acik');
  clearTimeout(toast.z);
  toast.z = setTimeout(function () { t.classList.remove('acik'); }, ms || 2000);
}

// ---------- Modal ----------
let MODAL_KAPANINCA = null;
function modalAc(icerik, secenek) {
  secenek = secenek || {};
  const kutu = $('kutu');
  kutu.className = secenek.genis ? 'genis' : '';
  bosalt(kutu);
  if (typeof icerik === 'string') kutu.innerHTML = icerik; else ekle(kutu, icerik);
  $('modal').classList.add('acik');
  $('modal').dataset.kapatilabilir = secenek.kapatilamaz ? '' : '1';
  MODAL_KAPANINCA = secenek.kapaninca || null;
  kutu.scrollTop = 0;
}
function modalKapat() {
  if (!$('modal').classList.contains('acik')) return;
  $('modal').classList.remove('acik');
  const f = MODAL_KAPANINCA; MODAL_KAPANINCA = null;
  if (f) f();
}
function modalAcikMi() { return $('modal').classList.contains('acik'); }

// Kısa yollar: düğme üretimi
function dugme(metin, tik, sinif) {
  return h('button', { class: 'dugme ' + (sinif || ''), onclick: tik, type: 'button' }, metin);
}

// ---------- Hata şeridi ----------
function hataYaz(m) {
  const k = $('hata');
  if (!k) return;
  $('hataMetin').textContent = m;
  k.hidden = false;
}
window.addEventListener('error', function (e) {
  if (e && e.message) hataYaz('Bir hata oluştu: ' + e.message + (e.lineno ? ' (satır ' + e.lineno + ')' : ''));
});
window.addEventListener('unhandledrejection', function (e) {
  const r = e && e.reason;
  if (r && r.message) hataYaz('Bir hata oluştu: ' + r.message);
});

// ---------- Android geri tuşu ----------
// Tarihte her zaman bir "tampon" kayıt tutulur. Geri tuşu bu kaydı tüketince
// geriIsle() çağrılır; o da ne açıksa onu kapatır ve tamponu yeniler.
// Hiçbir şey açık değilse tampon yenilenmez, ikinci geri uygulamadan çıkar.
let GERI_ISLEYICI = null;   // arayüz tarafından atanır: function() -> true (bir şey kapattı) / false
function geriTusuKur() {
  try { history.replaceState({ kok: 1 }, ''); history.pushState({ tampon: 1 }, ''); } catch (e) {}
  window.addEventListener('popstate', function () {
    let islendi = false;
    try { islendi = GERI_ISLEYICI ? GERI_ISLEYICI() : false; } catch (e) {}
    if (islendi) { try { history.pushState({ tampon: 1 }, ''); } catch (e) {} }
    else toast('Çıkmak için tekrar geri bas');
  });
}
function tamponYenile() {
  try { if (!history.state || !history.state.tampon) history.pushState({ tampon: 1 }, ''); } catch (e) {}
}

// ---------- Ertele (resize vb.) ----------
function ertele(f, ms) {
  let z = null;
  return function () { clearTimeout(z); z = setTimeout(f, ms); };
}
