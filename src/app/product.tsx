import { useHousehold } from '../hooks/useHousehold';
import { ui } from '../styles/home.styles';
import {
    IconButton,
    List,
    ActivityIndicator,
    Button,
    Card,
    Chip,
    Icon,
    Text,
    useTheme,
} from 'react-native-paper';
import { useIsFavourite } from '../hooks/useSavedProducts';
import { addFavourite, removeFavourite, addToHistory } from '../services/savedProductsService';
import { addProductToList } from '../services/shoppingListService';
import { openProduct } from '../utils/navigation';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import BackLink from '@/components/BackLink';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import VerdictBanner from '@/components/VerdictBanner';
import { Allergen } from '../constants/allergens';
import { checkHousehold } from '../services/householdService';
import { describeSafety } from '../services/allergenService';
import { lookupProduct } from '../services/productService';
import { getSelectedProduct, scanProducts, ScanResult } from '../services/variantService';
import { VARIANT_LABEL } from '../constants/variants';
import { productKey } from '../utils/barcode';
import { styles } from '../styles/product.styles';

type ProductParams = { barcode: string; source?: string; variantId?: string };

export default function ProductScreen() {
    const params = useLocalSearchParams<ProductParams>();
    // A different route must not briefly show the previous product or its verdict.
    return <ProductDetails key={JSON.stringify([params.barcode, params.variantId, params.source])} {...params} />;
}

