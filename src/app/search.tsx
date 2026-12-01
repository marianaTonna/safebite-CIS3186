/**
 * Product Search Screen
 *
 * Allows users to search Open Food Facts for products by name or brand.
 * Products containing allergens from the user's profile can be hidden.
 */

import BackLink from '@/components/BackLink';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import PrimaryButton from '@/components/PrimaryButton';
import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Colours } from '../constants/colours';
import { useAuth } from '../context/AuthContext';
import { searchProducts } from '../services/productService';
import { styles } from '../styles/search.styles';
import { Product } from '../types/product';
import { openProduct } from '../utils/navigation';
import { formatAllergenList, getAllergenTags } from '../utils/productSafety';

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
    const filtering = safeOnly && userAllergens.length > 0;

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
                onlySafe ? getAllergenTags(userAllergens) : []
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
                filtering ? getAllergenTags(userAllergens) : []
            );

            // Avoid duplicate products across pages.
            setResults(previous => {
                const seen = new Set(previous.map(product => product.barcode));
                return [
                    ...previous,
                    ...result.products.filter(product => !seen.has(product.barcode))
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

        setSafeOnly(value);

        if (submittedTerm) {
            runSearch(submittedTerm, value && userAllergens.length > 0);
        }
    }

    // Search immediately when a term was passed from another screen.
    useEffect(() => {
        if (params.q) {
            runSearch(params.q, filtering);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.q]);

    return (
        <ScreenContainer>

            <BackLink label="Back to Home" destination="/" />

            <ScreenHeader
                title="Search Products"
                description="Find products by name or brand."
            />

            {/* Search input. */}
            <View style={styles.searchRow}>
                <View style={styles.searchBox}>
                    <Ionicons name="search" size={20} color={Colours.textSecondary} />

                    <TextInput
                        style={styles.searchInput}
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                        placeholder="e.g. oat milk, cereal, pasta"
                        placeholderTextColor={Colours.textSecondary}
                        returnKeyType="search"
                        onSubmitEditing={() => runSearch(searchTerm, filtering)}
                        accessibilityLabel="Search products"
                        autoCorrect={false}
                        maxLength={100}
                    />

                    {searchTerm.length > 0 && (
                        <Pressable
                            onPress={() => setSearchTerm('')}
                            accessibilityRole="button"
                            accessibilityLabel="Clear search"
                            hitSlop={8}
                        >
                            <Ionicons name="close-circle" size={20} color={Colours.textSecondary} />
                        </Pressable>
                    )}
                </View>

                <Pressable
                    style={styles.searchButton}
                    onPress={() => runSearch(searchTerm, filtering)}
                    accessibilityRole="button"
                    accessibilityLabel="Search"
                    disabled={loading}
                >
                    <Text style={styles.searchButtonText}>Search</Text>
                </Pressable>
            </View>

            {/* Allergy profile filter. */}
            <View style={styles.filterRow}>
                <View style={styles.filterText}>
                    <Text style={styles.filterLabel}>Hide products with my allergens</Text>

                    <Text style={styles.filterDescription}>
                        {userAllergens.length > 0
                            ? `Avoiding: ${formatAllergenList(userAllergens)}`
                            : 'You have no allergens saved in your profile.'}
                    </Text>
                </View>

                <Switch
                    value={filtering}
                    onValueChange={toggleSafeOnly}
                    disabled={userAllergens.length === 0 || loading}
                    trackColor={{ true: Colours.primary, false: Colours.border }}
                    accessibilityLabel="Hide products with my allergens"
                />
            </View>

            <FeedbackMessage message={error} />

            {/* Search results. */}
            {loading ? (
                <ActivityIndicator
                    size="large"
                    color={Colours.primary}
                    style={styles.loading}
                />
            ) : submittedTerm && results.length === 0 && !error ? (
                <EmptyState
                    icon="search-outline"
                    title="No products found"
                    message={filtering
                        ? 'Try a different search, or turn off the allergy filter.'
                        : 'Try a different product name or brand.'}
                />
            ) : results.length > 0 ? (
                <>
                    <Text style={styles.resultCount}>
                        {totalCount.toLocaleString()} {totalCount === 1 ? 'product' : 'products'} found
                        {filtering ? ' without your allergens' : ''}
                    </Text>

                    {results.map(product => (
                        <ProductCard
                            key={product.barcode}
                            product={product}
                            userAllergens={userAllergens}
                            onPress={() => openProduct(product.barcode)}
                        />
                    ))}

                    {hasMore && (
                        <PrimaryButton
                            title="Load More"
                            onPress={loadMore}
                            loading={loadingMore}
                        />
                    )}
                </>
            ) : (
                <EmptyState
                    icon="nutrition-outline"
                    title="Search for a product"
                    message="Results are checked against your allergy profile."
                />
            )}

            {/* Food safety reminder. */}
            <Text style={styles.disclaimer}>
                Product information comes from Open Food Facts and may be incomplete.
                Always check the physical product packaging before consumption.
            </Text>

        </ScreenContainer>
    );
}
