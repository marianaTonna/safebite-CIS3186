/**
 * User Profile Styles
 * Defines the layout of the Material Design 3 profile screen.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //User information header
    profileHeader: {
        alignItems: 'center',
        marginBottom: 32,
    },

    //Avatar spacing
    avatar: {
        marginBottom: 16,
    },

    //Email address displayed below the user's name
    email: {
        marginTop: 6,
        textAlign: 'center',
    },

    //Section headings
    sectionTitle: {
        marginBottom: 12,
    },

    //Material 3 cards
    card: {
        marginBottom: 24,
        borderRadius: 16,
        overflow: 'hidden',
    },

    //Logout button
    logoutButton: {
        marginTop: 8,
        marginBottom: 16,
        borderRadius: 26,
    },

    logoutContent: {
        minHeight: 52,
    },

});