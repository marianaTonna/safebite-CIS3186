/**
 * Displays the authenticated user's personal information,
 * allergy profile and subscription status using Material Design 3.
 */

import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import { ui } from '../styles/home.styles';
import FeedbackButton from '../components/FeedbackButton';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Button, Card, Divider, List, Text, useTheme } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
    const router = useRouter();
    const theme = useTheme();

    //Retriev the authenticated user and Firestore profile.
    const { user, userProfile, logout } = useAuth();

    //Track the logout operation and any errors.
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    //Retrieve the user's personal information.
    const fullName = userProfile?.fullName || user?.displayName || 'User';

    const email = userProfile?.email || user?.email || '';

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
        <ScreenContainer contentContainerStyle={ui.stack}>
            <View style={ui.row}>
                <Text style={[ui.title, ui.grow]}>Profile & settings</Text>
                <Button
                    mode="outlined"
                    loading={loggingOut}
                    disabled={loggingOut}
                    onPress={handleLogout}
                >
                    Sign out
                </Button>
            </View>
            <View style={[ui.row, ui.panel]}>
                <Avatar.Text size={62} label={initial} />
                <View style={ui.grow}>
                    <Text variant="titleLarge" style={ui.bold}>
                        {fullName}
                    </Text>
                    <Text selectable>{email}</Text>
                </View>
            </View>
            <View style={ui.hero}>
                <List.Item
                    title="SafeBite+"
                    description={
                        subscription === 'SafeBite+'
                            ? 'Manage your subscription'
                            : 'Explore the monthly plan'
                    }
                    titleStyle={[ui.white, ui.bold]}
                    descriptionStyle={ui.white}
                    disabled={!userProfile}
                    onPress={() => router.push('/subscription')}
                    right={(props) => (
                        <List.Icon {...props} icon="chevron-right" color={theme.colors.onPrimary} />
                    )}
                />
            </View>
            <Card mode="outlined">
                <List.Item
                    title="Allergy preferences"
                    description={allergenCount + ' standard, ' + (userProfile?.customAllergens?.length ?? 0) + ' custom'}
                    disabled={!userProfile}
                    left={(props) => <List.Icon {...props} icon="format-list-checks" />}
                    onPress={() => router.push('/allergies')}
                />
                <Divider />
                <List.Item
                    title="Household"
                    description="Choose who to check and manage their allergies"
                    disabled={!userProfile}
                    left={props => <List.Icon {...props} icon="account-group-outline" />}
                    onPress={() => router.push('/household')}
                />
                <Divider />
                <FeedbackButton />
            </Card>
            <Text variant="titleMedium" style={ui.bold}>
                Account settings
            </Text>
            <Card mode="outlined">
                {(
                    [
                        ['Edit personal information', '/edit-profile'],
                        ['Change email address', '/change-email'],
                        ['Change password', '/change-password'],
                    ] as const
                ).map(([title, path], i) => (
                    <View key={path}>
                        {i > 0 && <Divider />}
                        <List.Item
                            title={title}
                            disabled={!userProfile && i !== 2}
                            onPress={() => router.push(path)}
                            right={(props) => <List.Icon {...props} icon="chevron-right" />}
                        />
                    </View>
                ))}
            </Card>
            <FeedbackMessage
                message={error || (!userProfile ? 'Unable to load your saved profile.' : '')}
            />
        </ScreenContainer>
    );
}
