/**
 * Registration Screen Styles
 * Defines the layout of the Material Design 3
 * registration screen.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //SafeBite branding
    brand: {
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 30,
    },

    //Group the login prompt and navigation button.
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginTop: 16,
    }
});