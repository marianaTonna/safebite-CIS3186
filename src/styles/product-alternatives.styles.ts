/**
 * Defines the appearance of the product alternatives screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colours.background,
    },

    productHeader: {
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colours.border,
        backgroundColor: Colours.surface,
        gap: 16,
        marginBottom: 20,
    },

    productImage: {
        width: '100%',
        height: 180,
        borderRadius: 12,
        backgroundColor: Colours.background,
        borderWidth: 1,
        borderColor: Colours.border,
    },

    imagePlaceholder: {
        backgroundColor: Colours.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },

    productDetails: {
        gap: 4,
    },

    productName: { fontWeight: '700', color: Colours.textPrimary },

    productBrand: {
        color: Colours.textSecondary,
        marginTop: 4,
    },

    barcode: {
        color: Colours.textSecondary,
        marginTop: 4,
    },

    actions: {
        flexDirection: 'column',
        gap: 10,
        marginBottom: 16,
    },

    sectionTitle: {
        color: Colours.textSecondary,
        marginTop: 8,
        marginBottom: 12,
    },

    hint: {
        color: Colours.textSecondary,
        marginBottom: 12,
    },

    alternativesLoading: {
        marginVertical: 32,
    },

    disclaimer: {
        color: Colours.textSecondary,
        marginTop: 16,
        textAlign: 'center',
    },
    actionButton: {
        minHeight: 44,
    },
});
