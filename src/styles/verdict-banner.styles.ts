import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        marginBottom: 20,
    },

    textContainer: {
        flex: 1,
        gap: 4,
    },

    title: {
        fontWeight: '700',
    },

    message: {
        color: Colours.textPrimary,
        lineHeight: 20,
    },
});
