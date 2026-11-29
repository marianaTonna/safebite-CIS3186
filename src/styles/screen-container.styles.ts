/**
 * Screen Container Styles
 *
 * Defines shared layout properties for
 * authentication and standard application screens.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Provide a full-screen background
    scrollView: {
        flex: 1,
        backgroundColor: Colours.background,
    },

    //Default layout for application screens
    container: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    // Override the layout for authentication screens
    authContainer: {
        justifyContent: 'center',
        maxWidth: 480,
    },

});