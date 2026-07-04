const CACHE_NAME = 'habit-trakker-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/app_icon.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests and avoid firebase/api calls from breaking offline cache
  if (event.request.method !== 'GET') return;
  
  const url = new URL(event.request.url);
  // Avoid intercepting chrome-extension or third party api calls that shouldn't be cached
  if (!url.protocol.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // Fallback or ignore for dynamic paths
      });
    })
  );
});
