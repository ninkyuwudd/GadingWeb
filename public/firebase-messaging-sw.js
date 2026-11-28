/* eslint-disable no-undef */
// firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts(
  'https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js'
);
const firebaseConfig = {
  measurementId: 'G-LH233F1MWW',
  projectId: 'gading-murni-476e7',
  messagingSenderId: '406757309596',
  storageBucket: 'gading-murni-476e7.appspot.com',
  authDomain: 'gading-murni-476e7.firebaseapp.com',
  apiKey: 'AIzaSyAk-yi5-VDSMarp5LjXOftxWvqG5aHveO8',
  appId: '1:406757309596:web:a6b0f8d1e918911bdcc159',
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
