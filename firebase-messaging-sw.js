/* Service worker: recibe y dibuja las notificaciones, aunque la app esté cerrada. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
importScripts('config.js');


/* ================= Modo sin internet =================
 * Guarda la app (y las librerías que usa) para poder abrirla sin conexión.
 * Los datos se guardan aparte en el navegador; las llamadas al servidor nunca se cachean.
 */
const CACHE = 'validaciones-v4';
const APP = ['./', 'index.html', 'config.js', 'manifest.json', 'calendario.js', 'escaner.js', 'visor.js',
  'icon-180.png', 'icon-180-dark.png', 'icon-192.png', 'icon-512.png', 'badge-96.png'];
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(APP.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('validaciones-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // App: primero internet (para recibir actualizaciones), si no hay, la copia guardada
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (CDN.includes(url.hostname)) {
    // Librerías y fuentes: primero la copia guardada (no cambian)
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    })));
  }
});

firebase.initializeApp(self.CONFIG.firebase);
const messaging = firebase.messaging();

// Diseño de la notificación (la manda Apps Script como mensaje de datos)
messaging.onBackgroundMessage(payload => {
  const d = payload.data || {};

  // Contador en el ícono de la app (número de prioritarias)
  if (d.contador !== undefined && d.contador !== '' && self.navigator.setAppBadge) {
    const n = Number(d.contador);
    (n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge()).catch(() => {});
  }

  let acciones = [];
  try { acciones = JSON.parse(d.acciones || '[]'); } catch (e) {}

  return self.registration.showNotification(d.title || 'Validaciones', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'badge-96.png',          // ícono pequeño de la barra de estado (Android)
    tag: d.tag || 'general',        // la misma solicitud reemplaza su aviso anterior
    renotify: true,
    requireInteraction: d.insistente === '1', // se queda en pantalla hasta atenderla (escritorio)
    timestamp: Date.now(),
    vibrate: [60, 40, 60],
    actions: acciones,
    data: { url: d.url || './' }
  });
});

// Al tocar la notificación: abre la app directo en la solicitud
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'despues') return;
  const url = (event.notification.data && event.notification.data.url) || './';
  const hash = url.indexOf('#') >= 0 ? url.slice(url.indexOf('#')) : '';
  event.waitUntil((async () => {
    const ventanas = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const v of ventanas) {
      if ('focus' in v) { v.postMessage({ ir: hash }); return v.focus(); }
    }
    return clients.openWindow(url);
  })());
});
