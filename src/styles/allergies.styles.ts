/**
 * Allergy Management Styles
 * Defines the layout of the Material Design 3 allergy screen.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //Loading indicator container
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    //Display the number of selected allergens
    selectionChip: {
        alignSelf: 'flex-start',
        marginBottom: 16,
    },

    //Group the allergen selection options
    card: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
    },

    //Individual allergen option
    allergenOption: {
        minHeight: 56,
        paddingVertical: 8,
        paddingHorizontal: 16,
    },

    //Allergen name
    allergenLabel: {
        fontSize: 15,
    },

    //Food safety reminder container
    disclaimerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },

    //Food safty reminder text
    disclaimer: {
        flex: 1,
        lineHeight: 20,
    },
});