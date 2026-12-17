/**
 * Login Screen Styles
 * Defines the animated authentication layout
 * and Material 3 login card.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    //Main screen containing the animated background.
    screen: {
        flex: 1,
    },

    //Allow the animated background to remain visible.
    scrollView: {
        backgroundColor: 'transparent',
    },

    //Responsive authentication layout.
    contentContainer: {
        padding: 0,
        maxWidth: 480,
        justifyContent: 'flex-start',
    },

    //Rounded login form container.
    loginCard: {
        borderRadius: 18,
        padding: 16,
        paddingTop: 18,
        marginHorizontal: 16,
        marginBottom: 24,
    },

    //Position the password recovery button.
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: 16,
    },

    //Group the registration prompt and button.
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginTop: 16,
    },
});
