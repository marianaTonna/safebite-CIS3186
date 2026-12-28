/**
 * Root Layout
 *
 * Defines the main navigation structure of the SafeBite application.
 */

import { styles } from '@/styles/layout.styles';
import { Stack, usePathname } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { Colours } from '../constants/colours';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { materialTheme } from '../constants/materialTheme';
import { PaperProvider } from 'react-native-paper';
import Navigation from '../components/Navigation';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Controls which screens are accessible based on the current authentication state.
 */
function RootNavigator() {
    // Retrieve the shared authentication state.
    const scanning = usePathname() === '/scan';
    const { user, loading } = useAuth();

    // Debug the current authentication state.
    console.log('Authentication state:', {
        loggedIn: !!user,
        loading: loading,
    });

    // Display a loading screen while Firebase
    // verifies the authentication state.
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colours.primary} />

                <Text style={styles.loadingText}>Loading SafeBite...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView
            edges={scanning ? [] : ['top', 'bottom', 'left', 'right']}
            style={[styles.appContainer, { backgroundColor: Colours.background }]}
        >
            <Stack
                screenOptions={{
                    headerShown: false,
                }}
            >
                {/* Screens available to authenticated users. */}
                <Stack.Protected guard={!!user}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="explore" />
                    <Stack.Screen name="profile" />
                    <Stack.Screen name="allergies" />
                    <Stack.Screen name="household" />
                    <Stack.Screen name="edit-profile" />
                    <Stack.Screen name="change-email" />
                    <Stack.Screen name="change-password" />
                    <Stack.Screen name="subscription" />

                    {/* Product discovery and shopping screens. */}
                    <Stack.Screen name="search" />
                    <Stack.Screen name="product-alternatives/[barcode]" />
                    <Stack.Screen name="shopping-list" />
                    <Stack.Screen name="favourites" />
                    <Stack.Screen name="history" />
                    <Stack.Screen name="scan" />
                    <Stack.Screen name="product" />
                </Stack.Protected>

                {/* Screens available to unauthenticated users. */}
                <Stack.Protected guard={!user}>
                    <Stack.Screen name="welcome" />
                    <Stack.Screen name="login" />
                    <Stack.Screen name="register" />
                    <Stack.Screen name="forgot-password" />
                </Stack.Protected>
            </Stack>

            {user && !scanning && <Navigation />}
        </SafeAreaView>
    );
}

/**
 * Provides authentication information to the entire application and its navigation system.
 */
export default function RootLayout() {
    return (
        // Provides the Material Design 3 theme across the application.
        <PaperProvider theme={materialTheme}>
            {/* Provides authentication and user profile information. */}
            <AuthProvider>
                <RootNavigator />
            </AuthProvider>
        </PaperProvider>
    );
}
