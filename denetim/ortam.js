// Uygulamayı tarayıcısız çalıştırır: dosyalar index.html'deki sırayla tek bağlamda yüklenir,
// çizim ve ekran için küçük bir sahte DOM kullanılır. Kullanım: const o = yukle(); o.calistir('1 + 1')
'use strict';
const vm = require('vm'), fs = require('fs'), yol = require('path');
const KOK = yol.join(__dirname, '..');

class Dugum {
  constructor(ad) { this.tagName = ad; this.cocuk = []; this.oz = {}; this.dinleyici = {}; this.dataset = {}; this.className = ''; this._ic = '';
    this.style = { setProperty(k, v) { this[k] = v; } };
    const d = this;
    this.classList = { L: new Set(), add(...x) { x.forEach(y => this.L.add(y)); }, remove(...x) { x.forEach(y => this.L.delete(y)); }, toggle(x, y) { if (y === undefined ? !this.L.has(x) : y) this.L.add(x); else this.L.delete(x); }, contains(x) { return this.L.has(x) || String(d.className).split(' ').includes(x); } }; }
  get children() { return this.cocuk.filter(c => typeof c !== 'string'); }
  get childNodes() { return this.cocuk; }
  get firstChild() { return this.cocuk[0] || null; }
  get lastChild() { return this.cocuk[this.cocuk.length - 1] || null; }
  get parentNode() { return this.ust || null; }
  appendChild(c) { if (c && c.ust) c.ust.removeChild(c); this.cocuk.push(c); if (c && typeof c === 'object') c.ust = this; return c; }
  append(...c) { c.forEach(x => this.appendChild(x)); }
  insertBefore(c, r) { const i = this.cocuk.indexOf(r); if (i < 0) this.cocuk.push(c); else this.cocuk.splice(i, 0, c); c.ust = this; return c; }
  removeChild(c) { const i = this.cocuk.indexOf(c); if (i >= 0) this.cocuk.splice(i, 1); if (c && typeof c === 'object') c.ust = null; return c; }
  replaceWith(c) { if (this.ust) { this.ust.insertBefore(c, this); this.ust.removeChild(this); } }
  remove() { if (this.ust) this.ust.removeChild(this); }
  setAttribute(k, v) { this.oz[k] = String(v); if (k === 'class') this.className = String(v); }
  getAttribute(k) { return k in this.oz ? this.oz[k] : null; }
  removeAttribute(k) { delete this.oz[k]; }
  addEventListener(t, f) { (this.dinleyici[t] = this.dinleyici[t] || []).push(f); }
  removeEventListener() {}
  click() { if (this.disabled) return; const e = { target: this, stopPropagation() {}, preventDefault() {} }; if (this.onclick) this.onclick(e); (this.dinleyici.click || []).forEach(f => f(e)); }
  get textContent() { return this._ic ? this._ic.replace(/<[^>]*>/g, '') : this.cocuk.map(c => typeof c === 'string' ? c : c.textContent).join(''); }
  set textContent(v) { this.cocuk = []; this._ic = ''; if (v !== '' && v != null) this.cocuk.push(String(v)); }
  get innerHTML() { return this._ic || this.cocuk.map(c => typeof c === 'string' ? c : c.outerHTML).join(''); }
  set innerHTML(v) { this.cocuk = []; this._ic = String(v); }
  get outerHTML() { return '<' + this.tagName + Object.keys(this.oz).map(k => ' ' + k + '="' + this.oz[k] + '"').join('') + '>' + this.innerHTML + '</' + this.tagName + '>'; }
  *gez() { for (const c of this.children) { yield c; yield* c.gez(); } }
  uyar(sec) { return sec.split(',').some(s => { s = s.trim(); const m = s.match(/^([a-zA-Z]*)((?:\.[\w-]+)*)$/); if (!m) return false; return (!m[1] || m[1] === this.tagName) && m[2].split('.').filter(Boolean).every(k => this.classList.contains(k)); }); }
  querySelectorAll(sec) { const son = sec.split(' ').pop(); return [...this.gez()].filter(c => c.uyar(son)); }
  querySelector(sec) { return this.querySelectorAll(sec)[0] || null; }
  closest() { return null; }
  contains(x) { while (x) { if (x === this) return true; x = x.ust; } return false; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 300, bottom: 100, width: 300, height: 100 }; }
  createSVGPoint() { return { x: 0, y: 0, matrixTransform() { return { x: this.x, y: this.y }; } }; } getScreenCTM() { return { inverse() { return null; } }; }
  focus() {} blur() {} scrollIntoView() {} setPointerCapture() {} getContext() { return null; }
}
function dosyalar() {
  const s = fs.readFileSync(yol.join(KOK, 'index.html'), 'utf8');
  return [...s.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => f.startsWith('js/'));
}
// Çizim fonksiyonlarının girdisini çizimin üstüne yazar: testler resme değil, neyin çizildiğine bakar
const KANCA = `(function () {
  function bag(ad, f) { const e = globalThis[ad]; if (typeof e !== 'function') throw new Error('çizim yok: ' + ad); globalThis[ad] = function () { const r = e.apply(this, arguments); r.__b = f.apply(null, arguments); return r; }; }
  bag('ritimSVG', function (s) { return { ritim: s }; });
  bag('usulCubukSVG', function (P, o) { return { cubuk: P, gizli: o && o.gizli, yazi: o && o.yazi }; });
  bag('gkCiz', function (M, o) { return { gecki: M, no: o && o.no }; });
  bag('kmCetvelSVG', function (v, t) { return { cetvel: v.koma, toplam: t }; });
  bag('kmAdliCetvelSVG', function (ad, n) { return { adli: { ad: ad, n: n } }; });
  bag('cesniSeritSVG', function (f) { return { serit: f }; });
  bag('seyirCizgisiSVG', function (t) { return { seyir: t }; });
  bag('neyBoylariSVG', function (L, v) { return { ney: { liste: L, vurgu: v } }; });
  bag('ahenkKlavyeSVG', function (a) { return { tuslar: [{ y: 7 }, { y: ahenkTus(a) }] }; });
  bag('tartimSVG', function (L) { return { tartim: L.map(function (t) { return t.id; }) }; });
  bag('kalipCiz', function (id) { return { kaliplar: [id] }; });
  bag('ritimCiz', function (R, o) { return { ritim2: R, gizli: o && o.gizli }; });
  bag('dkCiz', function (M) { return { ezgi: M }; });
  bag('bdIkiCiz', function (I) { return { iki: I }; });
  function bul(n) { if (!n || typeof n !== 'object') return null; if (n.__b) return n.__b; for (const c of n.children || []) { const b = bul(c); if (b) return b; } return null; }
  globalThis.__cizim = function (x) { return (x && x.svg && bul(x.svg())) || {}; };
})()`;
const ONBELLEK = {};
// degisen: { 'js/x.js': yeni kaynak } → dosyanın değiştirilmiş hâliyle yükle (mutasyon testi)
function yukle(degisen, secenek) {
  degisen = degisen || {}; secenek = secenek || {};
  const uyarilar = [], kimlik = {}, depo = Object.assign({}, secenek.depo || {});
  const body = new Dugum('body');
  const document = { body, documentElement: new Dugum('html'), head: new Dugum('head'), visibilityState: 'visible', fonts: null,
    getElementById(id) { if (!kimlik[id]) { kimlik[id] = new Dugum('div'); kimlik[id].oz.id = id; body.appendChild(kimlik[id]); } return kimlik[id]; },
    createElement: t => new Dugum(t), createElementNS: (_, t) => new Dugum(t), createTextNode: t => String(t), createDocumentFragment: () => new Dugum('frag'),
    createTreeWalker: () => ({ nextNode: () => null }), querySelector: s => body.querySelector(s), querySelectorAll: s => body.querySelectorAll(s), addEventListener() {}, removeEventListener() {} };
  const saat = [];
  const g = { document, console: { log() {}, warn: (...a) => uyarilar.push(a.map(String).join(' ')), error: (...a) => uyarilar.push(a.map(String).join(' ')) },
    localStorage: { getItem: k => k in depo ? depo[k] : null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: k => { delete depo[k]; } },
    navigator: {}, location: { search: '', pathname: '/', hash: '', protocol: 'file:', href: '' }, history: { replaceState() {}, pushState() {}, back() {} },
    setTimeout: (f, ms) => { saat.push({ f, ms: ms || 0 }); return saat.length; }, clearTimeout: i => { if (saat[i - 1]) saat[i - 1].f = null; }, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: f => { saat.push({ f, ms: 0 }); return 0; }, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {}, innerWidth: 390, innerHeight: 844, NodeFilter: { SHOW_TEXT: 4 }, matchMedia: () => ({ matches: false, addEventListener() {} }),
    btoa: s => Buffer.from(s, 'latin1').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('latin1'), URLSearchParams, Promise, performance: { now: () => 0 } };
  g.window = g; g.globalThis = g; if (secenek.iz || yukle.iz) g.__iz = secenek.iz || yukle.iz;
  const baglam = vm.createContext(g);
  if (secenek.tohum != null) vm.runInContext('(function(){let s=' + (secenek.tohum | 0) + ';Math.random=function(){s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}})()', baglam);
  dosyalar().filter(f => f !== 'js/baslat.js').forEach(f => {
    let betik;
    if (degisen[f] != null) betik = new vm.Script(degisen[f], { filename: f });
    else betik = ONBELLEK[f] || (ONBELLEK[f] = new vm.Script(fs.readFileSync(yol.join(KOK, f), 'utf8'), { filename: f }));
    betik.runInContext(baglam, { timeout: 20000 });
  });
  if (secenek.kanca) vm.runInContext(KANCA, baglam);
  return { g: baglam, calistir: (kod, ms) => vm.runInContext(kod, baglam, { timeout: ms || 120000 }), uyarilar, depo, saatIslet() { let n = 0; while (saat.length && n++ < 500) { const x = saat.shift(); if (x.f) x.f(); } } };
}
yukle.iz = null;   // mutasyon testi: çalışan fonksiyonların adları buraya yazılır (izle.js)
module.exports = { yukle, dosyalar, KOK };
