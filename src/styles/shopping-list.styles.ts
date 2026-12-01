/**
 * Defines the appearance of the shopping list screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    addRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },

    addInput: {
        flex: 1,
        fontSize: 16,
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        color: Colours.textPrimary,
    },

    addButton: {
        width: 50,
        backgroundColor: Colours.primary,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },

    addButtonDisabled: {
        opacity: 0.6,
    },

    loading: {
        marginVertical: 40,
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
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

    clearText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.primary,
    },

    allDone: {
        fontSize: 14,
        color: Colours.textSecondary,
        marginBottom: 12,
    },

    item: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        padding: 12,
        marginBottom: 8,
    },

    checkbox: {
        width: 24,
        height: 24,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },

    checkedBox: {
        backgroundColor: Colours.primary,
        borderColor: Colours.primary,
    },

    checkmark: {
        color: Colours.textOnPrimary,
        fontSize: 16,
        fontWeight: 'bold',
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
        fontSize: 15,
        color: Colours.textPrimary,
    },

    itemNameChecked: {
        color: Colours.textSecondary,
        textDecorationLine: 'line-through',
    },

    itemBrand: {
        fontSize: 13,
        color: Colours.textSecondary,
        marginTop: 2,
    },
});
