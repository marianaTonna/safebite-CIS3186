/**
 * Form Input Styles
 * Defines the layout of Material 3 text fields.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //Provide spacing between form fields
    container: {
        marginBottom: 16,
    },

    //Position the fixed label above the input
    label: {
        marginBottom: 6,
        fontWeight: '500',
    },

    //Defines the input dimensions
    input: {
        fontSize: 16,
        minHeight: 52,
    },

});