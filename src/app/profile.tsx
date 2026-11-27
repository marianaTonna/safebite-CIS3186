/**
 * User Profile Screen
 *
 * Displays the authenticated user's personal information, allergy
 * profile and subscription status. Allows the user to log out of SafeBite.
 */

import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    View
} from 'react-native';

import { useRouter } from 'expo-router';

import { Colours } from '../constants/colours';
import { useAuth } from '../context/AuthContext';
import { styles } from '../styles/profile.styles';

export default function ProfileScreen() {

    const router = useRouter();

    // Retrieve the authenticated user and Firestore profile.
    const { user, userProfile, logout } = useAuth();

    // Track the logout operation and any errors.
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    // Retrieve the user's personal information.
    const fullName =
        userProfile?.fullName || user?.displayName || 'User';

    const email =
        userProfile?.email || user?.email || '';

    // Generate the avatar initial from the user's name.
    const initial = fullName.charAt(0).toUpperCase();

    // Retrieve the number of saved allergens.
    const allergenCount = userProfile?.allergens.length ?? 0;

    // Determine the user's current subscription plan.
    const subscription = !userProfile
        ? 'Unavailable'
        : userProfile.subscriptionStatus === 'active'
            ? 'SafeBite+'
            : 'Free Plan';

    /**
     * Signs the current user out of SafeBite.
     * Protected navigation automatically returns
     * the user to the login screen.
     */
    const handleLogout = async () => {

        setError('');
        setLoggingOut(true);

        try {

            await logout();

        } catch (err: unknown) {

            console.error('Logout failed:', err);
            setError('Unable to log out. Please try again.');

        } finally {

            setLoggingOut(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>

            {/* Back navigation */}
            <Pressable
                onPress={() => router.replace('/')}
                accessibilityRole="button"
            >
                <Text style={styles.backText}>
                    Back to Home
                </Text>
            </Pressable>

            {/* Screen heading */}
            <Text style={styles.title}>My Profile</Text>

            {/* User avatar and personal information */}
            <View style={styles.profileHeader}>

                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {initial}
                    </Text>
                </View>

                <Text style={styles.name}>
                    {fullName}
                </Text>

                <Text style={styles.email}>
                    {email}
                </Text>

            </View>

            {/* Account information */}
            <Text style={styles.sectionTitle}>
                ACCOUNT
            </Text>

            <View style={styles.card}>

                <View style={styles.row}>
                    <Text style={styles.rowLabel}>
                        Full name
                    </Text>

                    <Text style={styles.rowValue}>
                        {fullName}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.rowLabel}>
                        Email address
                    </Text>

                    <Text style={styles.rowValue}>
                        {email}
                    </Text>
                </View>

            </View>

            {/* Navigates to the personal information editing screen. */}
            <Pressable
                style={styles.row}
                onPress={() => router.push('/edit-profile')}
                accessibilityRole="button"
                disabled={!userProfile}
            >
                <Text style={styles.rowLabel}>
                    Edit Personal Information
                </Text>

                <Text style={styles.navigationText}>
                    Edit ›
                </Text>
            </Pressable>

            {/* Allergy profile information */}
            <Text style={styles.sectionTitle}>
                HEALTH PROFILE
            </Text>

            <View style={styles.card}>

                {/* Navigates to the allergy management screen. */}
                <Pressable
                    style={styles.row}
                    onPress={() => router.push('/allergies')}
                    accessibilityRole="button"
                    disabled={!userProfile}
                >
                    <Text style={styles.rowLabel}>
                        My Allergies
                    </Text>

                    <Text style={styles.navigationText}>
                        {userProfile ? `${allergenCount} selected ›` : 'Unavailable'}
                    </Text>
                </Pressable>

            </View>

            {/* Subscription information */}
            <Text style={styles.sectionTitle}>
                SUBSCRIPTION
            </Text>

            <View style={styles.card}>

                <View style={styles.row}>
                    <Text style={styles.rowLabel}>
                        Current Plan
                    </Text>

                    <Text style={styles.rowValue}>
                        {subscription}
                    </Text>
                </View>

            </View>

            {/* Profile retrieval warning */}
            {!userProfile && (
                <Text style={styles.error}>
                    Unable to load your saved profile.
                </Text>
            )}

            {/* Logout error message */}
            {error !== '' && (
                <Text
                    style={styles.error}
                    accessibilityRole="alert"
                >
                    {error}
                </Text>
            )}

            {/* Logout button */}
            <Pressable
                style={[
                    styles.logoutButton,
                    loggingOut && styles.buttonDisabled
                ]}
                onPress={handleLogout}
                disabled={loggingOut}
                accessibilityRole="button"
            >
                {loggingOut ? (
                    <ActivityIndicator
                        color={Colours.error}
                    />
                ) : (
                    <Text style={styles.logoutText}>
                        Log Out
                    </Text>
                )}
            </Pressable>

        </ScrollView>
    );
}