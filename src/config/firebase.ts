/**
 * Firebase Configuration
 * Initialises Firebase and provides access to Authentication and Cloud Firestore.
 */

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase project configuration.
const firebaseConfig = {
    apiKey: "AIzaSyCa4m-dbCkk5qN9pYtV7KZ8CBi9AzNB1hQ",
    authDomain: "safebite-4a0cd.firebaseapp.com",
    projectId: "safebite-4a0cd",
    storageBucket: "safebite-4a0cd.firebasestorage.app",
    messagingSenderId: "238570884016",
    appId: "1:238570884016:web:b50496e0ac1d1f3572a475"

};

// Initialises Firebase only if it has not already
// been initialised.
const app = getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApp();

// Firebase Authentication.
export const auth = getAuth(app);

// Cloud Firestore database.
export const db = getFirestore(app);

export default app;