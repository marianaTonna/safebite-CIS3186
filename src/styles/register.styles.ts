/**
 * Registration Screen Styles
 *
 * Defines the visual appearance of the
 * SafeBite registration screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    brand: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colours.primary,
        textAlign: 'center',
        marginBottom: 30
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: Colours.textLabel
    },
    input: {
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: Colours.textPrimary,
        marginBottom: 18,
        backgroundColor: Colours.inputBackground
    }
});