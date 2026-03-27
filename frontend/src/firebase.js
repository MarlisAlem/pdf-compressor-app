import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAeK-MqApZYQc17xqziNhUq9CaRUDpLBoI",
  authDomain: "squeezeit-94195.firebaseapp.com",
  projectId: "squeezeit-94195",
  storageBucket: "squeezeit-94195.firebasestorage.app",
  messagingSenderId: "1032001956284",
  appId: "1:1032001956284:web:127177733bb1023a6563b9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();