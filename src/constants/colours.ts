/**
 * SafeBite Colour Palette
 *
 * Centralises application colours to maintain a consistent appearance across all screens.
 */

export const Colours = {
    primary: '#287A50',
    background: '#FFFFFF',
    textPrimary: '#202020',
    textSecondary: '#666666',
    textLabel: '#333333',
    textOnPrimary: '#FFFFFF',
    inputBackground: '#FAFAFA',
    border: '#D1D5DB',
    error: '#B91C1C',
    // Background colour for selected options.
    primaryLight: '#EDF6F0',

    // Authentication gradient colours.
    gradientDark: '#124B35',
    gradientLight: '#76B68C',

    // Decorative background shapes.
    floatingShapePrimary: 'rgba(188, 230, 169, 0.25)',
    floatingShapeSecondary: 'rgba(165, 224, 179, 0.20)',
    floatingShapeOutline: 'rgba(255, 255, 255, 0.25)',

    // Authentication branding.
    logoBackground: 'rgba(255, 255, 255, 0.15)',
    logoBorder: 'rgba(255, 255, 255, 0.30)',
} as const;