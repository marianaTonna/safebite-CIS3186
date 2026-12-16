/**
 * Authentication Branding Styles
 *
 * Defines the appearance of the SafeBite branding section.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    // Centres the branding section.
    container: {
        alignItems: 'center',
        paddingTop: 32,
        paddingBottom: 36,
        paddingHorizontal: 24,
    },

    // Translucent logo background.
    logoContainer: {
        width: 76,
        height: 76,
        borderRadius: 24,
        backgroundColor: Colours.logoBackground,
        borderWidth: 1,
        borderColor: Colours.logoBorder,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },

    // Application name
    brand: {
        color: Colours.textOnPrimary,
        fontWeight: '700',
        letterSpacing: -1,
        textAlign: 'center',
    },

    //Supporting tagline
    tagline: {
        color: Colours.textOnPrimary,
        textAlign: 'center',
        marginTop: 8,
    },

});