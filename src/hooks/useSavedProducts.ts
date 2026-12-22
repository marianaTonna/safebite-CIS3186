import { doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    HISTORY_LIMIT,
    SavedCollection,
    savedProductsCollection,
} from '../services/savedProductsService';
import { SavedProduct } from '../types/product';

/**
 * Provides the user's favourite products or product history, newest first,
 * and keeps the list up to date in real time.
 * @param collectionName - "favourites" or "history".
 * @param maxItems - Optional limit on the number of products returned.
 */
export function useSavedProducts(collectionName: SavedCollection, maxItems = HISTORY_LIMIT) {
    const { user } = useAuth();

    const [products, setProducts] = useState<SavedProduct[]>([]);
    const key = [user?.uid, collectionName, maxItems].join(':');
    const [loadedKey, setLoadedKey] = useState<string>();
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user) return;

        const savedQuery = query(
            savedProductsCollection(user.uid, collectionName),
            orderBy('savedAt', 'desc'),
            limit(maxItems),
        );

        // Listen for changes to the saved products.
        const unsubscribe = onSnapshot(
            savedQuery,
            (snapshot) => {
                setProducts(snapshot.docs.map((item) => item.data() as SavedProduct));
                setError('');
                setLoadedKey(key);
            },
            (listError) => {
                setProducts([]);
                console.error(`${collectionName} retrieval failed:`, listError.code);
                setError(`Unable to load your ${collectionName}.`);
                setLoadedKey(key);
            },
        );

        // Remove the listener when the screen closes.
        return unsubscribe;
    }, [key, user, collectionName, maxItems]);

    return user && loadedKey === key
        ? { products, loading: false, error }
        : { products: [], loading: !!user, error: '' };
}

/**
 * Tracks whether a single product is in the user's favourites.
 * @param barcode - The product barcode.
 */
export function useIsFavourite(barcode: string) {
    const { user } = useAuth();
    const id = user?.uid + ':' + barcode;
    const [savedId, setSavedId] = useState('');

    useEffect(() => {
        if (!user || !barcode) {
            return;
        }

        // Listen for the product being added or removed.
        const unsubscribe = onSnapshot(
            doc(savedProductsCollection(user.uid, 'favourites'), barcode),
            (snapshot) => setSavedId(snapshot.exists() ? id : ''),
            (listError) => console.error('Favourite status retrieval failed:', listError.code),
        );

        return unsubscribe;
    }, [id, user, barcode]);

    return !!user && !!barcode && savedId === id;
}
