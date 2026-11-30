/**
 * User Profile Screen
 *
 * Displays the authenticated user's personal information, allergy
 * profile and subscription status. Allows the user to log out of SafeBite.
 */

import FeedbackMessage from '@/components/FeedbackMessage';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import BackLink from '../components/BackLink';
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

    //Generate the avatar initial from the user's name.
    const initial = fullName.charAt(0).toUpperCase();

    //Retrieve the number of saved allergens.
    const allergenCount = userProfile?.allergens.length ?? 0;

    //Determine the user's current subscription plan.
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
        <ScreenContainer variant="auth">
            {/* Navigation back to the home screen. */}
            <BackLink
                label="Back to Home"
                destination="/"
            />

            {/* Screen heading */}
            <ScreenHeader title="My Profile" />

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

            {/* Navigates to the email address management screen. */}
            <Pressable
                style={styles.row}
                onPress={() => router.push('/change-email')}
                accessibilityRole="button"
                disabled={!userProfile}
            >
                <Text style={styles.rowLabel}>
                    Change Email Address
                </Text>

                <Text style={styles.navigationText}>
                    Change ›
                </Text>
            </Pressable>
            {/* Allows the user to change their account password. */}
            <Pressable
                style={styles.row}
                onPress={() => router.push('/change-password')}
                accessibilityRole="button"
            >
                <Text style={styles.rowLabel}>
                    Change Password
                </Text>

                <Text style={styles.navigationText}>
                    Change ›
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

                {/* Opens the subscription management screen. */}
                <Pressable
                    style={styles.row}
                    onPress={() => router.push('/subscription')}
                    disabled={!userProfile}
                    accessibilityRole="button"
                >
                    <Text style={styles.rowLabel}>
                        Current Plan
                    </Text>

                    <Text style={styles.navigationText}>
                        {userProfile ? `${subscription} ›` : subscription}
                    </Text>
                </Pressable>

            </View>

            {/* Displays a warning when the saved profile is unavailable. */}
            <FeedbackMessage
                message={!userProfile ? 'Unable to load your saved profile.' : ''}
            />

            {/* Displays validation or operation errors. */}
            <FeedbackMessage message={error} />

            {/* Signs the current user out. */}
            <PrimaryButton
                title="Log Out"
                onPress={handleLogout}
                loading={loggingOut}
            />

        </ScreenContainer>
    );
}