/**
 * Login Screen Styles
 *
 * Defines the visual appearance of the SafeBite login screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    // Main screen layout.
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center'
    },
    // SafeBite branding and screen headings.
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
        color: Colours.textLabel,
        marginBottom: 8
    },
    // Form labels and input fields.
    input: {
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: Colours.textPrimary,
        backgroundColor: Colours.inputBackground,
        marginBottom: 18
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
    // Validation and authentication errors.
    error: {
        color: Colours.error,
        fontSize: 14,
        marginBottom: 12
    },
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: 24,
        gap: 5
    },
    registerText: {
        color: Colours.textSecondary,
        fontSize: 14
    },
    // Registration navigation link.
    registerLink: {
        color: Colours.primary,
        fontSize: 14,
        fontWeight: '600'
    }
});