/**
 * Defines the appearance of the loading screen displayed while authentication is being verified.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    appContainer: {
        flex: 1
    },

    //Centres the loading indicator on the screen.
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colours.background
    },

    //Loading message displayed below the indicator.
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: Colours.textSecondary
    }

});