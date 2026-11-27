/**
 * Edit Profile Styles
 * Defines the visual appearance of the personal information editing screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Main screen container
    container: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    //Navigation link
    backText: {
        color: Colours.primary,
        fontSize: 15,
        marginBottom: 20,
    },

    //Main screen heading
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colours.textPrimary,
        marginBottom: 10,
    },

    // Screen description.
    description: {
        fontSize: 15,
        color: Colours.textSecondary,
        marginBottom: 24,
    },

    //Input field labels
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textLabel,
        marginBottom: 8,
    },

    // Editable input fields
    input: {
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: Colours.textPrimary,
        marginBottom: 20,
    },

    //Read-only input appearance.
    disabledInput: {
        color: Colours.textSecondary,
        opacity: 0.7,
    },

    //Additional field information.
    helperText: {
        fontSize: 13,
        color: Colours.textSecondary,
        lineHeight: 19,
        marginBottom: 20,
    },

    //Save changes button.
    saveButton: {
        backgroundColor: Colours.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },

    // Save button label.
    saveButtonText: {
        color: Colours.textOnPrimary,
        fontSize: 16,
        fontWeight: '600',
    },

    // Disabled button appearance
    buttonDisabled: {
        opacity: 0.6,
    },

    //Validation and update errors
    error: {
        color: Colours.error,
        fontSize: 14,
        marginBottom: 12,
    },
});