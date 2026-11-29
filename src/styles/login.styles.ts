/**
 * Login Screen Styles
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
    },

    // Positions the password recovery link.
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: 16,
    },

    // Styles the password recovery link.
    forgotPasswordText: {
        color: Colours.primary,
        fontSize: 14,
        fontWeight: '500',
    },
});