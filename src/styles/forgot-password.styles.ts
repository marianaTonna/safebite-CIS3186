/**
 * Forgot Password Screen Styles
 *
 * Defines the animated password recovery layout.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //Main screen containing the animated background.
    screen: {
        flex: 1,
    },

    //Keep the gradient background visible.
    scrollView: {
        backgroundColor: 'transparent',
    },

    //Responsive authentication layout.
    contentContainer: {
        padding: 0,
        maxWidth: 480,
        justifyContent: 'center',
    },

    //Rounded password recovery card.
    recoveryCard: {
        borderRadius: 32,
        padding: 24,
        paddingTop: 32,
        marginHorizontal: 16,
        marginBottom: 24,
    },

});