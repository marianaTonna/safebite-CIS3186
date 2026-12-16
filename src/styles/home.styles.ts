/**
 * Defines the appearance of the home screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },

    greeting: {
        flex: 1,
    },

    greetingText: {
        color: Colours.textSecondary,
    },

    title: {
        color: Colours.primary,
    },

    allergyText: {
        flex: 1,
    },

    allergyTitle: {
        color: Colours.textPrimary,
    },

    allergyList: {
        color: Colours.textSecondary,
        marginTop: 2,
    },

    shortcuts: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },

    sectionTitle: {
        color: Colours.textSecondary,
    },

    emptyText: {
        color: Colours.textSecondary,
    },
    allergyCard: {
        marginBottom: 16,
    },

    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
    },

    linkText: {
        color: Colours.primary,
    },

    searchBox: {
        backgroundColor: Colours.primaryLight,
        marginBottom: 16,
    },

    shortcut: {
        flex: 1,
    },

    shortcutContent: {
        padding: 12,
        gap: 4,
    },

    premiumButton: {
        marginBottom: 20,
    },
});
