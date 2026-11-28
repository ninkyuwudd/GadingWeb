import { getToken, onMessage } from 'firebase/messaging';

import { messaging } from './FirebaseConfig';

const requestForToken = async () => {
  let currentToken = '';

  try {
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
        serviceWorkerRegistration: registration,
        vapidKey:
          'BA6JXKScRlX9_nQkVXB-8ceGnOAdgRp1ITe6UMBakk_MtLirePI9EtNEjNgsPg2hkC3CK5xzdYZ1tmwMfgKcb5E', // Ganti dengan VAPID key dari Firebase Console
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
