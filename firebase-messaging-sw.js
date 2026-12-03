/* Service worker: recibe y dibuja las notificaciones, aunque la app esté cerrada. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
importScripts('config.js');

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
