import { productKey } from '../utils/barcode';
/**
 * Saved Products Service
 *
 * Manages the authenticated user's favourite products and product history
 * stored in Cloud Firestore:
 *  - users/{uid}/favourites/{productKey}
 *  - users/{uid}/history/{productKey}
 *
 * Variant keys include the team document ID. Ordinary products keep barcode keys.
 */

import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    writeBatch
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Product } from '../types/product';

// The maximum number of products kept in the user's history.
export const HISTORY_LIMIT = 50;

export type SavedCollection = 'favourites' | 'history';

/**
 * Returns a reference to one of the user's saved product collections.
 */
export function savedProductsCollection(uid: string, name: SavedCollection) {
    return collection(db, 'users', uid, name);
}

/**
 * Retrieves the authenticated user's identifier.
 */
function requireUserId(): string {

    const user = auth.currentUser;

    // Prevent unauthenticated changes.
    if (!user) {
        throw new Error('User is not authenticated.');
    }

    return user.uid;
}

/**
 * Converts a product into the data stored in Firestore.
 */
function toSavedData(product: Product) {
    return {
        barcode: product.barcode,
        ...(product.variantId && { variantId: product.variantId, quantity: product.quantity }),
        name: product.name,
        brand: product.brand,
        imageUrl: product.imageUrl,
        allergenTags: product.allergenTags,
        traceTags: product.traceTags,
        ingredients: product.ingredients,
        originalIngredients: product.originalIngredients,
        hasEnglishIngredients: product.hasEnglishIngredients,
        savedAt: serverTimestamp()
    };
}

/**
 * Adds a product to the user's favourites.
 */
export async function addFavourite(product: Product): Promise<void> {

    const uid = requireUserId();

    await setDoc(
        doc(savedProductsCollection(uid, 'favourites'), productKey(product)),
        toSavedData(product)
    );
}

/**
 * Removes a product from the user's favourites.
 */
export async function removeFavourite(key: string): Promise<void> {

    const uid = requireUserId();

    await deleteDoc(doc(savedProductsCollection(uid, 'favourites'), key));
}

/**
 * Records that the user scanned or viewed a product.
 *
 * Viewing a product again moves it to the top of the history. Only the most
 * recent HISTORY_LIMIT products are kept.
 *
 * The barcode scanner should call this after a successful scan.
 */
export async function addToHistory(product: Product): Promise<void> {

    const uid = requireUserId();
    const historyRef = savedProductsCollection(uid, 'history');

    await setDoc(doc(historyRef, productKey(product)), toSavedData(product));

    // Remove the oldest entries once the history exceeds its limit.
    const entries = await getDocs(query(historyRef, orderBy('savedAt', 'desc')));

    if (entries.size > HISTORY_LIMIT) {

        const batch = writeBatch(db);

        entries.docs
            .slice(HISTORY_LIMIT)
            .forEach(entry => batch.delete(entry.ref));

        await batch.commit();
    }
}

/**
 * Removes a single product from the user's history.
 */
export async function removeFromHistory(key: string): Promise<void> {

    const uid = requireUserId();

    await deleteDoc(doc(savedProductsCollection(uid, 'history'), key));
}

/**
 * Removes every product from the user's history.
 */
export async function clearHistory(): Promise<void> {

    const uid = requireUserId();

    const entries = await getDocs(savedProductsCollection(uid, 'history'));

    const batch = writeBatch(db);
    entries.forEach(entry => batch.delete(entry.ref));

    await batch.commit();
}
