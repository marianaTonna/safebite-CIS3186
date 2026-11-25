/**
 * Authentication Service
 *
 * Handles user registration, login and logout using Firebase Authentication.
 */

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    deleteUser
} from 'firebase/auth';

import {
    doc,
    setDoc,
    serverTimestamp
} from 'firebase/firestore';

import { auth, db } from '../config/firebase';

/**
 * Registers a new SafeBite user and creates their corresponding Firestore document.
 */
export async function registerUser(
    fullName: string,
    email: string,
    password: string
) {
    // Remove unnecessary whitespace.
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
        throw new Error('Full name is required.');
    }

    // Create the Firebase Authentication account.
    const userCredential =
        await createUserWithEmailAndPassword(
            auth,
            cleanEmail,
            password
        );

    const user = userCredential.user;

    try {
        //Set the user's display name.
        await updateProfile(user, {
            displayName: cleanName
        });

        //Create the user's Firestore document.
        await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            fullName: cleanName,
            email: cleanEmail,
            allergens: [],
            subscriptionStatus: 'inactive',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });

        return user;

    } catch (error) {
        // Attempt to remove the incomplete account
        // if profile creation fails.
        try {
            await deleteUser(user);
        } catch (cleanupError) {
            console.error(
                'Account cleanup failed:',
                cleanupError
            );
        }

        throw error;
    }
}

/**
 * Signs an existing user into SafeBite.
 */
export async function loginUser(
    email: string,
    password: string
) {
    const userCredential =
        await signInWithEmailAndPassword(
            auth,
            email.trim(),
            password
        );

    return userCredential.user;
}

/**
 * Signs the current user out of SafeBite.
 */
export async function logoutUser() {
    await signOut(auth);
}