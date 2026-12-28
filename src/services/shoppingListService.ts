/**
 * Shopping List Service
 *
 * Manages the authenticated user's shopping list stored in Cloud Firestore
 * under users/{uid}/shoppingList/{itemId}.
 */

import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    serverTimestamp,
    updateDoc,
    where,
    writeBatch
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Product } from '../types/product';

/**
 * Returns a reference to the authenticated user's shopping list collection.
 */
export function shoppingListCollection(uid: string) {
    return collection(db, 'users', uid, 'shoppingList');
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
 * Adds a free-text item to the shopping list, e.g. "Bread".
 * @param name - The item name entered by the user.
 */
export async function addManualItem(name: string): Promise<void> {

    const uid = requireUserId();
    const trimmedName = name.trim();

    // Validate the item name.
    if (trimmedName.length === 0) {
        throw new Error('Please enter an item name.');
    }

    if (trimmedName.length > 100) {
        throw new Error('Item name cannot exceed 100 characters.');
    }

    await addDoc(shoppingListCollection(uid), {
        name: trimmedName,
        barcode: null,
        brand: null,
        imageUrl: null,
        checked: false,
        createdAt: serverTimestamp()
    });
}

/**
 * Adds a product to the shopping list.
 * @returns false when the product is already on the list.
 */
export async function addProductToList(product: Product): Promise<boolean> {

    const uid = requireUserId();

    // Prevent the same product being added twice.
    const existing = await getDocs(
        query(
            shoppingListCollection(uid),
            where('barcode', '==', product.barcode)
        )
    );

    if (existing.docs.some(item => (item.data().variantId ?? null) === (product.variantId ?? null))) {
        return false;
    }

    await addDoc(shoppingListCollection(uid), {
        name: product.name,
        barcode: product.barcode,
        ...(product.variantId && { variantId: product.variantId, quantity: product.quantity }),
        brand: product.brand || null,
        imageUrl: product.imageUrl,
        checked: false,
        createdAt: serverTimestamp()
    });

    return true;
}

/**
 * Marks a shopping list item as bought or not bought.
 */
export async function setItemChecked(
    itemId: string,
    checked: boolean
): Promise<void> {

    const uid = requireUserId();

    await updateDoc(doc(shoppingListCollection(uid), itemId), { checked });
}

/**
 * Removes an item from the shopping list.
 */
export async function removeItem(itemId: string): Promise<void> {

    const uid = requireUserId();

    await deleteDoc(doc(shoppingListCollection(uid), itemId));
}

/**
 * Removes every item that has been marked as bought.
 */
export async function clearCheckedItems(): Promise<void> {

    const uid = requireUserId();

    const checkedItems = await getDocs(
        query(shoppingListCollection(uid), where('checked', '==', true))
    );

    // Delete all checked items in a single operation.
    const batch = writeBatch(db);
    checkedItems.forEach(item => batch.delete(item.ref));

    await batch.commit();
}
