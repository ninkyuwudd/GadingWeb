import { getToken, onMessage } from 'firebase/messaging';

import { messaging } from './FirebaseConfig';

const requestForToken = async () => {
  let currentToken = '';

  try {
    const vapidKey =
      // process.env is replaced by Create React App during the build.
      // eslint-disable-next-line no-undef
      process.env.REACT_APP_FIREBASE_VAPID_KEY ||
      'BMlIzP8NdHFgmHZ8i18Q7f7_aXoPXLTTBmua1F863YlYNW72vko0XbJbFvW-R-l2ckh0cSXxYbYGCzlLMXAU1IU';
    if (!('Notification' in window)) {
      return currentToken;
    }
    const permission =
      Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission;
    if (permission === 'granted') {
      // Register the service worker for Firebase Messaging
      const registration =
        'serviceWorker' in navigator
          ? await navigator.serviceWorker.register('/firebase-messaging-sw.js')
          : undefined;
      currentToken = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      });
      if (currentToken) {
        // Simpan token ke backend atau gunakan untuk notifikasi
      } else {
        // console.log(
        //   'No registration token available. Request permission to generate one.'
        // );
      }
    }
  } catch (error) {
    console.error('An error occurred while retrieving token. ', error);
  }

  return currentToken;
};

const subscribeToMessages = (callback) => onMessage(messaging, callback);

export { requestForToken, subscribeToMessages };
