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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        if (!user) {
            setItems([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        // Listen for changes to the shopping list, oldest items first.
        const unsubscribe = onSnapshot(
            query(shoppingListCollection(user.uid), orderBy('createdAt', 'asc')),
            snapshot => {
                setItems(snapshot.docs.map(item => ({
                    id: item.id,
                    ...item.data()
                }) as ShoppingListItem));
                setError('');
                setLoading(false);
            },
            listError => {
                console.error('Shopping list retrieval failed:', listError.code);
                setError('Unable to load your shopping list.');
                setLoading(false);
            }
        );

        // Remove the listener when the screen closes.
        return unsubscribe;

    }, [user]);

    return { items, loading, error };
}
