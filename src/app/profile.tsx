/**
 * Displays the authenticated user's personal information,
 * allergy profile and subscription status using Material Design 3.
 */

import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Button, Card, Divider, List, Text, useTheme } from 'react-native-paper';
import BackLink from '../components/BackLink';
import { useAuth } from '../context/AuthContext';
import { styles } from '../styles/profile.styles';

export default function ProfileScreen() {

    const router = useRouter();
    const theme = useTheme();

    //Retriev the authenticated user and Firestore profile.
    const { user, userProfile, logout } = useAuth();

    //Track the logout operation and any errors.
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    //Retrieve the user's personal information.
    const fullName =
        userProfile?.fullName || user?.displayName || 'User';

    const email =
        userProfile?.email || user?.email || '';

    //Generate the avatar initial.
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
     * Protected navigation returns the user to the login screen.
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
        <ScreenContainer>

            {/* Navigation back to the home screen. */}
            <BackLink
                label="Back to Home"
                destination="/"
            />

            <ScreenHeader title="My Profile" />

            {/* User avatar and personal information. */}
            <View style={styles.profileHeader}>

                <Avatar.Text
                    size={90}
                    label={initial}
                    color={theme.colors.onPrimaryContainer}
                    style={[
                        styles.avatar,
                        {
                            backgroundColor:
                                theme.colors.primaryContainer
                        }
                    ]}
                />

                <Text variant="headlineSmall">
                    {fullName}
                </Text>

                <Text
                    variant="bodyMedium"
                    style={[
                        styles.email,
                        { color: theme.colors.onSurfaceVariant }
                    ]}
                >
                    {email}
                </Text>

            </View>

            {/* Account information and management options. */}
            <Text
                variant="titleSmall"
                style={[
                    styles.sectionTitle,
                    { color: theme.colors.primary }
                ]}
            >
                Account
            </Text>

            <Card mode="outlined" style={styles.card}>

                <List.Item
                    title="Full name"
                    description={fullName}
                    descriptionNumberOfLines={0}
                    left={props => (
                        <List.Icon {...props} icon="account-outline" />
                    )}
                />

                <Divider />

                <List.Item
                    title="Email address"
                    description={email}
                    descriptionNumberOfLines={0}
                    left={props => (
                        <List.Icon {...props} icon="email-outline" />
                    )}
                />

                <Divider />

                {/* Opens the personal information editing screen. */}
                <List.Item
                    title="Edit Personal Information"
                    onPress={userProfile
                        ? () => router.push('/edit-profile')
                        : undefined}
                    disabled={!userProfile}
                    left={props => (
                        <List.Icon {...props} icon="account-edit-outline" />
                    )}
                    right={props => (
                        <List.Icon {...props} icon="chevron-right" />
                    )}
                />

                <Divider />

                {/* Open the email management screen. */}
                <List.Item
                    title="Change Email Address"
                    onPress={userProfile
                        ? () => router.push('/change-email')
                        : undefined}
                    disabled={!userProfile}
                    left={props => (
                        <List.Icon {...props} icon="email-edit-outline" />
                    )}
                    right={props => (
                        <List.Icon {...props} icon="chevron-right" />
                    )}
                />

                <Divider />

                {/* Open the password management screen. */}
                <List.Item
                    title="Change Password"
                    onPress={() => router.push('/change-password')}
                    left={props => (
                        <List.Icon {...props} icon="lock-outline" />
                    )}
                    right={props => (
                        <List.Icon {...props} icon="chevron-right" />
                    )}
                />

            </Card>

            {/* Allergy profile information. */}
            <Text
                variant="titleSmall"
                style={[
                    styles.sectionTitle,
                    { color: theme.colors.primary }
                ]}
            >
                Health Profile
            </Text>

            <Card mode="outlined" style={styles.card}>

                <List.Item
                    title="My Allergies"
                    description={
                        userProfile
                            ? `${allergenCount} selected`
                            : 'Unavailable'
                    }
                    onPress={userProfile
                        ? () => router.push('/allergies')
                        : undefined}
                    disabled={!userProfile}
                    left={props => (
                        <List.Icon {...props} icon="shield-check-outline" />
                    )}
                    right={props => (
                        <List.Icon {...props} icon="chevron-right" />
                    )}
                />

            </Card>

            {/* Subscription info */}
            <Text
                variant="titleSmall"
                style={[
                    styles.sectionTitle,
                    { color: theme.colors.primary }
                ]}
            >
                Subscription
            </Text>

            <Card mode="outlined" style={styles.card}>

                <List.Item
                    title="Current Plan"
                    description={subscription}
                    onPress={userProfile
                        ? () => router.push('/subscription')
                        : undefined}
                    disabled={!userProfile}
                    left={props => (
                        <List.Icon {...props} icon="credit-card-outline" />
                    )}
                    right={props => (
                        <List.Icon {...props} icon="chevron-right" />
                    )}
                />

            </Card>

            {/* Displays a warning if the profile is unavailable. */}
            <FeedbackMessage
                message={
                    !userProfile
                        ? 'Unable to load your saved profile.'
                        : ''
                }
            />

            {/* Displays operation errors. */}
            <FeedbackMessage message={error} />

            {/* Signs the current user out. */}
            <Button
                mode="outlined"
                icon="logout"
                onPress={handleLogout}
                loading={loggingOut}
                disabled={loggingOut}
                style={styles.logoutButton}
                contentStyle={styles.logoutContent}
            >
                Log Out
            </Button>

        </ScreenContainer>
    );
}