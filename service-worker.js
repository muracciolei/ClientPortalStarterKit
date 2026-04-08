const CACHE_VERSION = 'v2026-04-08-pwa1';
const CACHE_NAME = `client-portal-${CACHE_VERSION}`;

const APP_SHELL_ASSETS = [
    './',
    './index.html',
    './offline.html',
    './manifest.webmanifest',
    './css/variables.css',
    './css/reset.css',
    './css/components.css',
    './css/layout.css',
    './css/pages.css',
    './css/utilities.css',
    './css/animations.css',
    './js/i18n.js',
    './js/theme.js',
    './js/data.js',
    './js/components.js',
    './js/app.js',
    './js/pages/dashboard.js',
    './js/pages/clients.js',
    './js/pages/projects.js',
    './js/pages/files.js',
    './js/pages/messages.js',
    './js/pages/settings.js',
    './assets/icons/favicon.svg',
    './assets/icons/icon-192.svg',
    './assets/icons/icon-512.svg',
    './assets/icons/icon-maskable.svg',
    './assets/icons/brand-mark.svg',
    './pages/preview-links.html'
];

const DATA_ASSETS = [
    './i18n/en.json',
    './i18n/es.json',
    './i18n/pt.json',
    './demo-data/clients.json',
    './demo-data/projects.json',
    './demo-data/files.json',
    './demo-data/messages.json',
    './demo-data/notifications.json',
    './demo-data/activities.json'
];

const PRECACHE_ASSETS = [...new Set([...APP_SHELL_ASSETS, ...DATA_ASSETS])];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(PRECACHE_ASSETS);
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(
            keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        );
        await self.clients.claim();
    })());
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

async function cacheFirst(request) {
    const cached = await caches.match(request);
    if (cached) {
        return cached;
    }

    try {
        const response = await fetch(request);
        if (response && response.status === 200 && response.type === 'basic') {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        return caches.match('./offline.html');
    }
}

async function networkFirst(request) {
    try {
        const response = await fetch(request);
        if (response && response.status === 200 && response.type === 'basic') {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }
        return caches.match('./offline.html');
    }
}

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') {
        return;
    }

    const requestUrl = new URL(event.request.url);
    const isSameOrigin = requestUrl.origin === self.location.origin;

    if (!isSameOrigin) {
        return;
    }

    if (event.request.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                const response = await fetch(event.request);
                const cache = await caches.open(CACHE_NAME);
                cache.put('./index.html', response.clone());
                return response;
            } catch (error) {
                const cachedIndex = await caches.match('./index.html');
                return cachedIndex || caches.match('./offline.html');
            }
        })());
        return;
    }

    if (requestUrl.pathname.endsWith('.json')) {
        event.respondWith(networkFirst(event.request));
        return;
    }

    event.respondWith(cacheFirst(event.request));
});
