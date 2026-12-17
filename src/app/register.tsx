/**
 * Registration Screen
 *
 * Allows new users to create a SafeBite account using their full name, email address and password.
 */

import { useState } from 'react';
import { View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenHeader from '@/components/ScreenHeader';
import FormInput from '@/components/FormInput';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/authService';
import { styles } from '../styles/register.styles';
import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import AuthBranding from '@/components/AuthBranding';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

export default function RegisterScreen() {
    //Provide navigation and Material 3 theme colours.
    const router = useRouter();
    const { setSetupUid } = useAuth();
    const theme = useTheme();

    //Registration form values
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    //Registration status
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    /**
     * Validates the registration form and creates
     * a new SafeBite account.
     */
    const handleRegister = async () => {
        setError('');

        // Check that all required fields are completed.
        if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
            setError('Please complete all fields.');
            return;
        }

        // Validate minimum password length.
        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        // Check that both passwords match.
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            // Create the Firebase user account.
            const account = await registerUser(fullName, email, password);
            setSetupUid(account.uid);
        } catch (err: unknown) {
            // Handle Firebase authentication errors.
            if (err instanceof FirebaseError) {
                switch (err.code) {
                    case 'auth/email-already-in-use':
                        setError('An account with this email already exists.');
                        break;

                    case 'auth/invalid-email':
                        setError('Please enter a valid email address.');
                        break;

                    case 'auth/weak-password':
                        setError('Please choose a stronger password.');
                        break;

                    case 'auth/network-request-failed':
                        setError('Please check your internet connection.');
                        break;

                    default:
                        setError('Unable to create account. Please try again.');
                }
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
            {/* Animated gradient background. */}

            <ScreenContainer
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
            >
                {/* Shared SafeBite branding. */}
                <AuthBranding />
                <View style={{ marginHorizontal: 16 }}>
                    <ScreenHeader
                        title="Create your profile"
                        description="Save your allergen preferences and sync your shopping list."
                    />
                </View>

                {/* Animated registration form. */}
                <Animated.View
                    entering={FadeInDown.duration(600).reduceMotion(ReduceMotion.System)}
                    style={[styles.registerCard, { backgroundColor: theme.colors.surface }]}
                >
                    {/* Full name */}
                    <FormInput
                        label="Full name"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChangeText={setFullName}
                        autoComplete="name"
                        autoCapitalize="words"
                        editable={!loading}
                    />

                    {/* Email address input. */}
                    <FormInput
                        label="Email address"
                        placeholder="Enter your email"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect={false}
                        editable={!loading}
                    />

                    {/* Password input. */}
                    <FormInput
                        label="Password"
                        placeholder="Enter your password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        autoComplete="new-password"
                        editable={!loading}
                    />

                    {/* Password confirmation input. */}
                    <FormInput
                        label="Confirm password"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        autoComplete="new-password"
                        editable={!loading}
                    />

                    {/* Displays authentication errors. */}
                    <FeedbackMessage message={error} />

                    {/* Creates a new SafeBite account. */}
                    <PrimaryButton
                        title="Continue to allergy setup"
                        onPress={handleRegister}
                        loading={loading}
                    />

                    {/* Allows existing users to return to the login screen. */}
                    <View style={styles.loginContainer}>
                        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                            Already have an account?
                        </Text>

                        <Button
                            mode="text"
                            onPress={() => router.replace('/login')}
                            disabled={loading}
                            accessibilityRole="link"
                        >
                            Log In
                        </Button>
                    </View>
                </Animated.View>
            </ScreenContainer>
        </View>
    );
}
