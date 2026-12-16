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
        flexShrink: 1,
    },
});
