/**
 * Provides consistent button styling throughout the SafeBite application.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Default button appearance
    button: {
        backgroundColor: Colours.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        marginTop: 10,
    },

    //Button text appearance
    buttonText: {
        color: Colours.textOnPrimary,
        fontSize: 16,
        fontWeight: '600',
    },

    //Disabled button appearance
    buttonDisabled: {
        opacity: 0.6,
    },
});