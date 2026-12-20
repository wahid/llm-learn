/* Offline support: precache the app shell, cache CDN libraries (three.js, KaTeX, Pyodide, fonts)
   as they are used. Model files from Hugging Face are cached by Transformers.js itself. */
const VERSION = 'v2';
const SHELL = [
  './', './index.html', './css/style.css', './manifest.webmanifest',
  './data/gpt_weights.json', './py/gpt_ref.py', './icons/icon.svg', './icons/icon-192.png',
  './js/boot.js',
  './js/core.js',
  './js/engine3d.js',
  './js/game.js',
  './js/glossary.js',
  './js/hf.js',
  './js/hints.js',
  './js/highlight.js',
  './js/i18n.js',
  './js/levels/attention.js',
  './js/levels/block.js',
  './js/levels/capstone.js',
  './js/levels/efficiency.js',
  './js/levels/embeddings.js',
  './js/levels/exam.js',
  './js/levels/feedback.js',
  './js/levels/generation.js',
  './js/levels/position.js',
  './js/levels/rag.js',
  './js/levels/realmodel.js',
  './js/levels/tokens.js',
  './js/levels/tools.js',
  './js/levels/training.js',
  './js/python-lab.js',
  './js/share.js',
  './js/tiers.js',
];
const CDN = /^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open('shell-' + VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => !k.endsWith(VERSION)).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // network first for the app itself, so updates show up; cache as fallback offline
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open('shell-' + VERSION).then(c => c.put(req, copy)); return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
  } else if (CDN.test(req.url)) {
    // cache first for versioned CDN files
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open('cdn-' + VERSION).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
