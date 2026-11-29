/**
 * User Profile Styles
 * Defines the visual appearance of the SafeBite user profile screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    // User information header.
    profileHeader: {
        alignItems: 'center',
        marginBottom: 32
    },

    //Circular avatar containing the user's initial.
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: Colours.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16
    },

    avatarText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: Colours.textOnPrimary
    },

    // User's personal information.
    name: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colours.textPrimary
    },

    email: {
        fontSize: 14,
        color: Colours.textSecondary,
        marginTop: 6
    },

    // Section headings.
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textSecondary,
        marginBottom: 12
    },
    // Indicates that a profile row supports navigation.
    navigationText: {
        fontSize: 14,
        fontWeight: '500',
        color: Colours.primary,
    },

    // Container for profile information.
    card: {
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 12,
        padding: 16,
        marginBottom: 24
    },

    // Individual profile information rows.
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        paddingVertical: 12
    },

    rowLabel: {
        fontSize: 15,
        color: Colours.textPrimary
    },

    rowValue: {
        fontSize: 14,
        color: Colours.textSecondary
    },
    // Back navigation link.
    backText: {
        color: Colours.primary,
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 20
    }

});