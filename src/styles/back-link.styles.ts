/**
 * Provides consistent styling for navigation
 * links throughout the application.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Navigation link appearance
    backText: {
        color: Colours.primary,
        fontSize: 15,
        marginBottom: 20,
    },

    //Disabled navigation appearance
    disabled: {
        opacity: 0.6,
    },
});