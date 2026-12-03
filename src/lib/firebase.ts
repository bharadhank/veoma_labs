import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ??
    "AIzaSyA9S23ZtzLl6UsqRRVzik5U69-dxBEXvjE",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "veoma-lab.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "veoma-lab",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ??
    "veoma-lab.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "1089441235993",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ??
    "1:1089441235993:web:74916d3c8a5a232d421688",
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? "G-CFC0CGECER",
};

export function getFirebaseApp(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

let firestoreInstance: Firestore | null = null;

/**
 * Returns the singleton Cloud Firestore client with multi-tab persistent cache
 * when running in a browser, falling back gracefully to default in-memory cache.
 */
export function getFirestoreDb(): Firestore | null {
  if (typeof window === "undefined") return null;
  if (firestoreInstance) return firestoreInstance;

  const app = getFirebaseApp();
  try {
    firestoreInstance = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    firestoreInstance = getFirestore(app);
  }
  return firestoreInstance;
}

let analyticsInstance: Analytics | null = null;

/**
 * Initialize Firebase Analytics safely on the client only.
 * Guards against SSR ("window is not defined") and unsupported browser environments.
 */
export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined") return null;
  if (analyticsInstance) return analyticsInstance;

  const supported = await isSupported().catch(() => false);
  if (!supported) return null;

  const app = getFirebaseApp();
  analyticsInstance = getAnalytics(app);
  return analyticsInstance;
}
