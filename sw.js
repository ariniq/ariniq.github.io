/* ============================================================
   ARINIQ · Service Worker (PWA v9)
   - Cache-first for static assets
   - Network-first for HTML/API
   - Offline fallback page
   ============================================================ */

const CACHE_VERSION = 'ariniq-v9-2026-07-18';
const STATIC_CACHE  = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/config.js',
  '/js/main.js',
  '/js/gallery-admin.js',
  '/js/v6-extensions.js',
  '/js/i18n.js',
  '/js/firebase-integration.js',
  '/js/v7-sections.js',
  '/js/ai-docent-live.js',
  '/js/vision-live.js',
  '/js/payment.js',
  '/js/analytics.js',
  '/js/setup-wizard.js',
  '/js/admin-plus.js',
  '/manifest.json'
];

// Install: precache
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .catch(err => console.warn('[SW] Precache partial:', err))
  );
});

// Activate: clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => !k.startsWith(CACHE_VERSION))
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch strategy
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip cross-origin except font/CDN
  if (url.origin !== location.origin
      && !url.hostname.includes('fonts.googleapis.com')
      && !url.hostname.includes('fonts.gstatic.com')
      && !url.hostname.includes('cdnjs.cloudflare.com')
      && !url.hostname.includes('gstatic.com')) return;

  // API calls: network only
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return;

  // HTML: network-first
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // Static assets: cache-first
  event.respondWith(cacheFirst(event.request));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (e) {
    // Fallback for images
    if (request.destination === 'image') {
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#faf6ef"/><text x="100" y="105" text-anchor="middle" fill="#9a7f52" font-family="serif" font-size="14">Offline</text></svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
      );
    }
    throw e;
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (e) {
    const cached = await caches.match(request);
    if (cached) return cached;
    // Offline fallback
    return new Response(`<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><title>오프라인 · ARINIQ</title>
<style>
body { font-family: 'Noto Serif KR', serif; background: linear-gradient(135deg, #faf6ef, #fff9ec); color: #2a2419; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; text-align: center; }
.box { max-width: 460px; padding: 40px; background: #fff; border-radius: 20px; box-shadow: 0 20px 60px rgba(42,36,25,.1); }
h1 { font-family: 'Cormorant Garamond', serif; font-size: 32px; color: #2a2419; margin: 0 0 8px; }
p { color: #7d6a4a; line-height: 1.7; }
.icon { font-size: 64px; margin-bottom: 16px; }
button { margin-top: 20px; padding: 12px 24px; background: linear-gradient(135deg, #c9a876, #b8945a); color: #fff; border: none; border-radius: 20px; font-size: 14px; cursor: pointer; font-family: inherit; }
</style></head>
<body><div class="box">
<div class="icon">🌿</div>
<h1>오프라인 상태입니다</h1>
<p>인터넷 연결을 확인해 주세요.<br>이미 방문했던 페이지는 오프라인에서도 볼 수 있습니다.</p>
<button onclick="location.reload()">다시 시도</button>
</div></body></html>`, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
}

// Push notifications (Firebase Cloud Messaging 연동 시)
self.addEventListener('push', event => {
  if (!event.data) return;
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title || 'ARINIQ', {
      body: data.body,
      icon: '/manifest.json',
      badge: '/manifest.json',
      data: { url: data.url || '/' },
      vibrate: [100, 50, 100]
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data?.url || '/')
  );
});
