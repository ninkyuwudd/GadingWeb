/* eslint-disable no-undef */
// firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts(
  'https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js'
);
const firebaseConfig = {
  projectId: 'gadingproject',
  measurementId: 'G-EZX3E894HL',
  messagingSenderId: '390136977853',
  authDomain: 'gadingproject.firebaseapp.com',
  apiKey: 'AIzaSyBo6loUU_rs_Et7MukKmm5VZS5l4R9HbUM',
  storageBucket: 'gadingproject.firebasestorage.app',
  appId: '1:390136977853:web:89e695c2cccf35d5739ad4',
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Retrieve Firebase Messaging object
const messaging = firebase.messaging();

// Handle background messages.
// Messages that carry a `notification` part are already shown by the Firebase
// SDK; showing them again here produced duplicate pop-ups. Only data-only
// messages are shown manually.
messaging.onBackgroundMessage(function (payload) {
  if (payload.notification) return;
  const data = payload.data || {};
  self.registration.showNotification(data.title || 'Notifikasi', {
    body: data.body || '',
    data: data,
  });
});

// Clicking a notification focuses an open tab of the web app, or opens one on
// the notification page.
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const target = self.location.origin + '/app/notification';
  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (windowClients) {
        for (const client of windowClients) {
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        return clients.openWindow(target);
      })
  );
});
