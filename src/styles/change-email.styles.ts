/**
 * Defines the visual appearance of the email address management screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Main screen container
    container: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    //Navigation link
    backText: {
        color: Colours.primary,
        fontSize: 15,
        marginBottom: 20,
    },
    //Successful verification request feedback.
    success: {
        backgroundColor: Colours.primaryLight,
        color: Colours.primary,
        padding: 14,
        borderRadius: 10,
        fontSize: 14,
        lineHeight: 21,
        marginBottom: 12,
    },
});