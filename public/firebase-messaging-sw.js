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

// Handle background messages
messaging.onBackgroundMessage(function (payload) {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
