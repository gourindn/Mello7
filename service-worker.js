
/* =========================================
   MELLO - SERVICE WORKER
   Version 1.1
========================================= */

const CACHE_NAME = "mello-cache-v2";

const APP_FILES = [
    "./",
    "./index.html",
    "./manifest.json",
    "./version.json",

    // Styles
    "./css/style.css",

    // JavaScript
    "./js/database.js",
    "./js/tasks.js",
    "./js/shopping.js",
    "./js/notes.js",
    "./js/reminders.js",
    "./js/backup.js",
    "./js/app.js",
    "./js/install.js",
    "./js/updates.js"
];


// =====================================
// 1. INSTALL
// =====================================

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
    );

});



 // =====================================
 // UPDATE MESSAGE
 // =====================================

self.addEventListener("message", event => {

    if (event.data && event.data.type === "SKIP_WAITING") {
        self.skipWaiting();
    }

});
// =====================================
// 2. ACTIVATE
// =====================================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys()
            .then(cacheNames => {

                return Promise.all(
                    cacheNames
                        .filter(name =>
                            name.startsWith("mello-cache-") &&
                            name !== CACHE_NAME
                        )
                        .map(name => caches.delete(name))
                );

            })
            .then(() => self.clients.claim())

    );

});


// =====================================
// 3. FETCH
// =====================================

self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") {
        return;
    }

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    // Always check the network for version information.
    if (url.pathname.endsWith("/version.json")) {

        event.respondWith(

            fetch(request, { cache: "no-store" })
                .then(response => {

                    if (response.ok) {
                        const copy = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy));
                    }

                    return response;

                })
                .catch(() => caches.match(request))

        );

        return;
    }

    // Page navigation
    if (request.mode === "navigate") {

        event.respondWith(

            fetch(request)
                .then(response => {

                    if (response.ok) {

                        const copy = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => cache.put("./index.html", copy));

                    }

                    return response;

                })
                .catch(() => caches.match("./index.html"))

        );

        return;
    }

    // Other app files
    event.respondWith(

        caches.match(request)
            .then(cachedResponse => {

                if (cachedResponse) {
                    return cachedResponse;
                }

                return fetch(request)
                    .then(response => {

                        if (
                            !response ||
                            !response.ok ||
                            response.type !== "basic"
                        ) {
                            return response;
                        }

                        const copy = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy));

                        return response;

                    });

            })

    );

});
