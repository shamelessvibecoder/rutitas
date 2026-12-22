const CACHE = "rutitas-valorar-v1";
const PAGINA = "./valorar.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.add(PAGINA))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves
          .filter((clave) => clave.indexOf("rutitas-valorar-") === 0 && clave !== CACHE)
          .map((clave) => caches.delete(clave))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const peticion = event.request;
  if (peticion.method !== "GET") {
    return;
  }
  const url = new URL(peticion.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  if (peticion.mode === "navigate" && url.pathname.endsWith("/valorar.html")) {
    event.respondWith(
      fetch(peticion)
        .then((respuesta) => {
          if (respuesta && respuesta.ok) {
            const copia = respuesta.clone();
            caches.open(CACHE).then((cache) => cache.put(PAGINA, copia));
          }
          return respuesta;
        })
        .catch(() => caches.match(PAGINA).then((cacheada) => {
          if (cacheada) {
            return cacheada;
          }
          return new Response("Sin conexión. Abre el formulario cuando tengas cobertura para guardarlo en caché.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        }))
    );
  }
});
