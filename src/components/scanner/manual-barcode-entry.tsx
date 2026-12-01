import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { barcodeError, cleanBarcode } from '@/features/scanner/barcode';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  onSubmit: (barcode: string) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
};

export function ManualBarcodeEntry({ onSubmit, onCancel, autoFocus = false }: Props) {
  const theme = useTheme();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const problem = barcodeError(value);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    onSubmit(cleanBarcode(value));
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.background }]}>
      <ThemedText type="smallBold">Enter barcode number</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Type the digits printed under the barcode.
      </ThemedText>

      <TextInput
        value={value}
        onChangeText={(text) => {
          setValue(text);
          if (error) setError(null);
        }}
        onSubmitEditing={submit}
        placeholder="e.g. 5000159484695"
        placeholderTextColor={theme.textSecondary}
        keyboardType="number-pad"
        returnKeyType="search"
        maxLength={16}
        autoFocus={autoFocus}
        accessibilityLabel="Barcode number"
        accessibilityHint="Type the digits under the barcode, then press Check product"
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.backgroundElement,
            borderColor: error ? '#B3261E' : 'transparent',
          },
        ]}
      />

      {error && (
        <ThemedText type="small" style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      )}

      <View style={styles.actions}>
        {onCancel && (
          <Pressable
            onPress={onCancel}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              Cancel
            </ThemedText>
          </Pressable>
        )}
        <Pressable
          onPress={submit}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}>
          <ThemedText type="smallBold" style={styles.primaryText}>
            Check product
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  input: {
    fontSize: 20,
    letterSpacing: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 2,
    minHeight: 48,
  },
  error: {
    color: '#B3261E',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
    borderRadius: Spacing.five,
  },
  primary: {
    backgroundColor: '#1E6B34',
  },
  primaryText: {
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.7,
  },
});
