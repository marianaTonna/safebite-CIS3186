/**
 * Login Screen
 *
 * Allows existing SafeBite users to sign in using their registered email and password.
 */

import FeedbackMessage from '@/components/FeedbackMessage';
import FormInput from '@/components/FormInput';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { loginUser } from '../services/authService';
import { styles } from '../styles/login.styles';
import AnimatedAuthBackground from '@/components/AnimatedAuthBackground';
import AuthBranding from '@/components/AuthBranding';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

export default function LoginScreen() {

    const router = useRouter();
    // Retrieves the central Material 3 theme.
    const theme = useTheme();

    // Login form values.
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Login status.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    /**
     * Validates the login form and authenticates
     * the user through Firebase.
     */
    const handleLogin = async () => {

        setError('');

        // Validate required fields.
        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }

        setLoading(true);

        try {

            // Authenticate the existing user.
            await loginUser(email, password);
        } catch (err: unknown) {

            if (err instanceof FirebaseError) {

                switch (err.code) {

                    case 'auth/invalid-credential':
                    case 'auth/user-not-found':
                    case 'auth/wrong-password':
                        setError('Incorrect email or password.');
                        break;

                    case 'auth/invalid-email':
                        setError('Please enter a valid email address.');
                        break;

                    case 'auth/too-many-requests':
                        setError('Too many attempts. Please try again later.');
                        break;

                    case 'auth/network-request-failed':
                        setError('Please check your internet connection.');
                        break;

                    default:
                        setError('Unable to log in. Please try again.');
                }

            } else {
                setError('An unexpected error occurred.');
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.screen}>

            {/* Animated gradient background. */}
            <AnimatedAuthBackground />

            <ScreenContainer
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
            >

                {/* Shared SafeBite branding. */}
                <AuthBranding />

                {/* Animated login form container. */}
                <Animated.View
                    entering={FadeInDown
                        .duration(600)
                        .reduceMotion(ReduceMotion.System)}
                    style={[
                        styles.loginCard,
                        { backgroundColor: theme.colors.surface }
                    ]}
                >

                    {/* Login heading */}
                    <ScreenHeader
                        title="Welcome back"
                        description="Sign in to access your SafeBite account."
                    />

                    {/* Email address */}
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
                        autoComplete="current-password"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                    />

                    {/* Allows users to recover their account password. */}
                    <Button
                        mode="text"
                        onPress={() => router.push('/forgot-password')}
                        disabled={loading}
                        style={styles.forgotPasswordContainer}
                        accessibilityRole="link"
                    >
                        Forgot Password?
                    </Button>

                    {/* Displays authentication errors. */}
                    <FeedbackMessage message={error} />

                    {/* Authenticates the user. */}
                    <PrimaryButton
                        title="Log In"
                        onPress={handleLogin}
                        loading={loading}
                    />
                    {/* Allows new users to create an account. */}
                    <View style={styles.registerContainer}>

                        <Text
                            variant="bodyMedium"
                            style={{ color: theme.colors.onSurfaceVariant }}
                        >
                            Don't have an account?
                        </Text>

                        <Button
                            mode="text"
                            onPress={() => router.push('/register')}
                            disabled={loading}
                            accessibilityRole="link"
                        >
                            Register
                        </Button>
                    </View>

                </Animated.View>

            </ScreenContainer>

        </View>
    );
}