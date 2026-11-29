/**
 * Defines shared styling for application form inputs.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Groups the label, input and helper text together with consistent spacing
    container: {
        marginBottom: 16,
    },

    //Input label appearance
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textLabel,
        marginBottom: 8,
    },

    //Default input appearance
    input: {
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: Colours.textPrimary,
        minHeight: 50,
    },

    //Appearance of read-only or disabled inputs
    disabledInput: {
        backgroundColor: Colours.primaryLight,
        color: Colours.textSecondary,
    },

    //Support information below an input.
    helperText: {
        fontSize: 13,
        color: Colours.textSecondary,
        marginTop: 8,
        lineHeight: 18,
    },

    // Groups the input and password visibility button.
    inputWrapper: {
        position: 'relative',
    },

    // Reserves space for the password visibility icon.
    passwordInput: {
        paddingRight: 54,
    },

    // Positions the visibility button inside the input field.
    visibilityButton: {
        position: 'absolute',
        right: 4,
        top: 0,
        bottom: 0,
        width: 44,
        justifyContent: 'center',
        alignItems: 'center',
    }
});