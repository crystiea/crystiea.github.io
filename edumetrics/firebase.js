import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCLQrVsloABJr46YxcekfhrRqs6q26lVTs",
    authDomain: "edumetricsproj.firebaseapp.com",
    projectId: "edumetricsproj",
    storageBucket: "edumetricsproj.firebasestorage.app",
    messagingSenderId: "906617795776",
    appId: "1:906617795776:web:47c94009a455ebcf1aa925"
};

// Initialise Firebase
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Google Authentication Provider
export const googleProvider = new GoogleAuthProvider();

// Cloud Firestore Database
export const db = getFirestore(app);