/**
 * Defines the visual appearance of the personal information editing screen.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';
import FeedbackMessage from '@/components/FeedbackMessage';

export const styles = StyleSheet.create({

    //Main screen container
    container: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: Colours.background,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    }
});