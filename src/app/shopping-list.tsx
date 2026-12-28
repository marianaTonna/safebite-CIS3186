import { VARIANT_LABEL } from '../constants/variants';
/**
 * Shopping List Screen
 *
 * Allows users to add items to their shopping list, tick off items they
 * have bought and remove items. The list is stored in Cloud Firestore.
 */

import { ui } from '../styles/home.styles';
import {
    ProgressBar,
    ActivityIndicator,
    Button,
    Checkbox,
    IconButton,
    Text,
    TextInput,
} from 'react-native-paper';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useShoppingList } from '../hooks/useShoppingList';
import {
    addManualItem,
    clearCheckedItems,
    removeItem,
    setItemChecked,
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

    const remainingItems = items.filter((item) => !item.checked);
    const checkedItems = items.filter((item) => item.checked);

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
            setError(
                addError instanceof Error
                    ? addError.message
                    : 'Unable to add the item. Please try again.',
            );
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
                <Checkbox.Android
                    status={item.checked ? 'checked' : 'unchecked'}
                    onPress={() => runUpdate(() => setItemChecked(item.id, !item.checked))}
                    accessibilityLabel={item.name}
                />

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
                    onPress={item.barcode ? () => openProduct(item.barcode!, item.variantId) : undefined}
                    disabled={!item.barcode}
                    accessibilityRole={item.barcode ? 'button' : 'text'}
                >
                    <Text
                        variant="bodyLarge"
                        style={[styles.itemName, item.checked && styles.itemNameChecked]}
                        numberOfLines={2}
                    >
                        {item.name}
                    </Text>

                    {item.variantId && <Text variant="bodySmall">{VARIANT_LABEL} {item.quantity}</Text>}
                    {item.brand && (
                        <Text variant="bodySmall" style={styles.itemBrand} numberOfLines={1}>
                            {item.brand}
                        </Text>
                    )}
                </Pressable>

                {/* Removes the item from the list. */}
                <IconButton
                    icon="trash-can-outline"
                    onPress={() => runUpdate(() => removeItem(item.id))}
                    accessibilityLabel={`Remove ${item.name}`}
                />
            </View>
        );
    }

    return (
        <ScreenContainer>
            <View style={ui.row}>
                <View style={ui.grow}>
                    <ScreenHeader title="Shopping list" />
                </View>
                <Text style={ui.tag}>
                    {checkedItems.length} of {items.length} done
                </Text>
            </View>
            <View style={[ui.panel, { marginBottom: 16 }]}>
                <Text>
                    Shopping progress{' '}
                    {Math.round((100 * checkedItems.length) / (items.length || 1))}%
                </Text>
                <ProgressBar
                    style={{ height: 10, borderRadius: 8 }}
                    progress={checkedItems.length / (items.length || 1)}
                />
            </View>
            <View style={styles.addRow}>
                <TextInput
                    mode="outlined"
                    style={styles.addInput}
                    value={newItem}
                    onChangeText={setNewItem}
                    placeholder="Add an item, e.g. bread"
                    returnKeyType="done"
                    onSubmitEditing={handleAdd}
                    editable={!adding}
                    maxLength={100}
                    accessibilityLabel="New shopping list item"
                />

                <IconButton
                    icon="plus"
                    mode="contained"
                    onPress={handleAdd}
                    disabled={!newItem.trim() || adding}
                    accessibilityLabel="Add item"
                />
            </View>

            <FeedbackMessage message={error || loadError} />

            {loading ? (
                <ActivityIndicator size="large" style={styles.loading} />
            ) : items.length === 0 ? (
                <EmptyState
                    icon="cart-outline"
                    title="Your shopping list is empty"
                    message="Items you add will appear here."
                />
            ) : (
                <>
                    {/* Items still to buy. */}
                    <Text variant="titleSmall" style={styles.sectionTitle}>
                        TO BUY ({remainingItems.length})
                    </Text>

                    {remainingItems.length === 0 ? (
                        <Text variant="bodyMedium" style={styles.allDone}>
                            Everything has been bought.
                        </Text>
                    ) : (
                        remainingItems.map(renderItem)
                    )}

                    {/* Items already bought. */}
                    {checkedItems.length > 0 && (
                        <>
                            <View style={styles.checkedHeader}>
                                <Text variant="titleSmall" style={styles.sectionTitle}>
                                    BOUGHT ({checkedItems.length})
                                </Text>

                                <Button
                                    mode="text"
                                    onPress={() => runUpdate(clearCheckedItems)}
                                    accessibilityLabel="Clear bought items"
                                >
                                    Clear bought
                                </Button>
                            </View>

                            {checkedItems.map(renderItem)}
                        </>
                    )}
                </>
            )}
        </ScreenContainer>
    );
}
