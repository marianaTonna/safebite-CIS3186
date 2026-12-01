/**
 * Defines the appearance of the product search screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    searchRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },

    searchBox: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        paddingHorizontal: 12,
    },

    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 12,
        color: Colours.textPrimary,
    },

    searchButton: {
        backgroundColor: Colours.primary,
        borderRadius: 10,
        paddingHorizontal: 16,
        justifyContent: 'center',
    },

    searchButtonText: {
        color: Colours.textOnPrimary,
        fontSize: 15,
        fontWeight: '600',
    },

    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: Colours.primaryLight,
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
    },

    filterText: {
        flex: 1,
    },

    filterLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: Colours.textPrimary,
    },

    filterDescription: {
        fontSize: 13,
        color: Colours.textSecondary,
        marginTop: 2,
    },

    resultCount: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textSecondary,
        marginBottom: 12,
    },

    loading: {
        marginVertical: 40,
    },

    disclaimer: {
        fontSize: 13,
        color: Colours.textSecondary,
        lineHeight: 19,
        marginTop: 16,
        textAlign: 'center',
    },
});
