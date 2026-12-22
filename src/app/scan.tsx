import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, IconButton, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import ManualBarcodeEntry from '@/components/ManualBarcodeEntry';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { styles } from '../styles/scan.styles';

export default function ScanScreen() {
    const router = useRouter();
    const theme = useTheme();
    const [permission, requestPermission] = useCameraPermissions();

    const [cameraActive, setCameraActive] = useState(false);
    const [torchOn, setTorchOn] = useState(false);
    const [manualOpen, setManualOpen] = useState(false);
    const scanned = useRef(false);

    useFocusEffect(
        useCallback(() => {
            setCameraActive(true);
            scanned.current = false;

            return () => {
                setCameraActive(false);
                setTorchOn(false);
                setManualOpen(false);
            };
        }, []),
    );

    const openProduct = (barcode: string) => {
        router.push({ pathname: '/product', params: { barcode } });
    };

    const handleScan = (result: BarcodeScanningResult) => {
        if (scanned.current) {
            return;
        }

        scanned.current = true;
        openProduct(result.data);
    };

    if (!permission) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <SafeAreaView style={{ flex: 1 }}>
                <ScreenContainer>
                    <BackLink label="Back to Home" destination="/" />

                    <ScreenHeader
                        title="Scan a Product"
                        description="SafeBite uses your camera only to read barcodes. Photos are never taken or stored."
                    />

                    {permission.canAskAgain ? (
                        <PrimaryButton title="Allow Camera" onPress={requestPermission} />
                    ) : (
                        <>
                            <FeedbackMessage message="Camera access is turned off for SafeBite. You can turn it on in Settings." />
                            <PrimaryButton
                                title="Open Settings"
                                onPress={() => Linking.openSettings()}
                            />
                        </>
                    )}

                    <Text
                        variant="labelLarge"
                        style={[styles.orText, { color: theme.colors.onSurfaceVariant }]}
                    >
                        or
                    </Text>

                    <ManualBarcodeEntry onSubmit={openProduct} />
                </ScreenContainer>
            </SafeAreaView>
        );
    }

    return (
        <View style={styles.cameraContainer}>
            {cameraActive && (
                <CameraView
                    style={StyleSheet.absoluteFill}
                    facing="back"
                    enableTorch={torchOn}
                    barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
                    onBarcodeScanned={manualOpen ? undefined : handleScan}
                />
            )}

            <SafeAreaView style={styles.overlay} pointerEvents="box-none">
                <View style={styles.topBar}>
                    <IconButton
                        icon="close"
                        mode="contained"
                        containerColor="rgba(0, 0, 0, 0.5)"
                        iconColor="#FFFFFF"
                        onPress={() => router.replace('/')}
                        accessibilityLabel="Back to Home"
                    />

                    <Text variant="titleLarge" style={styles.title}>
                        EAN / UPC
                    </Text>

                    <IconButton
                        icon={torchOn ? 'flashlight' : 'flashlight-off'}
                        mode="contained"
                        containerColor="rgba(0, 0, 0, 0.5)"
                        iconColor="#FFFFFF"
                        onPress={() => setTorchOn(!torchOn)}
                        accessibilityLabel={torchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
                    />
                </View>

                {!manualOpen && (
                    <View style={styles.viewfinderArea} pointerEvents="none">
                        <View style={styles.viewfinder} />
                        <Text variant="bodyMedium" style={styles.hint}>
                            Align barcode inside the frame
                        </Text>
                    </View>
                )}

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.bottomArea}
                >
                    {manualOpen ? (
                        <ManualBarcodeEntry
                            autoFocus
                            onSubmit={openProduct}
                            onCancel={() => setManualOpen(false)}
                        />
                    ) : (
                        <Button
                            mode="contained"
                            icon="keyboard-outline"
                            onPress={() => setManualOpen(true)}
                            style={styles.manualButton}
                            contentStyle={styles.manualButtonContent}
                        >
                            Type the Barcode Instead
                        </Button>
                    )}
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}
