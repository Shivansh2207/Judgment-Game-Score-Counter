import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ReactNativeAuth from '@firebase/auth';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, initializeAuth, type Auth, type Persistence } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) throw new Error('Firebase client environment variables are missing. Copy .env.example to .env.local.');

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const getReactNativePersistence = (ReactNativeAuth as typeof ReactNativeAuth & { getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence }).getReactNativePersistence;
let authInstance: Auth;
if (Platform.OS === 'web') authInstance = getAuth(app);
else {
  try { authInstance = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }); }
  catch { authInstance = getAuth(app); }
}
export const auth = authInstance;
export const firestore = getFirestore(app);
export const functions = getFunctions(app, 'asia-south1');
export const storage = getStorage(app);

const globalState = globalThis as typeof globalThis & { __judgmentEmulatorsConnected?: boolean };
if (process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATORS === 'true' && !globalState.__judgmentEmulatorsConnected) {
  const host = '127.0.0.1';
  connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(firestore, host, 8080);
  connectFunctionsEmulator(functions, host, 5001);
  connectStorageEmulator(storage, host, 9199);
  globalState.__judgmentEmulatorsConnected = true;
}
