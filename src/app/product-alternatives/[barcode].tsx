import { useHousehold } from '../../hooks/useHousehold';
import { productKey } from '../../utils/barcode';
import { VARIANT_LABEL } from '../../constants/variants';
import { getSelectedProduct } from '../../services/variantService';
/**
 * Product Alternatives Screen
 *
 * Shows a summary of the selected product, lets the user add it to their
 * favourites or shopping list, and recommends alternative products from the
 * same category checked against the user's allergy profile.
 *
 * Opening a product records it in the user's history.
 */

import BackLink from '@/components/BackLink';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import ProductCard from '@/components/ProductCard';
import SafetyBadge from '@/components/SafetyBadge';
import ScreenContainer from '@/components/ScreenContainer';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Button, Icon, Text } from 'react-native-paper';
import { useIsFavourite } from '../../hooks/useSavedProducts';
import { getAlternativeProducts } from '../../services/productService';
import { addFavourite, addToHistory, removeFavourite } from '../../services/savedProductsService';
import { addProductToList } from '../../services/shoppingListService';
import { styles } from '../../styles/product-alternatives.styles';
import { Product } from '../../types/product';
import { openProduct } from '../../utils/navigation';
import { checkGroup } from '../../services/householdService';
import { getAllergenTags } from '../../services/allergenService';

