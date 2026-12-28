/**
 * Authentication Service
 *
 * Handles user registration, login and logout using Firebase Authentication.
 */

import {
    createUserWithEmailAndPassword,
    deleteUser,
    EmailAuthProvider,
    reauthenticateWithCredential,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
    updatePassword,
    updateProfile
} from 'firebase/auth';

import {
    doc,
    serverTimestamp,
    setDoc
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
            customAllergens: [],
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

/**
 * Sends a password reset link to the supplied email address
 * @param email - The user's registered email address.
 */
export async function resetPassword(
    email: string
): Promise<void> {

    //Remove unnecessary whitespace
    const trimmedEmail = email.trim();

    //Validate the supplied email address
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
        throw new Error('Please enter a valid email address.');
    }

    //Request a password reset email through Firebase
    await sendPasswordResetEmail(auth, trimmedEmail);
}

/**
 * Changes the password of the currently authenticated user.
 * Requires reauthentication using the current password
 * before updating the account password.
 */
export async function changeUserPassword(
    currentPassword: string,
    newPassword: string
): Promise<void> {

    //Retrieve the currently authenticated user
    const user = auth.currentUser;

    //Ensure that an authenticated user exists
    if (!user || !user.email) {
        throw new Error('No authenticated user found.');
    }

    //Ensure that the current password is provided
    if (!currentPassword) {
        throw new Error('Please enter your current password.');
    }

    //Validate the minimum password length
    if (newPassword.length < 8) {
        throw new Error(
            'The new password must contain at least 8 characters.'
        );
    }

    //Prevent the user from reusing their current password
    if (currentPassword === newPassword) {
        throw new Error(
            'The new password must be different from the current password.'
        );
    }

    //Create authentication credentials using the current password
    const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
    );

    //Verify the user's identity before changing the password
    await reauthenticateWithCredential(user, credential);

    //Update the password through Firebase Authentication
    await updatePassword(user, newPassword);
}