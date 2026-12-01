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
        fontSize: 15,
        color: Colours.textSecondary,
    },

    title: {
        fontSize: 28,
        fontWeight: '700',
        color: Colours.primary,
    },

    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colours.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },

    avatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colours.textOnPrimary,
    },

    allergyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: Colours.primaryLight,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },

    allergyText: {
        flex: 1,
    },

    allergyTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: Colours.textPrimary,
    },

    allergyList: {
        fontSize: 13,
        color: Colours.textSecondary,
        marginTop: 2,
    },

    linkText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.primary,
    },

    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 16,
    },

    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 14,
        color: Colours.textPrimary,
    },

    shortcuts: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },

    shortcut: {
        flex: 1,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 12,
        padding: 12,
        gap: 4,
    },

    pressed: {
        backgroundColor: Colours.inputBackground,
    },

    shortcutTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textPrimary,
        marginTop: 4,
    },

    shortcutSubtitle: {
        fontSize: 12,
        color: Colours.textSecondary,
    },

    premiumCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: Colours.primary,
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },

    premiumText: {
        flex: 1,
    },

    premiumTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: Colours.textOnPrimary,
    },

    premiumSubtitle: {
        fontSize: 13,
        color: Colours.textOnPrimary,
        opacity: 0.9,
        marginTop: 2,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: Colours.textSecondary,
    },

    emptyText: {
        fontSize: 14,
        color: Colours.textSecondary,
    },
});
