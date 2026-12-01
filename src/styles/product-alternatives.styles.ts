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
        flexDirection: 'row',
        gap: 16,
        marginBottom: 20,
    },

    productImage: {
        width: 110,
        height: 110,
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
        flex: 1,
    },

    productName: {
        fontSize: 20,
        fontWeight: '700',
        color: Colours.textPrimary,
    },

    productBrand: {
        fontSize: 15,
        color: Colours.textSecondary,
        marginTop: 4,
    },

    barcode: {
        fontSize: 12,
        color: Colours.textSecondary,
        marginTop: 4,
    },

    actions: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },

    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: Colours.primary,
        borderRadius: 10,
        paddingVertical: 12,
    },

    actionButtonActive: {
        backgroundColor: Colours.primaryLight,
    },

    actionText: {
        fontSize: 15,
        fontWeight: '600',
        color: Colours.primary,
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textSecondary,
        marginTop: 8,
        marginBottom: 12,
    },

    hint: {
        fontSize: 14,
        color: Colours.textSecondary,
        marginBottom: 12,
    },

    alternativesLoading: {
        marginVertical: 32,
    },

    disclaimer: {
        fontSize: 13,
        color: Colours.textSecondary,
        lineHeight: 19,
        marginTop: 16,
        textAlign: 'center',
    },
});
