/**
 * Registration Screen Styles
 *
 * Defines the visual appearance of the
 * SafeBite registration screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center'
    },
    brand: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colours.primary,
        textAlign: 'center',
        marginBottom: 30
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: Colours.textPrimary,
        marginBottom: 8
    },
    subtitle: {
        fontSize: 15,
        color: Colours.textSecondary,
        marginBottom: 28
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
    },
    button: {
        backgroundColor: Colours.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 12
    },
    buttonDisabled: {
        opacity: 0.6
    },
    buttonText: {
        color: Colours.textOnPrimary,
        fontSize: 16,
        fontWeight: '600'
    },
    error: {
        color: Colours.error,
        fontSize: 14,
        marginBottom: 12
    }
});