function ProductDetails({ barcode, source, variantId }: ProductParams) {
    const router = useRouter();
    const theme = useTheme();
    const group = useHousehold();

    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);
    async function save(action: () => Promise<string>) {
        setSaving(true);
        try {
            setMessage(await action());
        } catch {
            setMessage('Could not save your changes. Please try again.');
        } finally {
            setSaving(false);
        }
    }
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<ScanResult | null>(null);
    const key = result?.status === 'found' ? productKey(result.product) : '';
    const favourite = useIsFavourite(key);
    const [showOriginal, setShowOriginal] = useState(false);

    const [attempt, retry] = useState(0);
    useEffect(() => {
        let current = true;
        // Saved items and alternatives already identify a product. Only fresh scans need a picker.
        async function load(): Promise<ScanResult> {
            if (variantId) {
                const product = await getSelectedProduct(barcode, variantId);
                return product ? { status: 'found', product } : { status: 'not-found' };
            }
            return source === 'alternatives' ? lookupProduct(barcode) : scanProducts(barcode);
        }
        load().catch(() => ({ status: 'error' } as const)).then(lookup => {
            if (!current) return;
            setResult(lookup);
            setLoading(false);
        });
        return () => {
            current = false;
        };
    }, [barcode, variantId, source, attempt]);

    // Opening the picker or declining its suggestions must not create history entries.
    useEffect(() => {
        if (result?.status === 'found') {
            void addToHistory(result.product).catch(() => setMessage('Unable to save scan history.'));
        }
    }, [result]);

    if (loading || result === null) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" />
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    Looking up product...
                </Text>
            </View>
        );
    }

    if (result.status === 'error') {
        return (
            <ScreenContainer>
                <BackLink label="Back to Scanner" destination="/scan" />
                <ScreenHeader
                    title="Something went wrong"
                    description="Couldn't reach the product database. Check your internet connection and try again."
                />
                <PrimaryButton
                    title="Try Again"
                    onPress={() => {
                        setLoading(true);
                        retry((n) => n + 1);
                    }}
                />
            </ScreenContainer>
        );
    }

    if (result.status === 'not-found') {
        return (
            <ScreenContainer>
                <BackLink label="Back to Scanner" destination="/scan" />
                <ScreenHeader
                    title="Product not found"
                    description={`We couldn't find barcode ${barcode} in the product database. Check the ingredients on the packaging before eating it.`}
                />
                <PrimaryButton
                    title="Scan Another Product"
                    onPress={() => router.navigate('/scan')}
                />
            </ScreenContainer>
        );
    }

    if (result.status === 'choose') {
        return (
            <ScreenContainer>
                <BackLink label="Back to Scanner" destination="/scan" />
                <ScreenHeader
                    title="Which product do you have?"
                    description="Compare the name, brand and quantity. Always check the packaging."
                />
                {result.incomplete && (
                    <View style={styles.chipSection}>
                        <Text accessibilityRole="alert">
                            Some product information could not be loaded. This list may be incomplete.
                        </Text>
                        <Button onPress={() => { setLoading(true); retry(n => n + 1); }}>Try again</Button>
                    </View>
                )}
                {result.products.map(item => (
                    <Card
                        mode="outlined"
                        style={styles.card}
                        key={productKey(item)}
                        onPress={() => setResult({ status: 'found', product: item })}
                    >
                        <Card.Content style={ui.row}>
                            {item.imageUrl ? (
                                <Image source={item.imageUrl} style={styles.thumbnail} contentFit="contain" />
                            ) : <Icon source="image-off-outline" size={40} />}
                            <View style={ui.grow}>
                                <Text variant="titleMedium">{item.name}</Text>
                                <Text>{item.brand || 'Brand unknown'} · {item.quantity || 'Quantity unknown'}</Text>
                                <Text variant="labelMedium">
                                    {item.variantId ? VARIANT_LABEL : 'Open Food Facts'}
                                </Text>
                            </View>
                        </Card.Content>
                    </Card>
                ))}
                <Button mode="outlined" onPress={() => router.navigate('/scan')}>None of these</Button>
            </ScreenContainer>
        );
    }

    const product = result.product;
    const userAllergens = group.allergens;
    const { overall: check, results } = checkHousehold(product, group);
    const translated = product.translatedFrom !== '';
    const ingredientsShown =
        translated && showOriginal ? product.originalIngredients : product.ingredients;

    return (
        <ScreenContainer contentContainerStyle={styles.content}>
            <View style={ui.row}>
                <IconButton
                    icon="arrow-left"
                    accessibilityLabel="Back"
                    onPress={() => router.back()}
                />
                <Text variant="titleMedium" style={[ui.grow, ui.center]}>
                    Product details
                </Text>
                <IconButton
                    icon={favourite ? 'heart' : 'heart-outline'}
                    accessibilityLabel={favourite ? 'Remove favourite' : 'Add favourite'}
                    disabled={saving}
                    onPress={() =>
                        save(async () => {
                            if (favourite) await removeFavourite(key);
                            else await addFavourite(product);
                            return favourite ? 'Removed from favourites' : 'Added to favourites';
                        })
                    }
                />
            </View>
            {message && <Text accessibilityLiveRegion="polite">{message}</Text>}
            <Card mode="outlined" style={styles.card}>
                <Card.Content style={styles.productRow}>
                    {product.imageUrl ? (
                        <Image
                            source={product.imageUrl}
                            style={styles.image}
                            contentFit="contain"
                            accessibilityLabel={`Photo of ${product.name}`}
                        />
                    ) : (
                        <View
                            style={[
                                styles.image,
                                styles.noImage,
                                { backgroundColor: theme.colors.surfaceVariant },
                            ]}
                        >
                            <Icon
                                source="image-off-outline"
                                size={32}
                                color={theme.colors.onSurfaceVariant}
                            />
                        </View>
                    )}

                    <View style={styles.productText}>
                        <Text variant="titleLarge" accessibilityRole="header">
                            {product.name}
                        </Text>
                        {product.variantId && <Text variant="labelLarge">{VARIANT_LABEL}</Text>}
                        {(product.brand !== '' || product.quantity !== '') && (
                            <Text
                                variant="bodyMedium"
                                style={{ color: theme.colors.onSurfaceVariant }}
                            >
                                {[product.brand, product.quantity]
                                    .filter((text) => text !== '')
                                    .join(' · ')}
                            </Text>
                        )}
                        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                            {product.barcode}
                        </Text>
                    </View>
                </Card.Content>
            </Card>

            {!userAllergens.length && !group.customAllergens.length && (
                <View
                    style={[styles.infoBox, { backgroundColor: theme.colors.secondaryContainer }]}
                >
                    <Icon
                        source="information-outline"
                        size={24}
                        color={theme.colors.onSecondaryContainer}
                    />
                    <Text
                        variant="bodySmall"
                        style={[styles.infoText, { color: theme.colors.onSecondaryContainer }]}
                    >
                        Add allergies to the selected profiles to check this product.
                    </Text>
                </View>
            )}

            <VerdictBanner result={check} />
            {results.map(({ person, result }) => (
                <View key={person.id} style={styles.chipSection}>
                    <Text variant="titleSmall">{person.name}</Text>
                    <Text>{person.allergens.length || person.customAllergens.length
                        ? describeSafety(result)
                        : 'No allergies configured. Check the packaging.'}</Text>
                </View>
            ))}

            <AllergenChips title="Contains (selected profiles)" allergens={check.contains} />
            <AllergenChips title="May contain (selected profiles)" allergens={check.mayContain} />
            <AllergenChips title="Other allergens listed" allergens={check.otherAllergens} />

            <View style={[ui.stack, { marginBottom: 16 }]}>
                <Button
                    mode="contained"
                    icon="swap-horizontal"
                    onPress={() =>
                        source === 'alternatives' ? router.back() : openProduct(product.barcode, product.variantId)
                    }
                >
                    Explore alternatives
                </Button>
                <Button
                    mode="outlined"
                    icon="cart-plus"
                    disabled={saving}
                    onPress={() =>
                        save(async () =>
                            (await addProductToList(product))
                                ? 'Added to shopping list'
                                : 'Already on shopping list',
                        )
                    }
                >
                    Add to shopping list
                </Button>
            </View>
            <Card mode="outlined" style={styles.card}>
                <List.Accordion
                    title={
                        translated && !showOriginal
                            ? 'Ingredients translated from ' + product.translatedFrom
                            : 'Ingredients list'
                    }
                >
                    <Card.Content>
                        <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                            {ingredientsShown !== ''
                                ? ingredientsShown
                                : 'No ingredient list available for this product.'}
                        </Text>

                        {translated && (
                            <Button
                                mode="text"
                                onPress={() => setShowOriginal(!showOriginal)}
                                style={styles.toggleButton}
                            >
                                {showOriginal ? 'Show English' : 'Show original label text'}
                            </Button>
                        )}
                    </Card.Content>
                </List.Accordion>
            </Card>

            <View style={[styles.infoBox, { backgroundColor: theme.colors.secondaryContainer }]}>
                <Icon
                    source="information-outline"
                    size={24}
                    color={theme.colors.onSecondaryContainer}
                />
                <Text
                    variant="bodySmall"
                    style={[styles.infoText, { color: theme.colors.onSecondaryContainer }]}
                >
                    Product data comes from Open Food Facts, a community database, and may be out of
                    date. Always check the packaging. SafeBite does not replace medical advice.
                </Text>
            </View>

            <PrimaryButton title="Scan Another Product" onPress={() => router.navigate('/scan')} />
        </ScreenContainer>
    );
}

function AllergenChips({ title, allergens }: { title: string; allergens: Allergen[] }) {
    if (allergens.length === 0) {
        return null;
    }

    return (
        <View style={styles.chipSection}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
                {title}
            </Text>
            <View style={styles.chips}>
                {allergens.map((allergen) => (
                    <Chip key={allergen.id} mode="outlined">
                        {allergen.label}
                    </Chip>
                ))}
            </View>
        </View>
    );
}
