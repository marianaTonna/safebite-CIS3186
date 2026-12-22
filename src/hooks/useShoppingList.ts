import { onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { shoppingListCollection } from '../services/shoppingListService';
import { ShoppingListItem } from '../types/product';

/**
 * Provides the authenticated user's shopping list and keeps it
 * up to date in real time.
 */
export function useShoppingList() {
    const { user } = useAuth();

    const [items, setItems] = useState<ShoppingListItem[]>([]);
    const key = user?.uid;
    const [loadedKey, setLoadedKey] = useState<string>();
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user) return;

        // Listen for changes to the shopping list, oldest items first.
        const unsubscribe = onSnapshot(
            query(shoppingListCollection(user.uid), orderBy('createdAt', 'asc')),
            (snapshot) => {
                setItems(
                    snapshot.docs.map(
                        (item) =>
                            ({
                                id: item.id,
                                ...item.data(),
                            }) as ShoppingListItem,
                    ),
                );
                setError('');
                setLoadedKey(key);
            },
            (listError) => {
                setItems([]);
                console.error('Shopping list retrieval failed:', listError.code);
                setError('Unable to load your shopping list.');
                setLoadedKey(key);
            },
        );

        // Remove the listener when the screen closes.
        return unsubscribe;
    }, [key, user]);

    return user && loadedKey === key
        ? { items, loading: false, error }
        : { items: [], loading: !!user, error: '' };
}
