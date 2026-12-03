/* Configuración de la app. Solo hay que cambiar API_URL. */
self.CONFIG = {
  // URL de la implementación de Apps Script (la que termina en /exec)
  API_URL: 'https://script.google.com/macros/s/AKfycbxIFArqr7q7acK5oHwhIkSePf1H-HFlEx5WVuaI7KgE7afRIGFkAC2VDv4Wg_mMBgYoFA/exec',

  // Clave pública para notificaciones web (Firebase → Cloud Messaging → Certificados push web)
  vapidKey: 'BKrjr5kU70F2yv_02kX5Rfeiak28ae-NtOycwOipf1YAeRzxj_uYBZwo2B7EJ9VvXkq9qCr_4y0P_stHlIL4MKQ',

  // Configuración pública de Firebase
  firebase: {
    apiKey: 'AIzaSyBO4ipYaQ_sMJhctTwlcfA72FIEKUoW_7c',
    authDomain: 'validaciones-dgdc.firebaseapp.com',
    projectId: 'validaciones-dgdc',
    storageBucket: 'validaciones-dgdc.firebasestorage.app',
    messagingSenderId: '783762440887',
    appId: '1:783762440887:web:0486498e931055a0bc4332'
  }
};
