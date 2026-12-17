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
        justifyContent: 'flex-start',
    },

    //Rounded password recovery card.
    recoveryCard: {
        borderRadius: 18,
        padding: 16,
        paddingTop: 18,
        marginHorizontal: 16,
        marginBottom: 24,
    },
});
