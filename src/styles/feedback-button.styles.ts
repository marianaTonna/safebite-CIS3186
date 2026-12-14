import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 40,
        backgroundColor: Colours.primary,
    },

    popup: {
        backgroundColor: Colours.background,
        padding: 24,
        borderRadius: 16,
        width: '88%',
        maxWidth: 480,
        alignSelf: 'center',
        marginTop: 80,
        marginBottom: 'auto',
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
