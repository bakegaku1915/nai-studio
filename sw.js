// アプリ本体だけをキャッシュする。NovelAIへの通信は一切キャッシュしない。
// 版を上げるときは、index.html の VER も同じにする
const CACHE = 'nai-studio-v100';
const FILES = ['./', './index.html', './ver.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './gacha/index.html', './gacha/tagdict.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // ネットワーク優先。つながらないときだけ保存済みを使う
  e.respondWith(
    // no-cache：ブラウザの一時保存（GitHub Pagesは約10分）を使わず、毎回新しい版か確かめる
    fetch(req.url, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (url.pathname.includes('/gacha/') ? Response.error() : caches.match('./index.html'))))
  );
});

// 通知をタップしたら、開いているアプリに戻る（なければ開く）
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(list => list.length ? list[0].focus() : self.clients.openWindow('./index.html'))
  );
});
