const CACHE_NAME = 'fed-monster-gh-v1';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/assets/css/styles.min.css',
  '/assets/css/all.min.css',
  '/assets/js/main.js',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS).catch((err) => {
            console.warn('SW: core asset caching failed', err);
        }))
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        try {
            const keys = await caches.keys();
            await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
            await self.clients.claim();
        } catch (err) {
            console.error('SW activate error', err);
        }
    })());
});

// Respond to SKIP_WAITING message from client
self.addEventListener('message', (event) => {
    if (!event.data) return;
    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting().then(() => {
            self.clients.matchAll().then(clients => {
                clients.forEach(client => client.postMessage({ type: 'RELOADING' }));
            });
        });
    }
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    // Only handle GET requests
    if (request.method !== 'GET') return;

    let url;
    try {
        url = new URL(request.url);
    } catch (e) {
        return; // invalid url
    }

    // Never intercept archive routes or external API endpoints
    if (url.pathname.includes('/archive')) {
        return;
    }

    // Network-only for streaming audio or stream endpoint to avoid caching large media and to respect range requests
    if (/\.(mp3|ogg|wav|m4a|flac|aac)$/i.test(url.pathname)) {
        event.respondWith(fetch(request).catch(err => {
            console.warn('SW: network fetch for media failed', err);
            return new Response('Network error', { status: 502 });
        }));
        return;
    }

    // Network-first fallback-to-cache for everything else (keeps content live)
    event.respondWith(
        fetch(request).then(response => {
            // Optionally update cache for core assets and same-origin 200 responses
            if (response && response.status === 200 && response.type !== 'opaque') {
                const pathname = url.pathname;
                if (CORE_ASSETS.includes(pathname) || CORE_ASSETS.includes('/' + pathname.replace(/^\//, ''))) {
                    caches.open(CACHE_NAME).then(cache => {
                        try { cache.put(request, response.clone()); } catch (e) {}
                    });
                }
            }
            return response;
        }).catch(() => {
            // network failed - try cache, then index fallback
            return caches.match(request).then(cached => cached || caches.match('/index.html'));
        })
    );
});