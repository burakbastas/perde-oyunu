// Tema yanıp sönmesin diye sayfanın en başında uygulanır (0.55: içerik güvenlik kuralı sayfa içi betiğe izin vermez)
'use strict';
try { const t = localStorage.getItem('perdeTema'); if (t === 'acik' || t === 'koyu') document.documentElement.setAttribute('data-tema', t); } catch (e) {}
