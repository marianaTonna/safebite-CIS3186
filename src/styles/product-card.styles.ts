/**
 * Defines the appearance of product list items.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colours.background,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 12,
        marginBottom: 10,
        overflow: 'hidden',
    },

    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 12,
    },

    pressed: {
        backgroundColor: Colours.inputBackground,
    },

    image: {
        width: 64,
        height: 64,
        borderRadius: 8,
        backgroundColor: Colours.background,
    },

    imagePlaceholder: {
        backgroundColor: Colours.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },

    details: {
        flex: 1,
    },

    name: {
        fontSize: 15,
        fontWeight: '600',
        color: Colours.textPrimary,
    },

    brand: {
        fontSize: 13,
        color: Colours.textSecondary,
        marginTop: 2,
    },

    actionButton: {
        padding: 14,
    },
});
