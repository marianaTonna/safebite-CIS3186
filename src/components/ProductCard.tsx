import { VARIANT_LABEL } from '../constants/variants';
import type { CustomAllergen } from '../types/user';
/**
 * Displays a product in a list with its image, name, brand and
 * safety status. Supports an optional action button, e.g. remove.
 */

import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { Card, Icon, IconButton, Text } from 'react-native-paper';
import { Colours } from '../constants/colours';
import { styles } from '../styles/product-card.styles';
import { Product, SavedProduct } from '../types/product';
import { checkAllergens } from '../services/allergenService';
import SafetyBadge from './SafetyBadge';

interface ProductCardAction {
    icon: string;
    label: string;
    onPress: () => void;
    colour?: string;
}

interface ProductCardProps {
    product: Product | SavedProduct;
    userAllergens: string[];
    customAllergens?: CustomAllergen[];
    onPress: () => void;
    action?: ProductCardAction;
}

export default function ProductCard({ product, userAllergens, customAllergens, onPress, action }: ProductCardProps) {
    // Compare the product against the user's allergy profile.
    const safety = checkAllergens(product, userAllergens, customAllergens);

    return (
        <Card mode="outlined" style={styles.card}>
            <View style={styles.row}>
                {/* Opens the product. */}
                <Pressable
                    style={({ pressed }) => [styles.content, pressed && styles.pressed]}
                    onPress={onPress}
                    accessibilityRole="button"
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
                            <Icon source="food" size={26} />
                        </View>
                    )}

                    {/* Product details and safety status. */}
                    <View style={styles.details}>
                        <Text variant="titleSmall" style={styles.name} numberOfLines={2}>
                            {product.name}
                        </Text>

                        {product.brand ? (
                            <Text variant="bodySmall" style={styles.brand} numberOfLines={1}>
                                {product.brand}
                            </Text>
                        ) : null}

                        {product.variantId && (
                            <Text variant="bodySmall">{VARIANT_LABEL} {product.quantity}</Text>
                        )}
                        <SafetyBadge safety={safety} />
                    </View>
                </Pressable>

                {/* Optional action, e.g. remove from favourites. */}
                {!action && <Icon source="chevron-right" color={Colours.primary} size={22} />}
                {action && (
                    <IconButton
                        icon={action.icon}
                        iconColor={action.colour}
                        accessibilityLabel={action.label}
                        onPress={action.onPress}
                    />
                )}
            </View>
        </Card>
    );
}
