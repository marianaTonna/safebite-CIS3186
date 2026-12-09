import { MD3LightTheme } from 'react-native-paper';
import { Colours } from './colours';

/**
 * Central Material Design 3 theme for SafeBite.
 * Maintains consistent colours and styling across the application.
 */
export const materialTheme = {
    ...MD3LightTheme,

    // Defines the default component corner rounding.
    roundness: 3,

    // Customises the Material 3 colour palette.
    colors: {
        ...MD3LightTheme.colors,

        primary: Colours.primary,
        onPrimary: Colours.textOnPrimary,

        primaryContainer: Colours.primaryLight,
        onPrimaryContainer: Colours.primary,

        secondary: '#52665A',
        onSecondary: '#FFFFFF',
        secondaryContainer: '#D5E8DA',
        onSecondaryContainer: '#172D21',

        background: Colours.background,
        onBackground: Colours.textPrimary,

        surface: Colours.background,
        onSurface: Colours.textPrimary,

        surfaceVariant: Colours.primaryLight,
        onSurfaceVariant: Colours.textSecondary,

        outline: '#747D76',
        outlineVariant: Colours.border,

        error: Colours.error,
        onError: '#FFFFFF',
    },
};