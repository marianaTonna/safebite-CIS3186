/**
 * Shopping List Screen
 *
 * Allows users to add items to their shopping list, tick off items they
 * have bought and remove items. The list is stored in Cloud Firestore.
 */

import BackLink from '@/components/BackLink';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Colours } from '../constants/colours';
import { useShoppingList } from '../hooks/useShoppingList';
import {
    addManualItem,
    clearCheckedItems,
    removeItem,
    setItemChecked
} from '../services/shoppingListService';
import { styles } from '../styles/shopping-list.styles';
import { ShoppingListItem } from '../types/product';
import { openProduct } from '../utils/navigation';

export default function ShoppingListScreen() {

    // Retrieve the shopping list in real time.
    const { items, loading, error: loadError } = useShoppingList();

    const [newItem, setNewItem] = useState('');
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');

    const remainingItems = items.filter(item => !item.checked);
    const checkedItems = items.filter(item => item.checked);

    /**
     * Adds the typed item to the shopping list.
     */
    async function handleAdd() {

        if (adding) {
            return;
        }

        setError('');
        setAdding(true);

        try {
            await addManualItem(newItem);
            setNewItem('');

        } catch (addError) {
            console.error('Adding shopping list item failed:', addError);
            setError(addError instanceof Error
                ? addError.message
                : 'Unable to add the item. Please try again.');

        } finally {
            setAdding(false);
        }
    }

    /**
     * Runs a shopping list update and displays an error if it fails.
     */
    async function runUpdate(update: () => Promise<void>) {

        setError('');

        try {
            await update();
        } catch (updateError) {
            console.error('Shopping list update failed:', updateError);
            setError('Unable to update your shopping list. Please try again.');
        }
    }

    /**
     * Displays a single shopping list item.
     */
    function renderItem(item: ShoppingListItem) {

        return (
            <View key={item.id} style={styles.item}>

                {/* Ticks the item off as bought. */}
                <Pressable
                    style={[styles.checkbox, item.checked && styles.checkedBox]}
                    onPress={() => runUpdate(() => setItemChecked(item.id, !item.checked))}
                    accessibilityRole="checkbox"
                    accessibilityLabel={item.name}
                    accessibilityState={{ checked: item.checked }}
                    hitSlop={8}
                >
                    {item.checked && <Text style={styles.checkmark}>✓</Text>}
                </Pressable>

                {item.imageUrl && (
                    <Image
                        source={{ uri: item.imageUrl }}
                        style={styles.itemImage}
                        contentFit="contain"
                        accessibilityIgnoresInvertColors
                    />
                )}

                {/* Products linked to Open Food Facts can be opened. */}
                <Pressable
                    style={styles.itemDetails}
                    onPress={item.barcode ? () => openProduct(item.barcode!) : undefined}
                    disabled={!item.barcode}
                    accessibilityRole={item.barcode ? 'button' : 'text'}
                >
                    <Text
                        style={[styles.itemName, item.checked && styles.itemNameChecked]}
                        numberOfLines={2}
                    >
                        {item.name}
                    </Text>

                    {item.brand && (
                        <Text style={styles.itemBrand} numberOfLines={1}>
                            {item.brand}
                        </Text>
                    )}
                </Pressable>

                {/* Removes the item from the list. */}
                <Pressable
                    onPress={() => runUpdate(() => removeItem(item.id))}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.name}`}
                    hitSlop={8}
                >
                    <Ionicons name="trash-outline" size={20} color={Colours.textSecondary} />
                </Pressable>
            </View>
        );
    }

    return (
        <ScreenContainer>

            <BackLink label="Back to Home" destination="/" />

            <ScreenHeader
                title="Shopping List"
                description="Add items, or add products from search and alternatives."
            />

            {/* Adds a new item. */}
            <View style={styles.addRow}>
                <TextInput
                    style={styles.addInput}
                    value={newItem}
                    onChangeText={setNewItem}
                    placeholder="Add an item, e.g. bread"
                    placeholderTextColor={Colours.textSecondary}
                    returnKeyType="done"
                    onSubmitEditing={handleAdd}
                    editable={!adding}
                    maxLength={100}
                    accessibilityLabel="New shopping list item"
                />

                <Pressable
                    style={[styles.addButton, (!newItem.trim() || adding) && styles.addButtonDisabled]}
                    onPress={handleAdd}
                    disabled={!newItem.trim() || adding}
                    accessibilityRole="button"
                    accessibilityLabel="Add item"
                >
                    <Ionicons name="add" size={24} color={Colours.textOnPrimary} />
                </Pressable>
            </View>

            <FeedbackMessage message={error || loadError} />

            {loading ? (
                <ActivityIndicator size="large" color={Colours.primary} style={styles.loading} />
            ) : items.length === 0 ? (
                <EmptyState
                    icon="cart-outline"
                    title="Your shopping list is empty"
                    message="Items you add will appear here."
                />
            ) : (
                <>
                    {/* Items still to buy. */}
                    <Text style={styles.sectionTitle}>
                        TO BUY ({remainingItems.length})
                    </Text>

                    {remainingItems.length === 0 ? (
                        <Text style={styles.allDone}>Everything has been bought.</Text>
                    ) : (
                        remainingItems.map(renderItem)
                    )}

                    {/* Items already bought. */}
                    {checkedItems.length > 0 && (
                        <>
                            <View style={styles.checkedHeader}>
                                <Text style={styles.sectionTitle}>
                                    BOUGHT ({checkedItems.length})
                                </Text>

                                <Pressable
                                    onPress={() => runUpdate(clearCheckedItems)}
                                    accessibilityRole="button"
                                    accessibilityLabel="Clear bought items"
                                >
                                    <Text style={styles.clearText}>Clear bought</Text>
                                </Pressable>
                            </View>

                            {checkedItems.map(renderItem)}
                        </>
                    )}
                </>
            )}

        </ScreenContainer>
    );
}
