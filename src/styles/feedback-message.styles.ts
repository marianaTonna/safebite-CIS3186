/**
 * Defines shared styling for application error and success messages.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Shared feedback message appearance
    message: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },

    //Error message appearance
    error: {
        color: Colours.error,
    },

    //Success message appearance
    success: {
        color: Colours.primary,
    },

});