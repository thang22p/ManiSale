/* Service worker: cho app chạy offline sau lần mở đầu tiên.
   Có mạng: luôn lấy bản mới nhất (network-first), lưu lại vào bộ nhớ đệm.
   Mất mạng hoặc hết phiên đăng nhập: dùng bản đã lưu. */
var CACHE = 'hoc-mani-v60';
var CORE = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'tra-cuu.js', 'tra-cuu.css', 'ban-hang-data.js', 'ban-hang.js', 'ban-hang.css', 'tim.js', 'giao-tiep-data.js', 'giao-tiep-truyen.js', 'giao-tiep.js', 'giao-tiep.css', 'chi-kim3d.js', 'chi-khau.js', 'chi-khau.css', 'data/decks.js', 'data/lookup.js', 'data/assets.json',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(CORE).then(function () {
      // Lưu sẵn toàn bộ ảnh để học được khi không có mạng
      return fetch('data/assets.json').then(function (r) { return r.json(); })
        .then(function (list) { return c.addAll(list); }).catch(function () {});
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Trang chính luôn hỏi lại máy chủ (không dùng bản trình duyệt giữ 10 phút) để bản mới hiện ngay
  e.respondWith(fetch(req, req.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then(function (res) {
    // Chỉ lưu tệp của chính app: bỏ qua trang đăng nhập (chuyển hướng) khi hết phiên Cloudflare Access
    if (res.ok && res.type === 'basic' && !res.redirected) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error());
    });
  }));
});
