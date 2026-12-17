import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    popup: {
        backgroundColor: Colours.surface,
        padding: 24,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        maxHeight: '95%',
    },

    title: {
        fontWeight: '600',
        marginBottom: 8,
        color: Colours.textPrimary,
    },

    subtitle: {
        marginBottom: 16,
        color: Colours.textSecondary,
    },

    input: {
        minHeight: 120,
        fontSize: 16,
    },

    counter: {
        alignSelf: 'flex-end',
        marginTop: 6,
        marginBottom: 4,
        color: Colours.textSecondary,
    },
});
