import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, initializeAuth, type Auth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyBjAWJuZ-TCImmcFCgQmxRzD6vRGOBk7S4",
  authDomain: "brandguiderappai.firebaseapp.com",
  projectId: "brandguiderappai",
  storageBucket: "brandguiderappai.firebasestorage.app",
  messagingSenderId: "467714233078",
  appId: "1:467714233078:web:35e5a6f86b3fd4719012d7",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function makeAuth(): Auth {
  if (Platform.OS === "web") return getAuth(app);
  try {
    const { getReactNativePersistence } = require("firebase/auth");
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return getAuth(app);
  }
}

export const firebaseApp = app;
export const auth = makeAuth();
export const firestore = getFirestore(app);
export const firebaseReady = true;
