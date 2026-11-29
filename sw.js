// Kisan Guru AI - Service Worker for Offline First support
const CACHE_NAME = 'kisan-guru-v2';
const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './assets/kisanlogo.png',
  './src/main.js',
  './src/context/AppContext.js',
  './src/pages/AssistantPage.js',
  './src/services/AIService.js',
  './src/services/CropProfitEngine.js',
  './src/services/DeepTechWealthEngine.js',
  './src/services/GeminiService.js',
  './src/services/MandiService.js',
  './src/services/StorageService.js',
  './src/components/Dashboard.js',
  './src/components/FasalAdvisor.js',
  './src/components/DeepTechRozgarHub.js',
  './src/components/CropDiseaseScanner.js',
  './src/components/MandiPricesPage.js',
  './src/components/GovernmentSchemes.js',
  './src/components/ProfileSettings.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('Some assets could not be cached during install:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  // External APIs (weather, Gemini, gov api) - network first, fallback to offline response
  const url = event.request.url;
  if (url.includes('googleapis.com') || url.includes('openweathermap.org') || url.includes('data.gov.in')) {
    event.respondWith(
      fetch(event.request).catch(() => {
        return new Response(JSON.stringify({ error: 'offline', message: 'You are offline' }), {
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Static assets - Cache first, network fallback
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Fallback to index if navigating
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
