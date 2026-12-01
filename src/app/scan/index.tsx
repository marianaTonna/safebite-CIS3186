import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ManualBarcodeEntry } from '@/components/scanner/manual-barcode-entry';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

const FOOD_BARCODE_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e'] as const;

function openProduct(barcode: string) {
  router.push({ pathname: '/scan/[barcode]', params: { barcode } });
}

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isFocused, setIsFocused] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  const scanLock = useRef(false);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      scanLock.current = false;
      return () => {
        setIsFocused(false);
        setTorchOn(false);
        setManualOpen(false);
      };
    }, []),
  );

  const handleScanned = ({ data }: BarcodeScanningResult) => {
    if (scanLock.current) return;
    scanLock.current = true;
    openProduct(data);
  };

  if (!permission) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!permission.granted) {
    return (
      <ThemedView style={styles.flex}>
        <SafeAreaView style={styles.permissionContainer}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.permissionContent}>
            <ThemedText type="subtitle">Scan a product</ThemedText>
            <ThemedText themeColor="textSecondary">
              SafeBite uses your camera only to read barcodes. Photos are never taken or stored.
            </ThemedText>

            {permission.canAskAgain ? (
              <PrimaryButton label="Allow camera" onPress={requestPermission} />
            ) : (
              <>
                <ThemedText type="small" themeColor="textSecondary">
                  Camera access is turned off for SafeBite. You can turn it on in Settings.
                </ThemedText>
                <PrimaryButton label="Open Settings" onPress={() => Linking.openSettings()} />
              </>
            )}

            <ThemedText type="smallBold" style={styles.orText}>
              or
            </ThemedText>
            <ManualBarcodeEntry onSubmit={openProduct} />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      {isFocused && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torchOn}
          barcodeScannerSettings={{ barcodeTypes: [...FOOD_BARCODE_TYPES] }}
          onBarcodeScanned={manualOpen ? undefined : handleScanned}
        />
      )}

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topBar} pointerEvents="box-none">
          <ThemedText style={styles.overlayTitle}>Scan a barcode</ThemedText>
          <Pressable
            onPress={() => setTorchOn((on) => !on)}
            accessibilityRole="switch"
            accessibilityState={{ checked: torchOn }}
            accessibilityLabel="Flashlight"
            style={({ pressed }) => [styles.torchButton, pressed && styles.pressed]}>
            <ThemedText type="smallBold" style={styles.overlayText}>
              {torchOn ? 'Light on' : 'Light off'}
            </ThemedText>
          </Pressable>
        </View>

        {!manualOpen && (
          <View style={styles.viewfinderArea} pointerEvents="none">
            <View style={styles.viewfinder} />
            <ThemedText type="small" style={styles.overlayText}>
              Point the camera at the barcode on the packaging
            </ThemedText>
          </View>
        )}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.bottomArea}>
          {manualOpen ? (
            <ManualBarcodeEntry
              autoFocus
              onSubmit={openProduct}
              onCancel={() => setManualOpen(false)}
            />
          ) : (
            <Pressable
              onPress={() => setManualOpen(true)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.manualButton, pressed && styles.pressed]}>
              <ThemedText type="smallBold" style={styles.manualButtonText}>
                Can't scan? Type the barcode
              </ThemedText>
            </Pressable>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <ThemedText type="smallBold" style={styles.primaryButtonText}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const VIEWFINDER_WIDTH = 280;
const VIEWFINDER_HEIGHT = 160;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  permissionContent: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    justifyContent: 'center',
    gap: Spacing.three,
  },
  orText: { textAlign: 'center' },
  primaryButton: {
    minHeight: 48,
    borderRadius: Spacing.five,
    backgroundColor: '#1E6B34',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16 },
  cameraContainer: { flex: 1, backgroundColor: '#000000' },
  overlay: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.two,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  overlayTitle: { color: '#ffffff', fontSize: 22, lineHeight: 28, fontWeight: 700 },
  overlayText: { color: '#ffffff', textAlign: 'center' },
  torchButton: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
    borderRadius: Spacing.five,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  viewfinderArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  viewfinder: {
    width: VIEWFINDER_WIDTH,
    height: VIEWFINDER_HEIGHT,
    borderWidth: 3,
    borderColor: '#ffffff',
    borderRadius: Spacing.three,
  },
  bottomArea: { marginTop: 'auto' },
  manualButton: {
    minHeight: 48,
    borderRadius: Spacing.five,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  manualButtonText: { color: '#ffffff', fontSize: 16 },
  pressed: { opacity: 0.7 },
});
