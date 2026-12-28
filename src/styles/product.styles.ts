import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },

    content: {
        paddingBottom: 24,
    },

    card: {
        borderRadius: 16,
        marginBottom: 20,
    },

    productRow: {
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
    },

    thumbnail: { width: 76, height: 90, borderRadius: 8 },

    image: {
        width: '100%',
        height: 190,
        borderRadius: 12,
    },

    noImage: {
        alignItems: 'center',
        justifyContent: 'center',
    },

    productText: {
        width: '100%',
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

    warning: {
        marginTop: 6,
        gap: 2,
    },

    highlight: {
        color: '#442B06',
        backgroundColor: '#FFE5A1',
        fontWeight: '700',
        textDecorationLine: 'underline',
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
