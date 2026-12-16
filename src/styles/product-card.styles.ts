/**
 * Defines the appearance of product list items.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 12,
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
        color: Colours.textPrimary,
    },

    brand: {
        color: Colours.textSecondary,
        marginTop: 2,
    },
    card: {
        marginBottom: 10,
        overflow: 'hidden',
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    pressed: {
        opacity: 0.7,
    },
});
