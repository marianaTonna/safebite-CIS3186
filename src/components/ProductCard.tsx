/**
 * Displays a product in a list with its image, name, brand and
 * safety status. Supports an optional action button, e.g. remove.
 */

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { Colours } from '../constants/colours';
import { styles } from '../styles/product-card.styles';
import { Product, SavedProduct } from '../types/product';
import { getProductSafety } from '../utils/productSafety';
import SafetyBadge from './SafetyBadge';

interface ProductCardAction {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
    colour?: string;
}

interface ProductCardProps {
    product: Product | SavedProduct;
    userAllergens: string[];
    onPress: () => void;
    action?: ProductCardAction;
}

export default function ProductCard({
    product,
    userAllergens,
    onPress,
    action
}: ProductCardProps) {

    // Compare the product against the user's allergy profile.
    const safety = getProductSafety(product, userAllergens);

    return (
        <View style={styles.card}>

            {/* Opens the product. */}
            <Pressable
                style={({ pressed }) => [styles.content, pressed && styles.pressed]}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={`${product.name}${product.brand ? `, ${product.brand}` : ''}`}
            >
                {/* Product image or placeholder. */}
                {product.imageUrl ? (
                    <Image
                        source={{ uri: product.imageUrl }}
                        style={styles.image}
                        contentFit="contain"
                        accessibilityIgnoresInvertColors
                    />
                ) : (
                    <View style={[styles.image, styles.imagePlaceholder]}>
                        <Ionicons
                            name="fast-food-outline"
                            size={26}
                            color={Colours.textSecondary}
                        />
                    </View>
                )}

                {/* Product details and safety status. */}
                <View style={styles.details}>
                    <Text style={styles.name} numberOfLines={2}>
                        {product.name}
                    </Text>

                    {product.brand ? (
                        <Text style={styles.brand} numberOfLines={1}>
                            {product.brand}
                        </Text>
                    ) : null}

                    <SafetyBadge safety={safety} />
                </View>
            </Pressable>

            {/* Optional action, e.g. remove from favourites. */}
            {action && (
                <Pressable
                    style={styles.actionButton}
                    onPress={action.onPress}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    hitSlop={8}
                >
                    <Ionicons
                        name={action.icon}
                        size={22}
                        color={action.colour ?? Colours.textSecondary}
                    />
                </Pressable>
            )}
        </View>
    );
}
