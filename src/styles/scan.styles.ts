import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    orText: {
        textAlign: 'center',
        marginVertical: 16,
    },

    cameraContainer: {
        flex: 1,
        backgroundColor: '#000000',
    },

    overlay: {
        flex: 1,
        paddingHorizontal: 16,
    },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    title: {
        color: '#FFFFFF',
        fontWeight: '600',
    },

    viewfinderArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },

    viewfinder: {
        width: 280,
        height: 160,
        borderWidth: 3,
        borderColor: '#FFFFFF',
        borderRadius: 16,
    },

    hint: {
        color: '#FFFFFF',
        textAlign: 'center',
    },

    bottomArea: {
        marginTop: 'auto',
        marginBottom: 110,
    },

    manualButton: {
        borderRadius: 26,
    },

    manualButtonContent: {
        minHeight: 52,
    },
});