export default function ProductAlternativesScreen() {
    const { barcode, variantId } = useLocalSearchParams<{ barcode: string; variantId?: string }>();

    // Retrieve the user's allergy profile.
    const group = useHousehold();


    const isFavourite = useIsFavourite(productKey({ barcode, variantId }));

    const [product, setProduct] = useState<Product | null>(null);
    const [loadingProduct, setLoadingProduct] = useState(true);
    const [productError, setProductError] = useState('');

    const [alternatives, setAlternatives] = useState<Product[]>([]);
    const [loadingAlternatives, setLoadingAlternatives] = useState(false);
    const [alternativesError, setAlternativesError] = useState('');

    // Feedback after adding to the shopping list or favourites.
    const [message, setMessage] = useState('');
    const [actionError, setActionError] = useState('');
    const [savingFavourite, setSavingFavourite] = useState(false);
    const [addingToList, setAddingToList] = useState(false);

    // Retrieve the product and record it in the user's history.
    useEffect(() => {
        let cancelled = false;

        async function loadProduct() {
            setLoadingProduct(true);
            setProductError('');
            setMessage('');
            setActionError('');

            try {
                const result = await getSelectedProduct(barcode, variantId);

                if (cancelled) {
                    return;
                }

                if (!result) {
                    setProduct(null);
                    setProductError('This product could not be found. Check the packaging.');
                    return;
                }

                setProduct(result);

                // History failures should not stop the product being shown.
                addToHistory(result).catch((historyError) =>
                    console.error('Saving product history failed:', historyError),
                );
            } catch (loadError) {
                console.error('Product retrieval failed:', loadError);

                if (!cancelled) {
                    setProductError(
                        'Unable to load this product. Check your connection and try again.',
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingProduct(false);
                }
            }
        }

        loadProduct();

        return () => {
            cancelled = true;
        };
    }, [barcode, variantId]);

    // Find alternatives once the product and allergy profile are available.


    useEffect(() => {
        if (!product) {
            return;
        }

        let cancelled = false;
        const allergens = group.allergens;

        async function loadAlternatives(current: Product) {
            setLoadingAlternatives(true);
            setAlternativesError('');

            try {
                const results = await getAlternativeProducts(
                    current,
                    allergens,
                    getAllergenTags(allergens),
                    group.customAllergens,
                );

                if (!cancelled) {
                    setAlternatives(results);
                }
            } catch (loadError) {
                console.error('Alternative retrieval failed:', loadError);

                if (!cancelled) {
                    setAlternativesError('Unable to load alternative products.');
                }
            } finally {
                if (!cancelled) {
                    setLoadingAlternatives(false);
                }
            }
        }

        loadAlternatives(product);

        return () => {
            cancelled = true;
        };
    }, [product, group]);

    /**
     * Adds or removes the product from the user's favourites.
     */
    async function toggleFavourite() {
        if (!product || savingFavourite) {
            return;
        }

        setSavingFavourite(true);
        setActionError('');
        setMessage('');

        try {
            if (isFavourite) {
                await removeFavourite(productKey(product));
                setMessage('Removed from favourites.');
            } else {
                await addFavourite(product);
                setMessage('Added to favourites.');
            }
        } catch (favouriteError) {
            console.error('Favourite update failed:', favouriteError);
            setActionError('Unable to update your favourites. Please try again.');
        } finally {
            setSavingFavourite(false);
        }
    }

    /**
     * Adds the product to the user's shopping list.
     */
    async function handleAddToList() {
        if (!product || addingToList) {
            return;
        }

        setAddingToList(true);
        setActionError('');
        setMessage('');

        try {
            const added = await addProductToList(product);

            setMessage(
                added
                    ? 'Added to your shopping list.'
                    : 'This product is already on your shopping list.',
            );
        } catch (listError) {
            console.error('Adding to shopping list failed:', listError);
            setActionError('Unable to add to your shopping list. Please try again.');
        } finally {
            setAddingToList(false);
        }
    }

    // Display a loading indicator while retrieving the product.
    if (loadingProduct) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    // Display an error when the product is unavailable.
    if (!product) {
        return (
            <ScreenContainer>
                <BackLink label="Back to Home" destination="/" />

                <EmptyState
                    icon="alert-circle-outline"
                    title="Product unavailable"
                    message={productError}
                />
            </ScreenContainer>
        );
    }

    const safety = checkGroup(product, group);
    const visibleAlternatives = alternatives.filter(item => checkGroup(item, group).verdict === 'no-match');

    return (
        <ScreenContainer>
            <BackLink label="Back to Home" destination="/" />

            {/* Product summary. */}
            <View style={styles.productHeader}>
                {product.imageUrl ? (
                    <Image
                        source={{ uri: product.imageUrl }}
                        style={styles.productImage}
                        contentFit="contain"
                        accessibilityIgnoresInvertColors
                    />
                ) : (
                    <View style={[styles.productImage, styles.imagePlaceholder]}>
                        <Icon source="food" size={40} />
                    </View>
                )}

                <View style={styles.productDetails}>
                    <Text
                        variant="titleLarge"
                        style={styles.productName}
                        accessibilityRole="header"
                    >
                        {product.name}
                    </Text>

                    {product.brand ? (
                        <Text variant="bodyMedium" style={styles.productBrand}>
                            {product.brand}
                        </Text>
                    ) : null}

                    <Text variant="bodySmall" style={styles.barcode}>
                        Barcode: {product.barcode}
                    </Text>

                    {product.variantId && <Text>{VARIANT_LABEL} {product.quantity}</Text>}
                    <Text>Checking for {group.people.map(p => p.name).join(', ')}</Text>
                    <SafetyBadge safety={safety} />
                    <Button
                        icon="information-outline"
                        onPress={() =>
                            router.push({
                                pathname: '/product',
                                params: {
                                    barcode: product.barcode, source: 'alternatives',
                                    ...(product.variantId && { variantId: product.variantId }),
                                },
                            })
                        }
                    >
                        Ingredients and allergen details
                    </Button>
                </View>
            </View>

            {/* Favourite and shopping list actions. */}
            <View style={styles.actions}>
                <Button
                    mode={isFavourite ? 'contained-tonal' : 'outlined'}
                    icon={isFavourite ? 'heart' : 'heart-outline'}
                    style={styles.actionButton}
                    onPress={toggleFavourite}
                    loading={savingFavourite}
                    disabled={savingFavourite}
                    accessibilityLabel={
                        isFavourite ? 'Remove from favourites' : 'Add to favourites'
                    }
                >
                    {isFavourite ? 'Favourited' : 'Favourite'}
                </Button>

                <Button
                    mode="contained"
                    icon="cart-outline"
                    style={styles.actionButton}
                    onPress={handleAddToList}
                    loading={addingToList}
                    disabled={addingToList}
                    accessibilityLabel="Add to shopping list"
                >
                    Add to List
                </Button>
            </View>

            <FeedbackMessage message={message} type="success" />
            <FeedbackMessage message={actionError} />

            {/* Alternative product recommendations. */}
            <Text variant="titleSmall" style={styles.sectionTitle}>
                {safety.verdict === 'no-match' ? 'Similar products' : 'Alternatives to explore'}
            </Text>

            {group.people.some(p => !p.allergens.length && !p.customAllergens.length) && (
                <Text variant="bodyMedium" style={styles.hint}>
                    Add allergies to each selected profile to see alternatives.
                </Text>
            )}

            {!group.people.length ? <Text>Allergy profile unavailable.</Text> : loadingAlternatives ? (
                <ActivityIndicator size="large" style={styles.alternativesLoading} />
            ) : alternativesError ? (
                <FeedbackMessage message={alternativesError} />
            ) : visibleAlternatives.length === 0 ? (
                <EmptyState
                    icon="leaf"
                    title="No alternatives found"
                    message="We couldn't find similar products matching your filters."
                />
            ) : (
                visibleAlternatives.map((alternative) => (
                    <ProductCard
                        key={productKey(alternative)}
                        product={alternative}
                        group={group}
                        onPress={() => openProduct(alternative.barcode, alternative.variantId)}
                    />
                ))
            )}

            {/* Food safety reminder. */}
            <Text variant="bodySmall" style={styles.disclaimer}>
                Product information comes from Open Food Facts and may be incomplete. Always check
                the physical product packaging before consumption.
            </Text>
        </ScreenContainer>
    );
}
