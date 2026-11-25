/**
 * Root Layout
 *
 * Defines the main navigation structure of the SafeBite application.
 */

import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
