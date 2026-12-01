/**
 * Home Screen
 *
 * The main screen of SafeBite. Shows the user's allergy profile, product
 * search, shortcuts to the shopping list, favourites and history, and the
 * products the user viewed most recently.
 */

import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import { Ionicons } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Colours } from '../constants/colours';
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
    icon: keyof typeof Ionicons.glyphMap;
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
            icon: 'time-outline',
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
                    <Text style={styles.greetingText}>
                        {firstName ? `Hi, ${firstName}` : 'Welcome'}
                    </Text>

                    <Text style={styles.title} accessibilityRole="header">
                        SafeBite{isPremium ? '+' : ''}
                    </Text>
                </View>

                <Pressable
                    style={styles.avatar}
                    onPress={() => router.push('/profile')}
                    accessibilityRole="button"
                    accessibilityLabel="My profile"
                >
                    <Text style={styles.avatarText}>{initial}</Text>
                </Pressable>
            </View>

            {/* Allergy profile summary. */}
            <Pressable
                style={styles.allergyCard}
                onPress={() => router.push('/allergies')}
                accessibilityRole="button"
                accessibilityLabel="Edit my allergies"
            >
                <Ionicons name="shield-checkmark-outline" size={26} color={Colours.primary} />

                <View style={styles.allergyText}>
                    <Text style={styles.allergyTitle}>
                        {userAllergens.length > 0
                            ? `Avoiding ${userAllergens.length} ${userAllergens.length === 1 ? 'allergen' : 'allergens'}`
                            : 'Set up your allergy profile'}
                    </Text>

                    <Text style={styles.allergyList} numberOfLines={2}>
                        {userAllergens.length > 0
                            ? formatAllergenList(userAllergens)
                            : 'Tell us what to avoid to get personalised results.'}
                    </Text>
                </View>

                <Text style={styles.linkText}>Edit ›</Text>
            </Pressable>

            {/* Product search. */}
            <View style={styles.searchBox}>
                <Ionicons name="search" size={20} color={Colours.textSecondary} />

                <TextInput
                    style={styles.searchInput}
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                    placeholder="Search for a product"
                    placeholderTextColor={Colours.textSecondary}
                    returnKeyType="search"
                    onSubmitEditing={handleSearch}
                    accessibilityLabel="Search for a product"
                    maxLength={100}
                />

                <Pressable
                    onPress={handleSearch}
                    accessibilityRole="button"
                    accessibilityLabel="Search"
                    hitSlop={8}
                >
                    <Ionicons name="arrow-forward-circle" size={28} color={Colours.primary} />
                </Pressable>
            </View>

            {/* Shortcuts to the user's lists. */}
            <View style={styles.shortcuts}>
                {shortcuts.map(shortcut => (
                    <Pressable
                        key={shortcut.title}
                        style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
                        onPress={() => router.push(shortcut.destination)}
                        accessibilityRole="button"
                        accessibilityLabel={`${shortcut.title}, ${shortcut.subtitle}`}
                    >
                        <Ionicons name={shortcut.icon} size={26} color={Colours.primary} />
                        <Text style={styles.shortcutTitle}>{shortcut.title}</Text>
                        <Text style={styles.shortcutSubtitle}>{shortcut.subtitle}</Text>
                    </Pressable>
                ))}
            </View>

            {/* SafeBite+ promotion for free users. */}
            {!isPremium && (
                <Pressable
                    style={styles.premiumCard}
                    onPress={() => router.push('/subscription')}
                    accessibilityRole="button"
                    accessibilityLabel="Learn about SafeBite+"
                >
                    <Ionicons name="star" size={22} color={Colours.textOnPrimary} />

                    <View style={styles.premiumText}>
                        <Text style={styles.premiumTitle}>Upgrade to SafeBite+</Text>
                        <Text style={styles.premiumSubtitle}>Unlock premium features.</Text>
                    </View>

                    <Ionicons name="chevron-forward" size={20} color={Colours.textOnPrimary} />
                </Pressable>
            )}

            {/* Recently viewed products. */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>RECENTLY VIEWED</Text>

                {recentProducts.length > 0 && (
                    <Pressable
                        onPress={() => router.push('/history')}
                        accessibilityRole="button"
                        accessibilityLabel="See all history"
                    >
                        <Text style={styles.linkText}>See all ›</Text>
                    </Pressable>
                )}
            </View>

            {recentProducts.length === 0 ? (
                <Text style={styles.emptyText}>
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
