/**
 * Defines the appearance of the product safety badge.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
        marginTop: 6,
        maxWidth: '100%',
    },

    text: {
        fontSize: 12,
        fontWeight: '600',
        flexShrink: 1,
    },
});
