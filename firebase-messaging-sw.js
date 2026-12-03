/* Service worker: recibe las notificaciones cuando la app está cerrada. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
importScripts('config.js');

firebase.initializeApp(self.CONFIG.firebase);
firebase.messaging();
