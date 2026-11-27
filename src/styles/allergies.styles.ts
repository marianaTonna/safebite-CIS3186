/**
 * Defines the visual appearance of the allergy selection screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Main screen container.
    container: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    //Loading indicator container.
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colours.background,
    },

    //Navigation link.
    backText: {
        color: Colours.primary,
        fontSize: 15,
        marginBottom: 20,
    },

    //Main screen heading.
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colours.textPrimary,
        marginBottom: 10,
    },

    //Screen instructions.
    description: {
        fontSize: 15,
        color: Colours.textSecondary,
        lineHeight: 22,
        marginBottom: 20,
    },

    //Number of selected allergens.
    selectionCount: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.primary,
        marginBottom: 12,
    },

    //Individual allergen option.
    allergenOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colours.background,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 10,
        padding: 16,
        marginBottom: 10,
        gap: 12,
    },

    //Appearance of a selected allergen.
    selectedOption: {
        backgroundColor: Colours.primaryLight,
        borderColor: Colours.primary,
    },

    //Allergen name.
    allergenLabel: {
        flex: 1,
        fontSize: 15,
        color: Colours.textPrimary,
    },

    //Unselected checkbox.
    checkbox: {
        width: 24,
        height: 24,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },

    //Selected checkbox.
    checkedBox: {
        backgroundColor: Colours.primary,
        borderColor: Colours.primary,
    },

    //Checkbox tick.
    checkmark: {
        color: Colours.textOnPrimary,
        fontSize: 16,
        fontWeight: 'bold',
    },

    //Food safety reminder.
    disclaimer: {
        fontSize: 13,
        color: Colours.textSecondary,
        lineHeight: 19,
        marginVertical: 16,
    },

    //Save button.
    saveButton: {
        backgroundColor: Colours.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },

    //Save button label.
    saveButtonText: {
        color: Colours.textOnPrimary,
        fontSize: 16,
        fontWeight: '600',
    },

    //Disabled button appearance.
    buttonDisabled: {
        opacity: 0.6,
    },

    //Error message.
    error: {
        color: Colours.error,
        fontSize: 14,
        marginBottom: 12,
    },
});