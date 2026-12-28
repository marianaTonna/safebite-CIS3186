import { useHousehold } from '../hooks/useHousehold';
import { productKey } from '../utils/barcode';
/**
 * Home Screen
 *
 * The main screen of SafeBite. Shows the user's allergy profile, product
 * search, shortcuts to the shopping list, favourites and history, and the
 * products the user viewed most recently.
 */

import ProductCard from '@/components/ProductCard';
import ScreenContainer from '@/components/ScreenContainer';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Button, IconButton, Icon, Searchbar, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { useShoppingList } from '../hooks/useShoppingList';
import { useSubscription } from '../hooks/useSubscription';
import { Colours as c } from '../constants/colours';
import { ui } from '../styles/home.styles';
import { openProduct } from '../utils/navigation';
import { formatAllergenList } from '../services/allergenService';

// Number of recent products shown on the home screen.
const RECENT_PRODUCT_COUNT = 3;

export default function HomeScreen() {
    const router = useRouter();

    // Retrieve the user's profile and subscription.
    const { user, userProfile, setupUid, setSetupUid } = useAuth();
    useEffect(() => {
        if (!setupUid || setupUid !== user?.uid || !userProfile) return;
        const frame = requestAnimationFrame(() => {
            router.push({ pathname: '/allergies', params: { setup: '1' } });
            setSetupUid(null);
        });
        return () => cancelAnimationFrame(frame);
    }, [setupUid, user, userProfile, router, setSetupUid]);
    const { isPremium } = useSubscription();
    const group = useHousehold();
    const userAllergens = group.allergens;
    const labels = [
        ...userAllergens.map(id => formatAllergenList([id])),
        ...group.customAllergens.map(item => item.name)
    ];

    // Retrieve data for the shortcuts and recent products.
    const { items } = useShoppingList();
    const { products: favourites } = useSavedProducts('favourites');
    const { products: recentProducts } = useSavedProducts('history', RECENT_PRODUCT_COUNT);

    const [searchTerm, setSearchTerm] = useState('');

    // Greet the user by their first name.
    const fullName = userProfile?.fullName || user?.displayName || '';
    const firstName = fullName.split(' ')[0];
    const initial = (firstName.charAt(0) || 'U').toUpperCase();

    const itemsToBuy = items.filter((item) => !item.checked).length;

    function handleSearch() {
        const term = searchTerm.trim();

        router.push(term ? { pathname: '/search', params: { q: term } } : '/search');
    }

    const hour = new Date().getHours();
    return (
        <ScreenContainer contentContainerStyle={ui.stack}>
            <View style={ui.row}>
                <Pressable onPress={() => router.navigate('/profile')} style={[ui.row, ui.grow]}>
                    <Avatar.Text size={44} label={initial} />
                    <View style={ui.grow}>
                        <Text>
                            Good {hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'},
                        </Text>
                        <Text variant="titleLarge" style={ui.bold}>
                            {fullName || 'there'}
                        </Text>
                    </View>
                </Pressable>
                <IconButton
                    style={ui.round}
                    icon="heart-outline"
                    accessibilityLabel={'Favourites, ' + favourites.length + ' saved'}
                    onPress={() => router.push('/favourites')}
                />
                <IconButton
                    style={ui.round}
                    icon="history"
                    accessibilityLabel="History"
                    onPress={() => router.push('/history')}
                />
            </View>
            <Searchbar
                style={ui.search}
                value={searchTerm}
                placeholder="Search products or brands"
                onChangeText={setSearchTerm}
                onSubmitEditing={handleSearch}
                onIconPress={handleSearch}
                right={() => (
                    <IconButton
                        icon="tune"
                        accessibilityLabel="Search filters"
                        onPress={handleSearch}
                    />
                )}
            />
            <View style={[ui.hero, ui.row]}>
                <View style={[ui.grow, { gap: 8 }]}>
                    <Text variant="titleLarge" style={[ui.white, ui.bold]}>
                        Check a product now
                    </Text>
                    <Text style={ui.white}>
                        Point your camera at a barcode to check for allergens.
                    </Text>
                    <Button
                        icon="barcode-scan"
                        mode="contained"
                        buttonColor={c.primaryLight}
                        textColor={c.textPrimary}
                        style={{ alignSelf: 'flex-start' }}
                        onPress={() => router.push('/scan')}
                    >
                        Scan barcode
                    </Button>
                </View>
                <View style={{ backgroundColor: c.secondary, borderRadius: 24, padding: 14 }}>
                    <Icon source="qrcode-scan" color={c.surface} size={36} />
                </View>
            </View>
            <Pressable style={ui.panel} onPress={() => router.push('/household')}>
                <View style={ui.row}>
                    <Text style={[ui.grow, ui.bold]} variant="titleMedium">
                        Checking for {group.people.map(p => p.name).join(', ')}
                    </Text>
                    <Text>Edit ({labels.length})</Text>
                </View>
                <View style={ui.wrap}>
                    {labels.length ? (
                        labels.map((label, index) => (
                            <Text key={index} style={ui.tag}>
                                {label}
                            </Text>
                        ))
                    ) : (
                        <Text>Select your allergens</Text>
                    )}
                </View>
            </Pressable>
            <View style={ui.row}>
                {[false, true].map((plus) => (
                    <Pressable
                        key={String(plus)}
                        onPress={() => router.navigate(plus ? '/subscription' : '/shopping-list')}
                        style={[
                            ui.panel,
                            ui.row,
                            ui.grow,
                            { padding: 12, backgroundColor: plus ? c.blush : c.wash },
                        ]}
                    >
                        <Icon source={plus ? 'seal' : 'basket-outline'} size={24} />
                        <View style={ui.grow}>
                            <Text style={ui.bold}>{plus ? 'SafeBite+' : 'Shopping list'}</Text>
                            <Text variant="labelMedium">
                                {plus
                                    ? isPremium
                                        ? 'Active'
                                        : '\u20ac3.99/month'
                                    : itemsToBuy + ' of ' + items.length + ' left'}
                            </Text>
                        </View>
                    </Pressable>
                ))}
            </View>
            <View style={ui.row}>
                <Text style={[ui.grow, ui.bold]} variant="titleMedium">
                    Recently viewed
                </Text>
                <Button onPress={() => router.push('/history')}>View all</Button>
            </View>
            <View>
                {recentProducts.map((product) => (
                    <ProductCard
                        key={productKey(product)}
                        product={product}
                        group={group}
                        onPress={() => openProduct(product.barcode, product.variantId)}
                    />
                ))}
                {!recentProducts.length && (
                    <Text style={ui.center}>Products you open will appear here.</Text>
                )}
            </View>
            <Text variant="bodySmall" style={ui.center}>
                Always check the original packaging. SafeBite cannot guarantee a product is
                allergen-free.
            </Text>
        </ScreenContainer>
    );
}
