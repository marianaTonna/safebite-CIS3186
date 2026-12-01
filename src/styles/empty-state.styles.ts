/**
 * Defines the appearance of empty list messages.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    container: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 16,
        gap: 8,
    },

    title: {
        fontSize: 16,
        fontWeight: '600',
        color: Colours.textPrimary,
        textAlign: 'center',
    },

    message: {
        fontSize: 14,
        color: Colours.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
});
