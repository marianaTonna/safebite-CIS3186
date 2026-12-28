import { changeHousehold, defaultHousehold, type HouseholdChange } from './householdService';
import type { CustomAllergen } from '../types/user';
import { validateCustom } from '../utils/customAllergens';
/**
 * Handles updates to SafeBite user profiles stored in Cloud Firestore.
 */

import { EmailAuthProvider, reauthenticateWithCredential, reload, updateProfile, verifyBeforeUpdateEmail } from 'firebase/auth';
import { collection, runTransaction, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { ALLERGENS } from '../constants/allergens';

/**
 * Updates the authenticated user's selected allergens.
 * @param allergens - Array of selected allergen identifiers.
 */

export async function updateUserAllergens(
    allergens: string[],
    customAllergens: CustomAllergen[]
): Promise<void> {

    //Retrieve the currently authenticated user.
    const user = auth.currentUser;

    //Prevent unauthenticated profile updates.
    if (!user) {
        throw new Error('User is not authenticated.');
    }

    //Retrieve the supported allergen identifiers.
    const validAllergens = ALLERGENS.map(
        allergen => allergen.id
    );

    //Validate the selected allergen identifiers.
    const isValid = allergens.every(
        allergen => validAllergens.includes(allergen)
    );

    if (!isValid) {
        throw new Error('Invalid allergen selection.');
    }

    //Remove duplicate allergen identifiers.
    const uniqueAllergens = [...new Set(allergens)];

    //Reference the authenticated user's Firestore document.
    const userRef = doc(db, 'users', user.uid);

    //Update the allergy profile and modification timestamp.
    await updateDoc(userRef, {
        allergens: uniqueAllergens,
        customAllergens: validateCustom(customAllergens),
        updatedAt: serverTimestamp()
    });
}

/**
* Updates the authenticated user's personal information.
* @param fullName - The user's updated full name.
*/
export async function updateUserProfile(
    fullName: string
): Promise<void> {

    //Retrieves the currently authenticated user.
    const user = auth.currentUser;

    //Prevents unauthenticated profile updates.
    if (!user) {
        throw new Error('User is not authenticated.');
    }

    //Removes unnecessary whitespace from the name.
    const trimmedName = fullName.trim();

    //validates the user's full name.
    if (trimmedName.length < 2) {
        throw new Error('Please enter a valid full name.');
    }

    if (trimmedName.length > 100) {
        throw new Error('Full name cannot exceed 100 characters.');
    }

    //References the user's Firestore document.
    const userRef = doc(db, 'users', user.uid);

    //Updates the personal information in Firestore
    await updateDoc(userRef, {
        fullName: trimmedName,
        updatedAt: serverTimestamp()
    });

    //Updates the display name in Firebase Authentication
    await updateProfile(user, {
        displayName: trimmedName
    });
}

/**
 * Requests a change to the authenticated user's email address.
 *
 * The user must confirm their current password and verify
 * their new email address before the change takes effect.
 * @param newEmail - The requested new email address
 * @param password - The user's current password
 */
export async function requestEmailChange(
    newEmail: string,
    password: string
): Promise<void> {

    // Retrieves the currently authenticated user
    const user = auth.currentUser;

    // Ensures that an authenticated account is available
    if (!user || !user.email) {
        throw new Error('User is not authenticated.');
    }

    // Removes unnecessary whitespace
    const trimmedEmail = newEmail.trim();

    //Validates the new email address
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
        throw new Error('Please enter a valid email address.');
    }

    // Prevents the user from submitting their existing email
    if (trimmedEmail.toLowerCase() === user.email.toLowerCase()) {
        throw new Error('Please enter a different email address.');
    }

    // Ensures that the current password has been entered
    if (!password) {
        throw new Error('Please enter your current password.');
    }

    // Creates authentication credentials using the current email
    const credential = EmailAuthProvider.credential(
        user.email,
        password
    );

    //Confirm the user's identity before changing credentials
    await reauthenticateWithCredential(user, credential);

    //Send a verification link to the new email address
    await verifyBeforeUpdateEmail(user, trimmedEmail);
}

/**
 * Checks whether the requested email address has been verified
 * and synchronises it with the user's Firestore profile.
 *
 * @param expectedEmail - The requested new email address.
 * @returns Whether verification and synchronisation are complete.
 */

/**
* Synchronises the authenticated user's verified email address with their Firestore profile.
* Supports both manual email verification and automatic sync after authentication.
*
* @param expectedEmail - Optional requested new email address
* @returns Whether verification and synchronisation are complete
*/
export async function syncUserEmail(
    expectedEmail?: string
): Promise<boolean> {

    //Retrievethe currently authenticated user
    const user = auth.currentUser;

    //Prevent unauthenticated profile updates
    if (!user) {
        throw new Error('User is not authenticated.');
    }

    //Retrieves the latest account information from Firebase
    await reload(user);

    // Ensures that the authenticated email address is verified
    if (!user.email || !user.emailVerified) {
        return false;
    }

    //Check the requested email address when one is provided
    if (
        expectedEmail &&
        user.email.toLowerCase() !== expectedEmail.trim().toLowerCase()
    ) {
        return false;
    }

    //Refresh the authentication token with the updated email
    await user.getIdToken(true);

    //Reference the authenticated user's Firestore document
    const userRef = doc(db, 'users', user.uid);

    //Retrieve the existing Firestore profile
    const userSnapshot = await getDoc(userRef);

    //Prevent updates to a profile that does not exist
    if (!userSnapshot.exists()) {
        return false;
    }

    //Retrieve the email currently stored in Firestore
    const storedEmail = userSnapshot.data().email;

    //Avoid unnecessary database writes when emails already match
    if (storedEmail === user.email) {
        return true;
    }

    //Ensurebthat the same user is still authenticated
    if (auth.currentUser?.uid !== user.uid) {
        return false;
    }

    //Sync the verified email address with Firestore.
    await updateDoc(userRef, {
        email: user.email,
        updatedAt: serverTimestamp()
    });

    // Confirms that synchronisation was successful.
    return true;
}
// Generate a stable local ID without creating a separate account or document.
export function newMemberId() {
    return doc(collection(db, 'users')).id;
}

export async function saveHousehold(change: HouseholdChange) {
    const user = auth.currentUser;
    if (!user) throw new Error('Sign in to manage your household.');
    const ref = doc(db, 'users', user.uid);
    // Recheck the five-person limit against the latest document on every retry.
    await runTransaction(db, async transaction => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists()) throw new Error('Profile unavailable.');
        const household = changeHousehold(snapshot.data().household ?? defaultHousehold, change);
        transaction.update(ref, { household, updatedAt: serverTimestamp() });
    });
}

export function householdError(error: unknown) {
    return error instanceof Error && !('code' in error)
        ? error.message
        : 'Unable to save your household. Check your connection and account permissions.';
}
