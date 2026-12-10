import { API_BASE_URL } from 'configs/AppConfig';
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

// Keep this browser's push token registered on the server. The token can
// change over time and used to be sent only at login, so pushes could silently
// stop. Runs only when permission is already granted (never prompts) and only
// sends when the token or the logged-in session changed.
const syncWebPushToken = async () => {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }
    const authToken = localStorage.getItem('auth_gm_token');
    if (!authToken) return;
    const pushToken = await requestForToken();
    const cacheValue = `${authToken.slice(-16)}:${pushToken}`;
    if (!pushToken || localStorage.getItem('gm_web_push') === cacheValue) {
      return;
    }
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/device-token`, {
      method: 'POST',
      body: JSON.stringify({ platform: 'WEB', device_token: pushToken }),
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        authorization: `Bearer ${authToken}`,
      },
    });
    if (response.ok) localStorage.setItem('gm_web_push', cacheValue);
  } catch (error) {
    // Push is optional; the inbox still refreshes on its own.
  }
};

export { requestForToken, syncWebPushToken, subscribeToMessages };
