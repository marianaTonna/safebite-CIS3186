/**
 * Screen Container Styles
 *
 * Defines shared layout properties for
 * authentication and standard application screens.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    //Provide a full-screen layout
    scrollView: {
        flex: 1,
    },
    //Default responsive layout for application screens
    container: {
        flexGrow: 1,
        padding: 16,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    //Override the layout for authentication screens
    authContainer: {
        justifyContent: 'center',
        maxWidth: 480,
    },
});
