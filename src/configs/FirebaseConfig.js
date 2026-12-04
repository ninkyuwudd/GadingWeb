import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging';

const firebaseConfig = {
  projectId: 'gadingproject',
  measurementId: 'G-EZX3E894HL',
  messagingSenderId: '390136977853',
  authDomain: 'gadingproject.firebaseapp.com',
  apiKey: 'AIzaSyBo6loUU_rs_Et7MukKmm5VZS5l4R9HbUM',
  storageBucket: 'gadingproject.firebasestorage.app',
  appId: '1:390136977853:web:89e695c2cccf35d5739ad4',
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export { messaging, firebaseConfig };
