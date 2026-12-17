/**
 * Registration Screen Styles
 *
 * Defines the animated registration layout
 * and Material 3 form container.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    //Main screen containing the animated background.
    screen: {
        flex: 1,
    },

    //Allow the gradient background to remain visible.
    scrollView: {
        backgroundColor: 'transparent',
    },

    //Responsive registration layout.
    contentContainer: {
        padding: 0,
        maxWidth: 480,
        justifyContent: 'flex-start',
    },

    //Rounded registration form container.
    registerCard: {
        borderRadius: 18,
        padding: 16,
        paddingTop: 18,
        marginHorizontal: 16,
        marginBottom: 24,
    },

    // Group the login prompt and navigation button.
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginTop: 16,
    },
});
