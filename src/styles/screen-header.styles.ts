/**
 * Defines shared styling for screen headings and descriptions.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Groups the heading and description
    container: {
        marginBottom: 24,
    },

    //Screen title appearance
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: Colours.textPrimary,
    },

    //Screen description appearance
    description: {
        fontSize: 15,
        color: Colours.textSecondary,
        marginTop: 8,
        lineHeight: 22,
    },

});