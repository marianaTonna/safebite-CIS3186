import { productKey } from '../utils/barcode';
/**
 * Favourite Products Screen
 *
 * Displays the products the user has saved as favourites, checked
 * against their current allergy profile.
 */

import BackLink from '@/components/BackLink';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native-paper';
import { Colours } from '../constants/colours';
import { useAuth } from '../context/AuthContext';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { removeFavourite } from '../services/savedProductsService';
import { styles } from '../styles/saved-products.styles';
import { openProduct } from '../utils/navigation';

export default function FavouritesScreen() {
    const { userProfile } = useAuth();
    const userAllergens = userProfile?.allergens ?? [];

    // Retrieve the user's favourites in real time.
    const { products, loading, error: loadError } = useSavedProducts('favourites');

    const [error, setError] = useState('');

    /**
     * Removes a product from the user's favourites.
     */
    async function handleRemove(key: string) {
        setError('');

        try {
            await removeFavourite(key);
        } catch (removeError) {
            console.error('Removing favourite failed:', removeError);
            setError('Unable to remove the product. Please try again.');
        }
    }

    return (
        <ScreenContainer>
            <BackLink label="Back to Home" destination="/" />

            <ScreenHeader title="Favourites" description={products.length + ' saved'} />

            <FeedbackMessage message={error || loadError} />

            {loading ? (
                <ActivityIndicator size="large" style={styles.loading} />
            ) : products.length === 0 ? (
                <EmptyState
                    icon="heart-outline"
                    title="No favourites yet"
                    message="Tap Favourite on a product to save it here."
                />
            ) : (
                products.map((product) => (
                    <ProductCard
                        key={productKey(product)}
                        product={product}
                        userAllergens={userAllergens}
                        customAllergens={userProfile?.customAllergens}
                        onPress={() => openProduct(product.barcode, product.variantId)}
                        action={{
                            icon: 'heart',
                            label: `Remove ${product.name} from favourites`,
                            onPress: () => handleRemove(productKey(product)),
                            colour: Colours.primary,
                        }}
                    />
                ))
            )}
        </ScreenContainer>
    );
}
