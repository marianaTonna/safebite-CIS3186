import { MD3LightTheme } from 'react-native-paper';
import { Colours } from './colours';

/**
 * Central Material Design 3 theme for SafeBite.
 * Maintains consistent colours and styling across the application.
 */
export const materialTheme = {
    ...MD3LightTheme,

    // Defines the default component corner rounding.
    roundness: 4,

    // Customises the Material 3 colour palette.
    colors: {
        ...MD3LightTheme.colors,

        primary: Colours.primary,
        onPrimary: Colours.textOnPrimary,

        primaryContainer: Colours.primaryLight,
        onPrimaryContainer: Colours.primary,

        secondary: Colours.secondary,
        onSecondary: '#FFFFFF',
        secondaryContainer: Colours.wash,
        onSecondaryContainer: '#172D21',

        background: Colours.background,
        onBackground: Colours.textPrimary,

        surface: Colours.surface,
        onSurface: Colours.textPrimary,

        surfaceVariant: Colours.background,
        onSurfaceVariant: Colours.textSecondary,

        outline: Colours.muted,
        outlineVariant: Colours.border,

        error: Colours.error,
        onError: '#FFFFFF',
    },
};
