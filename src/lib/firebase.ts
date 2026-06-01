import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBIAPdcLcC9zGwjQOtNnXOVHRnzoOIOnj4",
  authDomain: "neominds-enrollment.firebaseapp.com",
  projectId: "neominds-enrollment",
  storageBucket: "neominds-enrollment.firebasestorage.app",
  messagingSenderId: "300370819315",
  appId: "1:300370819315:web:78e90f5620f523abc21f86",
  measurementId: "G-3C3M3989KB"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);

export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
