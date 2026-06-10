import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCT1pJQXEBvHk935gF-syuKeRGDIn-MMp8",
  authDomain: "barista-6ed07.firebaseapp.com",
  projectId: "barista-6ed07",
  storageBucket: "barista-6ed07.firebasestorage.app",
  messagingSenderId: "551657687722",
  appId: "1:551657687722:web:57d7affcd4d8d6d62c1ed3",
  measurementId: "G-2EKFDHL3P8"
};

export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
}
