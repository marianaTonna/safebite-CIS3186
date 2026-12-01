import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

export default function ScanLayout() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerShadowVisible: false,
        headerTintColor: theme.text,
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Scan' }} />
      <Stack.Screen name="[barcode]" options={{ title: 'Product' }} />
    </Stack>
  );
}
