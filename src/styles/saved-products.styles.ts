/**
 * Defines the appearance of the favourites and history screens.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    loading: {
        marginVertical: 40,
    },

    toolbar: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 8,
    },

    dateHeading: {
        color: Colours.textSecondary,
        marginTop: 8,
        marginBottom: 8,
    },
});
