import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Icon, Text, useTheme } from 'react-native-paper';

import BackLink from '@/components/BackLink';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import VerdictBanner from '@/components/VerdictBanner';
import { Allergen } from '../constants/allergens';
import { useAuth } from '../context/AuthContext';
import { checkAllergens } from '../services/allergenService';
import { LookupResult, lookupProduct } from '../services/scannerProductService';
import { styles } from '../styles/product.styles';

export default function ProductScreen() {

    const { barcode } = useLocalSearchParams<{ barcode: string }>();
    const router = useRouter();
    const theme = useTheme();
    const { userProfile } = useAuth();

    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<LookupResult | null>(null);
    const [showOriginal, setShowOriginal] = useState(false);

    const loadProduct = async () => {
        setLoading(true);
        const lookup = await lookupProduct(barcode);
        setResult(lookup);
        setLoading(false);
    };

    useEffect(() => {
        loadProduct();
    }, [barcode]);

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
                <PrimaryButton title="Try Again" onPress={loadProduct} />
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
                <PrimaryButton title="Scan Another Product" onPress={() => router.back()} />
            </ScreenContainer>
        );
    }

    const product = result.product;
    const userAllergens = userProfile?.allergens ?? [];
    const check = checkAllergens(product, userAllergens);
    const translated = product.translatedFrom !== '';
    const ingredientsShown = translated && showOriginal ? product.originalIngredients : product.ingredients;

    return (
        <ScreenContainer contentContainerStyle={styles.content}>

            <BackLink label="Back to Scanner" destination="/scan" />

            <Card mode="outlined" style={styles.card}>
                <Card.Content style={styles.productRow}>
                    {product.imageUrl !== '' ? (
                        <Image
                            source={product.imageUrl}
                            style={styles.image}
                            contentFit="contain"
                            accessibilityLabel={`Photo of ${product.name}`}
                        />
                    ) : (
                        <View style={[styles.image, styles.noImage, { backgroundColor: theme.colors.surfaceVariant }]}>
                            <Icon source="image-off-outline" size={32} color={theme.colors.onSurfaceVariant} />
                        </View>
                    )}

                    <View style={styles.productText}>
                        <Text variant="titleLarge" accessibilityRole="header">
                            {product.name}
                        </Text>
                        {(product.brand !== '' || product.quantity !== '') && (
                            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                                {[product.brand, product.quantity].filter(text => text !== '').join(' · ')}
                            </Text>
                        )}
                        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                            {product.barcode}
                        </Text>
                    </View>
                </Card.Content>
            </Card>

            {userAllergens.length === 0 && (
                <View style={[styles.infoBox, { backgroundColor: theme.colors.secondaryContainer }]}>
                    <Icon source="information-outline" size={24} color={theme.colors.onSecondaryContainer} />
                    <Text variant="bodySmall" style={[styles.infoText, { color: theme.colors.onSecondaryContainer }]}>
                        You haven't added any allergies to your profile yet, so there's nothing to check against.
                    </Text>
                </View>
            )}

            <VerdictBanner result={check} />

            <AllergenChips title="Contains (your allergens)" allergens={check.contains} />
            <AllergenChips title="May contain (your allergens)" allergens={check.mayContain} />
            <AllergenChips title="Other allergens listed" allergens={check.otherAllergens} />

            <Card mode="outlined" style={styles.card}>
                <Card.Content>
                    <Text variant="titleMedium" style={styles.sectionTitle}>
                        {translated && !showOriginal
                            ? `Ingredients (translated from ${product.translatedFrom})`
                            : 'Ingredients'}
                    </Text>

                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                        {ingredientsShown !== '' ? ingredientsShown : 'No ingredient list available for this product.'}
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
            </Card>

            <View style={[styles.infoBox, { backgroundColor: theme.colors.secondaryContainer }]}>
                <Icon source="information-outline" size={24} color={theme.colors.onSecondaryContainer} />
                <Text variant="bodySmall" style={[styles.infoText, { color: theme.colors.onSecondaryContainer }]}>
                    Product data comes from Open Food Facts, a community database, and may be out of date.
                    Always check the packaging. SafeBite does not replace medical advice.
                </Text>
            </View>

            <PrimaryButton title="Scan Another Product" onPress={() => router.back()} />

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
                {allergens.map(allergen => (
                    <Chip key={allergen.id} mode="outlined">
                        {allergen.label}
                    </Chip>
                ))}
            </View>
        </View>
    );
}
