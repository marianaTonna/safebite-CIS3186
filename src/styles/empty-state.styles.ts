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
        color: Colours.textPrimary,
        textAlign: 'center',
    },

    message: {
        color: Colours.textSecondary,
        textAlign: 'center',
    },
});
