// Import the functions 
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// the apps Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBneGb9kBRd2MglLycYlokmFf7VMoKmy7s",
  authDomain: "locall-d223a.firebaseapp.com",
  projectId: "locall-d223a",
  storageBucket: "locall-d223a.firebasestorage.app",
  messagingSenderId: "56173613418",
  appId: "1:56173613418:web:7fe9ddbbbcc09cf6771513"
};

// connects app to Firebase project
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);