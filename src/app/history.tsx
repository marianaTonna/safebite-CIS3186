import { productKey } from '../utils/barcode';
/**
 * Product History Screen
 *
 * Displays the products the user has recently scanned or viewed,
 * newest first.
 */

import BackLink from '@/components/BackLink';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useState } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { clearHistory, removeFromHistory } from '../services/savedProductsService';
import { styles } from '../styles/saved-products.styles';
import { SavedProduct } from '../types/product';
import { openProduct } from '../utils/navigation';

/**
 * Formats when a product was last viewed, e.g. "Today" or "3 Dec 2026".
 */
function formatViewedDate(product: SavedProduct): string {
    if (!product.savedAt) {
        return 'Just now';
    }

    const date = product.savedAt.toDate();
    const today = new Date();

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    }

    if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    }

    return date.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export default function HistoryScreen() {
    const { userProfile } = useAuth();
    const userAllergens = userProfile?.allergens ?? [];

    // Retrieve the user's history in real time.
    const { products, loading, error: loadError } = useSavedProducts('history');

    const [error, setError] = useState('');
    const [clearing, setClearing] = useState(false);

    /**
     * Runs a history update and displays an error if it fails.
     */
    async function runUpdate(update: () => Promise<void>) {
        setError('');

        try {
            await update();
        } catch (updateError) {
            console.error('History update failed:', updateError);
            setError('Unable to update your history. Please try again.');
        }
    }

    /**
     * Removes every product from the history.
     */
    async function handleClear() {
        setClearing(true);
        await runUpdate(clearHistory);
        setClearing(false);
    }

    // Group products under the date they were viewed.
    let previousDate = '';

    return (
        <ScreenContainer>
            <BackLink label="Back to Home" destination="/" />

            <ScreenHeader
                title="Scan history"
                description="Products you have recently scanned or viewed."
            />

            <FeedbackMessage message={error || loadError} />

            {products.length > 0 && (
                <View style={styles.toolbar}>
                    <Button
                        mode="text"
                        onPress={handleClear}
                        loading={clearing}
                        disabled={clearing}
                        accessibilityLabel="Clear history"
                    >
                        Clear history
                    </Button>
                </View>
            )}

            {loading ? (
                <ActivityIndicator size="large" style={styles.loading} />
            ) : products.length === 0 ? (
                <EmptyState
                    icon="history"
                    title="No history yet"
                    message="Products you scan or view will appear here."
                />
            ) : (
                products.map((product) => {
                    const viewedDate = formatViewedDate(product);
                    const showDate = viewedDate !== previousDate;
                    previousDate = viewedDate;

                    return (
                        <View key={productKey(product)}>
                            {showDate && (
                                <Text variant="labelLarge" style={styles.dateHeading}>
                                    {viewedDate.toUpperCase()}
                                </Text>
                            )}

                            <ProductCard
                                product={product}
                                userAllergens={userAllergens}
                                customAllergens={userProfile?.customAllergens}
                                onPress={() => openProduct(product.barcode, product.variantId)}
                                action={{
                                    icon: 'close',
                                    label: `Remove ${product.name} from history`,
                                    onPress: () =>
                                        runUpdate(() => removeFromHistory(productKey(product))),
                                }}
                            />
                        </View>
                    );
                })
            )}
        </ScreenContainer>
    );
}
