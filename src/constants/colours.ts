/**
 * SafeBite Colour Palette
 *
 * Centralises application colours to maintain a consistent appearance across all screens.
 */

export const Colours = {
    primary: '#5C0029',
    background: '#FAF7F9',
    surface: '#FFFFFF',
    secondary: '#61304B',
    muted: '#857C8D',
    aqua: '#94BFBE',
    wash: '#D1F8F8',
    blush: '#FFEBF0',
    textPrimary: '#231625',
    textSecondary: '#615360',
    textLabel: '#32182B',
    textOnPrimary: '#FFFFFF',
    inputBackground: '#FAFAFA',
    border: '#E9E0E6',
    error: '#B91C1C',
    // Background colour for selected options.
    primaryLight: '#ACF7C1',

    // Authentication gradient colours.
    gradientDark: '#5C0029',
    gradientLight: '#61304B',

    // Decorative background shapes.
    floatingShapePrimary: 'rgba(188, 230, 169, 0.25)',
    floatingShapeSecondary: 'rgba(165, 224, 179, 0.20)',
    floatingShapeOutline: 'rgba(255, 255, 255, 0.25)',

    // Authentication branding.
    logoBackground: 'rgba(255, 255, 255, 0.15)',
    logoBorder: 'rgba(255, 255, 255, 0.30)',
} as const;
