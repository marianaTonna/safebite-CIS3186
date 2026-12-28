/**
 * Product Search Screen
 *
 * Allows users to search Open Food Facts for products by name or brand.
 * Products containing allergens from the user's profile can be hidden.
 */

import { ui } from '../styles/home.styles';
import { Button, ActivityIndicator, Searchbar, Switch, Text } from 'react-native-paper';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import PrimaryButton from '@/components/PrimaryButton';
import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { searchProducts } from '../services/productService';
import { styles } from '../styles/search.styles';
import { Product } from '../types/product';
import { openProduct } from '../utils/navigation';
import { checkAllergens, formatAllergenList, getAllergenTags } from '../services/allergenService';

export default function SearchScreen() {
    // A search term may be passed from the home screen.
    const params = useLocalSearchParams<{ q?: string }>();

    // Retrieve the user's allergy profile.
    const { userProfile } = useAuth();
    const userAllergens = userProfile?.allergens ?? [];

    const [searchTerm, setSearchTerm] = useState(params.q ?? '');

    // The term used for the current results.
    const [submittedTerm, setSubmittedTerm] = useState('');

    const [results, setResults] = useState<Product[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    // Hide products with the user's allergens by default.
    const [safeOnly, setSafeOnly] = useState(true);

    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState('');

    // Only filter when the user has saved allergens.
    const filters = {
        all: 'All',
        'no-match': 'No match found',
        'may-contain': 'Traces',
        contains: 'Contains',
        unknown: 'Incomplete',
    };
    const [level, setLevel] = useState('all');
    const custom = userProfile?.customAllergens ?? [];
    const hasAllergies = userAllergens.length + custom.length > 0;
    const filtering = safeOnly && hasAllergies;
    // Open Food Facts only filters standard tags. Apply custom terms to each loaded page.
    const visibleResults = results.filter(product => {
        const { verdict } = checkAllergens(product, userAllergens, custom);
        if (filtering && (verdict === 'contains' || verdict === 'may-contain')) return false;
        return level === 'all' || verdict === level;
    });

    /**
     * Runs a new search from the first page.
     */
    async function runSearch(term: string, onlySafe: boolean) {
        const trimmedTerm = term.trim();

        if (trimmedTerm.length < 2) {
            setError('Please enter at least 2 characters.');
            return;
        }

        setError('');
        setLoading(true);
        setSubmittedTerm(trimmedTerm);

        try {
            const result = await searchProducts(
                trimmedTerm,
                1,
                onlySafe ? getAllergenTags(userAllergens) : [],
            );

            setResults(result.products);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);
            setPage(1);
        } catch (searchError) {
            console.error('Product search failed:', searchError);
            setError('Unable to search products. Check your connection and try again.');
            setResults([]);
            setHasMore(false);
        } finally {
            setLoading(false);
        }
    }

    /**
     * Retrieves the next page of results.
     */
    async function loadMore() {
        if (loadingMore || !hasMore) {
            return;
        }

        setLoadingMore(true);

        try {
            const nextPage = page + 1;

            const result = await searchProducts(
                submittedTerm,
                nextPage,
                filtering ? getAllergenTags(userAllergens) : [],
            );

            // Avoid duplicate products across pages.
            setResults((previous) => {
                const seen = new Set(previous.map((product) => product.barcode));
                return [
                    ...previous,
                    ...result.products.filter((product) => !seen.has(product.barcode)),
                ];
            });

            setHasMore(result.hasMore);
            setPage(nextPage);
        } catch (searchError) {
            console.error('Loading more products failed:', searchError);
            setError('Unable to load more products.');
        } finally {
            setLoadingMore(false);
        }
    }

    /**
     * Turns allergy filtering on or off and repeats the current search.
     */
    function toggleSafeOnly(value: boolean) {
        setLevel('all');
        setSafeOnly(value);

        if (submittedTerm) {
            runSearch(submittedTerm, value && hasAllergies);
        }
    }

    // Search immediately when a term was passed from another screen.
    useEffect(() => {
        if (params.q) {
            const term = params.q;
            const timer = setTimeout(() => runSearch(term, filtering), 150);
            return () => clearTimeout(timer);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.q]);

    return (
        <ScreenContainer>
            <ScreenHeader title="Search products" />

            {/* Search input. */}
            <Searchbar
                style={[styles.searchBox, ui.search]}
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholder="e.g. oat milk, cereal, pasta"
                onSubmitEditing={() => runSearch(searchTerm, filtering)}
                onIconPress={() => runSearch(searchTerm, filtering)}
                accessibilityLabel="Search products"
                autoCorrect={false}
                maxLength={100}
            />

            {/* Allergy profile filter. */}
            <View style={styles.filterRow}>
                <View style={styles.filterText}>
                    <Text variant="titleSmall" style={styles.filterLabel}>
                        Hide products with my allergens
                    </Text>

                    <Text variant="bodySmall" style={styles.filterDescription}>
                        {hasAllergies
                            ? `Avoiding: ${[formatAllergenList(userAllergens), ...custom.map(item => item.name)].filter(Boolean).join(', ')}`
                            : 'You have no allergens saved in your profile.'}
                    </Text>
                </View>

                <Switch
                    value={filtering}
                    onValueChange={toggleSafeOnly}
                    disabled={!hasAllergies || loading}
                    accessibilityLabel="Hide products with my allergens"
                />
            </View>

            <View style={[ui.wrap, { marginBottom: 12 }]}>
                {Object.entries(filters).map(([key, label]) => (
                    <Button
                        compact
                        key={key}
                        mode={key === level ? 'contained' : 'outlined'}
                        disabled={loading || loadingMore}
                        onPress={() => {
                            if (filtering && (key === 'contains' || key === 'may-contain'))
                                toggleSafeOnly(false);
                            setLevel(key);
                        }}
                    >
                        {label}
                    </Button>
                ))}
            </View>
            <FeedbackMessage message={error} />

            {/* Search results. */}
            {loading ? (
                <ActivityIndicator size="large" style={styles.loading} />
            ) : submittedTerm && results.length === 0 && !error ? (
                <EmptyState
                    icon="magnify"
                    title="No products found"
                    message={
                        filtering
                            ? 'Try a different search, or turn off the allergy filter.'
                            : 'Try a different product name or brand.'
                    }
                />
            ) : results.length > 0 ? (
                <>
                    <Text variant="titleSmall" style={styles.resultCount}>
                        {totalCount.toLocaleString()} {totalCount === 1 ? 'product' : 'products'}{' '}
                        found
                        {filtering ? ' before local filtering' : ''}
                    </Text>

                    {!visibleResults.length && (
                        <Text>No results in this category on the loaded pages.</Text>
                    )}
                    {visibleResults.map((product) => (
                        <ProductCard
                            key={product.barcode}
                            product={product}
                            userAllergens={userAllergens}
                            customAllergens={userProfile?.customAllergens}
                            onPress={() => openProduct(product.barcode)}
                        />
                    ))}

                    {hasMore && (
                        <PrimaryButton title="Load More" onPress={loadMore} loading={loadingMore} />
                    )}
                </>
            ) : (
                <EmptyState
                    icon="food-apple-outline"
                    title="Search for a product"
                    message="Results are checked against your allergy profile."
                />
            )}

            {/* Food safety reminder. */}
            <Text variant="bodySmall" style={styles.disclaimer}>
                Product information comes from Open Food Facts and may be incomplete. Always check
                the physical product packaging before consumption.
            </Text>
        </ScreenContainer>
    );
}
