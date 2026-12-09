/**
 * Login Screen Styles
 * Defines the layout of the Material Design 3 login screen.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //SafeBite branding
    brand: {
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 30,
    },

    //Position the password recovery button
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: 16,
    },

    //Group the registration prompt and button
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginTop: 16,
    },

});