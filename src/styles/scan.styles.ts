import { Colours as c } from '../constants/colours';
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
        backgroundColor: 'rgba(30,18,30,0.78)',
        padding: 10,
        borderRadius: 20,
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
        borderColor: c.primaryLight,
        borderRadius: 16,
    },

    hint: {
        backgroundColor: 'rgba(30,18,30,0.78)',
        padding: 10,
        borderRadius: 20,
        color: '#FFFFFF',
        textAlign: 'center',
    },

    bottomArea: {
        marginTop: 'auto',
        marginBottom: 16,
        backgroundColor: c.surface,
        padding: 16,
        borderRadius: 24,
    },

    manualButton: {
        borderRadius: 26,
    },

    manualButtonContent: {
        minHeight: 52,
    },
});
