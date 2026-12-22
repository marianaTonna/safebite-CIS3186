/**
 * Defines the appearance of the shopping list screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    loading: {
        marginVertical: 40,
    },

    sectionTitle: {
        color: Colours.textSecondary,
        marginTop: 8,
        marginBottom: 12,
    },

    checkedHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
    },

    allDone: {
        color: Colours.textSecondary,
        marginBottom: 12,
    },

    item: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1,
        borderColor: Colours.border,
        backgroundColor: Colours.surface,
        borderRadius: 16,
        padding: 6,
        marginBottom: 8,
    },

    itemImage: {
        width: 40,
        height: 40,
        borderRadius: 6,
    },

    itemDetails: {
        flex: 1,
    },

    itemName: {
        color: Colours.textPrimary,
    },

    itemNameChecked: {
        color: Colours.textSecondary,
        textDecorationLine: 'line-through',
    },

    itemBrand: {
        color: Colours.textSecondary,
        marginTop: 2,
    },
    addRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },

    addInput: {
        flex: 1,
    },
});
