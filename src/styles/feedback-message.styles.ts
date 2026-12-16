import { StyleSheet } from 'react-native';

// Defines the layout of feedback messages.
export const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 14,
        borderRadius: 12,
        marginBottom: 12,
    },

    message: {
        flex: 1,
        lineHeight: 20,
    },
});