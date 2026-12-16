/**
 * Home Screen
 *
 * The main screen of SafeBite. Shows the user's allergy profile, product
 * search, shortcuts to the shopping list, favourites and history, and the
 * products the user viewed most recently.
 */

import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Button, Card, Icon, Searchbar, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { useShoppingList } from '../hooks/useShoppingList';
import { useSubscription } from '../hooks/useSubscription';
import { styles } from '../styles/home.styles';
import { openProduct } from '../utils/navigation';
import { formatAllergenList } from '../utils/productSafety';

// Number of recent products shown on the home screen.
const RECENT_PRODUCT_COUNT = 3;

interface Shortcut {
    title: string;
    subtitle: string;
    icon: string;
    destination: Href;
}

export default function HomeScreen() {

    const router = useRouter();

    // Retrieve the user's profile and subscription.
    const { user, userProfile } = useAuth();
    const { isPremium } = useSubscription();
    const userAllergens = userProfile?.allergens ?? [];

    // Retrieve data for the shortcuts and recent products.
    const { items } = useShoppingList();
    const { products: favourites } = useSavedProducts('favourites');
    const { products: recentProducts } = useSavedProducts('history', RECENT_PRODUCT_COUNT);

    const [searchTerm, setSearchTerm] = useState('');

    // Greet the user by their first name.
    const fullName = userProfile?.fullName || user?.displayName || '';
    const firstName = fullName.split(' ')[0];
    const initial = (firstName.charAt(0) || 'U').toUpperCase();

    const itemsToBuy = items.filter(item => !item.checked).length;

    const shortcuts: Shortcut[] = [
        {
            title: 'Shopping List',
            subtitle: `${itemsToBuy} ${itemsToBuy === 1 ? 'item' : 'items'} to buy`,
            icon: 'cart-outline',
            destination: '/shopping-list'
        },
        {
            title: 'Favourites',
            subtitle: `${favourites.length} saved`,
            icon: 'heart-outline',
            destination: '/favourites'
        },
        {
            title: 'History',
            subtitle: 'Recently viewed',
            icon: 'history',
            destination: '/history'
        }
    ];

    /**
     * Opens the search screen with the entered term.
     */
    function handleSearch() {

        const term = searchTerm.trim();

        router.push(term
            ? { pathname: '/search', params: { q: term } }
            : '/search');
    }

    return (
        <ScreenContainer>

            {/* Greeting and profile shortcut. */}
            <View style={styles.header}>
                <View style={styles.greeting}>
                    <Text variant="bodyMedium" style={styles.greetingText}>
                        {firstName ? `Hi, ${firstName}` : 'Welcome'}
                    </Text>

                    <Text variant="headlineMedium" style={styles.title} accessibilityRole="header">
                        SafeBite{isPremium ? '+' : ''}
                    </Text>
                </View>

                <Pressable
                    onPress={() => router.push('/profile')}
                    accessibilityRole="button"
                    accessibilityLabel="My profile"
                >
                    <Avatar.Text size={44} label={initial} />
                </Pressable>
            </View>

            {/* Allergy profile summary. */}
            <Card
                mode="contained"
                style={styles.allergyCard}
                onPress={() => router.push('/allergies')}
                accessibilityRole="button"
                accessibilityLabel="Edit my allergies"
            >
                <View style={styles.cardRow}>
                <Icon source="shield-check-outline" size={26} />

                <View style={styles.allergyText}>
                    <Text variant="titleSmall" style={styles.allergyTitle}>
                        {userAllergens.length > 0
                            ? `Avoiding ${userAllergens.length} ${userAllergens.length === 1 ? 'allergen' : 'allergens'}`
                            : 'Set up your allergy profile'}
                    </Text>

                    <Text variant="bodySmall" style={styles.allergyList} numberOfLines={2}>
                        {userAllergens.length > 0
                            ? formatAllergenList(userAllergens)
                            : 'Tell us what to avoid to get personalised results.'}
                    </Text>
                </View>

                <Text variant="labelLarge" style={styles.linkText}>Edit ›</Text>
                </View>
            </Card>

            <Button mode="contained" icon="barcode-scan" onPress={() => router.push('/scan')} style={{ marginBottom: 16 }}>
                Scan Product
            </Button>

            {/* Product search. */}
            <Searchbar
                style={styles.searchBox}
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholder="Search for a product"
                onSubmitEditing={handleSearch}
                onIconPress={handleSearch}
                accessibilityLabel="Search for a product"
                maxLength={100}
            />

            {/* Shortcuts to the user's lists. */}
            <View style={styles.shortcuts}>
                {shortcuts.map(shortcut => (
                    <Card
                        key={shortcut.title}
                        mode="outlined"
                        style={styles.shortcut}
                        onPress={() => router.push(shortcut.destination)}
                        accessibilityRole="button"
                        accessibilityLabel={`${shortcut.title}, ${shortcut.subtitle}`}
                    >
                        <View style={styles.shortcutContent}>
                            <Icon source={shortcut.icon} size={26} />
                            <Text variant="labelLarge">{shortcut.title}</Text>
                            <Text variant="bodySmall">{shortcut.subtitle}</Text>
                        </View>
                    </Card>
                ))}
            </View>

            {/* SafeBite+ promotion for free users. */}
            {!isPremium && (
                <Button
                    mode="contained"
                    icon="star"
                    style={styles.premiumButton}
                    onPress={() => router.push('/subscription')}
                    accessibilityLabel="Learn about SafeBite+"
                >
                    Upgrade to SafeBite+
                </Button>
            )}

            {/* Recently viewed products. */}
            <View style={styles.sectionHeader}>
                <Text variant="titleSmall" style={styles.sectionTitle}>RECENTLY VIEWED</Text>

                {recentProducts.length > 0 && (
                    <Button
                        mode="text"
                        onPress={() => router.push('/history')}
                        accessibilityLabel="See all history"
                    >
                        See all
                    </Button>
                )}
            </View>

            {recentProducts.length === 0 ? (
                <Text variant="bodyMedium" style={styles.emptyText}>
                    Products you scan or search for will appear here.
                </Text>
            ) : (
                recentProducts.map(product => (
                    <ProductCard
                        key={product.barcode}
                        product={product}
                        userAllergens={userAllergens}
                        onPress={() => openProduct(product.barcode)}
                    />
                ))
            )}

        </ScreenContainer>
    );
}
