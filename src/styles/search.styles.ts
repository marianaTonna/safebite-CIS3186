/**
 * Defines the appearance of the product search screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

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
        color: Colours.textPrimary,
    },

    filterDescription: {
        color: Colours.textSecondary,
        marginTop: 2,
    },

    resultCount: {
        color: Colours.textSecondary,
        marginBottom: 12,
    },

    loading: {
        marginVertical: 40,
    },

    disclaimer: {
        color: Colours.textSecondary,
        marginTop: 16,
        textAlign: 'center',
    },
    searchBox: {
        backgroundColor: Colours.primaryLight,
        marginBottom: 16,
    },
});
