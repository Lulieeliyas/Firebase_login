// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCavNt7D3hntioFThYdX5-5manLeZBTHoI",
  authDomain: "my-app-auth-91929.firebaseapp.com",
  projectId: "my-app-auth-91929",
  storageBucket: "my-app-auth-91929.firebasestorage.app",
  messagingSenderId: "867160032333",
  appId: "1:867160032333:web:5fe040fd08bcced74a0804",
  measurementId: "G-B83LFL3PPD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const database = getDatabase(app);

export default app;