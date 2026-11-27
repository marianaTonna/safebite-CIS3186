/**
 * Handles updates to SafeBite user profiles stored in Cloud Firestore.
 */

import {
    doc,
    serverTimestamp,
    updateDoc
} from 'firebase/firestore';

import { updateProfile } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { ALLERGENS } from '../constants/allergens';

/**
 * Updates the authenticated user's selected allergens.
 * @param allergens - Array of selected allergen identifiers.
 */

export async function updateUserAllergens(
    allergens: string[]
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