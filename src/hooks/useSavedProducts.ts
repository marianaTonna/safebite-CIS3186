import { doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    HISTORY_LIMIT,
    SavedCollection,
    savedProductsCollection
} from '../services/savedProductsService';
import { SavedProduct } from '../types/product';

/**
 * Provides the user's favourite products or product history, newest first,
 * and keeps the list up to date in real time.
 * @param collectionName - "favourites" or "history".
 * @param maxItems - Optional limit on the number of products returned.
 */
export function useSavedProducts(
    collectionName: SavedCollection,
    maxItems = HISTORY_LIMIT
) {

    const { user } = useAuth();

    const [products, setProducts] = useState<SavedProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        if (!user) {
            setProducts([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        const savedQuery = query(
            savedProductsCollection(user.uid, collectionName),
            orderBy('savedAt', 'desc'),
            limit(maxItems)
        );

        // Listen for changes to the saved products.
        const unsubscribe = onSnapshot(
            savedQuery,
            snapshot => {
                setProducts(snapshot.docs.map(item => item.data() as SavedProduct));
                setError('');
                setLoading(false);
            },
            listError => {
                console.error(`${collectionName} retrieval failed:`, listError.code);
                setError(`Unable to load your ${collectionName}.`);
                setLoading(false);
            }
        );

        // Remove the listener when the screen closes.
        return unsubscribe;

    }, [user, collectionName, maxItems]);

    return { products, loading, error };
}

/**
 * Tracks whether a single product is in the user's favourites.
 * @param barcode - The product barcode.
 */
export function useIsFavourite(barcode: string) {

    const { user } = useAuth();
    const [isFavourite, setIsFavourite] = useState(false);

    useEffect(() => {

        if (!user || !barcode) {
            setIsFavourite(false);
            return;
        }

        // Listen for the product being added or removed.
        const unsubscribe = onSnapshot(
            doc(savedProductsCollection(user.uid, 'favourites'), barcode),
            snapshot => setIsFavourite(snapshot.exists()),
            listError => console.error('Favourite status retrieval failed:', listError.code)
        );

        return unsubscribe;

    }, [user, barcode]);

    return isFavourite;
}
