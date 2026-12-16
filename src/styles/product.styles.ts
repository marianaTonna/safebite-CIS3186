import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },

    content: {
        paddingBottom: 120,
    },

    card: {
        borderRadius: 16,
        marginBottom: 20,
    },

    productRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },

    image: {
        width: 88,
        height: 88,
        borderRadius: 12,
    },

    noImage: {
        alignItems: 'center',
        justifyContent: 'center',
    },

    productText: {
        flex: 1,
        gap: 4,
    },

    chipSection: {
        marginBottom: 20,
    },

    sectionTitle: {
        fontWeight: '600',
        marginBottom: 8,
    },

    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },

    toggleButton: {
        alignSelf: 'flex-start',
        marginTop: 8,
        marginLeft: -12,
    },

    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },

    infoText: {
        flex: 1,
        lineHeight: 20,
    },
});
